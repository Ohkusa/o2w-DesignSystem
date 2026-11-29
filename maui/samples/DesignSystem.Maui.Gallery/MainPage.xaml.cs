namespace DesignSystem.Maui.Gallery;

/// <summary>
/// デザインシステムの各コンポーネント(ボタン / テキスト入力 / チェックボックス)の
/// 全バリアント・状態を一覧できるギャラリーページ。
/// </summary>
public partial class MainPage : ContentPage
{
    public MainPage()
    {
        InitializeComponent();
    }

    /// <summary>
    /// 「ダークテーマ」スイッチの切替イベント。アプリ全体のテーマを明示的に切り替える。
    /// </summary>
    private void OnThemeSwitchToggled(object? sender, ToggledEventArgs e)
    {
        if (Application.Current is null)
        {
            return;
        }

        Application.Current.UserAppTheme = e.Value ? AppTheme.Dark : AppTheme.Light;
    }
}
