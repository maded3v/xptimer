using System;

namespace XPTimer.Wpf.Models;

public class Session
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Activity { get; set; } = string.Empty;
    public string Category { get; set; } = "Coding";
    public DateTime StartedAt { get; set; }
    public DateTime EndedAt { get; set; }
    public TimeSpan Duration => EndedAt - StartedAt;
    public int Xp { get; set; }
}
