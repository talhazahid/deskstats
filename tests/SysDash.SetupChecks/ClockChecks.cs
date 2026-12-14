using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Threading;
using SysDash.App;
using SysDash.Theming;
using SysDash.Widgets.Timezone;

internal static class ClockChecks
{
    public static int Run()
    {
        var settings = new TimezoneSettings();
        using var vm = new TimezoneViewModel(new ThreadMarshaller(Dispatcher.CurrentDispatcher), settings);
        if (vm.Zones.Count != 5 || vm.Zones[0].Time.Length != 5) return 1;
        settings.TimeZoneIds = Enumerable.Repeat("Asia/Karachi|Lahore|Pakistan|PK|PAK|Punjab", 21).ToList();
        settings.Use24Hour = false;
        settings.ShowSeconds = true;
        vm.NotifySettingsChanged();
        var zone = vm.Zones[0];
        Console.WriteLine($"{zone.Label} {zone.Time} {zone.Detail}");
        if (vm.Zones.Count != 20 || !zone.Detail.Contains("+05:00") ||
            !zone.Time.EndsWith("M") || zone.Time.Count(c => c == ':') != 2) return 2;
        var view = new TimezoneView { DataContext = vm };
        foreach (var frame in new[] { true, false })
        {
            CardAppearance.Apply(view, 1, frame);
            view.Measure(new Size(300, double.PositiveInfinity));
            view.Arrange(new Rect(view.DesiredSize));
            if (((SolidColorBrush)((Border)view.Content).Background).Color.A != 255 || view.ActualHeight > 460) return 3;
        }
        Console.WriteLine("Clock checks passed");
        return 0;
    }
}
