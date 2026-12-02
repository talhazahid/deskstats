using System.Windows;
using System.Windows.Controls;
using SysDash.Core.Models;
using SysDash.Widgets.Sensors;

namespace SysDash.App;

internal sealed class SensorSelectionWindow : Window
{
    public SensorSelectionWindow(SensorsSettings settings, IReadOnlyList<SensorReading> sensors)
    {
        Title = "Choose temperature and fan sensors";
        Width = 680;
        Height = 580;
        MinWidth = 440;
        MinHeight = 320;
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        SetResourceReference(BackgroundProperty, "PanelBackgroundBrush");
        SetResourceReference(ForegroundProperty, "TextPrimaryBrush");
        var panel = new DockPanel { Margin = new Thickness(20) };
        Content = panel;
        var instructions = new TextBlock
        {
            Text = "Select the sensors to show and enter a name for each. Clear a name to use its original label. These choices apply to this widget.",
            TextWrapping = TextWrapping.Wrap,
            Margin = new Thickness(0, 0, 0, 16),
        };
        DockPanel.SetDock(instructions, Dock.Top);
        panel.Children.Add(instructions);
        var save = new Button { Content = "Save", Padding = new Thickness(24, 8, 24, 8), Margin = new Thickness(0, 16, 0, 0), HorizontalAlignment = HorizontalAlignment.Right, IsDefault = true };
        DockPanel.SetDock(save, Dock.Bottom);
        panel.Children.Add(save);
        var rows = new StackPanel();
        panel.Children.Add(new ScrollViewer { Content = rows, VerticalScrollBarVisibility = ScrollBarVisibility.Auto });
        var controls = new List<(string Key, CheckBox Visible, TextBox Label)>();
        foreach (var sensor in sensors.Where(s => s.Kind is "temperature" or "fan")
                     .DistinctBy(SensorsSettings.SensorKey).OrderBy(s => s.Kind).ThenBy(s => s.Group).ThenBy(s => s.Name))
        {
            string key = SensorsSettings.SensorKey(sensor);
            var row = new Grid { Margin = new Thickness(0, 0, 8, 12) };
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
            row.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(220) });
            var visible = new CheckBox
            {
                Content = new TextBlock { Text = $"{sensor.Group} · {sensor.Name}", TextWrapping = TextWrapping.Wrap },
                IsChecked = !(settings.HiddenSensorIds ?? new()).Contains(key),
                VerticalAlignment = VerticalAlignment.Center,
                Margin = new Thickness(0, 0, 12, 0),
            };
            string? label = null;
            settings.SensorLabels?.TryGetValue(key, out label);
            var editor = new TextBox { Text = label ?? "", MaxLength = 80, ToolTip = "Custom sensor name", Padding = new Thickness(6) };
            Grid.SetColumn(editor, 1);
            row.Children.Add(visible);
            row.Children.Add(editor);
            rows.Children.Add(row);
            controls.Add((key, visible, editor));
        }
        if (controls.Count == 0) rows.Children.Add(new TextBlock { Text = "No temperature or fan sensors are available yet. Try again after hardware readings load.", TextWrapping = TextWrapping.Wrap });
        save.Click += (_, _) =>
        {
            // Retain customizations for temporarily unavailable sensors.
            settings.HiddenSensorIds ??= new();
            settings.SensorLabels ??= new();
            foreach (var control in controls)
            {
                settings.HiddenSensorIds.RemoveAll(id => id == control.Key);
                if (control.Visible.IsChecked != true) settings.HiddenSensorIds.Add(control.Key);
                string label = control.Label.Text.Trim();
                if (label.Length == 0) settings.SensorLabels.Remove(control.Key);
                else settings.SensorLabels[control.Key] = label;
            }
            DialogResult = true;
        };
    }
}
