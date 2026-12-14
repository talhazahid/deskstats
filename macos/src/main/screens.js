'use strict';

const { screen } = require('electron');

/**
 * Monitor helpers. Electron reports display bounds in DIPs (points), which is
 * exactly what BrowserWindow uses, so no DPI conversion is needed. Layouts keep
 * a stable display id plus the offset from that display's work-area origin,
 * mirroring the way the Windows build anchors widgets.
 */

function all() {
  return screen.getAllDisplays();
}

function primary() {
  return screen.getPrimaryDisplay();
}

function idOf(display) {
  return display ? `display-${display.id}` : '';
}

function displayById(id) {
  if (!id) return null;
  return all().find((d) => idOf(d) === String(id)) || null;
}

function workArea(display) {
  const d = display || primary();
  const area = d.workArea || d.bounds;
  return { x: area.x, y: area.y, width: area.width, height: area.height };
}

function primaryWorkArea() {
  return workArea(primary());
}

function workAreaOfId(id) {
  return workArea(displayById(id));
}

/** Human label used by App settings and "Identify screens". */
function labelOf(display) {
  const d = display;
  const size = `${Math.round(d.bounds.width)}×${Math.round(d.bounds.height)}`;
  const name = String(d.label || '').trim();
  if (d.id === primary().id) {
    return `${name ? `${name} — ` : 'Main screen — '}${size}`;
  }
  const p = primary().bounds;
  let position = 'Screen';
  if (d.bounds.x < p.x) position = 'Left screen';
  else if (d.bounds.x > p.x) position = 'Right screen';
  else if (d.bounds.y < p.y) position = 'Above';
  else if (d.bounds.y > p.y) position = 'Below';
  return `${name ? `${position}: ${name} — ` : `${position} — `}${size}`;
}

function describeMonitors() {
  return all().map((d) => ({ id: idOf(d), display: d, label: labelOf(d) }));
}

function monitorAt(point) {
  const found = screen.getDisplayNearestPoint({ x: Math.round(point.x), y: Math.round(point.y) });
  return found || primary();
}

function isMainScreen(id) {
  return !id || String(id) === idOf(primary());
}

// Upstream FloatingPlacement constants (1.0.43).
const GAP = 20;
const WIDGET_INSET = 10;
const MARGIN = 16;

const clampNumber = (value, min, max) => Math.max(min, Math.min(max, value));

function inflate(rect, dx, dy) {
  return {
    x: rect.x - dx,
    y: rect.y - dy,
    width: rect.width + 2 * dx,
    height: rect.height + 2 * dy,
  };
}

function contains(area, rect) {
  return (
    rect.x >= area.x - 1e-6 &&
    rect.y >= area.y - 1e-6 &&
    rect.x + rect.width <= area.x + area.width + 1e-6 &&
    rect.y + rect.height <= area.y + area.height + 1e-6
  );
}

function uniqueNumbers(values) {
  return [...new Set(values.map((value) => Math.round(value * 1000) / 1000))];
}

/** The complete widget stays inside the work area, clear of the Dock/menu bar. */
function clampToWorkArea(rect, area) {
  const work = area || primaryWorkArea();
  const minX = work.x + MARGIN;
  const maxX = Math.max(minX, work.x + work.width - rect.width - MARGIN);
  const minY = work.y + MARGIN;
  const maxY = Math.max(minY, work.y + work.height - rect.height - MARGIN);
  return {
    x: Math.round(clampNumber(rect.x, minX, maxX)),
    y: Math.round(clampNumber(rect.y, minY, maxY)),
    width: Math.round(rect.width),
    height: Math.round(rect.height),
  };
}

/** Convert a screen-space rect to a monitor-anchored offset. */
function anchorFor(rect, point = null) {
  const display = point ? monitorAt(point) : monitorAt({ x: rect.x + rect.width / 2, y: rect.y + Math.min(40, rect.height) / 2 });
  const work = workArea(display);
  return {
    monitorDeviceId: idOf(display),
    monitorIndex: display.id,
    monitorOffsetX: Math.round((rect.x - work.x) * 100) / 100,
    monitorOffsetY: Math.round((rect.y - work.y) * 100) / 100,
  };
}

