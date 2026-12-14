/* Vector weather icons — a Canvas 2D port of upstream WeatherIcon.cs.
   Draws in the same 64 × 64 coordinate space: sun disk from the bundled SDO
   imagery, phase-lit Moon from the LRO map, cloud/rain/snow/lightning shapes
   and the day/night wind, dust and fog atmosphere layers. */

const DUST_THRESHOLD = 50;
const WIND_THRESHOLD = 30;
const SYNODIC_MONTH = 29.530588853;
const NEW_MOON = Date.UTC(2000, 0, 6, 18, 14, 0);
const MOON_FRAMES = 48;
const MOON_COLS = 8;
const MOON_SIZE = 216;

const SILVER = 'rgb(193,211,232)';
const CLOUD = 'M13 45 A10 10 0 0 1 14 25 A15 15 0 0 1 43 23 A11 11 0 1 1 48 45 Z';
const LIGHTNING = 'M32 36 L23 51 H31 L28 63 L43 45 H35 L40 36 Z';
const BREEZE = 'M6 36 H35 C45 36 45 24 36 26 M2 44 H51 C63 44 63 29 53 32 M13 52 H39 C48 52 47 62 39 60';

const cloudPath = new Path2D(CLOUD);
const lightningPath = new Path2D(LIGHTNING);
const breezePath = new Path2D(BREEZE);

/* ------------------------------------------------------------- symbols */

export class WeatherSymbol {
  constructor(code, night = false, phase = 0, dusty = false, windy = false) {
    this.code = code == null ? null : Number(code);
    this.night = Boolean(night);
    this.phase = phase;
    this.dusty = dusty;
    this.windy = windy;
  }

  /** Dust (≥ 50 µg/m³) or wind (≥ 30 km/h) only re-skins clear/cloudy codes 0–3. */
  withAtmosphere(wind, dust) {
    if (this.code == null || this.code < 0 || this.code > 3) return this;
    const isDusty = Boolean(dust);
    const isWindy = !isDusty && Number(wind) >= WIND_THRESHOLD;
    return new WeatherSymbol(this.code, this.night, this.phase, isDusty, isWindy);
  }

  get label() {
    if (this.dusty) return 'Dusty';
    if (this.windy) return 'Windy';
    switch (this.code) {
      case 0: return 'Clear';
      case 1: return 'Mostly clear';
      case 2: return 'Partly cloudy';
      case 3: return 'Overcast';
      case 45:
      case 48: return 'Fog';
      case 51:
      case 53:
      case 55: return 'Drizzle';
      case 56:
      case 57: return 'Freezing drizzle';
      case 61:
      case 63:
      case 65: return 'Rain';
      case 66:
      case 67: return 'Freezing rain';
      case 71:
      case 73:
      case 75: return 'Snow';
      case 77: return 'Snow grains';
      case 80:
      case 81:
      case 82: return 'Rain showers';
      case 85:
      case 86: return 'Snow showers';
      case 95: return 'Thunderstorm';
      case 96:
      case 99: return 'Hail storm';
      default: return '—';
    }
  }

  get description() {
    if (!this.night) return this.label;
    const age = (this.phase * SYNODIC_MONTH).toFixed(1);
    const illuminated = Math.round(((1 - Math.cos(Math.PI * 2 * this.phase)) / 2) * 100);
    return `${this.label} · Moon age ≈ ${age} days · ${illuminated}% illuminated`;
  }
}

/** Day symbol for a WMO code. */
export function weatherSymbol(code) {
  return new WeatherSymbol(code, false, 0);
}

/** Night symbols carry the lunar phase for the given UTC instant. */
export function createWeatherSymbol(code, night, utc = new Date()) {
  if (!night) return new WeatherSymbol(code, false, 0);
  const cycles = (utc.getTime() - NEW_MOON) / 86400000 / SYNODIC_MONTH;
  return new WeatherSymbol(code, true, cycles - Math.floor(cycles));
}

/* -------------------------------------------------------------- assets */

const assets = { sun: null, moon: null };
let assetsPromise = null;
let loadedAssets = false;

function loadAssets() {
  if (assetsPromise) return assetsPromise;
  const load = (url) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  assetsPromise = Promise.all([
    load(new URL('./assets/weather-sun.png', import.meta.url).href),
    load(new URL('./assets/weather-moon.png', import.meta.url).href),
  ]).then(([sun, moon]) => {
    assets.sun = sun;
    assets.moon = moon;
    loadedAssets = true;
    return assets;
  });
  return assetsPromise;
}

/* ------------------------------------------------------------- drawing */

function drawMoon(ctx, phase, a) {
  if (!a.moon) return;
  const frame = ((Math.round(phase * MOON_FRAMES) % MOON_FRAMES) + MOON_FRAMES) % MOON_FRAMES;
  const sx = (frame % MOON_COLS) * MOON_SIZE;
  const sy = Math.floor(frame / MOON_COLS) * MOON_SIZE;
  ctx.drawImage(a.moon, sx, sy, MOON_SIZE, MOON_SIZE, 2, 2, 60, 60);
}

