'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { app, screen, shell, Menu } = require('electron');

const { Store } = require('./store');
const { LayoutStore, clone } = require('./layout-store');
const defs = require('./widget-defs');
const screens = require('./screens');
const weather = require('./weather');
const { MetricsService } = require('./metrics');
const { FloatingWindows } = require('./floating');
const { Sidebar } = require('./sidebar');
const { Dialogs } = require('./dialogs');
const { appearanceFor } = require('./appearance');
const { UpdateService } = require('./updates');
const { AutoStartService } = require('./autostart');

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

/**
 * Central app controller: layout persistence and every mutation that can be
 * triggered from a widget, the sidebar, the tray or a dialog. Renderers are
 * pure views; they receive complete state pushes from here.
 */
class Controller {
  constructor() {
    this.store = new Store();
    this.layouts = new LayoutStore(this.store);
    this.layouts.ensureDefaults();
    this.normalizeLayout(this.active);

    this.snapshot = null;
    this.mediaMeta = {
      hasSession: false,
      title: 'Nothing playing',
      artist: '',
      album: '',
      appName: '',
      status: '',
      elapsed: 0,
      duration: 0,
      thumbnail: null,
    };
    this.weatherState = new Map();
    this.weatherBusy = new Set();
    this.saveTimer = null;
    this.arrangeTimer = null;
    this.weatherTimer = null;
    this.previewOrigins = new Map();
    this.initialArrangement = new Set();
    this.resizeMode = new Set();
    this.suppressClosed = new Set();
    this.shuttingDown = false;
    this.lastDisplaySignature = '';
    // Automatic spacing (upstream LayoutController.QueueWidgetSpacing).
    this.spacingTimer = null;
    this.spacingQueued = false;
    this.adjustingSpacing = false;
    this.droppedWidgets = new Set();
    this.forceCompactSpacing = false;
    this.displayRestoreTimer = null;

    this.metrics = new MetricsService(this.store);
    this.floating = new FloatingWindows(this);
    this.sidebar = new Sidebar(this);
    this.dialogs = new Dialogs(this);
    this.updates = new UpdateService(this.store);
    this.autostart = new AutoStartService(this.store);
    this.tray = null;
    this.metrics.setLoadFlags({
      gpu: this.store.settings.loadGpu,
      drives: this.store.settings.loadDrives,
      network: this.store.settings.loadNetwork,
    });
  }

  // --------------------------------------------------------------- accessors

  get active() {
    return this.layouts.active;
  }

  get items() {
    return this.active.items;
  }

  get settings() {
    return this.store.settings;
  }

  get theme() {
    return String(this.store.settings.theme || 'dark').toLowerCase() === 'light' ? 'light' : 'dark';
  }

  get cardFrame() {
    return Boolean(this.store.settings.cardFrameV2);
  }

  get isSidebarMode() {
    return String(this.store.settings.displayMode || 'widgets').toLowerCase() === 'sidebar';
  }

  log(level, message, error) {
    this.store.log(level, message, error);
  }

  titleFor(item) {
    if (!item) return 'Widget';
    return item.titleOverride || defs.DISPLAY_NAMES[item.widgetId] || item.widgetId;
  }

  itemFor(instanceId) {
    return this.items.find((item) => item.instanceId === instanceId) || null;
  }

  dockedItems() {
    return this.items.filter((item) => item.placement?.docked && !item.placement?.hidden);
  }

  floatingItems() {
    return this.items.filter((item) => !item.placement?.docked && !item.placement?.hidden);
  }

  settingsFor(item) {
    const defaults = defs.createDefaultSettings(item.widgetId);
    let parsed = null;
    try {
      if (item.settingsJson && typeof item.settingsJson === 'object') parsed = item.settingsJson;
      else if (typeof item.settingsJson === 'string' && item.settingsJson.trim()) parsed = JSON.parse(item.settingsJson);
    } catch {
      parsed = null;
    }
    return defs.normalizeSettings(item.widgetId, parsed || defaults);
  }

  saveSettingsFor(item, settings) {
    item.settingsJson = JSON.stringify(defs.normalizeSettings(item.widgetId, settings));
  }

  appearanceFor(item, options = {}) {
    const placement = { ...(item.placement || {}) };
    // Docked cards use the sidebar's own opacity setting (upstream
    // SidebarWindow.ApplyLook → CardAppearance.Apply).
    if (placement.docked) placement.opacity = this.store.settings.sidebarCardOpacity;
    return appearanceFor(this.theme, placement, this.store.settings, options);
  }

  /** CSS variables for native-framed HTML dialogs (they follow the app theme). */
  dialogTheme() {
    const appearance = appearanceFor(this.theme, { opacity: 1, theme: null }, this.store.settings);
    return { theme: this.theme, vars: appearance.vars };
  }

  // ------------------------------------------------------------ boot / layout

  normalizeItem(item) {
    if (!item.instanceId) item.instanceId = require('node:crypto').randomUUID();
    item.widgetId = String(item.widgetId || '').toLowerCase();
    item.titleOverride = item.titleOverride || null;
    if (item.settingsJson == null) item.settingsJson = '';
    item.placement = defs.placement({ ...(item.placement || {}) });
    if (item.placement.layer == null) item.placement.layer = item.placement.alwaysOnTop ? 'top' : 'normal';
    return item;
  }

  normalizeLayout(layout) {
    if (!layout) return;
    if (!Array.isArray(layout.items)) layout.items = [];
    for (const item of layout.items) this.normalizeItem(item);
    layout.items = layout.items.filter((item) => defs.widget(item.widgetId));
    if (layout.theme) {
      this.store.settings.theme = String(layout.theme).toLowerCase() === 'light' ? 'light' : 'dark';
    }
    this.store.settings.activeLayout = layout.name;
  }

  ensureDefaultWidgets() {
    if (this.items.length > 0 || this.active.hasSavedState) return;
    for (const widgetId of defs.DEFAULT_WIDGET_IDS) {
      // Default widgets always start as floating widgets (0.8 opacity from
      // defs.item), even when the app is in sidebar mode.
      const created = defs.item(widgetId);
      this.items.push(this.normalizeItem(created));
    }
    this.log('INFO', `Layout '${this.active.name}' was empty — added default hardware widgets.`);
    this.scheduleSave();
  }

  async initialize() {
    this.ensureDefaultWidgets();
    this.normalizeLayout(this.active);

    this.metrics.onSnapshot((snapshot) => this.onSnapshot(snapshot));
    this.metrics.media.onUpdate((meta) => {
      this.mediaMeta = {
        ...meta,
        thumbnail: meta.thumbnail || null,
      };
      this.pushMedia();
    });

    this.floating.start();
    this.sidebar.create();
    this.materialize();

    screen.on('display-added', () => this.onDisplaysChanged());
    screen.on('display-removed', () => this.onDisplaysChanged());
    screen.on('display-metrics-changed', () => this.onDisplaysChanged());

    await this.metrics.start();
    this.syncWeather(true);
    this.weatherTimer = setInterval(() => this.syncWeather(false), 60_000);
    this.autostart.apply();
    this.store.saveSettings();
    this.log('INFO', `DeskStats ${app.getVersion()} started (${this.items.length} widgets, theme ${this.theme})`);
  }

