using System.Diagnostics;
using System.Windows;
using XPTimer.Wpf.Services;
using XPTimer.Wpf.ViewModels;

namespace XPTimer.Wpf;

public partial class MainWindow : Window
{
    private readonly MainViewModel _vm;

    public MainWindow()
    {
        InitializeComponent();
        _vm = new MainViewModel(new StateService());
        _vm.HistoryRequested += (_, _) => OpenHistoryWindow();
        _vm.DataRequested += (_, _) => OpenDataFolder();
        DataContext = _vm;
    }

    private void DragWindow(object sender, System.Windows.Input.MouseButtonEventArgs e)
    {
        if (e.ChangedButton == System.Windows.Input.MouseButton.Left &&
            e.ButtonState == System.Windows.Input.MouseButtonState.Pressed)
        {
            try { DragMove(); } catch { /* ignore drag errors */ }
        }
    }

    private void CloseClick(object sender, RoutedEventArgs e) => Close();
    private void MinimizeClick(object sender, RoutedEventArgs e) => WindowState = WindowState.Minimized;

    private void OpenHistoryWindow()
    {
        var w = new HistoryWindow { Owner = this, DataContext = _vm };
        w.Show();
    }

    private void OpenDataFolder()
    {
        // Let StateService open folder by saving then launching explorer
        _vm.Save();
        var path = System.IO.Path.Combine(
            System.Environment.GetFolderPath(System.Environment.SpecialFolder.ApplicationData),
            "XP Timer");
        Process.Start(new ProcessStartInfo("explorer.exe", path) { UseShellExecute = true });
    }
}
