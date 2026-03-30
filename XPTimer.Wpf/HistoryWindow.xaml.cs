using System.Windows;
using XPTimer.Wpf.Models;
using XPTimer.Wpf.ViewModels;

namespace XPTimer.Wpf;

public partial class HistoryWindow : Window
{
    public HistoryWindow()
    {
        InitializeComponent();
    }

    private void OnDeleteClick(object sender, RoutedEventArgs e)
    {
        if (DataContext is MainViewModel vm && sender is FrameworkElement fe && fe.Tag is Session s)
        {
            vm.DeleteSession(s);
        }
    }
}
