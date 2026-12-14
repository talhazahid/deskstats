using System.Windows;
using System.Windows.Media;
using System.Windows.Media.Imaging;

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
    private static readonly Lazy<BitmapSource> SolarDisk = new(RenderSun);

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

        bool air = symbol.Dusty || symbol.Windy;
        bool fog = code is 45 or 48;
        bool clear = code == 0 && !air;
        if (clear || code <= 2 || air || fog || symbol.Night)
        {
            if (!clear)
            {
                dc.PushTransform(new TranslateTransform(air || fog ? 13 : 19, 0));
                dc.PushTransform(new ScaleTransform(.68, .68));
            }
            if (symbol.Night) Moon(dc, symbol.Phase);
            else Sun(dc);
            if (!clear) { dc.Pop(); dc.Pop(); }
        }
        if (code != 0 && !fog)
        {
            double scale = air ? .63 : code == 1 ? .72 : code == 2 ? .9 : 1;
            dc.PushTransform(new TranslateTransform(0, air ? 15 : code <= 2 ? 56 - 45*scale : code == 3 ? 5 : -2));
            dc.PushTransform(new ScaleTransform(scale,scale));
            var top = symbol.Night ? Color.FromRgb(170,189,216) : Colors.White;
            var bottom = symbol.Night ? Color.FromRgb(74,91,124) : Silver;
            dc.DrawGeometry(new LinearGradientBrush(top, bottom, 90), null, Cloud);
            dc.Pop();
            dc.Pop();
        }
        if (air || fog) Atmosphere(dc, symbol);
        var blue = new Pen(Brushes.DeepSkyBlue, 4) { StartLineCap = PenLineCap.Round, EndLineCap = PenLineCap.Round };
        if (code >= 95) dc.DrawGeometry(Brushes.Gold, null, Lightning);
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

    private static readonly Geometry Breeze = Geometry.Parse(
        "M6 36 H35 C45 36 45 24 36 26 M2 44 H51 C63 44 63 29 53 32 M13 52 H39 C48 52 47 62 39 60");

    private static void Atmosphere(DrawingContext dc, WeatherSymbol symbol)
    {
        var color = symbol.Dusty ? Color.FromRgb(246,186,98) :
            symbol.Windy ? Color.FromRgb(101,193,255) : Silver;
        var brush = new SolidColorBrush(color);
        var pen = new Pen(brush, 3.6) { StartLineCap = PenLineCap.Round, EndLineCap = PenLineCap.Round };
        if (symbol.Windy)
        {
            dc.DrawGeometry(null,pen,Breeze);
            return;
        }
        dc.DrawEllipse(new RadialGradientBrush(Color.FromArgb(165,color.R,color.G,color.B),
            Color.FromArgb(0,color.R,color.G,color.B)),null,new(32,42),32,21);
        dc.DrawLine(pen,new(7,36),new(46,36));
        dc.DrawLine(pen,new(17,45),new(58,45));
        dc.DrawLine(pen,new(6,54),new(39,54));
        if (symbol.Dusty)
        {
            dc.DrawEllipse(brush,null,new(54,34),2.6,2.6);
            dc.DrawEllipse(brush,null,new(8,44),2,2);
            dc.DrawEllipse(brush,null,new(48,55),2,2);
            dc.DrawEllipse(brush,null,new(56,52),1.5,1.5);
        }
    }

    private static void Sun(DrawingContext dc)
        => dc.DrawImage(SolarDisk.Value, new Rect(0, 0, 64, 64));

    // Map the intensity of the embedded SDO 304 Å observation to a yellow palette.
    // The visible limb in this frame is 207 pixels from the center.
    private static BitmapSource RenderSun()
    {
        using var stream = typeof(WeatherIcon).Assembly.GetManifestResourceStream("Weather.SolarMap")!;
        var frame = BitmapFrame.Create(stream, BitmapCreateOptions.None, BitmapCacheOption.OnLoad);
        var photo = new FormatConvertedBitmap(frame, PixelFormats.Bgra32, null, 0);
        int size = photo.PixelWidth;
        var pixels = new byte[size * size * 4];
        photo.CopyPixels(pixels, size * 4, 0);
        for (int i = 0; i < size * size; i++)
        {
            double x = i % size + .5 - size / 2.0, y = i / size + .5 - size / 2.0;
            double r = Math.Sqrt(x*x + y*y) / 207;
            int n = i * 4;
            double light = Math.Clamp((pixels[n+2] + .65*pixels[n+1] - 85) / 177, 0, 1);
            double glow = Math.Max(0, 1 - (r - 1) / .21);
            double alpha = r <= 1 ? 1 : Math.Min(1, glow * glow * (.52 + light));
            double value = Math.Clamp(light + .15 * (1 - r*r), 0, 1);
            pixels[n] = (byte)(alpha * (8 + 178 * value * value));
            pixels[n+1] = (byte)(alpha * (162 + 92 * Math.Sqrt(value)));
            pixels[n+2] = (byte)(alpha * 255);
            pixels[n+3] = (byte)(alpha * 255);
        }
        var result = BitmapSource.Create(size, size, 96, 96, PixelFormats.Pbgra32, null, pixels, size * 4);
        result.Freeze();
        return result;
    }

    // Project the LRO equirectangular map onto the visible hemisphere once.
    private const int Size = 216;
    private static readonly Lazy<double[]> Albedo = new(ProjectMap);
    private BitmapSource? _moon;
    private double _phase = -1;

    private static double[] ProjectMap()
    {
        using var source = typeof(WeatherIcon).Assembly.GetManifestResourceStream("Weather.LunarMap")!;
        var photo = BitmapFrame.Create(source, BitmapCreateOptions.None, BitmapCacheOption.OnLoad);
        var gray = new FormatConvertedBitmap(photo, PixelFormats.Gray8, null, 0);
        int w = gray.PixelWidth, h = gray.PixelHeight;
        var map = new byte[w * h];
        gray.CopyPixels(map, w, 0);
        var values = new double[Size * Size];
        double sum = 0;
        int count = 0;
        for (int i = 0; i < values.Length; i++)
        {
            double x = Coordinate(i % Size), y = Coordinate(i / Size);
            if (x*x + y*y >= 1) continue;
            double z = Math.Sqrt(1 - x*x - y*y);
            int u = (int)(w * (.5 + Math.Atan2(x, z) / Math.Tau));
            int v = (int)(h * (.5 + Math.Asin(y) / Math.PI));
            values[i] = map[v*w + u];
            sum += values[i];
            count++;
        }
        double mean = Math.Max(1, sum / count);
        for (int i = 0; i < values.Length; i++)
            values[i] = Math.Clamp(1 + 1.65 * (values[i] / mean - 1), .25, 1.4);
        return values;
    }

    private static double Coordinate(int n) => (2.0 * n + 1) / Size - 1;

    private void Moon(DrawingContext dc, double phase)
    {
        if (_moon == null || _phase != phase)
        {
            var pixels = new byte[Size * Size * 4];
            double sx = Math.Sin(Math.Tau * phase), sz = -Math.Cos(Math.Tau * phase);
            var terrain = Albedo.Value;
            for (int i = 0; i < terrain.Length; i++)
            {
                double x = Coordinate(i % Size), y = Coordinate(i / Size);
                if (x*x + y*y >= 1) continue;
                double z = Math.Sqrt(1 - x*x - y*y);
                double sunlight = Math.Max(0, x*sx + z*sz);
                // A little earthshine reveals the lunar seas on the unlit side.
                double brightness = (27 + 186 * Math.Pow(sunlight, .38)) * terrain[i] * (.72 + .28*z);
                pixels[4*i] = (byte)Math.Min(255, brightness * 1.04 + 5);
                pixels[4*i+1] = (byte)Math.Min(255, brightness + 2);
                pixels[4*i+2] = (byte)Math.Min(255, brightness * .98);
                pixels[4*i+3] = 255;
            }
            _moon = BitmapSource.Create(Size, Size, 96, 96, PixelFormats.Bgra32, null, pixels, Size * 4);
            _moon.Freeze();
            _phase = phase;
        }
        dc.DrawImage(_moon, new Rect(2,2,60,60));
    }
}
