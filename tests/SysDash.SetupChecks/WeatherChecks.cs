using System.IO;
using System.Windows;
using System.Windows.Threading;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using SysDash.App;
using SysDash.Theming;
using SysDash.Widgets.Weather;

internal static class WeatherChecks
{
    internal static int Run(string output, bool night = true)
    {
        using var vm = new WeatherViewModel(new ThreadMarshaller(Dispatcher.CurrentDispatcher),
            new WeatherSettings { LocationName = "Karachi", ShowHourly = false });
        vm.ApplyDaily(new WeatherDaily {
            Time = Enumerable.Range(0, 8).Select(i => new DateTime(2026,12,14).AddDays(i).ToString("yyyy-MM-dd")).ToList(),
            WeatherCode = [0, 1, 2, 3, 61, 2, 0],
            TemperatureMax = [26,27,28,26,24,26,27], TemperatureMin = [15,16,17,16,16,17,16]
        });
        if (vm.Days.Count != 7 || vm.Days[0].Day != "Mon" || vm.Days[6].Day != "Sun") return 1;
        var epoch = new DateTime(2000,1,6,18,14,0,DateTimeKind.Utc);
        if (WeatherSymbol.Create(0,true,epoch).Phase != 0 ||
            Math.Abs(WeatherSymbol.Create(0,true,epoch.AddDays(14.765)).Phase - .5) > .001 ||
            WeatherSymbol.Create(0,false,epoch).Night) return 2;
        var phases = new System.Windows.Controls.StackPanel {
            Orientation = System.Windows.Controls.Orientation.Horizontal,
            Background = new SolidColorBrush(Color.FromRgb(38,39,44))
        };
        foreach (var phase in new[] { .05, .15, .25, .38, .50, .65, .75, .90 })
            phases.Children.Add(new WeatherIcon { Width = 80, Height = 80, Symbol = new WeatherSymbol(0,true,phase) });
        phases.Measure(new Size(640,80));
        phases.Arrange(new Rect(0,0,640,80));
        var strip = new RenderTargetBitmap(1280,160,192,192,PixelFormats.Pbgra32);
        strip.Render(phases);
        var png = new PngBitmapEncoder();
        png.Frames.Add(BitmapFrame.Create(strip));
        using (var outputFile = File.Create(Path.Combine(output,"moon-phases.png"))) png.Save(outputFile);
        var icons = new System.Windows.Controls.Primitives.UniformGrid { Rows = 2, Columns = 8, Background = phases.Background };
        foreach (bool isNight in new[] { false, true })
        {
            var clear = new WeatherSymbol(0,isNight,.16);
            foreach (var icon in new[] { clear, clear.WithAtmosphere(35,false), clear.WithAtmosphere(10,true),
                new WeatherSymbol(2,isNight,.16), new WeatherSymbol(3,isNight,.16), new WeatherSymbol(45,isNight,.16),
                new WeatherSymbol(61,isNight,.16), new WeatherSymbol(95,isNight,.16) })
                icons.Children.Add(new WeatherIcon { Symbol = icon, Width = 70, Height = 70 });
        }
        icons.Measure(new Size(640,160));
        icons.Arrange(new Rect(0,0,640,160));
        var sample = new RenderTargetBitmap(960,240,144,144,PixelFormats.Pbgra32);
        sample.Render(icons);
        var grid = new PngBitmapEncoder();
        grid.Frames.Add(BitmapFrame.Create(sample));
        using (var fileOut = File.Create(Path.Combine(output,"conditions.png"))) grid.Save(fileOut);
        if (new WeatherSymbol(61).WithAtmosphere(40,true).Label != "Rain" ||
            !new WeatherSymbol(2).WithAtmosphere(31,false).Windy ||
            !new WeatherSymbol(0).WithAtmosphere(null,true).Dusty) return 3;
        var view = new WeatherView { DataContext = new {
            vm.Days, vm.ShowDays, vm.ShowHourly, vm.LocationText, HasData = true,
            Symbol = WeatherSymbol.Create(0,night,new DateTime(2026,12,14,15,0,0,DateTimeKind.Utc)),
            TempText = "23.7°", ConditionText = "Clear", HumidityText = "32%", RainChanceText = "0%",
            WindText = "5 km/h ↑", AirText = "48 · Good", DewPointText = "6.2°", VisibilityText = "21 km",
            FeelsLikeText = "22.0°", UvText = "0", UpdatedText = night ? "Updated 20:00" : "Updated 12:00"
        }};
        CardAppearance.Apply(view,1,false);
        view.Measure(new Size(344,double.PositiveInfinity));
        view.Arrange(new Rect(0,0,344,view.DesiredSize.Height));
        view.UpdateLayout();
        Dispatcher.CurrentDispatcher.Invoke(() => {}, DispatcherPriority.Render);
        var image = new RenderTargetBitmap(688,(int)Math.Ceiling(view.ActualHeight*2),192,192,PixelFormats.Pbgra32);
        image.Render(view);
        var encoder = new PngBitmapEncoder();
        encoder.Frames.Add(BitmapFrame.Create(image));
        using var file = File.Create(Path.Combine(output,night ? "weather.png" : "sun-preview.png"));
        encoder.Save(file);
        Console.WriteLine("Weather checks passed");
        return 0;
    }
}
