'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { app } = require('electron');

const DEFAULT_SETTINGS = {
  installationInstance: '',
  automaticUpdates: true,
  pollIntervalMs: 1000,
  theme: 'dark',
  activeLayout: 'Default',
  sidebarWidth: 320,
  sidebarEdge: 'right',
  sidebarAutoHide: true,
  sidebarPinned: false,
  sidebarLayer: 'normal',
  startWithWindows: false,
  sensorDriverPromptShown: false,
  sensorDriverChoiceMade: false,
  sidebarScreenId: '',
  displayMode: 'widgets',
  cardFrameV2: false,
  sidebarBackground: true,
  sidebarShowTitle: true,
  sidebarCardOpacity: 1.0,
  loadGpu: true,
  loadDrives: true,
  loadNetwork: true,
  // Gap between floating widgets, per side (upstream WidgetPadding*). The
  // horizontal gap is Left + Right; the vertical gap is Top + Bottom.
  // Gap between floating widgets, per side: 4 + 4 = 8 px between widgets.
  widgetPaddingLeft: 4,
  widgetPaddingRight: 4,
  widgetPaddingTop: 4,
  widgetPaddingBottom: 4,
  // macOS port additions (ignored by the Windows build if the file is shared)
  lastSidebarVisible: false,
};

const LOG_RETENTION_DAYS = 7;
const LOG_DAILY_SIZE_LIMIT = 10 * 1024 * 1024;

function logFileName(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `deskstats-${y}${m}${d}.log`;
}

class Store {
  constructor() {
    this.dataDir = path.join(app.getPath('appData'), 'DeskStats');
    this.layoutsDir = path.join(this.dataDir, 'layouts');
    this.logsDir = path.join(this.dataDir, 'logs');
    this.settingsPath = path.join(this.dataDir, 'settings.json');
    fs.mkdirSync(this.layoutsDir, { recursive: true });
    fs.mkdirSync(this.logsDir, { recursive: true });
    this.settings = this.loadSettings();
    this.logDate = '';
    this.logPath = '';
    this.logCapped = false;
    this.ensureBackup();
    this.cleanupLogs();
  }

  /** Keep one week of daily logs, like the Windows build's LogRetentionDays. */
  cleanupLogs() {
    try {
      const cutoff = Date.now() - LOG_RETENTION_DAYS * 24 * 60 * 60 * 1000;
      for (const file of fs.readdirSync(this.logsDir)) {
        if (!/^deskstats-\d{8}\.log$/.test(file)) continue;
        const path = `${this.logsDir}/${file}`;
        if (fs.statSync(path).mtimeMs < cutoff) fs.rmSync(path, { force: true });
      }
    } catch {
      /* cleanup is best effort */
    }
    // Migrate the single pre-1.0.43 log file out of the way after copying it
    // into today's dated file so earlier diagnostics stay available.
    try {
      const legacy = `${this.logsDir}/deskstats.log`;
      if (fs.existsSync(legacy)) {
        const today = `${this.logsDir}/${logFileName(new Date())}`;
        fs.appendFileSync(today, fs.readFileSync(legacy));
        fs.rmSync(legacy, { force: true });
      }
    } catch {
      /* best effort */
    }
  }

  currentLogPath(now) {
    const today = logFileName(now);
    if (this.logDate !== today || !this.logPath) {
      this.logDate = today;
      this.logPath = `${this.logsDir}/${today}`;
      try {
        this.logCapped = fs.existsSync(this.logPath) && fs.statSync(this.logPath).size >= LOG_DAILY_SIZE_LIMIT;
      } catch {
        this.logCapped = false;
      }
    }
    return this.logPath;
  }

  loadSettings() {
    let parsed = null;
    try {
      if (fs.existsSync(this.settingsPath)) {
        parsed = JSON.parse(fs.readFileSync(this.settingsPath, 'utf8'));
      }
    } catch {
      try {
        const bak = `${this.settingsPath}.bak`;
        if (fs.existsSync(bak)) parsed = JSON.parse(fs.readFileSync(bak, 'utf8'));
      } catch {
        parsed = null;
      }
    }
    return { ...DEFAULT_SETTINGS, ...(parsed && typeof parsed === 'object' ? parsed : {}) };
  }

  saveSettings() {
    try {
      this.writeAtomic(this.settingsPath, JSON.stringify(this.settings, null, 2));
      if (!this.settings.installationInstance) {
        this.settings.installationInstance = crypto.randomUUID();
        this.writeAtomic(this.settingsPath, JSON.stringify(this.settings, null, 2));
      }
    } catch (err) {
      console.error('Could not save settings:', err);
    }
  }

  patchSettings(patch) {
    Object.assign(this.settings, patch);
    this.saveSettings();
    return this.settings;
  }

  /** Keep one copy of settings/layouts when the app version changes. */
  ensureBackup() {
    try {
      const stampPath = path.join(this.dataDir, 'version.txt');
      const current = app.getVersion();
      const previous = fs.existsSync(stampPath) ? fs.readFileSync(stampPath, 'utf8').trim() : '';
      if (previous && previous !== current) {
        const dir = path.join(this.dataDir, 'backups', previous.replace(/[^\w.-]/g, '_'));
        fs.mkdirSync(dir, { recursive: true });
        if (fs.existsSync(this.settingsPath)) fs.copyFileSync(this.settingsPath, path.join(dir, 'settings.json'));
        for (const file of fs.readdirSync(this.layoutsDir)) {
          if (file.endsWith('.json')) {
            fs.copyFileSync(path.join(this.layoutsDir, file), path.join(dir, `layout-${file}`));
          }
        }
      }
      this.writeAtomic(stampPath, current);
    } catch (err) {
      console.warn('Backup skipped:', err.message);
    }
  }

  writeAtomic(file, text) {
    const tmp = `${file}.tmp`;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(tmp, text, 'utf8');
    try {
      if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
    } catch {
      /* best effort */
    }
    fs.renameSync(tmp, file);
  }

  log(level, message, error) {
    const now = new Date();
    const line = `${now.toISOString()} [${level}] ${message}${error ? ` :: ${error.stack || error}` : ''}\n`;
    try {
      const file = this.currentLogPath(now);
      // Once a day's log reaches 10 MB, only warnings and errors are written.
      if (!this.logCapped || level === 'WARN' || level === 'ERROR') {
        fs.appendFileSync(file, line);
        if (!this.logCapped) {
          try {
            if (fs.statSync(file).size >= LOG_DAILY_SIZE_LIMIT) this.logCapped = true;
          } catch {
            /* ignore */
          }
        }
      }
    } catch {
      /* logging is best effort */
    }
    if (level === 'ERROR') console.error(message, error || '');
    else console.log(message);
  }
}

module.exports = { Store, DEFAULT_SETTINGS };
