using System.Reflection;
using System.Text.Json;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.IO;
using SysDash.App;
using SysDash.Core.Models;
using SysDash.Widgets.Sensors;

internal static class SensorSelectionChecks
{
    public static bool Run(string output)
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
        var previewSensors = sensors.Concat(new[]
        {
            new SensorReading("CPU", "Core (Tctl/Tdie)", "temperature", 65, "/cpu/temp/0"),
            new SensorReading("GPU", "GPU Core", "temperature", 59, "/gpu/temp/0"),
            new SensorReading("Board", "CPU Socket", "temperature", 46, "/board/temp/0"),
            new SensorReading("GPU", "GPU Fan", "fan", 732, "/gpu/fan/0"),
        }).ToArray();
        var dialog = (Window)Activator.CreateInstance(dialogType, restored, previewSensors)!;
        bool grouped = false;
        dialog.Loaded += (_, _) => dialog.Dispatcher.BeginInvoke(new Action(() =>
        {
            dialog.UpdateLayout();
            var labels = Descendants<TextBlock>(dialog).Select(t => t.Text).ToArray();
            grouped = new[] { "Temperatures", "Fan speeds", "CPU", "GPU", "Motherboard", "Memory", "Custom name (optional)", "Use original name" }
                .All(labels.Contains);
            foreach (string theme in new[] { "Dark", "Light" })
            {
                Application.Current.Resources.MergedDictionaries[1].Source =
                    new Uri($"pack://application:,,,/SysDash.Theming;component/Themes/{theme}.xaml");
                dialog.UpdateLayout();
                dialog.Dispatcher.Invoke(() => { }, DispatcherPriority.ApplicationIdle);
                var bitmap = new RenderTargetBitmap((int)Math.Ceiling(dialog.ActualWidth),
                    (int)Math.Ceiling(dialog.ActualHeight), 96, 96, PixelFormats.Pbgra32);
                bitmap.Render(dialog);
                var png = new PngBitmapEncoder();
                png.Frames.Add(BitmapFrame.Create(bitmap));
                using var image = File.Create(Path.Combine(output, $"sensor-selection-{theme.ToLowerInvariant()}.png"));
                png.Save(image);
            }
            Descendants<Button>(dialog).Single(b => b.Name == "SaveSensorsButton")
                .RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        }));
        dialog.ShowDialog();
        bool persisted = restored.HiddenSensorIds.SequenceEqual(settings.HiddenSensorIds) &&
            restored.SensorLabels["/memory/1/temp/1"] == "Second DIMM";
        Console.WriteLine($"Sensor selection filters duplicate names by ID: {filtered}; dialog saves customizations: {persisted}; grouped UI and rename labels: {grouped}");
        return filtered && persisted && grouped;
    }

    private static IEnumerable<T> Descendants<T>(DependencyObject root) where T : DependencyObject
    {
        for (int i = 0; i < VisualTreeHelper.GetChildrenCount(root); i++)
        {
            var child = VisualTreeHelper.GetChild(root, i);
            if (child is T match) yield return match;
            foreach (var descendant in Descendants<T>(child)) yield return descendant;
        }
    }
}
