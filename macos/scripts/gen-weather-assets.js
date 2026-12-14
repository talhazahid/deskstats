'use strict';

/**
 * Pre-renders the weather artwork used by the vector WeatherIcon:
 *   src/renderer/assets/weather-sun.png    – SDO 304 Å solar disk, yellow palette
 *   src/renderer/assets/weather-moon.png   – 48-phase lunar sprite sheet (8 × 6)
 *
 * The pixel maths is a direct JavaScript port of upstream
 * src/SysDash.Widgets/Weather/WeatherIcon.cs (RenderSun / ProjectMap / Moon).
 * Run with:  ./node_modules/.bin/electron scripts/gen-weather-assets.js
 */

const path = require('node:path');
const fs = require('node:fs');
const { app, BrowserWindow } = require('electron');

const ROOT = path.join(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets', 'weather');
const OUT = path.join(ROOT, 'src', 'renderer', 'assets');
const MOON_FRAMES = 48;
const MOON_COLS = 8;
const MOON_ROWS = Math.ceil(MOON_FRAMES / MOON_COLS);
const MOON_SIZE = 216;

const pageScript = `
(async () => {
  const load = (dataUrl) => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image decode failed'));
    img.src = dataUrl;
  });
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // ---- solar disk ----
  function renderSun(img) {
    const size = img.width;
    const src = canvasOf(size, size);
    const sctx = src.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(img, 0, 0);
    const pixels = sctx.getImageData(0, 0, size, size).data;
    const out = sctx.createImageData(size, size);
    const o = out.data;
    for (let i = 0; i < size * size; i++) {
      const x = (i % size) + 0.5 - size / 2.0, y = Math.floor(i / size) + 0.5 - size / 2.0;
      const r = Math.sqrt(x * x + y * y) / 207.0;
      const n = i * 4;
      const R = pixels[n], G = pixels[n + 1];
      const light = Math.max(0, Math.min(1, (R + 0.65 * G - 85) / 177.0));
      const glow = Math.max(0, 1 - (r - 1) / 0.21);
      const alpha = r <= 1 ? 1 : Math.min(1, glow * glow * (0.52 + light));
      const value = Math.max(0, Math.min(1, light + 0.15 * (1 - r * r)));
      // Canvas ImageData is RGBA; the C# code writes a BGRA (Pbgra32) buffer,
      // so red is the 255 channel and blue the intensity-scaled channel.
      o[n] = 255;
      o[n + 1] = 162 + 92 * Math.sqrt(value);
      o[n + 2] = 8 + 178 * value * value;
      o[n + 3] = alpha * 255;
    }
    const dst = canvasOf(size, size);
    dst.getContext('2d').putImageData(out, 0, 0);
    return dst.toDataURL('image/png');
  }

  // ---- lunar map projection ----
  function projectMap(img) {
    const W = img.width, H = img.height;
    const src = canvasOf(W, H);
    const sctx = src.getContext('2d', { willReadFrequently: true });
    sctx.drawImage(img, 0, 0);
    const px = sctx.getImageData(0, 0, W, H).data;
    const map = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) {
      const n = i * 4;
      map[i] = Math.round(0.2126 * px[n] + 0.7152 * px[n + 1] + 0.0722 * px[n + 2]);
    }
    const Size = ${MOON_SIZE};
    const values = new Float64Array(Size * Size);
    let sum = 0, count = 0;
    for (let i = 0; i < values.length; i++) {
      const x = (2.0 * (i % Size) + 1) / Size - 1;
      const y = (2.0 * Math.floor(i / Size) + 1) / Size - 1;
      if (x * x + y * y >= 1) continue;
      const z = Math.sqrt(1 - x * x - y * y);
      const u = Math.floor(W * (0.5 + Math.atan2(x, z) / (Math.PI * 2)));
      const v = Math.floor(H * (0.5 + Math.asin(y) / Math.PI));
      values[i] = map[v * W + u];
      sum += values[i];
      count++;
    }
    const mean = Math.max(1, sum / count);
    for (let i = 0; i < values.length; i++) values[i] = Math.max(0.25, Math.min(1.4, 1 + 1.65 * (values[i] / mean - 1)));
    return values;
  }

  function renderMoonSprite(terrain, phase) {
    const Size = ${MOON_SIZE};
    const sx = Math.sin(Math.PI * 2 * phase), sz = -Math.cos(Math.PI * 2 * phase);
    const c = canvasOf(Size, Size);
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(Size, Size);
    const d = img.data;
    for (let i = 0; i < terrain.length; i++) {
      const x = (2.0 * (i % Size) + 1) / Size - 1;
      const y = (2.0 * Math.floor(i / Size) + 1) / Size - 1;
      if (x * x + y * y >= 1) continue;
      const z = Math.sqrt(1 - x * x - y * y);
      const sunlight = Math.max(0, x * sx + z * sz);
      const brightness = (27 + 186 * Math.pow(sunlight, 0.38)) * terrain[i] * (0.72 + 0.28 * z);
      const n = 4 * i;
      d[n] = Math.min(255, brightness * 0.98);
      d[n + 1] = Math.min(255, brightness + 2);
      d[n + 2] = Math.min(255, brightness * 1.04 + 5);
      d[n + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  const solar = await load(window.__solar);
  const lunar = await load(window.__lunar);
  const sunPng = renderSun(solar);

  const terrain = projectMap(lunar);
  const sheet = canvasOf(${MOON_SIZE * MOON_COLS}, ${MOON_SIZE * MOON_ROWS});
  const sctx = sheet.getContext('2d');
  for (let k = 0; k < ${MOON_FRAMES}; k++) {
    const sprite = renderMoonSprite(terrain, k / ${MOON_FRAMES});
    sctx.drawImage(sprite, (k % ${MOON_COLS}) * ${MOON_SIZE}, Math.floor(k / ${MOON_COLS}) * ${MOON_SIZE});
  }
  return { sunPng, moonPng: sheet.toDataURL('image/png') };
})()
`;

async function main() {
  await app.whenReady();
  fs.mkdirSync(OUT, { recursive: true });
  const solar = `data:image/jpeg;base64,${fs.readFileSync(path.join(ASSETS, 'solar-304.jpg')).toString('base64')}`;
  const lunar = `data:image/jpeg;base64,${fs.readFileSync(path.join(ASSETS, 'lroc_color_2k.jpg')).toString('base64')}`;
  const win = new BrowserWindow({
    show: false,
    width: 400,
    height: 300,
    webPreferences: { webSecurity: false, backgroundThrottling: false },
  });
  await win.loadURL('data:text/html,<html><body></body></html>');
  await win.webContents.executeJavaScript(`window.__solar = ${JSON.stringify(solar)}; window.__lunar = ${JSON.stringify(lunar)}; true;`);
  const started = Date.now();
  const result = await win.webContents.executeJavaScript(pageScript, true);
  const save = (name, dataUrl) => {
    const png = Buffer.from(dataUrl.split(',')[1], 'base64');
    fs.writeFileSync(path.join(OUT, name), png);
    console.log(`${name}: ${(png.length / 1024).toFixed(0)} KB`);
  };
  save('weather-sun.png', result.sunPng);
  save('weather-moon.png', result.moonPng);
  console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  app.quit();
}

main().catch((error) => {
  console.error(error);
  app.exit(1);
});
