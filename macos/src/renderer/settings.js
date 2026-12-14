/* Widget settings editor — a direct port of SettingsEditorWindow:
   schema-driven rows (toggle / slider / numeric / text / dropdown / city
   lookup) plus the "Window" card with live appearance preview. */

import {
  invoke,
  bootTheme,
  closeDialog,
  el,
  dialogHeader,
  button,
  card,
  row,
  stacked,
  toggle,
  select,
  slider,
  textInput,
  numberInput,
  formatNumber,
  withUnit,
} from './dialog.js';
import { zoneKey, zoneLabelValue, zoneClock, zoneOffset, ZONE_CITY_ONLY, ZONE_LIMIT } from './format.js';

const instanceId = new URLSearchParams(window.location.search).get('instance') || '';
const headerHost = document.getElementById('header');
const scroll = document.getElementById('scroll');
const footer = document.getElementById('footer');

let data = null;
let values = {};
let pickedCity = null;
let citySearchTimer = null;
let previewFrame = 0;
let message = null;
let saving = false;

/* --------------------------------------------------------------- appearance */

function appearanceValues() {
  return {
    opacity: Number(values.__opacity ?? 1),
    layer: values.__layer || 'normal',
    theme: values.__theme || '',
    clickThrough: Boolean(values.__clickThrough),
  };
}

function queuePreview() {
  if (!data?.appearance || previewFrame) return;
  previewFrame = requestAnimationFrame(() => {
    previewFrame = 0;
    if (!data?.appearance) return;
    invoke('widget-settings:preview', {
      instanceId,
      appearance: { ...appearanceValues(), clickThrough: Boolean(data.appearance.clickThrough) },
    });
  });
}

function buildWindowCard(appearance) {
  const { node, body } = card('Window');
  values.__opacity = Number(appearance.opacity ?? 1);
  values.__layer = appearance.layer || 'normal';
  values.__theme = appearance.theme || '';
  values.__clickThrough = Boolean(appearance.clickThrough);

  const valueText = el('div', 'field-value', `${Math.round(values.__opacity * 100)}%`);
  const opacity = slider({
    min: 0,
    max: 100,
    step: 5,
    value: Math.round(values.__opacity * 100),
    onChange: (next) => {
      values.__opacity = next / 100;
      valueText.textContent = `${Math.round(next)}%`;
      queuePreview();
    },
  });
  body.appendChild(stacked('Background opacity', null, opacity, { valueText }));

  body.appendChild(
    row(
      'Theme',
      'Dark or light for this widget only, or the same as the app.',
      select(
        [
          { value: '', label: 'Same as app' },
          { value: 'dark', label: 'Dark' },
          { value: 'light', label: 'Light' },
        ],
        values.__theme,
        (next) => {
          values.__theme = next;
          queuePreview();
        },
      ),
    ),
  );

  body.appendChild(
    row(
      'Layer',
      'Always on top, a normal window, or pinned to the desktop.',
      select(
        [
          { value: 'top', label: 'Always on top' },
          { value: 'normal', label: 'Normal' },
          { value: 'bottom', label: 'On desktop (behind windows)' },
        ],
        values.__layer,
        (next) => {
          values.__layer = next;
          queuePreview();
        },
      ),
    ),
  );

  body.appendChild(
    row(
      'Click-through',
      'Mouse clicks pass through the widget. Turn it off again from the tray → Widgets menu.',
      toggle(values.__clickThrough, (next) => {
        values.__clickThrough = next;
      }),
    ),
  );

  return node;
}

/* -------------------------------------------------------------- city lookup */

