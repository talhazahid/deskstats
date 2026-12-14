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
            var expected = (SolidColorBrush)view.Resources[frame ? CardAppearance.CardBackgroundKey : CardAppearance.SectionBackgroundKey];
            if (((SolidColorBrush)((Border)view.Content).Background).Color != expected.Color || expected.Color.A < 230 || view.ActualHeight > 460) return 3;
        }
        var pickerType = typeof(ThreadMarshaller).Assembly.GetType("SysDash.App.ClockPicker", true)!;
        var picker = (UserControl)Activator.CreateInstance(pickerType, new List<string> { "UTC" })!;
        var panel = (StackPanel)picker.Content;
        var bar = (DockPanel)panel.Children[1];
        var input = (TextBox)bar.Children[1];
        var add = (Button)bar.Children[0];
        var entries = (List<string>)pickerType.GetProperty("Entries")!.GetValue(picker)!;
        var dropdown = (Border)panel.Children[2];
        input.Text = "India";
        if (dropdown.Visibility != Visibility.Visible) return 8;
        var results = (StackPanel)((ScrollViewer)((StackPanel)dropdown.Child).Children[1]).Content;
        var first = (Button)results.Children[0];
        if (TimezoneSettings.Label((string)first.Tag) != "India") return 9;
        first.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        if (dropdown.Visibility != Visibility.Collapsed || !add.IsEnabled) return 10;
        input.Clear();
        foreach (var name in new[] { "Lahore", "Pakistan", "London", "Tokyo", "Sydney", "Dubai", "New York", "Paris", "Berlin",
            "Malaysia", "Amsterdam", "Chicago", "Manila", "Seattle", "Singapore", "Rome", "Madrid", "Bangkok", "Dublin" })
        {
            input.Text = name;
            if (!add.IsEnabled) throw new Exception("No result for " + name);
            add.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
            Console.WriteLine(entries.Last());
        }
        if (entries.Count != 20 || input.IsEnabled || !entries[1].Contains("|Lahore|")) return 4;
        if (TimezoneSettings.Label(entries[10]) != "Malaysia" ||
            TimezoneSettings.Label(entries[11]) != "Amsterdam, Netherlands") return 5;
        var rows = (StackPanel)((ScrollViewer)panel.Children[4]).Content;
        var toggle = (CheckBox)((DockPanel)rows.Children[11]).Children[1];
        toggle.IsChecked = false;
        toggle.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        if (TimezoneSettings.Label(entries[11]) != "Amsterdam") return 6;
        settings.TimeZoneIds = entries;
        settings.ShowTitle = false;
        vm.NotifySettingsChanged();
        view.UpdateLayout();
        var header = (TextBlock)((Grid)((Border)view.Content).Child).Children[0];
        if (header.Visibility != Visibility.Collapsed || vm.Zones[10].Label != "Malaysia" ||
            vm.Zones[11].Label != "Amsterdam") return 7;
        Console.WriteLine("Clock checks passed");
        return 0;
    }
}