function drawAtmosphere(ctx, symbol) {
  const color = symbol.dusty ? 'rgb(246,186,98)' : symbol.windy ? 'rgb(101,193,255)' : SILVER;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (symbol.windy) {
    ctx.stroke(breezePath);
    ctx.restore();
    return;
  }
  // Radial glow, squashed vertically like WPF's 32 × 21 elliptical brush.
  ctx.save();
  ctx.translate(32, 42);
  ctx.scale(1, 21 / 32);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 32);
  glow.addColorStop(0, symbol.dusty ? 'rgba(246,186,98,0.647)' : 'rgba(193,211,232,0.647)');
  glow.addColorStop(1, symbol.dusty ? 'rgba(246,186,98,0)' : 'rgba(193,211,232,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  line(7, 36, 46, 36);
  line(17, 45, 58, 45);
  line(6, 54, 39, 54);
  if (symbol.dusty) {
    ctx.fillStyle = color;
    for (const [x, y, r] of [[54, 34, 2.6], [8, 44, 2], [48, 55, 2], [56, 52, 1.5]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSymbol(ctx, symbol, a) {
  if (!symbol) return;
  const code = symbol.code;
  if (code == null) {
    ctx.save();
    ctx.strokeStyle = SILVER;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(21, 32);
    ctx.lineTo(43, 32);
    ctx.stroke();
    ctx.restore();
    return;
  }
  const air = symbol.dusty || symbol.windy;
  const fog = code === 45 || code === 48;
  const clear = code === 0 && !air;
  if (clear || code <= 2 || air || fog || symbol.night) {
    ctx.save();
    if (!clear) {
      ctx.translate(air || fog ? 13 : 19, 0);
      ctx.scale(0.68, 0.68);
    }
    if (symbol.night) drawMoon(ctx, symbol.phase, a);
    else if (a.sun) ctx.drawImage(a.sun, 0, 0, 64, 64);
    if (!clear) ctx.restore();
  }
  if (code !== 0 && !fog) {
    const scale = air ? 0.63 : code === 1 ? 0.72 : code === 2 ? 0.9 : 1;
    ctx.save();
    ctx.translate(0, air ? 15 : code <= 2 ? 56 - 45 * scale : code === 3 ? 5 : -2);
    ctx.scale(scale, scale);
    const grad = ctx.createLinearGradient(0, 20, 0, 46);
    grad.addColorStop(0, symbol.night ? 'rgb(170,189,216)' : 'rgb(255,255,255)');
    grad.addColorStop(1, symbol.night ? 'rgb(74,91,124)' : SILVER);
    ctx.fillStyle = grad;
    ctx.fill(cloudPath);
    ctx.restore();
  }
  if (air || fog) drawAtmosphere(ctx, symbol);
  if (code >= 95) {
    ctx.save();
    ctx.fillStyle = 'gold';
    ctx.fill(lightningPath);
    ctx.restore();
  } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    ctx.save();
    ctx.fillStyle = 'lightskyblue';
    for (const x of [16, 32, 48]) {
      ctx.beginPath();
      ctx.arc(x, x === 32 ? 58 : 51, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  } else if (code >= 51) {
    ctx.save();
    ctx.strokeStyle = 'deepskyblue';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (const x of [19, 33, 47]) {
      ctx.moveTo(x, 48);
      ctx.lineTo(x - 4, code < 60 ? 54 : 59);
    }
    ctx.stroke();
    ctx.restore();
  }
}

/* --------------------------------------------------------- canvas cache */

const cache = new Map();

function symbolKey(symbol) {
  if (!symbol) return 'none';
  return [
    symbol.code == null ? 'x' : symbol.code,
    symbol.night ? 1 : 0,
    symbol.night ? Math.round(symbol.phase * MOON_FRAMES) % MOON_FRAMES : 0,
    symbol.dusty ? 1 : 0,
    symbol.windy ? 1 : 0,
  ].join('|');
}

function renderCanvas(symbol, size, dpr) {
  const pixels = Math.max(8, Math.round(size * dpr));
  const canvas = document.createElement('canvas');
  canvas.width = pixels;
  canvas.height = pixels;
  const ctx = canvas.getContext('2d');
  ctx.scale(pixels / 64, pixels / 64);
  drawSymbol(ctx, symbol, assets);
  return canvas;
}

/**
 * A ready-to-insert <canvas> showing the symbol (sized in CSS px).
 * Artwork is loaded once; identical icons are cached as offscreen canvases.
 * The first call may draw without sun/moon images until the PNGs decode.
 */
export function weatherIconElement(symbol, size) {
  const dpr = window.devicePixelRatio || 1;
  const canvas = document.createElement('canvas');
  canvas.className = 'weather-glyph';
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  if (symbol) canvas.title = symbol.description || symbol.label || '';
  canvas.setAttribute('aria-hidden', 'true');

  const paint = () => {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const key = `${symbolKey(symbol)}@${size}@${dpr}`;
    let cached = cache.get(key);
    if (!cached) {
      cached = renderCanvas(symbol, size, dpr);
      if (cache.size > 240) cache.clear();
      cache.set(key, cached);
    }
    ctx.drawImage(cached, 0, 0);
  };

  if (loadedAssets) {
    paint();
  } else {
    paint(); // vector part immediately, then repaint with sun/moon once loaded
    loadAssets().then(() => {
      cache.clear();
      paint();
    });
  }
  return canvas;
}

/** Kick off artwork loading at widget start so the first icon is complete. */
export function preloadWeatherAssets() {
  return loadAssets();
}
