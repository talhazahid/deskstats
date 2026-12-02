using System.Reflection;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;
using SysDash.App;
using SysDash.Core.Models;
using SysDash.Widgets.Sensors;

internal static class SensorSelectionChecks
{
    public static bool Run()
    {
        var settings = new SensorsSettings
        {
            HiddenSensorIds = new() { "/memory/0/temp/1" },
            SensorLabels = new() { ["/memory/1/temp/1"] = "Second DIMM" },
        };
        var sensors = new[]
        {
            new SensorReading("Memory", "Temperature", "temperature", 60, "/memory/0/temp/1"),
            new SensorReading("Memory", "Temperature", "temperature", 50, "/memory/1/temp/1"),
            new SensorReading("Board", "CPU Fan", "fan", 1000, "/board/0/fan/0"),
        };
        var restored = JsonSerializer.Deserialize<SensorsSettings>(JsonSerializer.Serialize(settings))!;
        using var model = new SensorsViewModel(new ThreadMarshaller(Dispatcher.CurrentDispatcher), restored);
        var update = typeof(SensorsViewModel).GetMethod("Update", BindingFlags.Instance | BindingFlags.NonPublic)!;
        update.Invoke(model, new object[] { new MetricsSnapshot(DateTimeOffset.Now, Sensors: sensors) });
        bool filtered = model.Temperatures.Count == 1 && model.Temperatures[0].Name == "Second DIMM" && model.Fans.Count == 1;
        var dialogType = typeof(App).Assembly.GetType("SysDash.App.SensorSelectionWindow", true)!;
        var dialog = (Window)Activator.CreateInstance(dialogType, restored, sensors)!;
        dialog.Loaded += (_, _) => dialog.Dispatcher.BeginInvoke(new Action(() =>
        {
            var panel = (DockPanel)dialog.Content;
            panel.Children.OfType<Button>().Single().RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        }));
        dialog.ShowDialog();
        bool persisted = restored.HiddenSensorIds.SequenceEqual(settings.HiddenSensorIds) &&
            restored.SensorLabels["/memory/1/temp/1"] == "Second DIMM";
        Console.WriteLine($"Sensor selection filters duplicate names by ID: {filtered}; dialog saves customizations: {persisted}");
        return filtered && persisted;
    }
}
