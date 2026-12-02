using System.Net.Http;
using System.Net.Http.Json;
using System.Security.Cryptography;
using SysDash.Core.Diagnostics;

namespace SysDash.App;

/// <summary>Counts installations with usage sharing enabled using a random ID and five-minute heartbeat.</summary>
internal sealed class UsageStatsService : IDisposable
{
    private static readonly Uri Endpoint = new("https://deskstats-stats.talha-zahid86.chatgpt.site/api/collect");
    private readonly CancellationTokenSource _stop = new();
    private readonly HttpClient _client = new() { Timeout = TimeSpan.FromSeconds(8) };

    public UsageStatsService(AppSettingsService preferences)
    {
        var settings = preferences.Settings;
        if (!settings.ShareUsageStats) return;
        if (string.IsNullOrEmpty(settings.UsageInstallationId) || string.IsNullOrEmpty(settings.UsageInstallationToken))
        {
            settings.UsageInstallationId = Guid.NewGuid().ToString("N");
            settings.UsageInstallationToken = Convert.ToHexString(RandomNumberGenerator.GetBytes(32)).ToLowerInvariant();
            preferences.Save();
        }
        var payload = new
        {
            id = settings.UsageInstallationId,
            token = settings.UsageInstallationToken,
            version = typeof(App).Assembly.GetName().Version?.ToString() ?? "0.0.0",
            channel = SensorDriver.IsPackaged ? "store" : "exe",
        };
        _ = Task.Run(async () =>
        {
            try
            {
                using var timer = new PeriodicTimer(TimeSpan.FromMinutes(5));
                do
                {
                    try
                    {
                        using var response = await _client.PostAsJsonAsync(Endpoint, payload, _stop.Token);
                    }
                    catch (HttpRequestException) { }
                    catch (TaskCanceledException) when (!_stop.IsCancellationRequested) { }
                } while (await timer.WaitForNextTickAsync(_stop.Token));
            }
            catch (OperationCanceledException) { }
            catch (ObjectDisposedException) { }
            catch (Exception ex) { Log.Warn($"Usage count unavailable: {ex.GetType().Name}"); }
        });
    }

    public void Dispose()
    {
        _stop.Cancel();
        _client.Dispose();
    }
}
