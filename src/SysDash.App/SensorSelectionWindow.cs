using System.Windows;
using System.Windows.Automation;
using System.Windows.Controls;
using System.Windows.Media;
using SysDash.Core.Models;
using SysDash.Theming.Native;
using SysDash.Widgets.Sensors;

namespace SysDash.App;

internal sealed class SensorSelectionWindow : Window
{
    private readonly List<(string Key, CheckBox Visible, TextBox Label)> _editors = new();

    public SensorSelectionWindow(SensorsSettings settings, IReadOnlyList<SensorReading> sensors)
    {
        Title = "Hardware sensor settings";
        Width = 840;
        Height = 740;
        MinWidth = 640;
        MinHeight = 360;
        MaxHeight = Math.Max(MinHeight, MonitorGeometry.PrimaryWorkAreaDip().Height - 48);
        WindowStartupLocation = WindowStartupLocation.CenterScreen;
        FontSize = 14;
        SetResourceReference(FontFamilyProperty, "UiFont");
        SetResourceReference(BackgroundProperty, "PanelBackgroundBrush");
        SetResourceReference(ForegroundProperty, "TextPrimaryBrush");

        var panel = new DockPanel { Margin = new Thickness(24) };
        Content = panel;
        var header = new StackPanel { Margin = new Thickness(0, 0, 0, 24) };
        header.Children.Add(Text("Choose your sensors", 24, "TextPrimaryBrush", FontWeights.SemiBold));
        var instructions = Text("Tick the sensors to show in this widget. Custom names are optional. Leave a name blank to keep its original label.", 14, "TextSecondaryBrush");
        instructions.Margin = new Thickness(0, 8, 0, 0);
        header.Children.Add(instructions);
        DockPanel.SetDock(header, Dock.Top);
        panel.Children.Add(header);

        var actions = new StackPanel { Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Right, Margin = new Thickness(0, 20, 0, 0) };
        actions.Children.Add(new Button { Content = "Cancel", IsCancel = true, MinWidth = 100, Padding = new Thickness(16, 9, 16, 9), Margin = new Thickness(0, 0, 12, 0) });
        var save = new Button { Name = "SaveSensorsButton", Content = "Save changes", IsDefault = true, Padding = new Thickness(20, 9, 20, 9) };
        save.SetResourceReference(StyleProperty, "PrimaryActionButton");
        actions.Children.Add(save);
        DockPanel.SetDock(actions, Dock.Bottom);
        panel.Children.Add(actions);

        var sections = new StackPanel { Margin = new Thickness(0, 0, 12, 0) };
        panel.Children.Add(new ScrollViewer { Content = sections, VerticalScrollBarVisibility = ScrollBarVisibility.Auto, HorizontalScrollBarVisibility = ScrollBarVisibility.Disabled });
        foreach (string kind in new[] { "temperature", "fan" })
        {
            var groups = sensors.Where(s => s.Kind == kind)
                .DistinctBy(SensorsSettings.SensorKey)
                .GroupBy(s => s.Group)
                .OrderBy(g => GroupOrder(g.Key)).ThenBy(g => g.Key).ToArray();
            if (groups.Length == 0) continue;
            var sectionTitle = Text(kind == "temperature" ? "Temperatures" : "Fan speeds", 19, "TextPrimaryBrush", FontWeights.SemiBold);
            sectionTitle.Margin = new Thickness(0, sections.Children.Count == 0 ? 0 : 12, 0, 14);
            sections.Children.Add(sectionTitle);
            foreach (var group in groups)
            {
                var content = new StackPanel();
                content.Children.Add(Text(group.Key == "Board" ? "Motherboard" : group.Key, 16, "TextPrimaryBrush", FontWeights.SemiBold));
                var labels = Columns();
                labels.Margin = new Thickness(0, 14, 0, 4);
                labels.Children.Add(Text("Show / sensor", 13, "TextSecondaryBrush"));
                var reading = Text("Reading", 13, "TextSecondaryBrush");
                Grid.SetColumn(reading, 1);
                labels.Children.Add(reading);
                var custom = Text("Custom name (optional)", 13, "TextSecondaryBrush");
                Grid.SetColumn(custom, 2);
                labels.Children.Add(custom);
                content.Children.Add(labels);
                foreach (var sensor in group.OrderBy(s => s.Name))
                    content.Children.Add(SensorRow(sensor, settings));
                var card = new Border { Child = content, CornerRadius = new CornerRadius(12), Padding = new Thickness(16), Margin = new Thickness(0, 0, 0, 14), BorderThickness = new Thickness(1) };
                card.SetResourceReference(Border.BackgroundProperty, "PanelBorderSoftBrush");
                card.SetResourceReference(Border.BorderBrushProperty, "PanelBorderSoftBrush");
                sections.Children.Add(card);
            }
        }
        if (_editors.Count == 0)
            sections.Children.Add(Text("No temperature or fan sensors are available yet. Open this window again after hardware readings load.", 14, "TextSecondaryBrush"));
        save.Click += (_, _) =>
        {
            // Retain customizations for temporarily unavailable sensors.
            settings.HiddenSensorIds ??= new();
            settings.SensorLabels ??= new();
            foreach (var editor in _editors)
            {
                settings.HiddenSensorIds.RemoveAll(id => id == editor.Key);
                if (editor.Visible.IsChecked != true) settings.HiddenSensorIds.Add(editor.Key);
                string label = editor.Label.Text.Trim();
                if (label.Length == 0) settings.SensorLabels.Remove(editor.Key);
                else settings.SensorLabels[editor.Key] = label;
            }
            DialogResult = true;
        };
    }

