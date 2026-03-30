using System;
using System.Collections.Generic;
using System.IO;
using System.Globalization;
using Microsoft.Data.Sqlite;
using XPTimer.Wpf.Models;

namespace XPTimer.Wpf.Services;

public class StateService
{
    private readonly string _rootPath;
    private readonly string _dbPath;
    private readonly string _legacyJsonPath;
    private readonly string _connectionString;

    public StateService()
    {
        _rootPath = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData), "XP Timer");
        Directory.CreateDirectory(_rootPath);

        _dbPath = Path.Combine(_rootPath, "xp-timer.db");
        _legacyJsonPath = Path.Combine(_rootPath, "xp-timer.json");
        _connectionString = new SqliteConnectionStringBuilder { DataSource = _dbPath }.ToString();

        EnsureDatabase();
        MigrateLegacyJsonIfNeeded();
    }

    public (List<Session> Sessions, int TotalXp) Load()
    {
        try
        {
            var sessions = new List<Session>();
            var totalXp = 0;

            using var connection = new SqliteConnection(_connectionString);
            connection.Open();

            using (var cmd = connection.CreateCommand())
            {
                cmd.CommandText = @"
                    SELECT Id, Activity, Category, StartedAt, EndedAt, Xp
                    FROM Sessions
                    ORDER BY EndedAt DESC;";

                using var reader = cmd.ExecuteReader();
                while (reader.Read())
                {
                    sessions.Add(new Session
                    {
                        Id = Guid.Parse(reader.GetString(0)),
                        Activity = reader.GetString(1),
                        Category = reader.GetString(2),
                        StartedAt = DateTime.Parse(reader.GetString(3), null, DateTimeStyles.RoundtripKind),
                        EndedAt = DateTime.Parse(reader.GetString(4), null, DateTimeStyles.RoundtripKind),
                        Xp = reader.GetInt32(5)
                    });
                }
            }

            using (var cmd = connection.CreateCommand())
            {
                cmd.CommandText = "SELECT Value FROM AppState WHERE Key = 'TotalXp' LIMIT 1;";
                var value = cmd.ExecuteScalar() as string;
                if (!string.IsNullOrWhiteSpace(value) && int.TryParse(value, out var parsedXp))
                    totalXp = parsedXp;
            }

            return (sessions, totalXp);
        }
        catch
        {
            return (new List<Session>(), 0);
        }
    }

    public void Save(IEnumerable<Session> sessions, int totalXp)
    {
        using var connection = new SqliteConnection(_connectionString);
        connection.Open();

        using var transaction = connection.BeginTransaction();

        using (var clearCmd = connection.CreateCommand())
        {
            clearCmd.Transaction = transaction;
            clearCmd.CommandText = "DELETE FROM Sessions;";
            clearCmd.ExecuteNonQuery();
        }

        using (var insertCmd = connection.CreateCommand())
        {
            insertCmd.Transaction = transaction;
            insertCmd.CommandText = @"
                INSERT INTO Sessions (Id, Activity, Category, StartedAt, EndedAt, Xp)
                VALUES ($id, $activity, $category, $startedAt, $endedAt, $xp);";

            var idParam = insertCmd.CreateParameter();
            idParam.ParameterName = "$id";
            insertCmd.Parameters.Add(idParam);

            var activityParam = insertCmd.CreateParameter();
            activityParam.ParameterName = "$activity";
            insertCmd.Parameters.Add(activityParam);

            var categoryParam = insertCmd.CreateParameter();
            categoryParam.ParameterName = "$category";
            insertCmd.Parameters.Add(categoryParam);

            var startedAtParam = insertCmd.CreateParameter();
            startedAtParam.ParameterName = "$startedAt";
            insertCmd.Parameters.Add(startedAtParam);

            var endedAtParam = insertCmd.CreateParameter();
            endedAtParam.ParameterName = "$endedAt";
            insertCmd.Parameters.Add(endedAtParam);

            var xpParam = insertCmd.CreateParameter();
            xpParam.ParameterName = "$xp";
            insertCmd.Parameters.Add(xpParam);

            foreach (var session in sessions)
            {
                idParam.Value = session.Id.ToString();
                activityParam.Value = session.Activity;
                categoryParam.Value = session.Category;
                startedAtParam.Value = session.StartedAt.ToString("O");
                endedAtParam.Value = session.EndedAt.ToString("O");
                xpParam.Value = session.Xp;

                insertCmd.ExecuteNonQuery();
            }
        }

        using (var upsertState = connection.CreateCommand())
        {
            upsertState.Transaction = transaction;
            upsertState.CommandText = @"
                INSERT INTO AppState (Key, Value)
                VALUES ('TotalXp', $value)
                ON CONFLICT(Key) DO UPDATE SET Value = excluded.Value;";
            upsertState.Parameters.AddWithValue("$value", totalXp.ToString());
            upsertState.ExecuteNonQuery();
        }

        transaction.Commit();
    }

    private void EnsureDatabase()
    {
        using var connection = new SqliteConnection(_connectionString);
        connection.Open();

        using var cmd = connection.CreateCommand();
        cmd.CommandText = @"
            CREATE TABLE IF NOT EXISTS Sessions (
                Id TEXT PRIMARY KEY,
                Activity TEXT NOT NULL,
                Category TEXT NOT NULL,
                StartedAt TEXT NOT NULL,
                EndedAt TEXT NOT NULL,
                Xp INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS AppState (
                Key TEXT PRIMARY KEY,
                Value TEXT NOT NULL
            );";
        cmd.ExecuteNonQuery();
    }

    private void MigrateLegacyJsonIfNeeded()
    {
        if (!File.Exists(_legacyJsonPath))
            return;

        if (HasStateData())
            return;

        try
        {
            var json = File.ReadAllText(_legacyJsonPath);
            var legacy = System.Text.Json.JsonSerializer.Deserialize<LegacyStateDto>(json);
            if (legacy is null)
                return;

            Save(legacy.Sessions ?? new List<Session>(), legacy.TotalXp);
        }
        catch
        {
            // ignore migration errors and continue with empty DB
        }
    }

    private bool HasStateData()
    {
        using var connection = new SqliteConnection(_connectionString);
        connection.Open();

        using var cmd = connection.CreateCommand();
        cmd.CommandText = "SELECT EXISTS(SELECT 1 FROM Sessions LIMIT 1);";
        var result = cmd.ExecuteScalar();

        if (result is long longValue)
            return longValue == 1;

        if (result is int intValue)
            return intValue == 1;

        return false;
    }

    private class LegacyStateDto
    {
        public List<Session>? Sessions { get; set; }
        public int TotalXp { get; set; }
    }
}
