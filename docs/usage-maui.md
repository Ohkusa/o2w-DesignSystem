# .NET MAUI での利用方法

> **注意(未検証)**: このリポジトリの開発環境には .NET MAUI ワークロードが導入されておらず、
> `maui/src/DesignSystem.Maui` および `maui/samples/DesignSystem.Maui.Gallery` は
> **`dotnet build` によるビルド確認ができていません**。WPF 側(`dotnet build wpf/DesignSystem.Wpf.sln`)
> は成功を確認済みですが、MAUI 側はソースコードレベルの実装のみで、コンパイル・実行時の
> 検証は未実施です。利用前に必ず以下の手順でワークロードを導入し、ビルドを確認してください。

```bash
# MAUI ワークロードの導入(未導入の場合)
dotnet workload install maui

# 導入後、ソリューションのビルドで検証する
dotnet build maui/DesignSystem.Maui.sln
```

`maui/src/DesignSystem.Maui/DesignSystem.Maui.csproj` の対象フレームワークは
`net10.0-android` / `net10.0-ios` / `net10.0-maccatalyst` に加え、Windows 上でビルドする場合のみ
`net10.0-windows10.0.19041.0` が追加されます(WPF 側の `net8.0-windows` とは異なるフレームワークです)。

## 1. コピーするファイル / フォルダ

`maui/src/DesignSystem.Maui/` フォルダ一式を自分のソリューションへコピー(または `ProjectReference`)します。

```
DesignSystem.Maui/
  DesignSystem.Maui.csproj
  Hosting/
    AppBuilderExtensions.cs        UseDesignSystem() 拡張メソッド
  Internal/
    DsResourceLookup.cs            テーマ追従の内部ヘルパー(カスタムコントロールが使用)
  Controls/
    DsCheckBox.xaml(.cs)           カスタムチェックボックス
    DsTextField.xaml(.cs)          カスタムテキスト入力
  Resources/Tokens/
    Tokens.Colors.xaml             自動生成。primitive色 + semantic色(Light/Darkサフィックス付きで同居)
    Tokens.Dimensions.xaml         自動生成。寸法
    Tokens.Typography.xaml         自動生成。書体
  Styles/
    Brushes.xaml                   Color→SolidColorBrush 変換(Ds Brush*)
    Typography.xaml                Ds.Text.Body / Ds.Text.Heading
    Button.xaml                    Ds.Button.SolidFill / Outline / Text(VisualStateManager)
    TextInput.xaml                 Ds.TextInput / Ds.Label / Ds.HelperText / Ds.ErrorText
    DesignSystemResources.xaml(.cs) 上記すべてを束ねる公開 ResourceDictionary
```

`Tokens.*.xaml` は "Do not edit directly" ヘッダ付きの自動生成物です。値の変更は
リポジトリ側の `tokens/` を編集して `npm run build` で再生成してください(`docs/tokens.md` 参照)。

このリポジトリの `maui/samples/DesignSystem.Maui.Gallery` は `ProjectReference` で
`DesignSystem.Maui.csproj` を参照しています。

## 2. `UseDesignSystem()` の使い方

`MauiProgram.cs` の `MauiAppBuilder` に対して `UseDesignSystem()` を呼ぶだけで、
フォント設定とトークン/ブラシ/スタイルのリソース登録(`DesignSystemResources` のマージ)が
有効になります。

```csharp
using DesignSystem.Maui;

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
```

`UseDesignSystem()` は `Application` 生成前(`Application.Current` が `null` の段階)に呼ばれるため、
リソースの実際のマージはアプリ起動後に動く `IMauiInitializeService` 経由で行われます
(`AppBuilderExtensions.cs` 参照)。二重登録防止のセンチネルキーを持つため、
`App.xaml` の `MergedDictionaries` へ `DesignSystemResources` を直接追加していても
安全に共存します(`AddDesignSystemResources` は冪等)。

## 3. `DsCheckBox` / `DsTextField` の使用例

標準の `CheckBox` / `Entry` ではテンプレートの制約により Web 版と同一の見た目を再現できないため、
`ContentView` 派生のカスタムコントロールとして提供しています。
`xmlns:controls="clr-namespace:DesignSystem.Maui.Controls;assembly=DesignSystem.Maui"` を
宣言して使用します。

### DsTextField

