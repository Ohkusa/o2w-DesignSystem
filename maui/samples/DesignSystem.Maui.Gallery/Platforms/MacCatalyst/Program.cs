using ObjCRuntime;
using UIKit;

namespace DesignSystem.Maui.Gallery;

// MacCatalyst のエントリポイント。UIApplication.Main から AppDelegate を起動する。
public class Program
{
    static void Main(string[] args)
    {
        UIApplication.Main(args, null, typeof(AppDelegate));
    }
}
