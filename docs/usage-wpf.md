# WPF での利用方法

WPF 向けの成果物は `wpf/src/DesignSystem.Wpf/` にクラスライブラリとして実装されています。
npm パッケージ同様、NuGet 配布は行っていません。プロジェクトを自分のソリューションへ
**コピー(または参照)**して利用してください。

## 1. コピーするファイル / フォルダ

`wpf/src/DesignSystem.Wpf/` フォルダ一式を自分のソリューション配下へコピーします
(`bin/` / `obj/` は成果物なのでコピー不要)。

```
DesignSystem.Wpf/
  DesignSystem.Wpf.csproj
  ThemeManager.cs
  Themes/
    Tokens.Colors.Primitive.xaml   自動生成。primitive色(Color + Brush)
    Tokens.Colors.Light.xaml       自動生成。semantic色(ライト)
    Tokens.Colors.Dark.xaml        自動生成。semantic色(ダーク)
    Tokens.Dimensions.xaml         自動生成。寸法
    Tokens.Typography.xaml        自動生成。書体
    Light.xaml                    手書き。ライトテーマの集約辞書(上記トークン + スタイルをマージ)
    Dark.xaml                     手書き。ダークテーマの集約辞書(Tokens.Colors.Dark を使う点のみ差分)
  Styles/
    Button.xaml                   Ds.Button.SolidFill / Ds.Button.Outline / Ds.Button.Text
    TextInput.xaml                Ds.TextInput / Ds.Label / Ds.HelperText / Ds.ErrorText
    Checkbox.xaml                 Ds.Checkbox
```

`Tokens.*.xaml` は "Do not edit directly" ヘッダ付きの自動生成ファイルです。値を変える場合は
リポジトリ側の `tokens/` を編集し `npm run build` で再生成してから、生成物一式をコピーし直してください
(`docs/tokens.md` 参照)。

このリポジトリでは `wpf/samples/DesignSystem.Wpf.Gallery` が `ProjectReference` で
`DesignSystem.Wpf.csproj` を参照する構成になっています。自分のプロジェクトでも同様に
`DesignSystem.Wpf.csproj` をソリューションに追加し `ProjectReference` する方法と、
ビルド済み DLL を直接参照する方法のどちらでも利用できます。

対象フレームワークは `net8.0-windows`(csproj のコメントに「targeting pack 解決に失敗した場合は
net10.0-windows に切替える」との記載あり)。`dotnet build wpf/DesignSystem.Wpf.sln` でビルド成功を
確認済みです。

## 2. App.xaml への MergedDictionaries 記述

初期テーマ(通常はライト)を `App.xaml` でマージします。`Themes/Light.xaml` は
primitive色・ライトのsemantic色・寸法・タイポグラフィ・全コンポーネントスタイルを1つに束ねた
集約辞書なので、これ1つを読み込むだけで使用可能になります。

```xml
<Application x:Class="YourApp.App"
             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
             StartupUri="MainWindow.xaml">
  <Application.Resources>
    <ResourceDictionary>
      <ResourceDictionary.MergedDictionaries>
        <!-- 初期テーマはライト。ThemeManager.Apply(DsTheme.Dark) で差し替える -->
        <ResourceDictionary Source="pack://application:,,,/DesignSystem.Wpf;component/Themes/Light.xaml"/>
      </ResourceDictionary.MergedDictionaries>
    </ResourceDictionary>
  </Application.Resources>
</Application>
```

(`wpf/samples/DesignSystem.Wpf.Gallery/App.xaml` に同じ記述の実例があります。)

## 3. 各スタイルキーの XAML 使用例

色は `DynamicResource`(テーマ追従)、寸法・書体は `StaticResource` で解決されるようスタイル側が
組まれています。利用側は `Style="{StaticResource キー名}"` を指定するだけです。

### Button

```xml
<Button Style="{StaticResource Ds.Button.SolidFill}" Content="送信する"/>
<Button Style="{StaticResource Ds.Button.Outline}" Content="キャンセル"/>
<Button Style="{StaticResource Ds.Button.Text}" Content="詳細を見る"/>

<!-- disabled は IsEnabled="False" -->
<Button Style="{StaticResource Ds.Button.SolidFill}" Content="送信する" IsEnabled="False"/>
```

### Text Input

```xml
<TextBlock Style="{StaticResource Ds.Label}" Text="氏名"/>
<TextBox Style="{StaticResource Ds.TextInput}" Text="山田 太郎"/>
<TextBlock Style="{StaticResource Ds.HelperText}" Text="姓名の間に全角スペースを入れてください。"/>
```