```xml
<!-- 通常 -->
<controls:DsTextField
    Label="お名前"
    Placeholder="山田太郎"
    HelperText="フルネームを入力してください" />

<!-- エラー: IsInvalid="True" で枠線が error色・幅2pxになり、ErrorText が表示される -->
<controls:DsTextField
    Label="メールアドレス"
    Placeholder="example@example.com"
    IsInvalid="True"
    ErrorText="必須項目です" />

<!-- disabled -->
<controls:DsTextField
    Label="無効な項目"
    Placeholder="入力できません"
    IsEnabled="False" />
```

`Text` は双方向バインド可能な `BindableProperty` です。`HelperText` は `IsInvalid="False"` の
ときのみ、`ErrorText` は `IsInvalid="True"` のときのみ表示されます(両方同時表示にはなりません)。

### DsCheckBox

```xml
<controls:DsCheckBox Text="利用規約に同意する" />
<controls:DsCheckBox Text="メール通知を受け取る" IsChecked="True" />
<controls:DsCheckBox Text="無効な選択肢" IsEnabled="False" />
<controls:DsCheckBox Text="無効(選択済み)" IsEnabled="False" IsChecked="True" />
```

`IsChecked` は双方向バインド可能で、`CheckedChanged` イベントも公開されています。

### 標準 Button

`Button` は標準コントロールのままスタイルキーを指定するだけで利用できます。

```xml
<Button Text="送信する" Style="{StaticResource Ds.Button.SolidFill}" />
<Button Text="送信する" Style="{StaticResource Ds.Button.Outline}" IsEnabled="False" />
<Button Text="送信する" Style="{StaticResource Ds.Button.Text}" />
```

実装例は `maui/samples/DesignSystem.Maui.Gallery/MainPage.xaml` に3コンポーネント全バリアント・
状態が揃っています。

## 4. `AppThemeBinding` / `UserAppTheme` でのテーマ切り替え

セマンティック色は `Tokens.Colors.xaml` に `DsColorTextBodyLight` / `DsColorTextBodyDark` のように
Light/Dark サフィックス付きの2キーとして生成されます(`build/build.mjs` の `buildMauiResources`)。
XAML から静的に使う場合は `AppThemeBinding` でこの2キーを束ねます。

```xml
<ContentPage
    BackgroundColor="{AppThemeBinding
        Light={StaticResource DsColorBackgroundPrimaryLight},
        Dark={StaticResource DsColorBackgroundPrimaryDark}}">
```

`Ds.Button.*` スタイルの `VisualStateManager` も同様に、各 `VisualState` の `Setter` で
`AppThemeBinding` を使ってライト/ダークの色を切り替えています。

コードビハインドからテーマを明示的に切り替えるには `Application.Current.UserAppTheme` を設定します。

```csharp
private void OnThemeSwitchToggled(object? sender, ToggledEventArgs e)
{
    if (Application.Current is null) return;
    Application.Current.UserAppTheme = e.Value ? AppTheme.Dark : AppTheme.Light;
}
```

`DsCheckBox` / `DsTextField` はカスタムコントロールのため `AppThemeBinding` を XAML 上では使わず、
`DsResourceLookup.ApplyThemeBrush` / `ApplyThemeColor`(内部で `SetAppTheme` / `SetAppThemeColor` を
呼ぶ)経由でコードビハインドから同じ Light/Dark 2キーを解決しています。したがって
`UserAppTheme` を切り替えるだけで、標準コントロールとカスタムコントロールの両方が追従します。

## 5. フォント登録手順(Noto Sans JP)

トークン `font.family.sans`(`"Noto Sans JP", "Yu Gothic UI", Meiryo, sans-serif"`)は、
MAUI 向け出力では先頭要素から空白を除いた論理名 `"NotoSansJP"` の文字列リソースとして
生成されます(`build/formats/maui-xaml.mjs` の `toMauiFontAlias`)。本ライブラリはネットワーク制限に
より `.ttf` ファイル自体は同梱していないため、未登録の環境では MAUI がシステム既定フォントへ
自動的にフォールバックします(警告ログのみで、クラッシュはしません)。

実際に Noto Sans JP を使う場合の登録手順は `maui/src/DesignSystem.Maui/Hosting/AppBuilderExtensions.cs`
のコメントに明記されています。

1. Noto Sans JP の `.ttf` ファイル(Regular / Medium / Bold 等、必要なウェイト分)を入手する。
   Noto フォントは **SIL Open Font License (OFL) 1.1** で配布されているため、再配布する場合は
   OFL のライセンス文書をフォントファイルと一緒に同梱してください。
2. 消費側アプリの `Resources/Fonts/` に `.ttf` を配置する(MAUI SDK の既定グロブで自動的に
   `MauiFont` として扱われます)。
