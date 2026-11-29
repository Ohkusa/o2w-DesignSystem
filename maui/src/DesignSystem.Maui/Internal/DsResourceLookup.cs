using Microsoft.Maui.Controls;
using Microsoft.Maui.Graphics;

namespace DesignSystem.Maui.Internal;

/// <summary>
/// マージ済みリソース辞書からトークン(Color / Brush)をキー名で取得し、
/// テーマ追従(AppThemeBinding 相当)で要素へ適用するためのヘルパー。
/// カスタムコントロール(DsCheckBox / DsTextField)の状態遷移を C# 側で
/// 制御する際に使用する。リソース未登録時は透明にフォールバックする
/// (UseDesignSystem 未適用でもクラッシュしない)。
/// </summary>
internal static class DsResourceLookup
{
    /// <summary>指定キーの Color トークンを解決する。未登録なら透明。</summary>
    public static Color Color(string key)
    {
        if (Application.Current?.Resources.TryGetValue(key, out var value) == true && value is Color color)
        {
            return color;
        }

        return Colors.Transparent;
    }

    /// <summary>指定キーの Brush トークンを解決する。未登録なら透明ブラシ。</summary>
    public static Brush Brush(string key)
    {
        if (Application.Current?.Resources.TryGetValue(key, out var value) == true && value is Brush brush)
        {
            return brush;
        }

        return new SolidColorBrush(Colors.Transparent);
    }

    /// <summary>
    /// Color 型プロパティにテーマ追従で色を適用する。
    /// baseKey に "Light"/"Dark" を付与した 2 キーを解決する。
    /// 例: baseKey = "DsColorTextBody" → DsColorTextBodyLight / DsColorTextBodyDark。
    /// </summary>
    public static void ApplyThemeColor(VisualElement element, BindableProperty property, string baseKey)
    {
        element.SetAppThemeColor(property, Color(baseKey + "Light"), Color(baseKey + "Dark"));
    }

    /// <summary>
    /// Brush 型プロパティ(Border.Stroke / Border.Background / Shape.Stroke 等)に
    /// テーマ追従でブラシを適用する。baseKey に "Light"/"Dark" を付与して解決する。
    /// 例: baseKey = "DsBrushBorderDefault"。
    /// </summary>
    public static void ApplyThemeBrush(VisualElement element, BindableProperty property, string baseKey)
    {
        element.SetAppTheme(property, Brush(baseKey + "Light"), Brush(baseKey + "Dark"));
    }

    /// <summary>Brush プロパティへ透明ブラシを設定する(フォーカスリング非表示など)。</summary>
    public static void ClearBrush(VisualElement element, BindableProperty property)
    {
        element.SetValue(property, new SolidColorBrush(Colors.Transparent));
    }
}