  materialize() {
    this.normalizeLayout(this.active);

    // Close windows left over from the previous layout (layout switch/reset).
    const liveIds = new Set(this.items.map((item) => item.instanceId));
    for (const id of [...this.floating.windows.keys()]) {
      if (!liveIds.has(id)) {
        this.destroyFloating(id);
        this.weatherState.delete(id);
      }
    }
    for (const item of this.items) {
      this.destroyFloating(item.instanceId);
    }

    const floating = this.floatingItems();
    const allAuto = floating.length > 0 && floating.every((item) => item.placement.autoPlace);
    if (allAuto) {
      const work = screens.primaryWorkArea();
      const sizes = floating.map((item) => ({
        width: clamp(Number(item.placement.width) || 320, 220, 1200),
        height: clamp(Number(item.placement.height) || 200, 120, 1600),
      }));
      const arranged = screens.arrangeInitial(work, sizes);
      arranged.forEach((rect, index) => {
        const item = floating[index];
        Object.assign(item.placement, rect);
        item.placement.autoPlace = false;
        item.placement.x = rect.x;
        item.placement.y = rect.y;
        this.captureAnchor(item);
        this.initialArrangement.add(item.instanceId);
      });
      this.queueInitialArrange();
    }

    for (const item of this.items) {
      if (item.placement.hidden) continue;
      if (item.placement.docked) continue;
      if (!item.placement.monitorDeviceId) this.captureAnchor(item);
      this.floating.create(item);
    }

    this.sidebar.refresh();
    this.pushAllStates();
    this.updateTrashNeed();
    this.syncWeather(false);
    this.scheduleSave();
    // Windows created from saved state pack themselves once they are measured.
    if (this.floatingItems().length) {
      clearTimeout(this.startupSpacingTimer);
      this.startupSpacingTimer = setTimeout(() => this.queueWidgetSpacing(), 900);
    }
  }

  queueInitialArrange() {
    clearTimeout(this.arrangeTimer);
    this.arrangeTimer = setTimeout(() => {
      if (this.initialArrangement.size === 0) return;
      const ids = [...this.initialArrangement];
      const floating = this.floatingItems().filter((item) => ids.includes(item.instanceId));
      if (!floating.length) {
        this.initialArrangement.clear();
        return;
      }
      const work = screens.primaryWorkArea();
      const sizes = floating.map((item) => ({
        width: clamp(Number(item.placement.width) || 320, 220, 1200),
        height: clamp(Number(item.placement.height) || 200, 120, 1600),
      }));
      const arranged = screens.arrangeInitial(work, sizes);
      arranged.forEach((rect, index) => {
        const item = floating[index];
        Object.assign(item.placement, rect);
        item.placement.autoPlace = false;
        this.captureAnchor(item);
        const entry = this.floating.get(item.instanceId);
        if (entry) {
          const b = entry.win.getBounds();
          entry.restoring = true;
          entry.win.setBounds({ x: rect.x, y: rect.y, width: b.width, height: b.height }, false);
          entry.restoring = false;
        }
      });
      this.initialArrangement.clear();
      this.scheduleSave();
      this.log('INFO', 'Initial widget arrangement applied');
      this.queueWidgetSpacing();
    }, 650);
  }

  beginManualPlacement(instanceId) {
    if (instanceId) this.initialArrangement.delete(instanceId);
    this.active.hasSavedState = true;
  }

  onSnapshot(snapshot) {
    this.snapshot = snapshot;
    this.sidebar.pushMetrics(snapshot, null);
    for (const item of this.floatingItems()) this.floating.pushState(item);
    this.updateTrashNeed();
    this.syncWeather(false);
  }

  onDisplaysChanged() {
    const signature = screens
      .all()
      .map((display) => `${display.id}:${display.bounds.x},${display.bounds.y},${display.bounds.width},${display.bounds.height}`)
      .join('|');
    if (signature === this.lastDisplaySignature) return;
    this.lastDisplaySignature = signature;
    this.sidebar.applySettings();
    // Wait for the display reconfiguration to settle, then put every widget
    // back on its monitor anchor and pack the group again (upstream 750 ms).
    clearTimeout(this.displayRestoreTimer);
    this.displayRestoreTimer = setTimeout(() => {
      this.displayRestoreTimer = null;
      if (this.shuttingDown) return;
      for (const item of this.floatingItems()) {
        if (item.placement.docked || item.placement.hidden || !item.placement.monitorDeviceId) continue;
        const entry = this.floating.get(item.instanceId);
        if (!entry || entry.destroyed) continue;
        const b = entry.win.getBounds();
        const pos = this.screenPositionFor(item, b.width, b.height);
        entry.restoring = true;
        entry.win.setPosition(pos.x, pos.y, false);
        entry.restoring = false;
        item.placement.x = pos.x;
        item.placement.y = pos.y;
        this.captureAnchor(item);
      }
      this.scheduleSave();
      this.queueWidgetSpacing();
    }, 750);
  }

  // -------------------------------------------------------- widget spacing

  /** Per-side gap settings for floating widgets (0–100 px each side). */
  widgetSpacing() {
    const s = this.store.settings;
    const read = (value, fallback = 4) => clamp(Math.round(Number(value ?? fallback) || 0), 0, 100);
    return {
      left: read(s.widgetPaddingLeft),
      right: read(s.widgetPaddingRight),
      top: read(s.widgetPaddingTop),
      bottom: read(s.widgetPaddingBottom),
    };
  }

  /** Transparent window margin around the visible card: only framed widgets need it. */
  widgetInset(zoom = 1) {
    return (this.store.settings.cardFrameV2 ? screens.WIDGET_INSET : 0) * zoom;
  }

  hasMissingMonitorAnchor(item) {
    return Boolean(item.placement?.monitorDeviceId) && !screens.displayById(item.placement.monitorDeviceId);
  }

  workAreaAtPoint(point, item) {
    const display =
      screens.monitorAt(point) ||
      (item?.placement?.monitorDeviceId ? screens.displayById(item.placement.monitorDeviceId) : null) ||
      screens.primary();
    return screens.workArea(display);
  }

  /** Work area minus the visible sidebar (upstream FloatingWorkArea). */
  floatingWorkArea(work) {
    const sidebar = this.sidebar;
    if (!sidebar.isVisible || !sidebar.win || sidebar.win.isDestroyed()) return work;
    const sb = sidebar.win.getBounds();
    const sidebarRect = { x: sb.x, y: sb.y, width: sb.width, height: sb.height };
    if (!screens.intersects(work, sidebarRect)) return work;
    let left = work.x;
    let right = work.x + work.width;
    if (sidebarRect.x + sidebarRect.width / 2 > work.x + work.width / 2) {
      right = Math.min(right, sidebarRect.x - screens.GAP);
    } else {
      left = Math.max(left, sidebarRect.x + sidebarRect.width + screens.GAP);
    }
    return right - left > 64 ? { x: left, y: work.y, width: right - left, height: work.height } : work;
  }

