/* Hardware sensor picker — port of upstream SensorSelectionWindow.
   Tick the temperature / fan sensors to show and optionally rename them. */

import { invoke, bootTheme, closeDialog, el, button, dialogHeader } from './dialog.js';

const instanceId = new URLSearchParams(window.location.search).get('instance') || '';
const headerHost = document.getElementById('header');
const scroll = document.getElementById('scroll');
const footer = document.getElementById('footer');

let data = null;
const editors = [];

function sensorKey(sensor) {
  return sensor.id || `${sensor.kind}|${sensor.group}|${sensor.name}`;
}

function groupOrder(group) {
  return { CPU: 0, GPU: 1, Board: 2, Memory: 3 }[group] ?? 4;
}

function build() {
  headerHost.replaceChildren(
    dialogHeader(
      'Choose your sensors',
      'Tick the sensors to show in this widget. Custom names are optional. Leave a name blank to keep its original label.',
    ),
  );
  scroll.replaceChildren();
  editors.length = 0;

  const hidden = new Set(Array.isArray(data.hiddenSensorIds) ? data.hiddenSensorIds : []);
  const labels = data.sensorLabels && typeof data.sensorLabels === 'object' ? data.sensorLabels : {};
  const all = Array.isArray(data.sensors) ? data.sensors : [];

  for (const kind of ['temperature', 'fan']) {
    const groupsMap = new Map();
    const seenKeys = new Set();
    for (const sensor of all) {
      if (sensor.kind !== kind) continue;
      const key = sensorKey(sensor);
      if (seenKeys.has(key)) continue;
      seenKeys.add(key);
      if (!groupsMap.has(sensor.group)) groupsMap.set(sensor.group, []);
      groupsMap.get(sensor.group).push(sensor);
    }
    const groups = [...groupsMap.entries()].sort(
      (a, b) => groupOrder(a[0]) - groupOrder(b[0]) || a[0].localeCompare(b[0]),
    );
    if (!groups.length) continue;

    scroll.appendChild(el('h2', 'sensor-section-title', kind === 'temperature' ? 'Temperatures' : 'Fan speeds'));

    for (const [groupName, groupSensors] of groups) {
      const card = el('div', 'sensor-group');
      card.appendChild(el('div', 'sensor-group-title', groupName === 'Board' ? 'Motherboard' : groupName));

      const labelsRow = el('div', 'sensor-grid sensor-grid-labels');
      labelsRow.appendChild(el('div', null, 'Show / sensor'));
      labelsRow.appendChild(el('div', null, 'Reading'));
      labelsRow.appendChild(el('div', null, 'Custom name (optional)'));
      card.appendChild(labelsRow);

      const sorted = groupSensors.slice().sort((a, b) => a.name.localeCompare(b.name));
      for (const sensor of sorted) {
        const key = sensorKey(sensor);
        const row = el('div', 'sensor-grid sensor-row');

        const showCell = el('label', 'sensor-show');
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = !hidden.has(key);
        checkbox.setAttribute('aria-label', `Show ${sensor.group} ${sensor.name}`);
        showCell.appendChild(checkbox);
        showCell.appendChild(el('span', null, sensor.name));
        row.appendChild(showCell);

        const reading =
          sensor.kind === 'fan'
            ? `${Math.round(sensor.value)} RPM`
            : data.useFahrenheit
              ? `${Math.round(sensor.value * 1.8 + 32)} °F`
              : `${Math.round(sensor.value)} °C`;
        row.appendChild(el('div', 'sensor-reading', reading));

        const field = el('div', 'sensor-name-field');
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 80;
        input.value = labels[key] || '';
        input.placeholder = 'Use original name';
        input.title = 'Rename this sensor in the widget. Leave blank to use its original name.';
        input.setAttribute('aria-label', `Custom name for ${sensor.group} ${sensor.name}`);
        field.appendChild(input);
        row.appendChild(field);

        card.appendChild(row);
        editors.push({ key, checkbox, input });
      }
      scroll.appendChild(card);
    }
  }

  if (!editors.length) {
    scroll.appendChild(
      el(
        'div',
        'sensor-empty',
        'No temperature or fan sensors are available yet. Open this window again after hardware readings load.',
      ),
    );
  }

  const message = el('div', 'dialog-error left');
  const cancel = button('Cancel');
  cancel.addEventListener('click', () => closeDialog());
  const save = button('Save changes', { primary: true });
  save.addEventListener('click', async () => {
    if (save.disabled) return;
    save.disabled = true;
    message.textContent = '';
    // Retain customizations for temporarily unavailable sensors.
    const hiddenIds = new Set(Array.isArray(data.hiddenSensorIds) ? data.hiddenSensorIds : []);
    const labelsOut = { ...(data.sensorLabels && typeof data.sensorLabels === 'object' ? data.sensorLabels : {}) };
    for (const editor of editors) {
      hiddenIds.delete(editor.key);
      if (!editor.checkbox.checked) hiddenIds.add(editor.key);
      const label = editor.input.value.trim();
      if (!label) delete labelsOut[editor.key];
      else labelsOut[editor.key] = label;
    }
    const result = await invoke('sensor-selection:save', {
      instanceId,
      hiddenSensorIds: [...hiddenIds],
      sensorLabels: labelsOut,
    });
    save.disabled = false;
    if (!result || result.__error || result.ok === false) {
      message.textContent = result?.error || result?.__error || 'Could not save the sensor selection.';
      return;
    }
    closeDialog();
  });

  footer.replaceChildren(message, cancel, save);
}

bootTheme()
  .then(() => invoke('sensor-selection:data', { instanceId }))
  .then((loaded) => {
    if (!loaded || loaded.__error) throw new Error(loaded?.__error || 'This widget no longer exists.');
    data = loaded;
    build();
  })
  .catch((error) => {
    headerHost.replaceChildren(dialogHeader('Hardware sensor settings', error.message));
    scroll.replaceChildren();
    const close = button('Close');
    close.addEventListener('click', () => closeDialog());
    footer.replaceChildren(close);
  });
