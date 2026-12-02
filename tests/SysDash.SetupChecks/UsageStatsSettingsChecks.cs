using System.IO;
using SysDash.App;

internal static class UsageStatsSettingsChecks
{
    public static bool Run(string output)
    {
        var cases = new[]
        {
            ("fresh", (string?)null, true),
            ("legacy", "{}", true),
            ("unanswered", """{"shareUsageStats":false,"usageStatsChoiceMade":false}""", true),
            ("declined", """{"shareUsageStats":false,"usageStatsChoiceMade":true}""", false),
            ("enabled", """{"shareUsageStats":true,"usageStatsChoiceMade":true}""", true),
        };
        foreach (var (name, json, expected) in cases)
        {
            string root = Path.Combine(output, "usage-settings", Guid.NewGuid().ToString("N"), name);
            Directory.CreateDirectory(root);
            if (json is not null) File.WriteAllText(Path.Combine(root, "settings.json"), json);
            var preferences = new AppSettingsService(root);
            if (preferences.Settings.ShareUsageStats != expected) return false;
            preferences.Settings.ShareUsageStats = false;
            preferences.Settings.UsageStatsChoiceMade = true;
            preferences.Save();
            if (new AppSettingsService(root).Settings.ShareUsageStats) return false;
        }
        Console.WriteLine("Usage sharing defaults and saved opt-out checks passed.");
        return true;
    }
}