function cityField(field, initial, coordBoxes) {
  const wrap = el('div', 'city-wrap');
  const input = textInput(initial, { placeholder: 'Start typing a city…' });
  wrap.appendChild(input);

  let list = null;
  let requestId = 0;
  const hide = () => {
    list?.remove();
    list = null;
  };

  const applyCity = (city) => {
    pickedCity = city;
    values[field.key] = city.name;
    input.value = city.name;
    values.latitude = city.latitude;
    values.longitude = city.longitude;
    if (coordBoxes.latitude) coordBoxes.latitude.value = String(city.latitude);
    if (coordBoxes.longitude) coordBoxes.longitude.value = String(city.longitude);
    hide();
  };

  const search = async () => {
    const query = input.value.trim();
    if (query.length < 2) {
      hide();
      return;
    }
    const id = ++requestId;
    let results = [];
    try {
      results = await invoke('city:search', { query });
    } catch {
      results = [];
    }
    if (id !== requestId || query !== input.value.trim()) return;
    hide();
    if (!results?.length) return;
    list = el('div', 'suggestions');
    for (const city of results) {
      const item = el('div', 'suggestion');
      item.appendChild(el('div', null, city.name));
      if (city.detail) item.appendChild(el('div', 'detail', city.detail));
      item.addEventListener('mousedown', (event) => {
        event.preventDefault();
        applyCity(city);
      });
      list.appendChild(item);
    }
    wrap.appendChild(list);
  };

  input.addEventListener('input', () => {
    values[field.key] = input.value;
    pickedCity = null;
    clearTimeout(citySearchTimer);
    citySearchTimer = setTimeout(() => {
      citySearchTimer = null;
      search();
    }, 260);
  });
  input.addEventListener('blur', () => setTimeout(hide, 180));

  return wrap;
}

/* ------------------------------------------------------------ clock picker */

let catalogPromise = null;

