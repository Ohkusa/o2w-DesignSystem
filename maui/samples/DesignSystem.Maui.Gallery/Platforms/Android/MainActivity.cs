using Android.App;
using Android.Content.PM;
using Android.OS;

namespace DesignSystem.Maui.Gallery;

// アプリ起動時のメインアクティビティ(標準 MAUI テンプレートと同一構成)
[Activity(Theme = "@style/Maui.SplashTheme", MainLauncher = true, ConfigurationChanges = ConfigChanges.ScreenSize | ConfigChanges.Orientation | ConfigChanges.UiMode | ConfigChanges.ScreenLayout | ConfigChanges.SmallestScreenSize | ConfigChanges.Density)]
public class MainActivity : MauiAppCompatActivity
{
}
