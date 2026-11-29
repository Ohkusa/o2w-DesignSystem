using DesignSystem.Maui.Internal;
using Microsoft.Maui.Accessibility;
using Microsoft.Maui.Controls;
using Microsoft.Maui.Controls.Shapes;

namespace DesignSystem.Maui.Controls;

/// <summary>
/// デザインシステムのチェックボックス。標準 CheckBox では見た目を再現できないため、
/// ContentView 派生で自前描画する。Web 版 ds-checkbox.css と同一の見た目を目指す。
///
/// キーボード操作についての既知の制限: MAUI の ContentView は標準 CheckBox と異なり、
/// プラットフォームのネイティブなタブストップ/キーボード入力(Tab到達・Spaceトグル)を
/// 完全には保証できない。本クラスは IsTabStop / TabIndex によるフォーカス到達の布石と、
/// タップ時の明示的な Focus() 呼び出しを行うが、実機でのキーボード操作検証は未実施。
/// 詳細・代替手段は docs/usage-maui.md の「既知の制限」を参照。
/// </summary>
public partial class DsCheckBox : ContentView
{
    // 内部状態(ポインタ)
    private bool _isHovered;
    private bool _isPressed;

    public DsCheckBox()
    {
        InitializeComponent();

        // キーボードでのフォーカス到達に向けた布石。ContentView は既定でタブストップに
        // 含まれないため明示的に有効化する(Tab キーでの実際の到達可否はプラットフォーム依存で
        // 実機未検証。docs/usage-maui.md 参照)。
        IsTabStop = true;
        TabIndex = 0;

        // タップで選択状態を切り替え。Focus() を先に呼ぶことで、タップ後もフォーカスリング表示や
        // 以降のキーボード操作の起点がタップ位置と一致するようにする(TapGestureRecognizer と併存)。
        var tap = new TapGestureRecognizer();
        tap.Tapped += OnTapped;
        GestureRecognizers.Add(tap);

        // hover / press 状態(対応プラットフォームのみ)
        var pointer = new PointerGestureRecognizer();
        pointer.PointerEntered += (_, _) => { _isHovered = true; UpdateVisualState(); };
        pointer.PointerExited += (_, _) => { _isHovered = false; UpdateVisualState(); };
        pointer.PointerPressed += (_, _) => { _isPressed = true; UpdateVisualState(); };
        pointer.PointerReleased += (_, _) => { _isPressed = false; UpdateVisualState(); };
        GestureRecognizers.Add(pointer);

        // フォーカスリング(ContentView のフォーカスはプラットフォーム依存。制約は報告参照)
        Focused += (_, _) => UpdateVisualState();
        Unfocused += (_, _) => UpdateVisualState();

        Loaded += (_, _) => UpdateVisualState();
    }

    // ---- BindableProperty -------------------------------------------------

    /// <summary>チェック状態。双方向束縛可。</summary>
    public static readonly BindableProperty IsCheckedProperty = BindableProperty.Create(
        nameof(IsChecked),
        typeof(bool),
        typeof(DsCheckBox),
        false,
        BindingMode.TwoWay,
        propertyChanged: OnIsCheckedChanged);

    public bool IsChecked
    {
        get => (bool)GetValue(IsCheckedProperty);
        set => SetValue(IsCheckedProperty, value);
    }

    /// <summary>ラベル文字列。</summary>
    public static readonly BindableProperty TextProperty = BindableProperty.Create(
        nameof(Text),
        typeof(string),
        typeof(DsCheckBox),
        string.Empty,
        propertyChanged: OnTextChanged);

    public string Text
    {
        get => (string)GetValue(TextProperty);
        set => SetValue(TextProperty, value);
    }

    /// <summary>チェック状態が変化したときに発火する。</summary>
    public event EventHandler<CheckedChangedEventArgs>? CheckedChanged;

    // ---- イベント処理 -----------------------------------------------------

    private static void OnIsCheckedChanged(BindableObject bindable, object oldValue, object newValue)
    {
        var control = (DsCheckBox)bindable;
        control.UpdateVisualState();
        control.UpdateSemantics();
        control.CheckedChanged?.Invoke(control, new CheckedChangedEventArgs((bool)newValue));
    }

    private static void OnTextChanged(BindableObject bindable, object oldValue, object newValue)
    {
        var control = (DsCheckBox)bindable;
        var text = (string)newValue;
        control.LabelView.Text = text;
        control.LabelView.IsVisible = !string.IsNullOrEmpty(text);
        control.UpdateSemantics();
    }