/** Offline city/country catalog bundled from upstream Cities.txt + IANA zones. */
function loadClockCatalog() {
  if (catalogPromise) return catalogPromise;
  catalogPromise = invoke('clock:catalog').then((text) => {
    const lines = String(text || '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const seen = new Set();
    const countries = [];
    const cities = [];
    for (const line of lines) {
      const parts = line.split('|');
      if (parts.length < 3) continue;
      cities.push(line);
      // Empty city denotes a country; keep one choice per distinct time zone.
      const key = `${parts[2]}\u0000${parts[0]}`;
      if (seen.has(key)) continue;
      seen.add(key);
      countries.push(`${parts[0]}||${parts[2]}|${parts[3]}|${parts[4]}|`);
    }
    let zones = [];
    try {
      zones = Intl.supportedValuesOf('timeZone');
    } catch {
      zones = [];
    }
    if (!zones.includes('UTC')) zones = ['UTC', ...zones];
    const entries = [...new Set([...countries, ...cities, ...zones])];
    const counts = new Map();
    for (const item of countries) {
      const label = zoneLabelValue(item);
      counts.set(label, (counts.get(label) || 0) + 1);
    }
    const multipleZones = new Set([...counts.entries()].filter(([, n]) => n > 1).map(([label]) => label));
    return { entries, multipleZones };
  });
  return catalogPromise;
}

function validClockZone(entry) {
  const id = zoneKey(entry).split('|')[0];
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: id }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

function placeName(entry) {
  const parts = String(entry).split('|');
  if (parts.length < 6) return entry;
  if (!parts[1]) return parts[2];
  const region = parts[5] === parts[1] || !parts[5] ? '' : `, ${parts[5]}`;
  return `${parts[1]}${region}, ${parts[2]}`;
}

function clockRank(entry, query) {
  const parts = String(entry).split('|');
  const name = (parts.length < 3 ? entry : !parts[1] ? parts[2] : parts[1]).toLowerCase();
  const q = query.toLowerCase();
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  if (name.includes(q)) return 2;
  return 3;
}

/** Searchable city/country/time-zone list editor (upstream ClockPicker). */
function clockPicker(field, initial) {
  const picker = el('div', 'clock-picker');
  picker.appendChild(el('div', 'clock-picker-label', 'Search city, country or time zone'));
  const searchRow = el('div', 'clock-search-row');
  const search = textInput('', { placeholder: 'City, country or zone' });
  const addBtn = button('Add', { primary: true });
  addBtn.disabled = true;
  searchRow.appendChild(search);
  searchRow.appendChild(addBtn);
  picker.appendChild(searchRow);

  const dropdown = el('div', 'clock-dropdown');
  dropdown.hidden = true;
  dropdown.appendChild(el('div', 'clock-dropdown-title', 'SEARCH RESULTS'));
  const results = el('div', 'clock-results');
  dropdown.appendChild(results);
  picker.appendChild(dropdown);

  const count = el('div', 'clock-count');
  const rowHost = el('div', 'clock-rows');
  picker.appendChild(count);
  picker.appendChild(rowHost);

  const initialList = Array.isArray(initial) && initial.length ? initial : data.defaults?.timeZoneIds || [];
  let entries = initialList.slice(0, ZONE_LIMIT).map((entry) => String(entry));
  if (!entries.length) entries = ['UTC'];
  values[field.key] = entries.slice();

  let catalog = null;
  let active = -1;
  let selected = null;
  let shown = [];

  const alreadyAdded = (entry) => entries.some((item) => zoneKey(item) === entry);

  const selectResult = (index) => {
    if (active >= 0 && shown[active]) shown[active].btn.classList.remove('active');
    if (!shown.length) return;
    active = Math.max(0, Math.min(shown.length - 1, index));
    const entry = shown[active];
    entry.btn.classList.add('active');
    selected = entry.item;
    addBtn.disabled = alreadyAdded(selected);
    entry.btn.scrollIntoView({ block: 'nearest' });
  };

  const runSearch = () => {
    active = -1;
    selected = null;
    shown = [];
    dropdown.hidden = true;
    count.textContent = `Your clocks  ·  ${entries.length} / ${ZONE_LIMIT}`;
    addBtn.disabled = true;
    results.replaceChildren();
    results.scrollTop = 0;
    const query = search.value.trim();
    if (!query || entries.length >= ZONE_LIMIT || !catalog) return;
    dropdown.hidden = false;
    const q = query.toLowerCase();
    const list = catalog.entries
      .filter((item) => item.toLowerCase().includes(q))
      .sort((a, b) => clockRank(a, query) - clockRank(b, query));
    for (const item of list) {
      if (!validClockZone(item)) continue;
      const id = item.split('|')[0];
      const added = alreadyAdded(item);
      const isCountry = item.includes('||');
      const choice = el('button', 'clock-suggestion');
      choice.type = 'button';
      const line = el('div', 'clock-result-line');
      const main = el('div', 'clock-result-main');
      const labelText = isCountry ? zoneLabelValue(item) : placeName(item);
      main.appendChild(el('div', 'clock-result-name', labelText));
      const clock = zoneClock(item, { use24Hour: true, showSeconds: false });
      const kind = isCountry ? 'Country' : item.includes('|') ? 'City' : 'Time zone';
      let suffix = '';
      if (isCountry && catalog.multipleZones.has(labelText)) {
        suffix = `  ·  ${id.split('/').pop().replace(/_/g, ' ')}`;
      }
      main.appendChild(el('div', 'clock-result-detail', `${kind}  ·  UTC${zoneOffset(id)}${suffix}`));
      line.appendChild(main);
      line.appendChild(el('div', 'clock-result-time', added ? 'Added' : clock.time));
      choice.appendChild(line);
      choice.title = `${placeName(item)} · ${id}`;
      choice.addEventListener('click', () => {
        search.value = placeName(item);
        active = -1;
        dropdown.hidden = true;
        results.replaceChildren();
        shown = [];
        selected = item;
        addBtn.disabled = alreadyAdded(item);
        if (!addBtn.disabled) addBtn.focus();
        else count.textContent = `Already added  ·  ${entries.length} / ${ZONE_LIMIT}`;
      });
      results.appendChild(choice);
      shown.push({ btn: choice, item });
      if (results.children.length === 40) break;
    }
    if (!results.children.length) {
      results.appendChild(el('div', 'clock-results-empty', 'No match. Try a nearby city or time zone.'));
    } else {
      selectResult(0);
    }
  };

  const add = () => {
    if (addBtn.disabled || entries.length >= ZONE_LIMIT || !selected) return;
    if (alreadyAdded(selected)) {
      count.textContent = `Already added  ·  ${entries.length} / ${ZONE_LIMIT}`;
      return;
    }
    entries.push(selected);
    values[field.key] = entries.slice();
    search.value = '';
    render();
    rowHost.scrollTop = rowHost.scrollHeight;
    search.focus();
  };

  const render = () => {
    rowHost.replaceChildren();
    search.disabled = entries.length >= ZONE_LIMIT;
    runSearch();
    entries.forEach((entry, slot) => {
      const key = zoneKey(entry);
      const row = el('div', 'clock-row');
      const name = el('div', 'clock-row-name', zoneLabelValue(entry));
      name.title = placeName(key);
      row.appendChild(name);
      if (zoneLabelValue(key) !== zoneLabelValue(key + ZONE_CITY_ONLY)) {
        const toggleWrap = el('label', 'clock-row-toggle');
        toggleWrap.title = 'Show country after city name';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = key === entry;
        checkbox.addEventListener('change', () => {
          entries[slot] = checkbox.checked ? key : key + ZONE_CITY_ONLY;
          values[field.key] = entries.slice();
          name.textContent = zoneLabelValue(entries[slot]);
        });
        toggleWrap.appendChild(checkbox);
        toggleWrap.appendChild(document.createTextNode('Show country'));
        row.appendChild(toggleWrap);
      }
      const remove = button('×', { subtle: true });
      remove.classList.add('clock-row-remove');
      remove.disabled = entries.length <= 1;
      remove.title = `Remove ${placeName(entry)}`;
      remove.addEventListener('click', () => {
        entries.splice(slot, 1);
        values[field.key] = entries.slice();
        render();
      });
      row.appendChild(remove);
      rowHost.appendChild(row);
    });
  };

  search.addEventListener('input', runSearch);
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      add();
    } else if (event.key === 'Escape' && !dropdown.hidden) {
      search.value = '';
      runSearch();
      event.preventDefault();
    } else if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && active >= 0 && shown.length) {
      selectResult(active + (event.key === 'ArrowDown' ? 1 : -1));
      event.preventDefault();
    }
  });
  addBtn.addEventListener('click', add);

  render();
  loadClockCatalog().then((loaded) => {
    catalog = loaded;
    if (search.value.trim()) runSearch();
  });
  return picker;
}

