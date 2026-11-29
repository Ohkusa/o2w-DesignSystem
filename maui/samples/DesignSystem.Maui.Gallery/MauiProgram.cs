using Microsoft.Extensions.Logging;

namespace DesignSystem.Maui.Gallery;

/// <summary>
/// MAUI アプリケーションのエントリポイント。
/// <c>UseDesignSystem()</c> でフォント設定とデザインシステムのリソース初期化を有効化する。
/// </summary>
public static class MauiProgram
{
    public static MauiApp CreateMauiApp()
    {
        var builder = MauiApp.CreateBuilder();
        builder
            .UseMauiApp<App>()
            .UseDesignSystem();

#if DEBUG
        builder.Logging.AddDebug();
#endif

        return builder.Build();
    }
}
