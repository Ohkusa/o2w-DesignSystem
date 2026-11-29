using DesignSystem.Maui.Internal;
using Microsoft.Maui.Controls;

namespace DesignSystem.Maui.Controls;

/// <summary>
/// デザインシステムのテキスト入力欄。Entry を Border でラップし、Web 版 ds-text-input.css と
/// 同一の見た目(枠線 1px / エラー時 2px / 黄色フォーカスリング)を再現する。
/// </summary>
public partial class DsTextField : ContentView
{
    private bool _isHovered;

    public DsTextField()
    {
        InitializeComponent();

        // hover 状態(対応プラットフォームのみ。枠線色を border.focused に変える)
        var pointer = new PointerGestureRecognizer();
        pointer.PointerEntered += (_, _) => { _isHovered = true; UpdateVisualState(); };
        pointer.PointerExited += (_, _) => { _isHovered = false; UpdateVisualState(); };
        GestureRecognizers.Add(pointer);

        Loaded += (_, _) => UpdateVisualState();
    }

    // ---- BindableProperty -------------------------------------------------

    /// <summary>入力テキスト。双方向束縛可。</summary>
    public static readonly BindableProperty TextProperty = BindableProperty.Create(
        nameof(Text),
        typeof(string),
        typeof(DsTextField),
        string.Empty,
        BindingMode.TwoWay,
        propertyChanged: OnTextChanged);

    public string Text
    {
        get => (string)GetValue(TextProperty);
        set => SetValue(TextProperty, value);
    }

    /// <summary>プレースホルダ。</summary>
    public static readonly BindableProperty PlaceholderProperty = BindableProperty.Create(
        nameof(Placeholder),
        typeof(string),
        typeof(DsTextField),
        string.Empty,
        propertyChanged: (b, _, n) => ((DsTextField)b).EntryView.Placeholder = (string)n);

    public string Placeholder
    {
        get => (string)GetValue(PlaceholderProperty);
        set => SetValue(PlaceholderProperty, value);
    }

    /// <summary>ラベル文字列。空なら非表示。</summary>
    public static readonly BindableProperty LabelProperty = BindableProperty.Create(
        nameof(Label),
        typeof(string),
        typeof(DsTextField),
        string.Empty,
        propertyChanged: (b, _, n) =>
        {
            var control = (DsTextField)b;
            var text = (string)n;
            control.LabelView.Text = text;
            control.LabelView.IsVisible = !string.IsNullOrEmpty(text);
            control.UpdateSemantics();
        });

    public string Label
    {
        get => (string)GetValue(LabelProperty);
        set => SetValue(LabelProperty, value);
    }

    /// <summary>補足テキスト。IsInvalid が false のときのみ表示。</summary>
    public static readonly BindableProperty HelperTextProperty = BindableProperty.Create(
        nameof(HelperText),
        typeof(string),
        typeof(DsTextField),
        string.Empty,
        propertyChanged: (b, _, _) => ((DsTextField)b).UpdateMessages());

    public string HelperText
    {
        get => (string)GetValue(HelperTextProperty);
        set => SetValue(HelperTextProperty, value);
    }

    /// <summary>エラーテキスト。IsInvalid が true のときのみ表示。</summary>
    public static readonly BindableProperty ErrorTextProperty = BindableProperty.Create(
        nameof(ErrorText),
        typeof(string),
        typeof(DsTextField),
        string.Empty,
        propertyChanged: (b, _, _) => ((DsTextField)b).UpdateMessages());

    public string ErrorText
    {
        get => (string)GetValue(ErrorTextProperty);
        set => SetValue(ErrorTextProperty, value);
    }

    /// <summary>エラー状態(aria-invalid 相当)。枠線を error/2px にする。</summary>
    public static readonly BindableProperty IsInvalidProperty = BindableProperty.Create(
        nameof(IsInvalid),
        typeof(bool),
        typeof(DsTextField),
        false,
        propertyChanged: (b, _, _) =>
        {
            var control = (DsTextField)b;
            control.UpdateMessages();
            control.UpdateVisualState();
            control.UpdateSemantics();
        });

    public bool IsInvalid
    {
        get => (bool)GetValue(IsInvalidProperty);
        set => SetValue(IsInvalidProperty, value);
    }

    // ---- イベント処理 -----------------------------------------------------