    private void OnTapped(object? sender, TappedEventArgs e)
    {
        if (!IsEnabled)
        {
            return;
        }

        // タップ起点にも論理フォーカスを与える(ContentView.Focus()。TapGestureRecognizer と併存)。
        Focus();
        IsChecked = !IsChecked;

        // ユーザー操作による状態変化のみをスクリーンリーダーへ読み上げる(過剰な読み上げを避けるため、
        // バインディング経由やプログラム的な IsChecked 変更では読み上げない)。
        SemanticScreenReader.Announce(IsChecked ? "選択済み" : "未選択");
    }

    protected override void OnPropertyChanged(string? propertyName = null)
    {
        base.OnPropertyChanged(propertyName);

        // IsEnabled は VisualElement 側のプロパティ。変化時に見た目を更新する。
        if (propertyName == IsEnabledProperty.PropertyName)
        {
            UpdateVisualState();
        }
    }

    // ---- 見た目更新 -------------------------------------------------------

    /// <summary>
    /// (IsChecked, IsEnabled, hover, pressed, focus)の組み合わせから
    /// ボックス背景 / 枠線 / チェックマーク色 / ラベル色 / フォーカスリングを更新する。
    /// すべてテーマ追従(SetAppTheme)で適用する。
    /// </summary>
    private void UpdateVisualState()
    {
        // フォーカスリング(有効時のみ表示)
        if (IsFocused && IsEnabled)
        {
            DsResourceLookup.ApplyThemeBrush(RingBorder, Border.StrokeProperty, "DsBrushFocusRing");
        }
        else
        {
            DsResourceLookup.ClearBrush(RingBorder, Border.StrokeProperty);
        }

        if (!IsEnabled)
        {
            // disabled(未選択/選択済み共通で背景は secondary、枠線は disabled)
            DsResourceLookup.ApplyThemeBrush(BoxBorder, Border.BackgroundProperty, "DsBrushBackgroundSecondary");
            DsResourceLookup.ApplyThemeBrush(BoxBorder, Border.StrokeProperty, "DsBrushBorderDisabled");
            DsResourceLookup.ApplyThemeBrush(CheckPath, Shape.StrokeProperty, "DsBrushTextDisabled");
            CheckPath.IsVisible = IsChecked;
            DsResourceLookup.ApplyThemeColor(LabelView, Label.TextColorProperty, "DsColorTextDisabled");
            return;
        }

        // 有効時のラベル色は本文色
        DsResourceLookup.ApplyThemeColor(LabelView, Label.TextColorProperty, "DsColorTextBody");

        if (IsChecked)
        {
            // 選択済み: 背景=primary(hover/active で変化)、枠線は背景と同色、チェックマーク=on-primary
            string fillKey = _isPressed
                ? "DsBrushActionPrimaryActive"
                : _isHovered
                    ? "DsBrushActionPrimaryHover"
                    : "DsBrushActionPrimary";

            DsResourceLookup.ApplyThemeBrush(BoxBorder, Border.BackgroundProperty, fillKey);
            DsResourceLookup.ApplyThemeBrush(BoxBorder, Border.StrokeProperty, fillKey);
            DsResourceLookup.ApplyThemeBrush(CheckPath, Shape.StrokeProperty, "DsBrushActionOnPrimary");
            CheckPath.IsVisible = true;
        }
        else
        {
            // 未選択: 背景=primary(白/黒)、枠線は通常 default、hover 時 primary、チェックマーク無し
            DsResourceLookup.ApplyThemeBrush(BoxBorder, Border.BackgroundProperty, "DsBrushBackgroundPrimary");
            DsResourceLookup.ApplyThemeBrush(
                BoxBorder,
                Border.StrokeProperty,
                _isHovered ? "DsBrushActionPrimary" : "DsBrushBorderDefault");
            CheckPath.IsVisible = false;
        }
    }

    // ---- アクセシビリティ -------------------------------------------------

    private void UpdateSemantics()
    {
        // スクリーンリーダー向けの説明。選択状態も読み上げに含める。
        var state = IsChecked ? "選択済み" : "未選択";
        var description = string.IsNullOrEmpty(Text) ? state : $"{Text}、チェックボックス、{state}";
        SemanticProperties.SetDescription(this, description);
    }
}