3. 消費側アプリの `MauiProgram.cs` で、`UseDesignSystem()` とは別に `ConfigureFonts` を呼び、
   論理名 `"NotoSansJP"` としてフォントを登録する。

   ```csharp
   var builder = MauiApp.CreateBuilder();
   builder
       .UseMauiApp<App>()
       .UseDesignSystem()
       .ConfigureFonts(fonts =>
       {
           fonts.AddFont("NotoSansJP-Regular.ttf", "NotoSansJP");
           fonts.AddFont("NotoSansJP-Medium.ttf", "NotoSansJP-Medium");
           fonts.AddFont("NotoSansJP-Bold.ttf", "NotoSansJP-Bold");
       });
   ```

   ライブラリ側の `UseDesignSystem()` 自体は空の `ConfigureFonts` 呼び出しのみを行っており
   (フォントファイルを持たないため)、実フォントの登録は消費側アプリの責務です。
4. `Ds.Label`(14px/medium 相当)は MAUI の `FontAttributes` が `Bold` の有無しか表現できないため、
   medium ウェイトを厳密に再現したい場合は `NotoSansJP-Medium` を別名registerした上で、
   そのスタイルを上書きする(`Styles/TextInput.xaml` のコメント参照)。

## 6. 既知の制限

このリポジトリの開発環境には .NET MAUI ワークロードが導入されておらず、MAUI 側は
`dotnet build` によるビルド確認ができていません(冒頭の注意を参照)。以下はソースコード
レベルの実装から判明している既知の制限です。実機・実ビルド環境での追加検証を推奨します。

### ラベルのフォントウェイト(500 → 400 表示)

`Ds.Label`(14px/medium(500)相当、`docs/component-spec.md` の「2.1 ラベル」参照)は、
MAUI の `FontAttributes` が `None`/`Bold`/`Italic` の組み合わせしか表現できないため、
`NotoSansJP-Medium` を別名フォントとして `ConfigureFonts` に登録しない限り、
regular(400)相当の太さで表示されます。500 相当の太さが必要な場合は、本書「5. フォント登録手順」
の手順3のとおり `NotoSansJP-Medium` を登録したうえで、`Ds.Label` の `FontFamily` を
その別名で上書きしてください(`maui/src/DesignSystem.Maui/Styles/TextInput.xaml` の
`Ds.Label` スタイル定義のコメントも参照)。

### Buttonのフォーカス表示

`Styles/Button.xaml` は `Focused` 状態で本体の枠線を黄色・2pxに変えます。
Web / WPF仕様の本体外側の2pxオフセットリングとは異なり、Webの `:focus-visible` と
同じ表示条件も再現していません。実機での表示・操作確認は未実施です。

### `DsCheckBox` のキーボード操作制限

`DsCheckBox`(`maui/src/DesignSystem.Maui/Controls/DsCheckBox.xaml(.cs)`)は標準 `CheckBox` の
テンプレートでは Web 版と同一の見た目を再現できないため、`ContentView` 派生の自前描画
コントロールとして実装しています。`IsTabStop = true` / `TabIndex = 0` の設定と、タップ時の
`Focus()` 呼び出し(`TapGestureRecognizer` と併存)により、キーボードフォーカス到達に向けた
布石は入れていますが、以下は MAUI ワークロード未導入のため実機で検証できていません。

- Tab キーによる実際のフォーカス到達可否(プラットフォーム依存)
- Space キーによるチェック状態のトグル(MAUI の `ContentView` には標準 CheckBox のような
  クロスプラットフォームのキー入力ハンドリングが無いため、現時点では未実装)

チェック状態の変更はタップ操作時に `SemanticScreenReader.Announce` で読み上げ通知し、
`SemanticProperties.Description` にもラベルと状態を連動させていますが、これはスクリーン
リーダー利用時の補助であり、キーボードのみでの操作(Tab到達・Spaceトグル)を保証する
ものではありません。

完全なキーボード操作が必須の要件がある場合は、実機での検証を行ったうえで、必要に応じて
見た目は非準拠となりますが標準 `CheckBox`(`Microsoft.Maui.Controls.CheckBox` + `Label`)を
代替として使うことを検討してください。標準 `CheckBox` はプラットフォームのネイティブな
アクセシビリティ・キーボード操作をそのまま享受できます。

### ビルド未検証全般

`maui/src/DesignSystem.Maui` および `maui/samples/DesignSystem.Maui.Gallery` は本リポジトリの
環境で `dotnet build` による検証ができていません。導入・利用前に必ず本書冒頭の手順で
ワークロードを導入し、ビルドを確認してください。