  /** Floating, visible, anchored, non-fluid widgets that take part in packing. */
  spacingEntries() {
    const out = [];
    for (const item of this.items) {
      if (item.placement.docked || item.placement.hidden) continue;
      if (this.hasMissingMonitorAnchor(item)) continue;
      if (this.settingsFor(item).fluidPlacement) continue;
      const entry = this.floating.get(item.instanceId);
      if (!entry || entry.destroyed || !entry.win.isVisible()) continue;
      if (this.initialArrangement.has(item.instanceId)) continue;
      out.push({ item, entry });
    }
    return out;
  }

  refreshWidgetSpacing(compact = false) {
    if (compact) {
      this.forceCompactSpacing = true;
      this.droppedWidgets.clear();
    }
    this.queueWidgetSpacing();
  }

  keepManualPosition(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.manuallyPositioned = true;
    this.droppedWidgets.add(instanceId);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.queueWidgetSpacing();
  }

  queueWidgetSpacing() {
    if (this.shuttingDown || this.adjustingSpacing || this.spacingQueued || this.displayRestoreTimer) return;
    this.spacingQueued = true;
    clearTimeout(this.spacingTimer);
    this.spacingTimer = setTimeout(() => {
      this.spacingQueued = false;
      this.spacingTimer = null;
      if (this.shuttingDown || this.displayRestoreTimer) return;
      if (this.floating.drag || this.floating.resize) {
        // A drag/resize is still active; it will queue again when it ends.
        return;
      }
      this.applyWidgetSpacing();
    }, 90);
  }

  entrySize(entry) {
    const b = entry.win.getBounds();
    const zoom = entry.zoom || 1;
    return { bounds: b, size: { width: b.width, height: b.height }, zoom };
  }

  applyWidgetSpacing() {
    if (this.adjustingSpacing) return;
    const entries = this.spacingEntries();
    if (!entries.length && this.droppedWidgets.size === 0) return;
    this.adjustingSpacing = true;
    const compact = this.forceCompactSpacing;
    this.forceCompactSpacing = false;
    if (compact) this.droppedWidgets.clear();
    let touched = false;
    try {
      const padding = this.widgetSpacing();

      if (this.droppedWidgets.size > 0) {
        const byId = new Map(entries.map((w) => [w.item.instanceId, w]));
        let unresolved = false;
        for (const id of [...this.droppedWidgets]) {
          const moving = byId.get(id);
          if (!moving) continue;
          const { entry, item } = moving;
          const { bounds, size, zoom } = this.entrySize(entry);
          const monitor =
            (item.placement.monitorDeviceId && screens.displayById(item.placement.monitorDeviceId)) ||
            screens.monitorAt({ x: bounds.x + 20, y: bounds.y + 20 }) ||
            screens.primary();
          const work = this.floatingWorkArea(screens.workArea(monitor));
          const fixedCards = entries
            .filter((w) => w.item.instanceId !== id)
            .map((w) => {
              const b = w.entry.win.getBounds();
              const inset = this.widgetInset(w.entry.zoom || 1);
              return { x: b.x + inset, y: b.y + inset, width: b.width - 2 * inset, height: b.height - 2 * inset };
            });
          const fitInset = this.store.settings.cardFrameV2 ? screens.WIDGET_INSET : 0;
          const plan = screens.fitDropped(work, size, { x: bounds.x, y: bounds.y }, fixedCards, padding, zoom, fitInset);
          if (!plan.bounds) {
            // No spot near the drop point: fall through to the group fit,
            // which places the manual widget in the nearest free slot.
            unresolved = true;
            continue;
          }
          const unchanged =
            Math.abs(plan.scale - 1) < 1e-6 &&
            Math.abs(bounds.x - Math.round(plan.bounds.x)) < 1 &&
            Math.abs(bounds.y - Math.round(plan.bounds.y)) < 1 &&
            Math.abs(bounds.width - Math.round(plan.bounds.width)) < 1 &&
            Math.abs(bounds.height - Math.round(plan.bounds.height)) < 1;
          if (unchanged) continue;
          this.floating.applySpacedBounds(id, plan.bounds, plan.scale);
          this.captureAnchor(item);
          touched = true;
        }
        this.droppedWidgets.clear();
        if (touched) {
          this.scheduleSave();
          this.pushItemStates();
        }
        if (!unresolved) return;
      }

      const groups = new Map();
      for (const w of entries) {
        const b = w.entry.win.getBounds();
        const key =
          w.item.placement.monitorDeviceId ||
          screens.idOf(screens.monitorAt({ x: b.x + 20, y: b.y + 20 }));
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(w);
      }
      for (const [key, members] of groups) {
        const first = members[0].entry.win.getBounds();
        const monitor =
          screens.displayById(key) || screens.monitorAt({ x: first.x + 20, y: first.y + 20 }) || screens.primary();
        const work = this.floatingWorkArea(screens.workArea(monitor));
        const manual = compact ? null : members.map((w) => w.item.placement.manuallyPositioned === true);
        // Iterate because wrapping text can change height after fitting width.
        for (let pass = 0; pass < 3; pass += 1) {
          const sizes = members.map((w) => this.entrySize(w.entry).size);
          const preferred = members.map((w) => {
            const b = w.entry.win.getBounds();
            return { x: b.x, y: b.y };
          });
          const fitInset = this.store.settings.cardFrameV2 ? screens.WIDGET_INSET : 0;
          const plan = screens.fitWithin(work, sizes, preferred, padding, manual, fitInset);
          let changed = false;
          members.forEach((w, i) => {
            const target = plan.bounds[i];
            if (!target) return;
            const b = w.entry.win.getBounds();
            const unchanged =
              Math.abs(plan.scale - 1) < 1e-6 &&
              Math.abs(b.x - Math.round(target.x)) < 1 &&
              Math.abs(b.y - Math.round(target.y)) < 1 &&
              Math.abs(b.width - Math.round(target.width)) < 1 &&
              Math.abs(b.height - Math.round(target.height)) < 1;
            if (unchanged) return;
            this.floating.applySpacedBounds(w.item.instanceId, target, plan.scale);
            this.captureAnchor(w.item);
            changed = true;
            touched = true;
          });
          if (!changed) break;
        }
      }
      if (touched) {
        this.scheduleSave();
        this.pushItemStates();
      }
    } catch (error) {
      this.log('WARN', `Widget spacing failed: ${error.message}`);
    } finally {
      this.adjustingSpacing = false;
    }
  }

  pushItemStates() {
    for (const item of this.floatingItems()) this.floating.pushState(item);
  }

  // -------------------------------------------------------------- placements

  workAreaForItem(item) {
    const id = item?.placement?.monitorDeviceId;
    if (id) {
      const work = screens.workAreaOfId(id);
      if (work) return work;
    }
    return screens.primaryWorkArea();
  }

  screenPositionFor(item, width, height) {
    const p = item.placement;
    if (p.monitorDeviceId) {
      return screens.restoreForAnchor(p, width, height);
    }
    const work = this.workAreaForItem(item);
    return screens.clampToWorkArea(
      { x: Number(p.x) || 0, y: Number(p.y) || 0, width: width || 320, height: height || 200 },
      work,
    );
  }

