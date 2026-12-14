using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using SysDash.Widgets.Timezone;

namespace SysDash.App;

internal sealed class ClockPicker : UserControl
{
    private static readonly Lazy<string[]> Catalog = new(LoadCities);
    private readonly TextBox _search = new();
    private readonly Button _add = new() { Content = "Add", MinWidth = 66, Margin = new Thickness(8,0,0,0) };
    private readonly StackPanel _suggestions = new();
    private readonly StackPanel _rows = new();
    private readonly TextBlock _count = new() { Margin = new Thickness(0,10,0,4) };
    private readonly ScrollViewer _scroll = new() { MaxHeight = 190, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
    private string? _selected;
    private string? _first;
    public List<string> Entries { get; }

    private static string[] LoadCities()
    {
        using var reader = new StreamReader(typeof(TimezoneSettings).Assembly.GetManifestResourceStream("WorldClock.Cities")!);
        return reader.ReadToEnd().Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries)
            .Concat(TimeZoneInfo.GetSystemTimeZones().Select(z => z.Id)).ToArray();
    }

    public ClockPicker(List<string>? current)
    {
        SetResourceReference(ForegroundProperty, "TextPrimaryBrush");
        Entries = (current is { Count: > 0 } ? current : new TimezoneSettings().TimeZoneIds)
            .Take(TimezoneSettings.Limit).ToList();
        var panel = new StackPanel();
        Content = panel;
        panel.Children.Add(new TextBlock { Text = "Search city, country or time zone", Margin = new Thickness(0,0,0,6) });
        var bar = new DockPanel();
        DockPanel.SetDock(_add, Dock.Right);
        bar.Children.Add(_add);
        bar.Children.Add(_search);
        panel.Children.Add(bar);
        panel.Children.Add(new ScrollViewer { Content = _suggestions, MaxHeight = 158, VerticalScrollBarVisibility = ScrollBarVisibility.Auto });
        panel.Children.Add(_count);
        _scroll.Content = _rows;
        panel.Children.Add(_scroll);
        _search.TextChanged += (_, _) => Search();
        _search.PreviewKeyDown += (_, e) =>
        {
            if (e.Key == Key.Enter) { e.Handled = true; Add(); }
            if (e.Key == Key.Down && _suggestions.Children.Count > 0)
                e.Handled = _suggestions.Children[0].Focus();
        };
        _add.Click += (_, _) => Add();
        Render();
    }

    private static string PlaceName(string entry)
    {
        var p = entry.Split('|');
        if (p.Length < 6) return entry;
        var region = p[5] == p[1] || p[5].Length == 0 ? "" : $", {p[5]}";
        return $"{p[1]}{region}, {p[2]}";
    }

    private void Search()
    {
        _first = _selected = null;
        _add.IsEnabled = false;
        _suggestions.Children.Clear();
        string query = _search.Text.Trim();
        if (query.Length == 0 || Entries.Count >= TimezoneSettings.Limit) return;
        var comparison = StringComparison.OrdinalIgnoreCase;
        var results = Catalog.Value.Where(x => x.Contains(query, comparison))
            .OrderBy(x => x.Equals(query, comparison) || x.Contains("|" + query + "|", comparison) ? 0 :
                          x.Contains("|" + query, comparison) || x.StartsWith(query, comparison) ? 1 : 2);
        foreach (string item in results)
        {
            string id = item.Split('|')[0];
            if (!TimeZoneInfo.TryFindSystemTimeZoneById(id, out var zone)) continue;
            _first ??= item;
            var label = new TextBlock { Text = PlaceName(item), TextTrimming = TextTrimming.CharacterEllipsis };
            var details = new TextBlock { Text = $"{id}  ·  {TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone):HH:mm zzz}", FontSize = 11, Opacity = .8 };
            var choice = new Button { Content = new StackPanel { Children = { label, details } },
                HorizontalContentAlignment = HorizontalAlignment.Left, Padding = new Thickness(8,4,8,4), Margin = new Thickness(0,2,0,0) };
            choice.Click += (_, _) =>
            {
                _search.Text = PlaceName(item);
                _suggestions.Children.Clear();
                _selected = item;
                _add.IsEnabled = !Entries.Contains(item);
                if (_add.IsEnabled) _add.Focus();
                else _count.Text = $"Already added  ·  {Entries.Count} / {TimezoneSettings.Limit}";
            };
            _suggestions.Children.Add(choice);
            if (_suggestions.Children.Count == 40) break;
        }
        if (_suggestions.Children.Count == 0)
            _suggestions.Children.Add(new TextBlock { Text = "No match. Try a nearby city or time zone." });
        else _add.IsEnabled = true;
    }

    private void Add()
    {
        if (!_add.IsEnabled || Entries.Count >= TimezoneSettings.Limit) return;
        _selected ??= _first;
        if (_selected == null) return;
        if (Entries.Contains(_selected))
        {
            _count.Text = $"Already added  ·  {Entries.Count} / {TimezoneSettings.Limit}";
            return;
        }
        Entries.Add(_selected);
        _search.Clear();
        Render();
        _scroll.ScrollToEnd();
        _search.Focus();
    }

    private void Render()
    {
        _rows.Children.Clear();
        _count.Text = $"Locations  ·  {Entries.Count} / {TimezoneSettings.Limit}";
        _search.IsEnabled = Entries.Count < TimezoneSettings.Limit;
        Search();
        foreach (string item in Entries)
        {
            var row = new DockPanel { Margin = new Thickness(0,3,4,3) };
            var remove = new Button { Content = "×", ToolTip = "Remove " + PlaceName(item), IsEnabled = Entries.Count > 1,
                Padding = new Thickness(9,3,9,3), MinWidth = 30 };
            remove.Click += (_, _) => { Entries.Remove(item); Render(); };
            DockPanel.SetDock(remove, Dock.Right);
            row.Children.Add(remove);
            row.Children.Add(new TextBlock { Text = TimezoneSettings.Label(item), ToolTip = PlaceName(item),
                TextTrimming = TextTrimming.CharacterEllipsis, VerticalAlignment = VerticalAlignment.Center });
            _rows.Children.Add(row);
        }
    }
}
