using System.Diagnostics;
using System.Runtime.InteropServices;
using System.Security.Principal;
using Microsoft.Win32;
using Microsoft.Win32.SafeHandles;

namespace SysDash.Core.Diagnostics;

/// <summary>
/// Low-level sensor access status. LibreHardwareMonitor 0.9.5+ reads CPU
/// temperature / clocks / power (MSR, SMN, Super I/O) through the signed
/// **PawnIO** kernel driver — it replaced the old WinRing0 driver that
/// Windows Defender and other antiviruses now block. PawnIO is NOT bundled in
/// the library: if it is not installed, those sensors are simply empty on every
/// PC, even when the app runs as administrator. This helper detects that and
/// installs the bundled, verified PawnIO package on request.
/// </summary>
public static class SensorDriver
{
    public const string StoreSensorLimit = "Some CPU readings require PawnIO. Download and run PawnIO Setup, then restart DeskStats.";
    public const string PawnIOInstallerLabel = "Download PawnIO Setup";
    public const string PawnIOInstallerUrl = "https://github.com/namazso/PawnIO.Setup/releases/download/2.2.0/PawnIO_setup.exe";
    public const string StandaloneInstallerLabel = "Download DeskStats EXE";
    public const string StandaloneInstallerUrl = "https://talhazahid.github.io/deskstats/";
    private const string StandaloneSensorInstructions = " For CPU temperature and power, download the standalone DeskStats EXE. Uninstall the Microsoft Store edition before running the EXE installer.";
    private const string StoreSensorAccessDenied = "PawnIO is installed, but Windows denies this Store app access to the driver." + StandaloneSensorInstructions;
    private const string StoreSensorDeviceUnavailable = "PawnIO is installed, but DeskStats could not open the driver." + StandaloneSensorInstructions;

    public const string DownloadPage = "https://pawnio.eu/";

    /// <summary>Raised (on a worker thread) after PawnIO was installed successfully.</summary>
    public static event Action? Installed;

    [System.Runtime.InteropServices.DllImport("kernel32.dll", CharSet = System.Runtime.InteropServices.CharSet.Unicode)]
    private static extern int GetCurrentPackageFullName(ref int length, System.Text.StringBuilder? name);

    [DllImport("kernel32.dll", EntryPoint = "CreateFileW", CharSet = CharSet.Unicode, ExactSpelling = true, SetLastError = true)]
    private static extern SafeFileHandle CreateFile(
        string path, uint access, uint share, IntPtr securityAttributes,
        uint disposition, uint flags, IntPtr template);

    private static string? CheckStoreDriverAccess()
    {
        const uint readWrite = 0xC0000000;
        const uint shareReadWrite = 3;
        const uint openExisting = 3;
        const uint normalAttributes = 0x80;
        const int accessDenied = 5;
        // Open the same device as LibreHardwareMonitor without loading a module.
        using var handle = CreateFile(@"\\?\GLOBALROOT\Device\PawnIO", readWrite, shareReadWrite,
            IntPtr.Zero, openExisting, normalAttributes, IntPtr.Zero);
        int error = Marshal.GetLastWin32Error();
        if (!handle.IsInvalid) return null;

        Log.Warn($"PawnIO device open failed (Win32 error {error}).");
        return error == accessDenied ? StoreSensorAccessDenied : StoreSensorDeviceUnavailable;
    }

    /// <summary>
    /// True when running from an MSIX package (Microsoft Store build). Packaged apps cannot
    /// elevate or install drivers, so the "needs administrator / PawnIO" prompts are skipped.
    /// </summary>
    public static bool IsPackaged
    {
        get
        {
            try
            {
                int length = 0;
                // 15700 = APPMODEL_ERROR_NO_PACKAGE (not packaged).
                return GetCurrentPackageFullName(ref length, null) != 15700;
            }
            catch
            {
                return false;
            }
        }
    }

    public static bool IsElevated
    {
        get
        {
            try
            {
                using var identity = WindowsIdentity.GetCurrent();
                return new WindowsPrincipal(identity).IsInRole(WindowsBuiltInRole.Administrator);
            }
            catch
            {
                return false;
            }
        }
    }

    /// <summary>True when the PawnIO driver service is registered.</summary>
    public static bool IsPawnIOInstalled
    {
        get
        {
            try
            {
                using RegistryKey? service = Registry.LocalMachine.OpenSubKey(@"SYSTEM\CurrentControlSet\Services\PawnIO");
                string programFiles = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
                return service is not null && File.Exists(Path.Combine(programFiles, "PawnIO", "PawnIOLib.dll"));
            }
            catch
            {
                return false;
            }
        }
    }

    /// <summary>
    /// Plain-language reason why CPU sensors may be missing, or null when
    /// everything needed is in place.
    /// </summary>
    public static string? MissingReason
    {
        get
        {
            if (IsPackaged)
            {
                return IsPawnIOInstalled ? CheckStoreDriverAccess() : StoreSensorLimit;
            }

            if (!IsElevated)
            {
                return "CPU temperature, clock and power need DeskStats to run as administrator.";
            }

            if (!IsPawnIOInstalled)
            {
                return "CPU temperature, clock and power need the free PawnIO sensor driver.";
            }

            return null;
        }
    }

    /// <summary>Logs elevation + driver status once at startup (helps support).</summary>
    public static void LogStatus()
        => Log.Info($"Sensor access: elevated={IsElevated}, PawnIO installed={IsPawnIOInstalled}");

    /// <summary>
    /// Installs the bundled verified PawnIO package after an explicit request.
    /// Returns true only when installation completed and the driver is present.
    /// </summary>
    public static async Task<bool> InstallPawnIOAsync()
    {
        bool installed = await PawnIOInstaller.InstallAsync();
        if (installed) Installed?.Invoke();
        return installed;
    }
    public static void OpenDownloadPage() => OpenPage(DownloadPage);

    public static void DownloadPawnIOInstaller() => OpenPage(PawnIOInstallerUrl);

    public static void OpenStandaloneInstallerPage() => OpenPage(StandaloneInstallerUrl);

    private static void OpenPage(string url)
    {
        try
        {
            Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
        }
        catch (Exception ex)
        {
            Log.Warn($"Could not open {url}: {ex.Message}");
        }
    }

}
