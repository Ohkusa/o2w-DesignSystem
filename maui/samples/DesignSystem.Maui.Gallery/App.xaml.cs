using DesignSystem.Maui;

namespace DesignSystem.Maui.Gallery;

/// <summary>
/// アプリケーションのエントリポイント。起動時にデザインシステムのリソースを登録し、
/// Shell(AppShell)をメインページとして表示する。
/// </summary>
public partial class App : Application
{
    public App()
    {
        InitializeComponent();

        // デザインシステムの全リソース(トークン/ブラシ/スタイル)を確実に登録する。
        // AddDesignSystemResources は冪等のため、UseDesignSystem() の初期化サービスと
        // 二重に呼ばれても安全(センチネルキーで二重登録を防止)。
        AppBuilderExtensions.AddDesignSystemResources(Resources);

        MainPage = new AppShell();
    }
}