/**
 * Restore a saved monitor offset (port of FloatingPlacement.RestorePixels).
 * The full widget is kept inside the work area with a 16 px margin.
 */
function restoreForAnchor(anchor, width, height) {
  const saved = displayById(anchor.monitorDeviceId);
  const display = saved || primary();
  const work = workArea(display);
  const x = clampNumber(
    Number(anchor.monitorOffsetX) || 0,
    MARGIN,
    Math.max(MARGIN, work.width - (width || 0) - MARGIN),
  );
  const y = clampNumber(
    Number(anchor.monitorOffsetY) || 0,
    MARGIN,
    Math.max(MARGIN, work.height - (height || 0) - MARGIN),
  );
  return { x: Math.round(work.x + x), y: Math.round(work.y + y) };
}

/** Initial column arrangement (port of FloatingPlacement.ArrangeInitial). */
function arrangeInitial(work, sizes) {
  if (!sizes.length) return [];
  const columns = Math.min(
    sizes.length,
    Math.min(3, Math.max(1, Math.floor((work.width - 2 * MARGIN + GAP) / (220 + GAP)))),
  );
  const rows = Math.ceil(sizes.length / columns);
  const width = Math.min(320, Math.max(40, (work.width - 2 * MARGIN - (columns - 1) * GAP) / columns));
  const result = new Array(sizes.length);
  for (let column = 0; column < columns; column += 1) {
    let y = work.y + MARGIN;
    for (let row = 0; row < rows; row += 1) {
      const i = column * rows + row;
      if (i >= sizes.length) break;
      // Preserve full content height even when a column extends below the screen.
      const height = Math.max(24, sizes[i].height);
      result[i] = {
        x: Math.round(work.x + work.width - MARGIN - width - column * (width + GAP)),
        y: Math.round(y),
        width: Math.round(width),
        height: Math.round(height),
        heightLimit: 0,
      };
      y += height + GAP;
    }
  }
  return result;
}

/**
 * Tidy auto-placement used for a single widget added while others are already
 * on screen: start at the right edge, stack down, move left when a column is
 * full (port of LayoutController.ResolveAutoPlace, without measuring).
 */
function resolveAutoPlace(work, size, occupied, sidebarReserve) {
  const w = Math.min(1200, Math.max(200, Math.round(size.width || 320)));
  const h = Math.min(1200, Math.max(120, Math.round(size.height || 200)));
  let rightLimit = work.x + work.width - MARGIN;
  let leftLimit = work.x + MARGIN;
  if (sidebarReserve && sidebarReserve.enabled) {
    const side = Math.max(0, sidebarReserve.width) + MARGIN;
    if (sidebarReserve.edge === 'left') leftLimit = work.x + side;
    else rightLimit = work.x + work.width - side;
  }

  let bestX = Math.max(work.x, rightLimit - w);
  let bestY = work.y + MARGIN;
  let found = false;
  for (let x = rightLimit - w; x >= leftLimit - 0.5 && !found; x -= w + GAP) {
    let y = work.y + MARGIN;
    while (y + h <= work.y + work.height - MARGIN + 0.5) {
      const probe = { x: x + 1, y: y + 1, width: w - 2, height: h - 2 };
      const blocker = occupied.find((o) => intersects(o, probe));
      if (!blocker) {
        bestX = x;
        bestY = y;
        found = true;
        break;
      }
      y = blocker.y + blocker.height + GAP;
    }
  }
  if (!found) {
    bestX = Math.max(work.x, Math.min(work.x + MARGIN + occupied.length * 28, work.x + work.width - w - MARGIN));
    bestY = Math.max(work.y, Math.min(work.y + MARGIN + occupied.length * 28, work.y + work.height - h - MARGIN));
  }
  return {
    x: Math.round(bestX),
    y: Math.round(bestY),
    width: w,
    height: h,
    heightLimit: Math.round(work.height - 2 * MARGIN),
  };
}

