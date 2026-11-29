using Foundation;

namespace DesignSystem.Maui.Gallery;

// iOS のアプリデリゲート。MauiProgram.CreateMauiApp() で MauiApp を生成する。
[Register("AppDelegate")]
public class AppDelegate : MauiUIApplicationDelegate
{
    protected override MauiApp CreateMauiApp() => MauiProgram.CreateMauiApp();
}