/* ------------------------------------------------------------------ fields */

function optionList(field) {
  const options = [];
  if (field.options === 'adapters') {
    options.push({ value: '', label: 'Automatic (busiest adapter)' });
    for (const adapter of data.options?.adapters || []) options.push({ value: adapter.value, label: adapter.label });
  } else if (field.options === 'drives') {
    options.push({ value: '', label: 'All drives' });
    for (const drive of data.options?.drives || []) options.push({ value: drive.value, label: drive.label });
  }
  const current = values[field.key];
  if (current && !options.some((option) => option.value === current)) {
    options.push({ value: current, label: `${current} (not found)` });
  }
  return options;
}

/** Caps a slider maximum by something detected on this Mac (upstream MaxSource). */
function resolveMax(field) {
  let max = Number(field.max);
  if (field.maxSource === 'cpuThreads') {
    const threads = Number(data.options?.cpuThreads) || 0;
    if (threads > 0) max = Math.min(max, threads);
  }
  const step = field.step || 1;
  return Math.max(Number(field.min) + step, max);
}

function buildField(field, coordBoxes) {
  const raw = values[field.key];
  if (field.type === 'bool') {
    return row(
      field.label,
      field.description,
      toggle(Boolean(raw), (next) => {
        values[field.key] = next;
      }),
    );
  }

  if ((field.type === 'int' || field.type === 'double') && field.max != null && field.min != null) {
    const step = field.step || 1;
    // Some maxima depend on the machine (e.g. cores shown = thread count).
    const max = resolveMax(field);
    const numeric = Math.min(max, Math.max(field.min, Number(raw ?? field.min)));
    if (numeric !== raw) values[field.key] = numeric;
    const valueText = el('div', 'field-value', withUnit(numeric, field.unit));
    const control = slider({
      min: field.min,
      max,
      step,
      value: numeric,
      onChange: (next) => {
        values[field.key] = next;
        valueText.textContent = withUnit(next, field.unit);
      },
    });
    return stacked(field.label, field.description, control, { valueText });
  }

  if (field.type === 'int' || field.type === 'double') {
    const input = numberInput(raw ?? 0);
    input.addEventListener('input', () => {
      const numeric = Number(input.value);
      values[field.key] = Number.isFinite(numeric) ? numeric : (field.type === 'int' ? 0 : 0);
    });
    return row(field.label, field.description, input);
  }

  if (field.type === 'list') {
    const text = Array.isArray(raw) ? raw.join(', ') : String(raw ?? '');
    const input = textInput(text, { placeholder: 'UTC, Eastern Standard Time, …' });
    input.addEventListener('input', () => {
      values[field.key] = input.value.split(',').map((part) => part.trim()).filter(Boolean);
    });
    return stacked(field.label, field.description, input);
  }

  if (field.options === 'adapters' || field.options === 'drives') {
    return row(
      field.label,
      field.description,
      select(optionList(field), raw ?? '', (next) => {
        values[field.key] = next === '' ? null : next;
      }),
    );
  }

  if (field.lookup === 'city') {
    const fieldNode = cityField(field, raw ?? '', coordBoxes);
    return stacked(field.label, field.description, fieldNode);
  }

  if (field.type === 'timezones') {
    return clockPicker(field, raw);
  }

  const input = textInput(raw ?? '');
  input.addEventListener('input', () => {
    values[field.key] = input.value;
  });
  return stacked(field.label, field.description, input);
}

