using System.Globalization;
using System.Windows.Controls;

namespace DesignSystem.Wpf.Gallery;

/// <summary>
/// エラー状態の Text Input を提示するためのデータコンテキスト。
/// </summary>
public sealed class GalleryViewModel
{
    /// <summary>エラー例に使う不正なメールアドレス値。</summary>
    public string Email { get; set; } = "invalid-mail";
}

/// <summary>
/// 常に検証エラーを返す ValidationRule。
/// エラー状態(border 2px + エラーテキスト)の見た目を静的に提示するために使用する。
/// ValidatesOnTargetUpdated を true にすることで、初期表示時点からエラーを可視化する。
/// </summary>
public sealed class AlwaysErrorRule : ValidationRule
{
    public override ValidationResult Validate(object value, CultureInfo cultureInfo)
    {
        return new ValidationResult(false, "メールアドレスの形式が正しくありません。");
    }
}