    private Grid SensorRow(SensorReading sensor, SensorsSettings settings)
    {
        string key = SensorsSettings.SensorKey(sensor);
        var row = Columns();
        row.Margin = new Thickness(0, 8, 0, 0);
        var visible = new CheckBox
        {
            Content = Text(sensor.Name, 14, "TextPrimaryBrush"),
            IsChecked = settings.HiddenSensorIds?.Contains(key) != true,
            VerticalAlignment = VerticalAlignment.Center,
            Margin = new Thickness(0, 0, 14, 0),
        };
        AutomationProperties.SetName(visible, $"Show {sensor.Group} {sensor.Name}");
        string value = sensor.Kind == "fan"
            ? $"{sensor.Value:0} RPM"
            : settings.UseFahrenheit ? $"{sensor.Value * 1.8 + 32:0} °F" : $"{sensor.Value:0} °C";
        var reading = Text(value, 14, "TextSecondaryBrush");
        reading.VerticalAlignment = VerticalAlignment.Center;
        Grid.SetColumn(reading, 1);
        string? label = null;
        settings.SensorLabels?.TryGetValue(key, out label);
        var editor = new TextBox { Text = label ?? "", MaxLength = 80, Padding = new Thickness(10, 8, 10, 8), FontSize = 14, VerticalContentAlignment = VerticalAlignment.Center };
        AutomationProperties.SetName(editor, $"Custom name for {sensor.Group} {sensor.Name}");
        editor.ToolTip = "Rename this sensor in the widget. Leave blank to use its original name.";
        var field = new Grid();
        field.Children.Add(editor);
        var placeholder = Text("Use original name", 14, "TextTertiaryBrush");
        placeholder.Margin = new Thickness(12, 0, 12, 0);
        placeholder.VerticalAlignment = VerticalAlignment.Center;
        placeholder.IsHitTestVisible = false;
        placeholder.Visibility = editor.Text.Length == 0 ? Visibility.Visible : Visibility.Collapsed;
        editor.TextChanged += (_, _) => placeholder.Visibility = editor.Text.Length == 0 ? Visibility.Visible : Visibility.Collapsed;
        field.Children.Add(placeholder);
        Grid.SetColumn(field, 2);
        row.Children.Add(visible);
        row.Children.Add(reading);
        row.Children.Add(field);
        _editors.Add((key, visible, editor));
        return row;
    }

    private static Grid Columns()
    {
        var grid = new Grid();
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(1, GridUnitType.Star) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(92) });
        grid.ColumnDefinitions.Add(new ColumnDefinition { Width = new GridLength(240) });
        return grid;
    }

    private static TextBlock Text(string value, double size, string brush, FontWeight? weight = null)
    {
        var text = new TextBlock { Text = value, FontSize = size, TextWrapping = TextWrapping.Wrap, FontWeight = weight ?? FontWeights.Normal };
        text.SetResourceReference(TextBlock.ForegroundProperty, brush);
        return text;
    }

    private static int GroupOrder(string group) => group switch
    {
        "CPU" => 0,
        "GPU" => 1,
        "Board" => 2,
        "Memory" => 3,
        _ => 4,
    };
}
