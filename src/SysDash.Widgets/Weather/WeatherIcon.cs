using System.Windows;
using System.Windows.Media;

namespace SysDash.Widgets.Weather;

public sealed class WeatherIcon : FrameworkElement
{
    public static readonly DependencyProperty SymbolProperty = DependencyProperty.Register(
        nameof(Symbol), typeof(WeatherSymbol), typeof(WeatherIcon),
        new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender));

    public WeatherSymbol? Symbol
    {
        get => (WeatherSymbol?)GetValue(SymbolProperty);
        set => SetValue(SymbolProperty, value);
    }

    private static readonly Geometry Cloud = Geometry.Parse(
        "M13 45 A10 10 0 0 1 14 25 A15 15 0 0 1 43 23 A11 11 0 1 1 48 45 Z");
    private static readonly Geometry Lightning = Geometry.Parse("M32 36 L23 51 H31 L28 63 L43 45 H35 L40 36 Z");
    private static readonly Color Silver = Color.FromRgb(193, 211, 232);
    private static readonly Color Gold = Color.FromRgb(255, 177, 33);

    protected override void OnRender(DrawingContext dc)
    {
        if (Symbol is not { } symbol) return;
        dc.PushTransform(new ScaleTransform(ActualWidth / 64, ActualHeight / 64));
        var code = symbol.Code;
        if (code == null)
        {
            dc.DrawLine(new Pen(new SolidColorBrush(Silver), 4), new(21,32), new(43,32));
            dc.Pop();
            return;
        }

        if (code <= 2 || (symbol.Night && ActualWidth >= 40))
        {
            if (code != 0)
            {
                dc.PushTransform(new TranslateTransform(20, 0));
                dc.PushTransform(new ScaleTransform(.68, .68));
            }
            if (symbol.Night) Moon(dc, symbol.Phase);
            else Sun(dc);
            if (code != 0) { dc.Pop(); dc.Pop(); }
        }
        if (code != 0)
        {
            dc.PushTransform(new TranslateTransform(0, code <= 2 ? 13 : code == 3 ? 5 : -2));
            dc.DrawGeometry(new LinearGradientBrush(Colors.White, Silver, 90),
                new Pen(new SolidColorBrush(Color.FromRgb(137,165,199)), 1.6), Cloud);
            dc.Pop();
        }
        var blue = new Pen(Brushes.DeepSkyBlue, 4) { StartLineCap = PenLineCap.Round, EndLineCap = PenLineCap.Round };
        if (code >= 95) dc.DrawGeometry(Brushes.Gold, null, Lightning);
        else if (code is 45 or 48)
        {
            var mist = new Pen(new SolidColorBrush(Silver), 4);
            dc.DrawLine(mist, new(8,50), new(48,50));
            dc.DrawLine(mist, new(16,58), new(56,58));
        }
        else if (code is >= 71 and <= 77 or 85 or 86)
        {
            foreach (int x in new[] { 16,32,48 })
                dc.DrawEllipse(Brushes.LightSkyBlue,null,new(x,x == 32 ? 58 : 51),4,4);
        }
        else if (code >= 51)
        {
            foreach (int x in new[] { 19,33,47 })
                dc.DrawLine(blue,new(x,48),new(x-4,code < 60 ? 54 : 59));
        }
        dc.Pop();
    }

    private static void Sun(DrawingContext dc)
    {
        var pen = new Pen(new SolidColorBrush(Gold), 4) { StartLineCap = PenLineCap.Round, EndLineCap = PenLineCap.Round };
        for (int i = 0; i < 8; ++i)
        {
            dc.PushTransform(new RotateTransform(i * 45,32,32));
            dc.DrawLine(pen,new(32,3),new(32,9));
            dc.Pop();
        }
        dc.DrawEllipse(new RadialGradientBrush(Colors.LemonChiffon,Gold),null,new(32,32),18,18);
    }

    private static void Moon(DrawingContext dc, double phase)
    {
        var disk = new EllipseGeometry(new Point(32,32),29,29);
        dc.DrawGeometry(new RadialGradientBrush(Color.FromRgb(48,54,67), Colors.Black),null,disk);
        // Project the terminator as a half ellipse, switching sides after full moon.
        double side = phase < .5 ? 1 : -1;
        double cos = Math.Cos(phase * Math.Tau);
        var lit = new StreamGeometry();
        using (var path = lit.Open())
        {
            path.BeginFigure(new Point(32,3),true,true);
            for (int i = 0; i <= 64; i++)
            {
                double angle = Math.PI * i / 64;
                path.LineTo(new(32 + side*29*Math.Sin(angle),32 - 29*Math.Cos(angle)),false,false);
            }
            for (int i = 64; i >= 0; i--)
            {
                double angle = Math.PI * i / 64;
                path.LineTo(new(32 + side*29*cos*Math.Sin(angle),32 - 29*Math.Cos(angle)),false,false);
            }
        }
        dc.DrawGeometry(new RadialGradientBrush(Colors.White,Silver),null,lit);
        dc.PushClip(disk);
        var shade = new SolidColorBrush(Color.FromArgb(54,65,78,99));
        var rim = new Pen(new SolidColorBrush(Color.FromArgb(36,230,240,255)), .7);
        foreach (var (x,y,r) in new[] { (18,21,6),(26,16,3),(46,18,5),(47,29,4),(39,24,3),(15,38,4),(33,47,5),(48,44,2),(21,44,2),(52,37,2),(32,33,2) })
            dc.DrawEllipse(shade,rim,new(x,y),r,r*.91);
        dc.Pop();
        dc.DrawGeometry(null,new Pen(new SolidColorBrush(Color.FromArgb(140,162,178,198)),1.4),disk);
    }
}