function collectFields(schema) {
  const fields = [];
  for (const group of schema) for (const field of group.fields) fields.push(field);
  return fields;
}

function sensorPickerRow() {
  const wrap = el('div', 'sensor-picker-row');
  const choose = button('Choose temperature and fan sensors…');
  choose.addEventListener('click', async () => {
    choose.disabled = true;
    try {
      await invoke('sensors:open-selection', { instanceId });
      // The picker saved directly; pick up its hidden/label values so the
      // next Save in this dialog does not overwrite them.
      const fresh = await invoke('widget-settings:data', { instanceId });
      if (fresh && !fresh.__error) {
        data.settings.hiddenSensorIds = fresh.settings.hiddenSensorIds;
        data.settings.sensorLabels = fresh.settings.sensorLabels;
        values.hiddenSensorIds = fresh.settings.hiddenSensorIds;
        values.sensorLabels = fresh.settings.sensorLabels;
      }
    } finally {
      choose.disabled = false;
    }
  });
  wrap.appendChild(choose);
  return wrap;
}

function buildSettingsCards() {
  pickedCity = null;

  if (data.widgetId === 'sensors') scroll.appendChild(sensorPickerRow());

  const fields = collectFields(data.schema || []);
  const coordBoxes = {};

  for (const field of fields) {
    const group = (data.schema || []).find((entry) => entry.fields.includes(field));
    const { node } = ensureGroup(group?.name);

    if (field.key === 'latitude' || field.key === 'longitude') {
      const input = numberInput(values[field.key] ?? 0, { className: 'short right' });
      input.addEventListener('input', () => {
        const numeric = Number(input.value);
        if (Number.isFinite(numeric)) values[field.key] = numeric;
      });
      coordBoxes[field.key] = input;
      node.appendChild(row(field.label, field.description, input));
      continue;
    }

    node.appendChild(buildField(field, coordBoxes));
  }
}

/* The settings cards are created lazily per schema group so group order is
   preserved without re-sorting. */
const groups = new Map();
function ensureGroup(name) {
  const key = name || 'General';
  if (groups.has(key)) return groups.get(key);
  const created = card(key);
  groups.set(key, created);
  scroll.appendChild(created.node);
  return created;
}

