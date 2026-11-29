using System.Windows;
using System.Windows.Controls.Primitives;

namespace DesignSystem.Wpf.Gallery;

/// <summary>
/// ギャラリーのメインウィンドウ。右上のトグルでライト / ダークを切り替える。
/// </summary>
public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }

    // ダークモードへ切替。
    private void ThemeToggle_Checked(object sender, RoutedEventArgs e)
    {
        ThemeManager.Apply(DsTheme.Dark);
        if (sender is ToggleButton toggle)
        {
            toggle.Content = "ライトモード";
        }
    }

    // ライトモードへ切替。
    private void ThemeToggle_Unchecked(object sender, RoutedEventArgs e)
    {
        ThemeManager.Apply(DsTheme.Light);
        if (sender is ToggleButton toggle)
        {
            toggle.Content = "ダークモード";
        }
    }
}