  captureAnchor(item, point = null) {
    const b = this.floating.get(item.instanceId)?.win.getBounds() || {
      x: item.placement.x,
      y: item.placement.y,
      width: item.placement.width,
      height: item.placement.height,
    };
    const anchor = screens.anchorFor(b, point);
    Object.assign(item.placement, anchor);
    item.placement.x = b.x;
    item.placement.y = b.y;
    item.placement.width = b.width || item.placement.width;
    item.placement.height = b.height || item.placement.height;
  }

  placeDetached(instanceId, x, y, width, height, { userMove = true, anchorPoint = null } = {}) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.x = Math.round(x);
    item.placement.y = Math.round(y);
    if (width) item.placement.width = Math.round(width);
    if (height) item.placement.height = Math.round(height);
    item.placement.autoPlace = false;
    if (userMove) item.placement.hidden = false;
    this.captureAnchor(item, anchorPoint);
    this.active.hasSavedState = true;
    this.scheduleSave();
  }

  setDetachedSize(instanceId, width, height) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    if (Math.abs((item.placement.width || 0) - width) < 0.5 && Math.abs((item.placement.height || 0) - height) < 0.5) return;
    const changed = Math.abs((item.placement.width || 0) - width) >= 0.5 || Math.abs((item.placement.height || 0) - height) >= 0.5;
    item.placement.width = Math.round(width);
    item.placement.height = Math.round(height);
    if (!item.placement.monitorDeviceId) this.captureAnchor(item);
    // A manually placed widget whose content height changes is re-fitted around
    // its neighbours (upstream SetDetachedSize).
    if (item.placement.manuallyPositioned && !this.adjustingSpacing && changed) this.droppedWidgets.add(instanceId);
    this.scheduleSave();
    if (this.adjustingSpacing || !changed) return;
    if (this.initialArrangement.has(instanceId)) this.queueInitialArrange();
    this.queueWidgetSpacing();
  }

  isGridSnapEnabled(instanceId) {
    return this.itemFor(instanceId)?.placement?.snapToGrid !== false;
  }

  isResizing(instanceId) {
    return this.resizeMode.has(instanceId);
  }

  toggleResizeMode(instanceId) {
    if (this.resizeMode.has(instanceId)) this.resizeMode.delete(instanceId);
    else this.resizeMode.add(instanceId);
    this.floating.setResizeMode(instanceId, this.resizeMode.has(instanceId));
  }

  endResizeMode(instanceId) {
    if (!this.resizeMode.delete(instanceId)) return;
    this.floating.setResizeMode(instanceId, false);
  }

  onWidgetWindowClosed(instanceId) {
    if (this.shuttingDown) return;
    if (this.suppressClosed.has(instanceId)) return;
    this.removeInstance(instanceId);
  }

  destroyFloating(instanceId) {
    this.suppressClosed.add(instanceId);
    this.floating.destroy(instanceId);
    setTimeout(() => this.suppressClosed.delete(instanceId), 0);
  }

  // ------------------------------------------------------------ layout edits

  resolveAutoPlace(item) {
    const work = this.workAreaForItem(item);
    const size = {
      width: clamp(Number(item.placement.width) || 320, 220, 1200),
      height: clamp(Number(item.placement.height) || 200, 120, 1600),
    };
    const pad = this.widgetSpacing();
    const gapX = pad.left + pad.right;
    const gapY = pad.top + pad.bottom;
    const zoom = item.placement.largeSize ? 1.35 : 1;
    const inset = this.widgetInset(zoom);
    const others = [];
    for (const other of this.floatingItems()) {
      if (other.instanceId === item.instanceId) continue;
      const entry = this.floating.get(other.instanceId);
      const b = entry && !entry.destroyed
        ? entry.win.getBounds()
        : { x: other.placement.x, y: other.placement.y, width: other.placement.width || 320, height: other.placement.height || 200 };
      const z = entry?.zoom || 1;
      const o = this.widgetInset(z);
      others.push({
        x: b.x + o,
        y: b.y + o,
        width: b.width - 2 * o,
        height: b.height - 2 * o,
      });
    }
    const visible = (x, y) => ({ x: x + inset, y: y + inset, width: size.width - 2 * inset, height: size.height - 2 * inset });
    const free = (x, y) => {
      const cand = visible(x, y);
      return others.every((other) => {
        const grown = {
          x: other.x - gapX,
          y: other.y - gapY,
          width: other.width + 2 * gapX,
          height: other.height + 2 * gapY,
        };
        return !screens.intersects(grown, cand);
      });
    };
    let leftLimit = work.x + screens.MARGIN;
    let rightLimit = work.x + work.width - screens.MARGIN;
    const reserve = { enabled: this.sidebar.isVisible, edge: this.store.settings.sidebarEdge, width: this.sidebar.currentWidth };
    if (reserve.enabled) {
      const side = Math.max(0, reserve.width) + screens.GAP;
      if (reserve.edge === 'left') leftLimit = work.x + side;
      else rightLimit = work.x + work.width - side;
    }
    // Prefer stacking in the rightmost existing column so the new widget
    // lines up with the others and keeps the configured gaps.
    const rightmostCard = others.length ? Math.max(...others.map((o) => o.x + o.width)) : 0;
    const preferredColumnX = others.length ? rightmostCard + inset - size.width : rightLimit - size.width;
    let startX = Math.min(rightLimit - size.width, Math.max(leftLimit - size.width + inset, preferredColumnX));
    const stepX = size.width + gapX - 2 * inset;
    let bestX = Math.max(work.x, rightLimit - size.width);
    let bestY = work.y + screens.MARGIN;
    let found = false;
    for (let x = startX; x >= leftLimit - size.width + inset - 0.5 && !found; x -= stepX) {
      let y = work.y + screens.MARGIN;
      let guard = 0;
      while (y + size.height <= work.y + work.height - screens.MARGIN + 0.5 && guard < 60) {
        guard += 1;
        if (free(x, y)) {
          bestX = x;
          bestY = y;
          found = true;
          break;
        }
        const cand = visible(x, y);
        let nextY = Infinity;
        for (const other of others) {
          const grown = {
            x: other.x - gapX,
            y: other.y - gapY,
            width: other.width + 2 * gapX,
            height: other.height + 2 * gapY,
          };
          if (screens.intersects(grown, cand)) {
            nextY = Math.min(nextY, other.y + other.height + gapY - inset);
          }
        }
        if (!Number.isFinite(nextY) || nextY <= y + 0.5) break;
        y = nextY;
      }
    }
    if (!found) {
      bestX = Math.max(work.x + screens.MARGIN, Math.min(work.x + screens.MARGIN + others.length * 28, work.x + work.width - size.width - screens.MARGIN));
      bestY = Math.max(work.y + screens.MARGIN, Math.min(work.y + screens.MARGIN + others.length * 28, work.y + work.height - size.height - screens.MARGIN));
    }
    const rect = {
      x: Math.round(bestX),
      y: Math.round(bestY),
      width: Math.round(size.width),
      height: Math.round(size.height),
      heightLimit: 0,
    };
    Object.assign(item.placement, rect);
    item.placement.autoPlace = false;
    this.captureAnchor(item);
    this.scheduleSave();
    return rect;
  }

  addWidget(widgetId, options = {}) {
    const widget = defs.widget(widgetId);
    if (!widget) return null;
    // Widgets added from the tray always come out as floating widgets, never
    // docked into the sidebar, regardless of the current display mode.
    const docked = options.docked ?? false;
    const created = defs.item(widget.id);
    created.settingsJson = JSON.stringify(defs.normalizeSettings(widget.id, options.settings || widget.defaults));
    if (options.titleOverride) created.titleOverride = options.titleOverride;
    created.placement.docked = Boolean(docked);
    created.placement.autoPlace = !docked;
    created.placement.layer = 'normal';
    if (options.placement) Object.assign(created.placement, options.placement);
    this.items.push(this.normalizeItem(created));

    if (docked) {
      this.sidebar.refresh();
    } else {
      this.resolveAutoPlace(created);
      this.floating.create(created);
    }
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    this.log('INFO', `Added widget '${widget.id}' (${docked ? 'docked' : 'floating'})`);
    return created;
  }

  toggleWidget(widgetId) {
    const ofType = this.items.filter((item) => item.widgetId === String(widgetId).toLowerCase());
    const shown = ofType.filter((item) => !item.placement.hidden);
    if (shown.length) {
      for (const item of shown) this.hideInstance(item.instanceId);
      return;
    }
    const hidden = ofType[0];
    if (hidden) {
      this.showInstance(hidden.instanceId);
      return;
    }
    this.addWidget(widgetId);
  }

  isWidgetShown(widgetId) {
    return this.items.some((item) => item.widgetId === String(widgetId).toLowerCase() && !item.placement.hidden);
  }

  showAllHardwareWidgets() {
    for (const widgetId of defs.DEFAULT_WIDGET_IDS) {
      if (this.isWidgetShown(widgetId)) continue;
      const hidden = this.items.find((item) => item.widgetId === widgetId);
      if (hidden) this.showInstance(hidden.instanceId);
      else this.addWidget(widgetId);
    }
    this.afterLayoutChange();
  }

  hideInstance(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || item.placement.hidden) return false;
    item.placement.hidden = true;
    this.destroyFloating(instanceId);
    this.endResizeMode(instanceId);
    this.initialArrangement.delete(instanceId);
    this.weatherState.delete(instanceId);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    return true;
  }

  showInstance(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || !item.placement.hidden) return false;
    item.placement.hidden = false;
    // A widget brought back from the tray always appears as a floating
    // widget; a previously docked hidden item is converted instead of being
    // shown inside the sidebar.
    if (item.placement.docked) {
      item.placement.docked = false;
      item.placement.autoPlace = true;
    }
    if (!item.placement.docked) {
      if (item.placement.autoPlace) this.resolveAutoPlace(item);
      this.floating.create(item);
    }
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    return true;
  }

  removeInstance(instanceId) {
    const index = this.items.findIndex((item) => item.instanceId === instanceId);
    if (index < 0) return;
    const [item] = this.items.splice(index, 1);
    this.destroyFloating(instanceId);
    this.endResizeMode(instanceId);
    this.initialArrangement.delete(instanceId);
    this.weatherState.delete(instanceId);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    this.log('INFO', `Removed widget '${this.titleFor(item)}' (${item.widgetId})`);
  }

  dockInstance(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || item.placement.docked || item.placement.hidden) return false;
    this.destroyFloating(instanceId);
    this.endResizeMode(instanceId);
    this.initialArrangement.delete(instanceId);
    item.placement.docked = true;
    item.placement.autoPlace = false;
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    this.log('INFO', `Docked widget '${this.titleFor(item)}'`);
    return true;
  }

  detachInstance(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || !item.placement.docked || item.placement.hidden) return false;
    item.placement.docked = false;
    item.placement.autoPlace = true;
    if (!item.placement.layer) item.placement.layer = 'normal';
    this.resolveAutoPlace(item);
    this.floating.create(item);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.afterLayoutChange();
    this.log('INFO', `Detached widget '${this.titleFor(item)}'`);
    return true;
  }

  switchToSidebar() {
    this.store.settings.displayMode = 'sidebar';
    this.store.saveSettings();
    for (const item of [...this.items]) {
      if (!item.placement.docked && !item.placement.hidden) {
        try {
          this.dockInstance(item.instanceId);
        } catch (error) {
          this.log('ERROR', `Could not dock '${item.widgetId}'`, error);
        }
      }
    }
    this.sidebar.applySettings();
    this.afterLayoutChange();
    this.log('INFO', 'Switched to sidebar mode');
  }

  switchToWidgets() {
    this.store.settings.displayMode = 'widgets';
    this.store.saveSettings();
    for (const item of [...this.items]) {
      if (item.placement.docked && !item.placement.hidden) {
        this.detachInstance(item.instanceId);
      }
    }
    this.afterLayoutChange();
    this.log('INFO', 'Switched to widgets mode');
  }

  resetFloatPositions() {
    const floating = this.floatingItems();
    if (!floating.length) return 0;
    for (const item of floating) item.placement.autoPlace = true;
    for (const item of floating) {
      const rect = this.resolveAutoPlace(item);
      item.placement.monitorIndex = 0;
      const entry = this.floating.get(item.instanceId);
      if (entry) {
        const b = entry.win.getBounds();
        entry.restoring = true;
        entry.win.setBounds({ x: rect.x, y: rect.y, width: b.width, height: b.height }, false);
        entry.restoring = false;
        this.placeDetached(item.instanceId, rect.x, rect.y, b.width, b.height, { userMove: true });
      }
    }
    this.scheduleSave();
    this.refreshWidgetSpacing(true);
    this.log('INFO', `Reset positions of ${floating.length} floating widget(s)`);
    return floating.length;
  }

  // ---------------------------------------------------------------- layout IO

  activateLayout(name) {
    const layout = this.layouts.activate(name);
    if (!layout) return false;
    this.normalizeLayout(layout);
    this.store.settings.activeLayout = layout.name;
    if (layout.theme) this.store.settings.theme = String(layout.theme).toLowerCase() === 'light' ? 'light' : 'dark';
    this.store.saveSettings();
    this.materialize();
    this.log('INFO', `Switched to layout '${layout.name}' (${layout.items.length} items)`);
    return true;
  }

  saveCurrentAs(name) {
    const clean = String(name || '').trim();
    if (!clean) return { ok: false, error: 'Enter a name for the layout.' };
    if (defs.isPreset(clean)) return { ok: false, error: 'That name is reserved for a built-in preset. Pick another name.' };
    try {
      const layout = clone(this.active);
      layout.name = clean;
      layout.id = clean.toLowerCase();
      this.layouts.saveAs(layout, clean);
      this.active.name = clean;
      this.active.id = clean.toLowerCase();
      this.layouts.saveActive(clone(this.active));
      this.store.settings.activeLayout = clean;
      this.store.saveSettings();
      this.log('INFO', `Saved current layout as '${clean}'`);
      return { ok: true, name: clean };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  resetToPreset() {
    const fresh = this.layouts.resetToPreset(this.active.name);
    if (!fresh) return false;
    this.normalizeLayout(fresh);
    if (fresh.theme) this.store.settings.theme = fresh.theme;
    this.store.saveSettings();
    this.materialize();
    this.log('INFO', `Layout '${fresh.name}' reset to its preset`);
    return true;
  }

  setTheme(theme) {
    const value = String(theme).toLowerCase() === 'light' ? 'light' : 'dark';
    this.store.settings.theme = value;
    this.active.theme = value;
    this.store.saveSettings();
    this.scheduleSave();
    this.pushAllStates();
    this.sidebar.refresh();
  }

  setCardFrame(show) {
    this.store.settings.cardFrameV2 = Boolean(show);
    this.store.saveSettings();
    this.pushAllStates();
    this.sidebar.refresh();
  }

  // --------------------------------------------------------- widget appearance

  setLayerForInstance(instanceId, layer) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.layer = ['top', 'normal', 'bottom'].includes(layer) ? layer : 'normal';
    item.placement.alwaysOnTop = item.placement.layer === 'top';
    this.floating.applyItem(item);
    this.pushItemState(item);
    this.scheduleSave();
  }

  setOpacityForInstance(instanceId, opacity) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.opacity = clamp(Number(opacity), 0, 1);
    this.floating.applyItem(item);
    this.pushItemState(item);
    this.scheduleSave();
  }

  setThemeForInstance(instanceId, theme) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.theme = theme ? (String(theme).toLowerCase() === 'light' ? 'light' : 'dark') : null;
    this.floating.applyItem(item);
    this.pushItemState(item);
    this.scheduleSave();
  }

  setClickThroughForInstance(instanceId, enabled) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    item.placement.clickThrough = Boolean(enabled);
    this.floating.applyItem(item);
    this.pushItemState(item);
    this.scheduleSave();
  }

  setLargeForInstance(instanceId, large) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    const next = Boolean(large);
    if (Boolean(item.placement.largeSize) === next) return;
    const scale = 1.35;
    const baseWidth = 320;
    const entry = !item.placement.docked ? this.floating.get(instanceId) : null;
    const prevZoom = entry?.zoom || (item.placement.largeSize ? scale : 1);
    const nextZoom = next ? scale : 1;
    const ratio = nextZoom / prevZoom;
    item.placement.largeSize = next;
    if (!item.placement.docked) {
      const current = entry ? entry.win.getBounds() : null;
      const width = Math.round(baseWidth * nextZoom);
      const height = Math.max(60, Math.round((current?.height || item.placement.height || 200) * ratio));
      item.placement.width = width;
      item.placement.height = height;
      if (entry) {
        entry.fitScale = 1;
        this.floating.applyItem(item);
        const b = entry.win.getBounds();
        entry.restoring = true;
        entry.suppressMoved = true;
        entry.win.setBounds({ x: b.x, y: b.y, width, height }, false);
        entry.suppressMoved = false;
        entry.restoring = false;
        entry.lastWidth = width;
        entry.lastHeight = height;
      }
      if (item.placement.manuallyPositioned && !this.adjustingSpacing) this.droppedWidgets.add(instanceId);
      if (!this.adjustingSpacing) this.queueWidgetSpacing();
    }
    this.sidebar.refresh();
    this.pushItemState(item);
    this.scheduleSave();
  }

  appearanceStateFor(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item) return null;
    return {
      opacity: Number(item.placement.opacity ?? 1),
      layer: item.placement.layer || (item.placement.alwaysOnTop ? 'top' : 'normal'),
      clickThrough: Boolean(item.placement.clickThrough),
      theme: item.placement.theme || '',
    };
  }

  applyAppearanceState(instanceId, state, { persist = false } = {}) {
    const item = this.itemFor(instanceId);
    if (!item || !state) return;
    item.placement.opacity = clamp(Number(state.opacity ?? 1), 0, 1);
    item.placement.layer = ['top', 'normal', 'bottom'].includes(state.layer) ? state.layer : 'normal';
    item.placement.alwaysOnTop = item.placement.layer === 'top';
    item.placement.clickThrough = Boolean(state.clickThrough);
    item.placement.theme = state.theme ? (String(state.theme).toLowerCase() === 'light' ? 'light' : 'dark') : null;
    this.floating.applyItem(item);
    this.pushItemState(item);
    if (persist) this.scheduleSave();
  }

  beginAppearancePreview(instanceId) {
    this.previewOrigins.set(instanceId, this.appearanceStateFor(instanceId));
  }

  endAppearancePreview(instanceId) {
    this.previewOrigins.delete(instanceId);
  }

  // --------------------------------------------------------------- widget data

  bootstrapWidget(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item) return null;
    return {
      instanceId,
      widgetId: item.widgetId,
      title: this.titleFor(item),
      settings: this.settingsFor(item),
      appearance: this.appearanceFor(item, { scale: 1 }),
      snapshot: this.snapshot,
      aux: this.auxFor(item),
      clickThrough: Boolean(item.placement.clickThrough),
      large: Boolean(item.placement.largeSize),
    };
  }

  auxFor(item) {
    const aux = {};
    if (item.widgetId === 'weather') aux.weather = this.weatherState.get(item.instanceId)?.data || this.weatherState.get(item.instanceId) || null;
    if (item.widgetId === 'media') aux.media = this.mediaMeta;
    return aux;
  }

  pushItemState(item) {
    if (!item) return;
    if (item.placement.docked) this.sidebar.pushState();
    else this.floating.pushState(item);
  }

  pushAllStates() {
    for (const item of this.floatingItems()) this.floating.pushState(item);
    this.sidebar.pushState();
  }

  pushMedia() {
    for (const item of this.floatingItems()) {
      if (item.widgetId === 'media') this.floating.pushState(item);
    }
    this.sidebar.pushState();
  }

  // ------------------------------------------------------------------ weather

  syncWeather(force) {
    for (const item of this.items) {
      if (item.widgetId !== 'weather' || item.placement.hidden) continue;
      const settings = this.settingsFor(item);
      const signature = `${settings.locationName}|${settings.resolvedLocation}|${settings.latitude}|${settings.longitude}|${settings.dailyDays}`;
      const entry = this.weatherState.get(item.instanceId);
      const due = !entry || force || entry.signature !== signature || Date.now() - entry.at > Math.max(10, Number(settings.refreshMinutes) || 30) * 60_000;
      if (due) this.requestWeather(item, settings, signature);
    }
  }

  async requestWeather(item, settings, signature) {
    const id = item.instanceId;
    if (this.weatherBusy.has(id)) return;
    this.weatherBusy.add(id);
    try {
      const data = await weather.forecast(settings);
      let finalSignature = signature;
      if (data?.ok) {
        const next = { ...settings, resolvedLocation: data.resolved || settings.locationName };
        if (Number.isFinite(Number(data.latitude))) next.latitude = Number(data.latitude);
        if (Number.isFinite(Number(data.longitude))) next.longitude = Number(data.longitude);
        const changed =
          next.resolvedLocation !== settings.resolvedLocation ||
          Number(next.latitude) !== Number(settings.latitude) ||
          Number(next.longitude) !== Number(settings.longitude);
        if (changed) {
          this.saveSettingsFor(item, next);
          finalSignature = `${next.locationName}|${next.resolvedLocation}|${next.latitude}|${next.longitude}|${next.dailyDays}`;
          this.scheduleSave();
        }
      }
      this.weatherState.set(id, {
        data: data || { ok: false, reason: 'offline' },
        at: Date.now(),
        signature: finalSignature,
      });
      this.pushItemState(item);
    } catch (error) {
      this.weatherState.set(id, { data: { ok: false, reason: 'offline' }, at: Date.now(), signature });
      this.pushItemState(item);
      this.log('WARN', `Weather refresh failed: ${error.message}`);
    } finally {
      this.weatherBusy.delete(id);
    }
  }

  refreshWeatherFor(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || item.widgetId !== 'weather') return;
    this.weatherState.delete(instanceId);
    const settings = this.settingsFor(item);
    this.requestWeather(item, settings, `${settings.locationName}|${settings.resolvedLocation}|${settings.latitude}|${settings.longitude}|${settings.dailyDays}`);
  }

  // -------------------------------------------------------------------- trash

  updateTrashNeed() {
    const needed = this.items.some((item) => item.widgetId === 'recyclebin' && !item.placement.hidden);
    if (this.metrics.needsTrash !== needed) this.metrics.setNeeds({ trash: needed });
  }

  async emptyTrash() {
    try {
      await this.metrics.trash.empty();
      await this.metrics.tick();
      return true;
    } catch (error) {
      this.log('WARN', `Empty Trash failed: ${error.message}`);
      return false;
    }
  }

  afterLayoutChange() {
    this.queueWidgetSpacing();
    this.sidebar.refresh();
    this.updateTrashNeed();
    this.syncWeather(false);
    this.pushAllStates();
  }

  // -------------------------------------------------------------- dialogs/data

  openWidgetSettings(instanceId) {
    return this.dialogs.widgetSettings(instanceId);
  }

  openSensorSelection(instanceId) {
    return Boolean(this.dialogs.sensorSelection(instanceId));
  }

  showSidebarCardMenu(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item) return;
    const large = Boolean(item.placement.largeSize);
    const template = [
      {
        label: 'Size',
        submenu: [
          { label: 'Regular', type: 'checkbox', checked: !large, click: () => this.setLargeForInstance(instanceId, false) },
          { label: 'Large', type: 'checkbox', checked: large, click: () => this.setLargeForInstance(instanceId, true) },
        ],
      },
      ...(item.widgetId === 'sensors'
        ? [{ label: 'Choose sensors…', click: () => this.openSensorSelection(instanceId) }]
        : []),
      { label: 'Detach window', click: () => this.detachInstance(instanceId) },
      { label: 'Settings…', click: () => this.openWidgetSettings(instanceId) },
      { type: 'separator' },
      { label: 'Remove widget', click: () => this.removeInstance(instanceId) },
    ];
    Menu.buildFromTemplate(template).popup({ window: this.sidebar.win || undefined });
  }

  widgetDialogData(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item) return null;
    const widget = defs.widget(item.widgetId);
    const settings = this.settingsFor(item);
    const schema = defs.schemaFor(item.widgetId)
      .map((group) => ({ ...group, fields: group.fields.filter((field) => !field.hidden) }))
      .filter((group) => group.fields.length > 0);

    const adapters = (this.snapshot?.adapters || []).map((adapter) => ({
      value: adapter.name,
      label: adapter.isUp ? adapter.name : `${adapter.name} (disconnected)`,
    }));
    const drives = (this.snapshot?.drives || []).map((drive) => ({ value: drive.name, label: drive.name }));

    return {
      instanceId,
      widgetId: item.widgetId,
      title: this.titleFor(item),
      description: widget?.description || '',
      settings,
      defaults: widget ? widget.defaults : {},
      schema,
      options: {
        adapters,
        drives,
        // Used by settings with MaxSource="cpuThreads" (upstream caps the
        // "Cores shown" slider at the logical processor count).
        cpuThreads: this.snapshot?.cpu?.perCoreLoad?.length || 0,
      },
      appearance: item.placement.docked ? null : this.appearanceStateFor(instanceId),
      theme: this.theme,
      vars: this.appearanceFor(item, { scale: 1 }).vars,
    };
  }

  saveWidgetSettings(instanceId, input = {}) {
    const item = this.itemFor(instanceId);
    if (!item) return { ok: false, error: 'This widget no longer exists.' };
    const next = defs.normalizeSettings(item.widgetId, input.settings || {});
    if (input.pickedCity) {
      next.locationName = input.pickedCity.name;
      next.resolvedLocation = input.pickedCity.name;
      next.latitude = Number(input.pickedCity.latitude);
      next.longitude = Number(input.pickedCity.longitude);
    }
    // Keep manually edited coordinates when the city text was not re-picked.
    for (const key of ['latitude', 'longitude']) {
      if (input.settings && Number.isFinite(Number(input.settings[key]))) next[key] = Number(input.settings[key]);
    }
    this.saveSettingsFor(item, next);
    if (input.appearance) this.applyAppearanceState(instanceId, input.appearance, { persist: true });
    this.refreshWeatherFor(instanceId);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.pushItemState(item);
    this.sidebar.refresh();
    // Re-fit the edited widget around its neighbours (upstream PersistSettings).
    if (!item.placement.docked) {
      this.droppedWidgets.add(instanceId);
      this.queueWidgetSpacing();
    }
    this.log('INFO', `Settings edited for '${this.titleFor(item)}'`);
    return { ok: true, settings: next };
  }

  appSettingsData() {
    return {
      settings: { ...this.store.settings },
      monitors: screens.describeMonitors().map(({ id, label, display }) => ({
        id,
        label,
        bounds: display.bounds,
      })),
      version: app.getVersion(),
      autostart: this.autostart.isEnabled(),
      dataDir: this.store.dataDir,
    };
  }

  saveAppSettings(input = {}) {
    const s = this.store.settings;
    if (input.pollIntervalMs != null) s.pollIntervalMs = clamp(Math.round(Number(input.pollIntervalMs) || 1000), 200, 60_000);
    if (input.loadGpu != null) s.loadGpu = Boolean(input.loadGpu);
    if (input.loadDrives != null) s.loadDrives = Boolean(input.loadDrives);
    if (input.loadNetwork != null) s.loadNetwork = Boolean(input.loadNetwork);
    if (input.theme != null) s.theme = String(input.theme).toLowerCase() === 'light' ? 'light' : 'dark';
    if (input.cardFrameV2 != null) s.cardFrameV2 = Boolean(input.cardFrameV2);
    if (input.sidebarWidth != null) s.sidebarWidth = clamp(Math.round(Number(input.sidebarWidth) || s.sidebarWidth), 240, 560);
    if (input.sidebarEdge != null) s.sidebarEdge = String(input.sidebarEdge).toLowerCase() === 'left' ? 'left' : 'right';
    if (input.sidebarScreenId != null) s.sidebarScreenId = String(input.sidebarScreenId || '');
    s.sidebarAutoHide = Boolean(input.sidebarAutoHide);
    s.sidebarPinned = Boolean(input.sidebarPinned);
    s.sidebarCardOpacity = clamp(Number(input.sidebarCardOpacity ?? 1), 0, 1);
    s.sidebarShowTitle = Boolean(input.sidebarShowTitle);
    s.sidebarBackground = Boolean(input.sidebarBackground);
    s.sidebarLayer = ['top', 'normal', 'bottom'].includes(input.sidebarLayer) ? input.sidebarLayer : s.sidebarLayer;
    s.startWithWindows = Boolean(input.startWithWindows);
    s.automaticUpdates = Boolean(input.automaticUpdates);
    const readPadding = (key) => {
      if (input[key] == null || input[key] === '') return s[key];
      const value = Math.round(Number(input[key]));
      if (!Number.isFinite(value) || value < 0 || value > 100) return null;
      return value;
    };
    const left = readPadding('widgetPaddingLeft');
    const right = readPadding('widgetPaddingRight');
    const top = readPadding('widgetPaddingTop');
    const bottom = readPadding('widgetPaddingBottom');
    if ([left, right, top, bottom].some((value) => value == null)) {
      return { ok: false, error: 'Widget spacing must be a whole number from 0 to 100.' };
    }
    const spacingChanged =
      left !== s.widgetPaddingLeft || right !== s.widgetPaddingRight || top !== s.widgetPaddingTop || bottom !== s.widgetPaddingBottom;
    s.widgetPaddingLeft = left;
    s.widgetPaddingRight = right;
    s.widgetPaddingTop = top;
    s.widgetPaddingBottom = bottom;

    this.active.theme = s.theme;
    this.store.saveSettings();
    this.metrics.setIntervalMs(s.pollIntervalMs);
    this.metrics.setLoadFlags({ gpu: s.loadGpu, drives: s.loadDrives, network: s.loadNetwork });
    this.autostart.apply();
    this.sidebar.applySettings();
    this.refreshWidgetSpacing(spacingChanged);
    this.pushAllStates();
    this.scheduleSave();
    return { ok: true, settings: { ...s } };
  }

  searchCities(query) {
    return weather.searchCities(query);
  }

  /** Offline world-clock catalog (upstream bundled Cities.txt). */
  clockCatalog() {
    try {
      return fs.readFileSync(path.join(app.getAppPath(), 'resources', 'cities.txt'), 'utf8');
    } catch (error) {
      this.log('WARN', `World clock catalog unavailable: ${error.message}`);
      return '';
    }
  }

  /** Data for the Hardware sensors sensor picker dialog. */
  sensorSelectionData(instanceId) {
    const item = this.itemFor(instanceId);
    if (!item || item.widgetId !== 'sensors') return null;
    const settings = this.settingsFor(item);
    return {
      instanceId,
      title: 'Hardware sensor settings',
      hiddenSensorIds: Array.isArray(settings.hiddenSensorIds) ? settings.hiddenSensorIds : [],
      sensorLabels: settings.sensorLabels && typeof settings.sensorLabels === 'object' ? settings.sensorLabels : {},
      useFahrenheit: Boolean(settings.useFahrenheit),
      sensors: (this.snapshot?.sensors || []).filter((sensor) => sensor.kind === 'temperature' || sensor.kind === 'fan'),
    };
  }

  /** Saves the sensor picker result; unavailable sensors keep their previous edits. */
  saveSensorSelection(instanceId, input = {}) {
    const item = this.itemFor(instanceId);
    if (!item || item.widgetId !== 'sensors') return { ok: false, error: 'This widget no longer exists.' };
    const settings = this.settingsFor(item);
    const hiddenSensorIds = Array.isArray(input.hiddenSensorIds)
      ? input.hiddenSensorIds.filter((value) => typeof value === 'string')
      : Array.isArray(settings.hiddenSensorIds) ? settings.hiddenSensorIds : [];
    const sensorLabels = {};
    if (input.sensorLabels && typeof input.sensorLabels === 'object') {
      for (const [key, value] of Object.entries(input.sensorLabels)) {
        if (typeof value === 'string' && value.trim()) sensorLabels[key] = value.trim();
      }
    }
    const next = defs.normalizeSettings('sensors', { ...settings, hiddenSensorIds, sensorLabels });
    this.saveSettingsFor(item, next);
    this.active.hasSavedState = true;
    this.scheduleSave();
    this.pushItemState(item);
    this.sidebar.refresh();
    this.log('INFO', `Sensor selection updated for '${this.titleFor(item)}'`);
    return { ok: true, settings: next };
  }

  aboutData() {
    return {
      version: app.getVersion(),
      electron: process.versions.electron,
      chrome: process.versions.chrome,
      node: process.versions.node,
      dataDir: this.store.dataDir,
    };
  }

  monitorLabels() {
    return screens.describeMonitors().map(({ id, label, display }) => ({ id, label, bounds: display.bounds }));
  }

  identifyScreens(ids) {
    const all = this.monitorLabels();
    const labels = Array.isArray(ids) && ids.length ? all.filter((entry) => ids.includes(entry.id)) : all;
    this.dialogs.identify(labels);
  }

  checkUpdates(manual) {
    return this.updates.check(Boolean(manual));
  }

  hardwareReport() {
    const text = this.metrics.hardwareReport();
    const file = path.join(this.store.dataDir, 'hardware-report.txt');
    try {
      fs.writeFileSync(file, text, 'utf8');
      shell.openPath(file).catch(() => {});
    } catch (error) {
      this.log('WARN', `Could not write hardware report: ${error.message}`);
    }
    return file;
  }

  // ---------------------------------------------------------------- menu hook

  popupAppMenu(win) {
    if (this.tray) this.tray.popup(win);
  }

  // --------------------------------------------------------------- persistence

  scheduleSave() {
    if (this.shuttingDown) return;
    this.active.hasSavedState = true;
    clearTimeout(this.saveTimer);
    const snapshot = clone(this.active);
    this.saveTimer = setTimeout(() => {
      if (this.shuttingDown) return;
      try {
        this.layouts.saveActive(snapshot);
      } catch (error) {
        this.log('ERROR', 'Failed to save active layout', error);
      }
    }, 500);
  }

  flush() {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    try {
      this.layouts.saveActive(clone(this.active));
      this.store.saveSettings();
    } catch (error) {
      this.log('ERROR', 'Failed to flush layout', error);
    }
  }

  shutdown() {
    if (this.shuttingDown) return;
    this.shuttingDown = true;
    this.flush();
    clearInterval(this.weatherTimer);
    clearTimeout(this.arrangeTimer);
    try {
      this.metrics.stop();
    } catch {
      /* ignore */
    }
    this.floating.stop();
    this.sidebar.destroy();
    this.dialogs.closeAll();
  }

  /** Set by index.js so the tray can exit through one teardown path. */
  requestQuit() {
    if (typeof this.quitHandler === 'function') this.quitHandler();
    else app.quit();
  }
}

module.exports = { Controller };