function intersects(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Packs rectangles into adjacent columns (right-aligned, top-down) within the
 * work area, shrinking the whole group (scale < 1 in 0.9 steps) only when it
 * cannot fit. Manual widgets keep their preferred spots and push the others to
 * the nearest free grid position. Port of FloatingPlacement.FitWithin.
 */
function fitWithin(work, sizes, preferred, padding = null, manual = null, baseInset = WIDGET_INSET) {
  if (!sizes.length) return { bounds: [], scale: 1 };
  const area = { x: work.x + MARGIN, y: work.y + MARGIN, width: work.width - 2 * MARGIN, height: work.height - 2 * MARGIN };
  const edges = padding || { left: GAP / 2, right: GAP / 2, top: GAP / 2, bottom: GAP / 2 };
  const horizontalGap = clampNumber(Number(edges.left) || 0, 0, 100) + clampNumber(Number(edges.right) || 0, 0, 100);
  const verticalGap = clampNumber(Number(edges.top) || 0, 0, 100) + clampNumber(Number(edges.bottom) || 0, 0, 100);

  let resultBounds = [];
  const pack = (scale) => {
    // Window chrome already contributes an inset on each side; the gap is
    // between visible cards, not transparent window edges.
    const horizontalSpacing = horizontalGap - 2 * baseInset * scale;
    const verticalSpacing = verticalGap - 2 * baseInset * scale;
    const bounds = new Array(sizes.length);
    resultBounds = bounds;

    if (manual && manual.some(Boolean)) {
      const occupied = [];
      const order = [...sizes.keys()].sort(
        (a, b) => Number(Boolean(manual[b])) - Number(Boolean(manual[a])) || sizes[b].height - sizes[a].height,
      );
      const visible = (rect) => ({
        x: rect.x + baseInset * scale,
        y: rect.y + baseInset * scale,
        width: rect.width - 2 * baseInset * scale,
        height: rect.height - 2 * baseInset * scale,
      });
      const free = (rect) => {
        if (!contains(area, rect)) return false;
        const mine = visible(rect);
        return occupied.every((other) => {
          const theirs = inflate(visible(other), Math.max(0, horizontalGap - 0.1), Math.max(0, verticalGap - 0.1));
          return !intersects(theirs, mine);
        });
      };
      for (const i of order) {
        const width = Math.ceil(sizes[i].width * scale);
        const height = Math.ceil(sizes[i].height * scale);
        if (width > area.width || height > area.height) return false;
        const wantedX = clampNumber(preferred[i].x, area.x, area.x + area.width - width);
        const wantedY = clampNumber(preferred[i].y, area.y, area.y + area.height - height);
        let chosen = { x: wantedX, y: wantedY, width, height };
        if (!free(chosen)) {
          const xs = uniqueNumbers([
            ...occupied.flatMap((r) => [r.x, r.x + r.width + horizontalSpacing, r.x - width - horizontalSpacing]),
            wantedX,
            area.x,
            area.x + area.width - width,
          ]);
          const ys = uniqueNumbers([
            ...occupied.flatMap((r) => [r.y, r.y + r.height + verticalSpacing, r.y - height - verticalSpacing]),
            wantedY,
            area.y,
            area.y + area.height - height,
          ]);
          const candidates = [];
          for (const x of xs) for (const y of ys) {
            const rect = { x, y, width, height };
            if (free(rect)) candidates.push(rect);
          }
          if (!candidates.length) return false;
          const dist = (r) => (r.x - wantedX) ** 2 + (r.y - wantedY) ** 2;
          candidates.sort((a, b) => dist(a) - dist(b));
          chosen = candidates[0];
        }
        bounds[i] = chosen;
        occupied.push(chosen);
      }
      return true;
    }

    // Fill adjacent columns rather than retaining scattered saved positions.
    const columns = [];
    const heights = [];
    const order = [...sizes.keys()].sort((a, b) => sizes[b].height - sizes[a].height);
    for (const i of order) {
      const width = Math.ceil(sizes[i].width * scale);
      const height = Math.ceil(sizes[i].height * scale);
      if (width > area.width || height > area.height) return false;
      let column = -1;
      let bestRemaining = Infinity;
      for (let c = 0; c < columns.length; c += 1) {
        const remaining = area.height - heights[c] - verticalSpacing - height;
        if (remaining >= 0 && remaining < bestRemaining) {
          bestRemaining = remaining;
          column = c;
        }
      }
      if (column < 0) {
        column = columns.length;
        columns.push([]);
        heights.push(0);
      }
      if (columns[column].length > 0) heights[column] += verticalSpacing;
      columns[column].push({ index: i, width, height });
      heights[column] += height;
    }
    const totalWidth =
      columns.reduce((sum, column) => sum + Math.max(...column.map((item) => item.width)), 0) +
      horizontalSpacing * (columns.length - 1);
    if (totalWidth > area.width) return false;
    let right = area.x + area.width;
    for (const column of columns) {
      const columnWidth = Math.max(...column.map((item) => item.width));
      const left = right - columnWidth;
      let top = area.y;
      for (const item of column) {
        bounds[item.index] = { x: left, y: top, width: item.width, height: item.height };
        top += item.height + verticalSpacing;
      }
      right = left - horizontalSpacing;
    }
    return true;
  };

  // Keep normal size whenever possible; reduce the complete group only as needed.
  let fit = 1;
  while (!pack(fit) && fit > 0.01) fit *= 0.9;
  pack(fit);
  return { bounds: resultBounds, scale: fit };
}

/**
 * Places a just-dropped widget near its drop point, clear of the other cards.
 * Shrinks it (1 → 0.5 in 0.9 steps) only when the screen has no room.
 * Port of FloatingPlacement.FitDropped.
 */
function fitDropped(work, size, wanted, fixedCards, padding, currentScale = 1, baseInset = WIDGET_INSET) {
  const area = { x: work.x + MARGIN, y: work.y + MARGIN, width: work.width - 2 * MARGIN, height: work.height - 2 * MARGIN };
  const gapX = clampNumber(Number(padding?.left) || 0, 0, 100) + clampNumber(Number(padding?.right) || 0, 0, 100);
  const gapY = clampNumber(Number(padding?.top) || 0, 0, 100) + clampNumber(Number(padding?.bottom) || 0, 0, 100);
  for (let factor = 1; factor >= 0.5 - 1e-9; factor *= 0.9) {
    const width = Math.ceil(size.width * factor);
    const height = Math.ceil(size.height * factor);
    if (width > area.width || height > area.height) continue;
    const inset = baseInset * currentScale * factor;
    const preferred = {
      x: clampNumber(wanted.x, area.x, area.x + area.width - width),
      y: clampNumber(wanted.y, area.y, area.y + area.height - height),
    };
    const free = (candidate) => {
      if (!contains(area, candidate)) return false;
      const shrunk = inflate(candidate, -inset, -inset);
      return fixedCards.every((card) => {
        const grown = inflate(card, Math.max(0, gapX - 0.25), Math.max(0, gapY - 0.25));
        return !intersects(grown, shrunk);
      });
    };
    const chosen = { x: preferred.x, y: preferred.y, width, height };
    if (free(chosen)) return { bounds: chosen, scale: factor };
    const xs = uniqueNumbers([
      ...fixedCards.flatMap((r) => [r.x - gapX - width + inset, r.x + r.width + gapX - inset]),
      preferred.x,
      area.x,
      area.x + area.width - width,
    ]);
    const ys = uniqueNumbers([
      ...fixedCards.flatMap((r) => [r.y - gapY - height + inset, r.y + r.height + gapY - inset]),
      preferred.y,
      area.y,
      area.y + area.height - height,
    ]);
    const candidates = [];
    for (const x of xs) for (const y of ys) {
      const rect = { x, y, width, height };
      if (free(rect)) candidates.push(rect);
    }
    if (candidates.length) {
      const dist = (r) => (r.x - preferred.x) ** 2 + (r.y - preferred.y) ** 2;
      candidates.sort((a, b) => dist(a) - dist(b));
      return { bounds: candidates[0], scale: factor };
    }
  }
  return { bounds: null, scale: 1 };
}

module.exports = {
  GAP,
  WIDGET_INSET,
  MARGIN,
  fitWithin,
  fitDropped,
  all,
  primary,
  idOf,
  displayById,
  workArea,
  primaryWorkArea,
  workAreaOfId,
  labelOf,
  describeMonitors,
  monitorAt,
  isMainScreen,
  clampToWorkArea,
  anchorFor,
  restoreForAnchor,
  arrangeInitial,
  resolveAutoPlace,
  intersects,
};