    private static void OnTextChanged(BindableObject bindable, object oldValue, object newValue)
    {
        var control = (DsTextField)bindable;
        if (control.EntryView.Text != (string)newValue)
        {
            control.EntryView.Text = (string)newValue;
        }
    }

    private void OnEntryTextChanged(object? sender, TextChangedEventArgs e)
    {
        // Entry 側の変更を BindableProperty へ反映(双方向)
        if (Text != e.NewTextValue)
        {
            Text = e.NewTextValue;
        }
    }

    private void OnEntryFocused(object? sender, FocusEventArgs e) => UpdateVisualState();

    private void OnEntryUnfocused(object? sender, FocusEventArgs e) => UpdateVisualState();

    protected override void OnPropertyChanged(string? propertyName = null)
    {
        base.OnPropertyChanged(propertyName);

        if (propertyName == IsEnabledProperty.PropertyName)
        {
            // IsEnabled を内側の Entry へ伝播し、見た目も更新する
            EntryView.IsEnabled = IsEnabled;
            UpdateVisualState();
        }
    }

    // ---- 見た目更新 -------------------------------------------------------

    private void UpdateMessages()
    {
        ErrorView.Text = ErrorText;
        HelperView.Text = HelperText;
        ErrorView.IsVisible = IsInvalid && !string.IsNullOrEmpty(ErrorText);
        HelperView.IsVisible = !IsInvalid && !string.IsNullOrEmpty(HelperText);
    }

    /// <summary>
    /// (IsEnabled, IsInvalid, focus, hover)から背景 / 枠線色 / 枠線幅 / フォーカスリングを更新する。
    /// すべてテーマ追従(SetAppTheme)で適用する。優先順位: disabled > invalid > focus > hover > 通常。
    /// </summary>
    private void UpdateVisualState()
    {
        // 背景色(有効=primary、無効=secondary)
        DsResourceLookup.ApplyThemeBrush(
            FieldBorder,
            Border.BackgroundProperty,
            IsEnabled ? "DsBrushBackgroundPrimary" : "DsBrushBackgroundSecondary");

        var focused = EntryView.IsFocused;

        // フォーカスリング(有効時のフォーカス中のみ)
        if (focused && IsEnabled)
        {
            DsResourceLookup.ApplyThemeBrush(RingBorder, Border.StrokeProperty, "DsBrushFocusRing");
        }
        else
        {
            DsResourceLookup.ClearBrush(RingBorder, Border.StrokeProperty);
        }

        // 入力文字色: 有効時は text.body、無効時は text.disabled(枠線・背景の非活性表現と揃える)。
        // TextInput.xaml の Ds.TextInput スタイルは text.body を既定値として設定しているが、
        // disabled になった際はここで text.disabled へ明示的に上書きし、有効へ戻った際に
        // text.body へ復帰させる。
        DsResourceLookup.ApplyThemeColor(
            EntryView,
            InputView.TextColorProperty,
            IsEnabled ? "DsColorTextBody" : "DsColorTextDisabled");

        if (!IsEnabled)
        {
            DsResourceLookup.ApplyThemeBrush(FieldBorder, Border.StrokeProperty, "DsBrushBorderDisabled");
            FieldBorder.StrokeThickness = 1;
        }
        else if (IsInvalid)
        {
            // エラー時は枠線 error / 2px(フォーカス有無に関わらず)
            DsResourceLookup.ApplyThemeBrush(FieldBorder, Border.StrokeProperty, "DsBrushStatusError");
            FieldBorder.StrokeThickness = 2;
        }
        else if (focused || _isHovered)
        {
            // focus / hover は枠線 focused / 1px
            DsResourceLookup.ApplyThemeBrush(FieldBorder, Border.StrokeProperty, "DsBrushBorderFocused");
            FieldBorder.StrokeThickness = 1;
        }
        else
        {
            DsResourceLookup.ApplyThemeBrush(FieldBorder, Border.StrokeProperty, "DsBrushBorderDefault");
            FieldBorder.StrokeThickness = 1;
        }
    }

    // ---- アクセシビリティ -------------------------------------------------

    private void UpdateSemantics()
    {
        var description = Label;
        if (IsInvalid && !string.IsNullOrEmpty(ErrorText))
        {
            description = string.IsNullOrEmpty(description) ? ErrorText : $"{description}、エラー: {ErrorText}";
        }

        if (!string.IsNullOrEmpty(description))
        {
            SemanticProperties.SetDescription(EntryView, description);
        }
    }
}