エラー状態は WPF 標準の `Validation`(`ValidationRules` + `Validation.HasError`)で表現します。
`Ds.TextInput` は `Validation.HasError=True` のとき自動的に枠線色を `color.status.error`・
幅2pxへ切り替えるトリガーを内蔵しているため、`ValidationRule` を設定するだけでエラー表示になります。

```xml
<TextBox Style="{StaticResource Ds.TextInput}">
  <TextBox.Text>
    <Binding Path="Email" UpdateSourceTrigger="PropertyChanged">
      <Binding.ValidationRules>
        <local:YourValidationRule ValidatesOnTargetUpdated="True"/>
      </Binding.ValidationRules>
    </Binding>
  </TextBox.Text>
</TextBox>
<TextBlock Style="{StaticResource Ds.ErrorText}" Text="メールアドレスの形式が正しくありません。"/>
```

### Checkbox

```xml
<CheckBox Style="{StaticResource Ds.Checkbox}" Content="未選択(通常 / hover / focus)"/>
<CheckBox Style="{StaticResource Ds.Checkbox}" IsChecked="True" Content="選択済み"/>
<CheckBox Style="{StaticResource Ds.Checkbox}" IsEnabled="False" Content="disabled(未選択)"/>
```

実装例は `wpf/samples/DesignSystem.Wpf.Gallery/MainWindow.xaml` に全バリアント・全状態が
揃っています。

## 4. ThemeManager でのテーマ切り替え

`DesignSystem.Wpf.ThemeManager.Apply(DsTheme.Light | DsTheme.Dark)` を呼ぶと、
`Application.Current.Resources.MergedDictionaries` 内の `Themes/Light.xaml` または
`Themes/Dark.xaml` を同じ位置(index)で差し替えます。色はすべて `DynamicResource` で
束縛されているため、呼び出し直後に画面全体へ即座に反映されます。

```csharp
// 例: ToggleButton の Checked/Unchecked から呼ぶ
private void ThemeToggle_Checked(object sender, RoutedEventArgs e)
    => ThemeManager.Apply(DsTheme.Dark);

private void ThemeToggle_Unchecked(object sender, RoutedEventArgs e)
    => ThemeManager.Apply(DsTheme.Light);
```

`ThemeManager.Current` で現在のテーマ(`DsTheme.Light` / `DsTheme.Dark`、既定は `Light`)を
取得できます。`Application.Current` が未初期化の状態で呼ぶと例外になるため、
必ずアプリ起動後(`App.xaml` 読み込み後)に呼び出してください。

## 5. Noto Sans JP を同梱したい場合

トークン `font.family.sans` は `"Noto Sans JP", "Yu Gothic UI", Meiryo, sans-serif` という
フォールバックチェーンで、本ライブラリはネットワーク制限のためフォントファイル自体を
同梱していません。未登録の環境では WPF が `Yu Gothic UI` 等へ自動フォールバックします。

Noto Sans JP を実際に同梱したい場合の一般的な手順は以下のとおりです。

1. Noto Sans JP の `.ttf` (または `.otf`) を入手する。
   Noto フォントは **SIL Open Font License (OFL) 1.1** で配布されています。
   フォントファイルを再配布する場合は OFL の条項に従い、ライセンス文書
   (`OFL.txt` 等)をフォントファイルと一緒に同梱してください。
2. 自分のプロジェクト(コピーした `DesignSystem.Wpf` プロジェクト、またはアプリ側プロジェクト)に
   `Fonts/` フォルダを作り、`.ttf` を配置する。`.csproj` で `Resource` としてビルドに含める
   (WPF では `.ttf` を `Resource` ビルドアクションでプロジェクトに含めるのが標準的な方法です)。
3. フォントを参照する `FontFamily` を、pack URI 形式でアプリ側から明示的に上書きする。
   例えば `App.xaml` で `Themes/Light.xaml` の後に、`DsFontFamilySans` を再定義した
   小さな ResourceDictionary を追加でマージします。

   ```xml
   <FontFamily x:Key="DsFontFamilySans">
     pack://application:,,,/YourApp;component/Fonts/#Noto Sans JP
   </FontFamily>
   ```

   (`Themes/Light.xaml` / `Dark.xaml` より後にマージすることで、`StaticResource` の解決順序上
   上書きされます。`StaticResource` は定義順が重要なため、必ずテーマ辞書より後に追加してください。)
4. 太字(bold)を使う `Ds.Button.*` では、Noto Sans JP の Bold ウェイトの `.ttf` も同様に追加し、
   WPF のフォントウェイトフォールバックに任せるか、別ファミリー名で明示的に用意してください。

> 本リポジトリのコードは Noto Sans JP のファイル自体を含んでいません。上記手順は WPF の
> 一般的なフォント同梱方法に基づく案内であり、リポジトリ内に実装済みの仕組みではありません。
