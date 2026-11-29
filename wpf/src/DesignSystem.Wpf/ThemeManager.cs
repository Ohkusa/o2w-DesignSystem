using System;
using System.Windows;

namespace DesignSystem.Wpf;

/// <summary>
/// デザインシステムのテーマ種別。
/// </summary>
public enum DsTheme
{
    /// <summary>ライトテーマ。</summary>
    Light,

    /// <summary>ダークテーマ。</summary>
    Dark
}

/// <summary>
/// アプリケーション全体のテーマ(ライト / ダーク)を切り替える静的クラス。
/// <para>
/// Application.Current.Resources.MergedDictionaries 内のテーマ辞書
/// (Themes/Light.xaml もしくは Themes/Dark.xaml)を pack URI で差し替える。
/// テーマ辞書はセマンティック色のみが差分であり、寸法・タイポグラフィ・スタイルは同一。
/// 色参照は DynamicResource で行われるため、辞書差し替えで即座に追従する。
/// </para>
/// </summary>
public static class ThemeManager
{
    // ライブラリアセンブリ内のテーマ辞書を指す pack URI。
    private const string LightSource =
        "pack://application:,,,/DesignSystem.Wpf;component/Themes/Light.xaml";
    private const string DarkSource =
        "pack://application:,,,/DesignSystem.Wpf;component/Themes/Dark.xaml";

    /// <summary>現在適用中のテーマ。</summary>
    public static DsTheme Current { get; private set; } = DsTheme.Light;

    /// <summary>
    /// 指定したテーマを適用する。既存のテーマ辞書があれば同じ位置で置き換え、
    /// 無ければ末尾へ追加する(他の辞書との優先順位を保つため index 指定で差し替える)。
    /// </summary>
    public static void Apply(DsTheme theme)
    {
        Application? app = Application.Current
            ?? throw new InvalidOperationException("Application.Current が null です。テーマ適用前に Application を初期化してください。");

        var newDict = new ResourceDictionary
        {
            Source = new Uri(theme == DsTheme.Light ? LightSource : DarkSource, UriKind.Absolute)
        };

        var dictionaries = app.Resources.MergedDictionaries;

        // 既存のテーマ辞書(Light.xaml / Dark.xaml)を探す。
        int existingIndex = -1;
        for (int i = 0; i < dictionaries.Count; i++)
        {
            string? source = dictionaries[i].Source?.OriginalString;
            if (source is null)
            {
                continue;
            }

            if (source.EndsWith("Themes/Light.xaml", StringComparison.OrdinalIgnoreCase)
                || source.EndsWith("Themes/Dark.xaml", StringComparison.OrdinalIgnoreCase))
            {
                existingIndex = i;
                break;
            }
        }

        if (existingIndex >= 0)
        {
            // 同一 index で置き換え、優先順位(precedence)を維持する。
            dictionaries[existingIndex] = newDict;
        }
        else
        {
            dictionaries.Add(newDict);
        }

        Current = theme;
    }
}
