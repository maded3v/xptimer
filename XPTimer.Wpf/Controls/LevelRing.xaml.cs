using System;
using System.Globalization;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Shapes;

namespace XPTimer.Wpf;

public partial class LevelRing : UserControl
{
    public LevelRing()
    {
        InitializeComponent();
        SizeChanged += (_, _) => Redraw();
    }

    public static readonly DependencyProperty LevelProperty =
        DependencyProperty.Register(nameof(Level), typeof(int), typeof(LevelRing), new PropertyMetadata(1, OnChanged));

    public static readonly DependencyProperty ProgressProperty =
        DependencyProperty.Register(nameof(Progress), typeof(double), typeof(LevelRing), new PropertyMetadata(0d, OnChanged));

    public static readonly DependencyProperty NeededProperty =
        DependencyProperty.Register(nameof(Needed), typeof(int), typeof(LevelRing), new PropertyMetadata(0, OnChanged));

    public int Level
    {
        get => (int)GetValue(LevelProperty);
        set => SetValue(LevelProperty, value);
    }

    public double Progress
    {
        get => (double)GetValue(ProgressProperty);
        set => SetValue(ProgressProperty, value);
    }

    public int Needed
    {
        get => (int)GetValue(NeededProperty);
        set => SetValue(NeededProperty, value);
    }

    private static void OnChanged(DependencyObject d, DependencyPropertyChangedEventArgs e) =>
        ((LevelRing)d).Redraw();

    private void Redraw()
    {
        LevelText.Text = Level.ToString(CultureInfo.InvariantCulture);
        Tip.Content = $"{Needed} XP to next level";

        var width = ActualWidth;
        var height = ActualHeight;
        var size = Math.Min(width, height);
        if (size <= 8)
        {
            ProgressArc.Data = Geometry.Empty;
            return;
        }

        var stroke = ProgressArc.StrokeThickness;
        var radius = (size - stroke) / 2;
        if (radius <= 0)
        {
            ProgressArc.Data = Geometry.Empty;
            return;
        }

        var centerX = width / 2;
        var centerY = height / 2;

        var clamped = Math.Clamp(Progress, 0, 1);
        if (clamped <= 0)
        {
            ProgressArc.Data = Geometry.Empty;
            return;
        }

        var angle = (clamped >= 1 ? 0.9999 : clamped) * 360;
        Point start = new(centerX, centerY - radius);
        Point end = DescribePoint(centerX, centerY, radius, angle);
        bool largeArc = angle > 180;

        var fig = new PathFigure { StartPoint = start, IsClosed = false };
        fig.Segments.Add(new ArcSegment
        {
            Point = end,
            Size = new Size(radius, radius),
            IsLargeArc = largeArc,
            SweepDirection = SweepDirection.Clockwise
        });

        var geo = new PathGeometry();
        geo.Figures.Add(fig);
        ProgressArc.Data = geo;
    }

    private static Point DescribePoint(double centerX, double centerY, double radius, double angleDeg)
    {
        double rad = (Math.PI / 180) * angleDeg;
        double x = centerX + radius * Math.Sin(rad);
        double y = centerY - radius * Math.Cos(rad);
        return new Point(x, y);
    }
}
