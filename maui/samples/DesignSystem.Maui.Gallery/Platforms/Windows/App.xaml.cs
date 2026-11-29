using Microsoft.UI.Xaml;

namespace DesignSystem.Maui.Gallery.WinUI;

/// <summary>
/// Windows(WinUI)用のアプリケーションクラス。MauiProgram.CreateMauiApp() で MauiApp を生成する。
/// </summary>
public partial class App : MauiWinUIApplication
{
    public App()
    {
        this.InitializeComponent();
    }

    protected override MauiApp CreateMauiApp() => MauiProgram.CreateMauiApp();
}