function resetGroups() {
  groups.clear();
  scroll.replaceChildren();
}

/* -------------------------------------------------------------------- boot */

function render() {
  headerHost.replaceChildren(
    dialogHeader(data.title, data.description || 'Settings for this widget instance.'),
  );

  resetGroups();
  buildSettingsCards();

  if (data.appearance) {
    const windowCard = buildWindowCard(data.appearance);
    scroll.appendChild(windowCard);
  }

  message = el('div', 'dialog-error left');
  const reset = button('Reset to defaults');
  reset.classList.add('left');
  reset.addEventListener('click', () => {
    values = { ...data.defaults, ...appearanceSeed() };
    if (data.widgetId === 'sensors') {
      values.hiddenSensorIds = [];
      values.sensorLabels = {};
    }
    pickedCity = null;
    resetGroups();
    buildSettingsCards();
    if (data.appearance) scroll.appendChild(buildWindowCard(data.appearance));
    message.textContent = '';
  });

  const close = button('Close');
  close.addEventListener('click', () => closeDialog());

  const save = button('Save', { primary: true });
  save.addEventListener('click', onSave);

  footer.replaceChildren(reset, message, close, save);
}

function appearanceSeed() {
  if (!data?.appearance) return {};
  return {
    __opacity: data.appearance.opacity,
    __layer: data.appearance.layer,
    __theme: data.appearance.theme,
    __clickThrough: data.appearance.clickThrough,
  };
}

async function onSave() {
  if (saving) return;
  saving = true;
  const save = footer.querySelector('.btn.primary');
  if (save) save.disabled = true;
  message.textContent = '';

  const settings = { ...data.settings };
  for (const field of collectFields(data.schema || [])) {
    let value = values[field.key];
    if (field.type === 'int') {
      value = Math.round(Number(value));
      if (!Number.isFinite(value)) value = Number(data.defaults[field.key]) || 0;
    } else if (field.type === 'double') {
      value = Number(value);
      if (!Number.isFinite(value)) value = Number(data.defaults[field.key]) || 0;
    } else if (field.type === 'list') {
      if (typeof value === 'string') value = value.split(',').map((part) => part.trim()).filter(Boolean);
      if (!Array.isArray(value)) value = [];
    } else if (field.type === 'timezones') {
      if (!Array.isArray(value)) value = [];
      value = value.map((entry) => String(entry)).slice(0, ZONE_LIMIT);
    } else if (field.type === 'string') {
      value = value == null ? null : String(value);
      if (value === '' && ['formatOverride', 'adapterName', 'preferredDrive'].includes(field.key)) value = null;
    }
    settings[field.key] = value;
  }
  // Hidden sensor-picker values are edited by the sensor dialog, not by schema rows.
  if (Array.isArray(values.hiddenSensorIds)) settings.hiddenSensorIds = values.hiddenSensorIds;
  if (values.sensorLabels && typeof values.sensorLabels === 'object') settings.sensorLabels = values.sensorLabels;

  const payload = { instanceId, settings };
  if (pickedCity) payload.pickedCity = pickedCity;
  if (data.appearance) payload.appearance = appearanceValues();

  const result = await invoke('widget-settings:save', payload);
  saving = false;
  if (save) save.disabled = false;
  if (!result || result.__error || result.ok === false) {
    message.textContent = result?.error || result?.__error || 'Could not save these settings.';
    return;
  }
  closeDialog();
}

bootTheme()
  .then(() => invoke('widget-settings:data', { instanceId }))
  .then((loaded) => {
    if (!loaded || loaded.__error) throw new Error(loaded?.__error || 'This widget no longer exists.');
    data = loaded;
    values = { ...loaded.settings, ...appearanceSeed() };
    render();
  })
  .catch((error) => {
    headerHost.replaceChildren(dialogHeader('Widget settings', error.message));
    const close = button('Close');
    close.addEventListener('click', () => closeDialog());
    footer.replaceChildren(close);
  });
