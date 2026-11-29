using Microsoft.Maui.Controls;

namespace DesignSystem.Maui;

/// <summary>
/// デザインシステムの全リソース(トークン + ブラシ + スタイル)をまとめた ResourceDictionary。
/// App.xaml の MergedDictionaries に直接追加するか、UseDesignSystem() 経由で登録する。
/// </summary>
public partial class DesignSystemResources : ResourceDictionary
{
    public DesignSystemResources()
    {
        InitializeComponent();
    }
}
