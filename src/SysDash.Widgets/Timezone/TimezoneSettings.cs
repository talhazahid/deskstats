using SysDash.SDK.Widgets;

namespace SysDash.Widgets.Timezone;

public sealed class TimezoneSettings : WidgetSettings
{
    public const string CityOnly = "|city-only";

    public static string Key(string entry) => entry.EndsWith(CityOnly, StringComparison.Ordinal)
        ? entry[..^CityOnly.Length] : entry;

    public static string Label(string entry)
    {
        var key = Key(entry);
        var parts = key.Split('|');
        if (parts.Length >= 3 && parts[1] == "") return parts[2];
        var (city, country) = parts.Length >= 3 ? (parts[1], parts[2]) : key switch
        {
            "Eastern Standard Time" => ("New York", "United States"),
            "Central European Standard Time" => ("Warsaw", "Poland"),
            "Tokyo Standard Time" => ("Tokyo", "Japan"),
            "Pacific Standard Time" => ("Los Angeles", "United States"),
            _ => (key.Split('/').Last().Replace('_', ' '), "")
        };
        return country.Length == 0 || entry != key ? city : $"{city}, {country}";
    }

    [Setting("Show title", Group = "World clock", Order = 4)]
    public bool ShowTitle { get; set; } = true;

    public const int Limit = 20;
    // Legacy Windows IDs or IANA ID|city|country|ISO2|ISO3|region.
    [Setting("Cities", Group = "World clock", Order = 1)]
    public List<string> TimeZoneIds { get; set; } = new()
    {
        "UTC",
        "Eastern Standard Time",
        "Central European Standard Time",
        "Tokyo Standard Time",
        "Pacific Standard Time",
    };

    [Setting("Use 24-hour time", Group = "World clock", Order = 2, Description = "Turn off for AM / PM.")]
    public bool Use24Hour { get; set; } = true;

    [Setting("Show seconds", Group = "World clock", Order = 3)]
    public bool ShowSeconds { get; set; }
}