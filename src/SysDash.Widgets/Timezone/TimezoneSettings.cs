using SysDash.SDK.Widgets;

namespace SysDash.Widgets.Timezone;

public sealed class TimezoneSettings : WidgetSettings
{
    public static string Label(string entry)
    {
        var parts = entry.Split('|');
        if (parts.Length >= 4) return $"{parts[1]}, {parts[3]}";
        return entry switch
        {
            "Eastern Standard Time" => "New York, US",
            "Central European Standard Time" => "Warsaw, PL",
            "Tokyo Standard Time" => "Tokyo, JP",
            "Pacific Standard Time" => "Los Angeles, US",
            _ => entry.Split('/').Last().Replace('_', ' ')
        };
    }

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