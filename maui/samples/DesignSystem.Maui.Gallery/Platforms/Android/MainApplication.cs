using Android.App;
using Android.Runtime;

namespace DesignSystem.Maui.Gallery;

// Android アプリケーションクラス。MauiProgram.CreateMauiApp() で MauiApp を生成する。
[Application]
public class MainApplication : MauiApplication
{
    public MainApplication(IntPtr handle, JniHandleOwnership ownership)
        : base(handle, ownership)
    {
    }

    protected override MauiApp CreateMauiApp() => MauiProgram.CreateMauiApp();
}
