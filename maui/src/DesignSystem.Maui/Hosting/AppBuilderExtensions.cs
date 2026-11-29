using Microsoft.Extensions.DependencyInjection;
using Microsoft.Maui;
using Microsoft.Maui.Controls;
using Microsoft.Maui.Controls.Hosting;
using Microsoft.Maui.Hosting;

namespace DesignSystem.Maui;

/// <summary>
/// デザインシステムの初期化 API。<c>builder.UseDesignSystem()</c> で、
/// トークン・ブラシ・スタイルをアプリのリソースへ登録し、フォント設定を行う。
/// </summary>
public static class AppBuilderExtensions
{
    // 二重登録防止用のセンチネルキー
    private const string SentinelKey = "__DesignSystemLoaded";

    /// <summary>
    /// デザインシステムを有効化する。フォント設定と、アプリ起動後の
    /// リソース辞書マージ(<see cref="DesignSystemResources"/>)を登録する。
    /// </summary>
    /// <remarks>
    /// このメソッドはアプリ(<see cref="Application"/>)生成前に呼ばれるため、
    /// <c>Application.Current</c> は null。リソースのマージは
    /// <see cref="IMauiInitializeService"/> でアプリ生成後に行う。
    /// </remarks>
    public static MauiAppBuilder UseDesignSystem(this MauiAppBuilder builder)
    {
        builder.ConfigureFonts(fonts =>
        {
            // NotoSansJP を実際に使う場合は .ttf を Resources/Fonts に同梱し、以下のように登録する:
            //   fonts.AddFont("NotoSansJP-Regular.ttf", "NotoSansJP");
            //   fonts.AddFont("NotoSansJP-Medium.ttf", "NotoSansJP-Medium");
            //   fonts.AddFont("NotoSansJP-Bold.ttf", "NotoSansJP-Bold");
            // 本ライブラリはネットワーク制限によりフォントファイルを同梱していない。
            // 論理名 "NotoSansJP" が未登録の環境では MAUI がシステム既定フォントへ
            // 自動フォールバックする(警告ログのみでクラッシュしない)。
        });

        // アプリ生成後にリソースをマージする初期化サービスを登録
        builder.Services.AddSingleton<IMauiInitializeService, DesignSystemInitializer>();
        return builder;
    }

    /// <summary>
    /// 指定リソース辞書へデザインシステムのリソースをマージする(冪等)。
    /// App.xaml のコードビハインドから明示的に呼ぶこともできる。
    /// </summary>
    public static void AddDesignSystemResources(ResourceDictionary target)
    {
        ArgumentNullException.ThrowIfNull(target);

        // すでに登録済みなら何もしない(UseDesignSystem と App.xaml の二重登録に対応)
        if (target.TryGetValue(SentinelKey, out _))
        {
            return;
        }

        target.MergedDictionaries.Add(new DesignSystemResources());
        target.Add(SentinelKey, true);
    }

    /// <summary>
    /// アプリ生成後にリソース辞書をマージする初期化サービス。
    /// <see cref="Application.Current"/> ではなく DI から <see cref="IApplication"/> を解決する。
    /// </summary>
    private sealed class DesignSystemInitializer : IMauiInitializeService
    {
        public void Initialize(IServiceProvider services)
        {
            if (services.GetService<IApplication>() is Application app)
            {
                app.Resources ??= new ResourceDictionary();
                AddDesignSystemResources(app.Resources);
            }
        }
    }
}
