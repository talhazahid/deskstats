using System.IO;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using SysDash.Widgets.Timezone;

namespace SysDash.App;

internal sealed class ClockPicker : UserControl
{
    private static readonly Lazy<string[]> Catalog = new(LoadCities);
    private static readonly Lazy<HashSet<string>> MultipleZones = new(() => Catalog.Value
        .Where(x => x.Contains("||", StringComparison.Ordinal))
        .GroupBy(TimezoneSettings.Label).Where(g => g.Count() > 1).Select(g => g.Key).ToHashSet());
    private readonly TextBox _search = new();
    private readonly Button _add = new() { Content = "Add", MinWidth = 66, Margin = new Thickness(8,0,0,0) };
    private readonly ScrollViewer _results = new() { MaxHeight = 172, VerticalScrollBarVisibility = ScrollBarVisibility.Auto };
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
        var cities = reader.ReadToEnd().Split('\n', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries);
        // Empty city denotes a country. Keep separate choices for distinct time zones.
        var countries = cities.Select(x => x.Split('|'))
            .DistinctBy(p => (p[2], TimeZoneInfo.TryConvertIanaIdToWindowsId(p[0], out var zone) ? zone : p[0]))
            .Select(p => $"{p[0]}||{p[2]}|{p[3]}|{p[4]}|");
        return countries.Concat(cities)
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
        _results.Content = _suggestions;
        panel.Children.Add(_results);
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
        if (p[1].Length == 0) return p[2];
        var region = p[5] == p[1] || p[5].Length == 0 ? "" : $", {p[5]}";
        return $"{p[1]}{region}, {p[2]}";
    }

    private bool AlreadyAdded(string entry) => Entries.Any(x => TimezoneSettings.Key(x) == entry);

    private static int Rank(string entry, string query)
    {
        var p = entry.Split('|');
        var name = p.Length < 3 ? entry : p[1].Length == 0 ? p[2] : p[1];
        if (name.Equals(query, StringComparison.OrdinalIgnoreCase)) return 0;
        if (name.StartsWith(query, StringComparison.OrdinalIgnoreCase)) return 1;
        if (name.Contains(query, StringComparison.OrdinalIgnoreCase)) return 2;
        return 3;
    }

    private void Search()
    {
        _first = _selected = null;
        _add.IsEnabled = false;
        _suggestions.Children.Clear();
        _results.ScrollToTop();
        string query = _search.Text.Trim();
        if (query.Length == 0 || Entries.Count >= TimezoneSettings.Limit) return;
        var comparison = StringComparison.OrdinalIgnoreCase;
        var results = Catalog.Value.Where(x => x.Contains(query, comparison))
            .OrderBy(x => Rank(x, query));
        foreach (string item in results)
        {
            string id = item.Split('|')[0];
            if (!TimeZoneInfo.TryFindSystemTimeZoneById(id, out var zone)) continue;
            _first ??= item;
            var country = item.Contains("||", StringComparison.Ordinal);
            var line = new DockPanel();
            var local = TimeZoneInfo.ConvertTime(DateTimeOffset.UtcNow, zone);
            var time = new TextBlock { Text = local.ToString("HH:mm"), FontWeight = FontWeights.SemiBold,
                VerticalAlignment = VerticalAlignment.Center, Margin = new Thickness(8,0,0,0) };
            DockPanel.SetDock(time, Dock.Right);
            line.Children.Add(time);
            var label = new TextBlock { Text = country ? TimezoneSettings.Label(item) : PlaceName(item), FontWeight = FontWeights.SemiBold,
                TextTrimming = TextTrimming.CharacterEllipsis };
            var kind = country ? "Country" : item.Contains('|') ? "City" : "Time zone";
            var suffix = country && !MultipleZones.Value.Contains(label.Text) ? "" : "  ·  " + id.Split('/').Last().Replace('_',' ');
            var details = new TextBlock { Text = $"{kind}  ·  UTC{local:zzz}{suffix}",
                FontSize = 11, Opacity = .75, TextTrimming = TextTrimming.CharacterEllipsis };
            line.Children.Add(new StackPanel { Children = { label, details } });
            var choice = new Button { Content = line, ToolTip = PlaceName(item) + " · " + id };
            choice.SetResourceReference(StyleProperty, "ClockSuggestion");
            choice.Click += (_, _) =>
            {
                _search.Text = PlaceName(item);
                _suggestions.Children.Clear();
                _selected = item;
                _add.IsEnabled = !AlreadyAdded(item);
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
        if (AlreadyAdded(_selected))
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
        for (int index = 0; index < Entries.Count; index++)
        {
            int slot = index;
            string item = Entries[slot];
            string key = TimezoneSettings.Key(item);
            var row = new DockPanel { Margin = new Thickness(0,3,4,3) };
            var remove = new Button { Content = "×", ToolTip = "Remove " + PlaceName(item), IsEnabled = Entries.Count > 1,
                Padding = new Thickness(9,3,9,3), MinWidth = 30 };
            remove.Click += (_, _) => { Entries.RemoveAt(slot); Render(); };
            DockPanel.SetDock(remove, Dock.Right);
            row.Children.Add(remove);
            var name = new TextBlock { Text = TimezoneSettings.Label(item), ToolTip = PlaceName(key),
                TextTrimming = TextTrimming.CharacterEllipsis, VerticalAlignment = VerticalAlignment.Center };
            if (TimezoneSettings.Label(key) != TimezoneSettings.Label(key + TimezoneSettings.CityOnly))
            {
                var toggle = new CheckBox { Content = "Country", IsChecked = key == item,
                    VerticalAlignment = VerticalAlignment.Center, Margin = new Thickness(6,0,10,0),
                    ToolTip = "Show country after city name" };
                toggle.SetResourceReference(ForegroundProperty, "TextSecondaryBrush");
                toggle.Click += (_, _) =>
                {
                    Entries[slot] = toggle.IsChecked == true ? key : key + TimezoneSettings.CityOnly;
                    name.Text = TimezoneSettings.Label(Entries[slot]);
                };
                DockPanel.SetDock(toggle, Dock.Right);
                row.Children.Add(toggle);
            }
            row.Children.Add(name);
            _rows.Children.Add(row);
        }
    }
}
