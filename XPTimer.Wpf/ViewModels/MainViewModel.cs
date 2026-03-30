using System;
using System.Collections.ObjectModel;
using System.ComponentModel;
using System.Linq;
using System.Runtime.CompilerServices;
using System.Windows.Threading;
using XPTimer.Wpf.Models;
using XPTimer.Wpf.Services;

namespace XPTimer.Wpf.ViewModels;

public class MainViewModel : INotifyPropertyChanged
{
    private readonly DispatcherTimer _timer;
    private readonly StateService _state;
    private DateTime? _startedAt;
    private TimeSpan _accumulated = TimeSpan.Zero;

    public ObservableCollection<Session> Sessions { get; } = new();

    private bool _isRunning;
    public bool IsRunning
    {
        get => _isRunning;
        set { _isRunning = value; OnPropertyChanged(); UpdateCommands(); }
    }

    private TimeSpan _elapsed;
    public TimeSpan Elapsed
    {
        get => _elapsed;
        set { _elapsed = value; OnPropertyChanged(); }
    }

    private string _category = "Coding";
    public string Category
    {
        get => _category;
        set { _category = value; OnPropertyChanged(); OnPropertyChanged(nameof(DetailPlaceholder)); }
    }

    private string _detail = "";
    public string Detail
    {
        get => _detail;
        set { _detail = value; OnPropertyChanged(); }
    }

    private int _totalXp;
    public int TotalXp
    {
        get => _totalXp;
        set { _totalXp = value; OnPropertyChanged(); OnPropertyChanged(nameof(Level)); OnPropertyChanged(nameof(LevelProgress)); OnPropertyChanged(nameof(XpToNext)); }
    }

    public int Level => (TotalXp / 500) + 1;
    public double LevelProgress => (TotalXp % 500) / 500.0;
    public int XpToNext => Math.Max(0, 500 - (TotalXp % 500));
    public string DetailPlaceholder => Category == "Coding" ? "Project or task" : "Book or course";

    public RelayCommand StartCommand { get; }
    public RelayCommand PauseCommand { get; }
    public RelayCommand StopCommand { get; }
    public RelayCommand AddHistoryCommand { get; }
    public RelayCommand OpenDataCommand { get; }

    public event EventHandler? HistoryRequested;
    public event EventHandler? DataRequested;
    public event PropertyChangedEventHandler? PropertyChanged;

    public MainViewModel(StateService state)
    {
        _state = state;
        var loaded = state.Load();
        foreach (var s in loaded.Sessions.OrderByDescending(s => s.EndedAt))
            Sessions.Add(s);
        TotalXp = loaded.TotalXp;

        _timer = new DispatcherTimer { Interval = TimeSpan.FromSeconds(1) };
        _timer.Tick += (_, _) =>
        {
            if (_startedAt.HasValue)
                Elapsed = _accumulated + (DateTime.Now - _startedAt.Value);
        };

        StartCommand = new RelayCommand(Start, () => !_startedAt.HasValue);
        PauseCommand = new RelayCommand(Pause, () => _startedAt.HasValue && IsRunning);
        StopCommand = new RelayCommand(Stop, () => _startedAt.HasValue || _accumulated > TimeSpan.Zero);
        AddHistoryCommand = new RelayCommand(() => HistoryRequested?.Invoke(this, EventArgs.Empty));
        OpenDataCommand = new RelayCommand(() => DataRequested?.Invoke(this, EventArgs.Empty));
    }

    private void Start()
    {
        if (_startedAt.HasValue) return;
        _startedAt = DateTime.Now;
        IsRunning = true;
        _timer.Start();
    }

    private void Pause()
    {
        if (!_startedAt.HasValue) return;
        _accumulated = Elapsed;
        _startedAt = null;
        _timer.Stop();
        IsRunning = false;
        UpdateCommands();
    }

    private void Stop()
    {
        if (!_startedAt.HasValue && _accumulated <= TimeSpan.Zero) return;

        DateTime ended = DateTime.Now;
        DateTime started;
        TimeSpan duration;

        if (_startedAt.HasValue)
        {
            started = _startedAt.Value;
            duration = _accumulated + (ended - started);
        }
        else
        {
            duration = _accumulated;
            started = ended - duration;
        }

        var xp = Math.Max(1, (int)Math.Ceiling(duration.TotalMinutes));

        var entry = new Session
        {
            Activity = string.IsNullOrWhiteSpace(Detail) ? (Category == "Coding" ? "Project" : "Growth") : Detail.Trim(),
            Category = Category,
            StartedAt = started,
            EndedAt = ended,
            Xp = xp
        };
        Sessions.Insert(0, entry);
        TotalXp += xp;
        Save();

        Elapsed = TimeSpan.Zero;
        _accumulated = TimeSpan.Zero;
        _startedAt = null;
        IsRunning = false;
        UpdateCommands();
    }

    public void DeleteSession(Session s)
    {
        Sessions.Remove(s);
        TotalXp = Math.Max(0, TotalXp - s.Xp);
        Save();
    }

    public void Save() => _state.Save(Sessions, TotalXp);

    private void UpdateCommands()
    {
        StartCommand.RaiseCanExecuteChanged();
        PauseCommand.RaiseCanExecuteChanged();
        StopCommand.RaiseCanExecuteChanged();
    }

    private void OnPropertyChanged([CallerMemberName] string? name = null) =>
        PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));
}
