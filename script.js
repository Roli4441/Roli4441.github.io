'use strict';

(function () {
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// ---------------------------------------------------------------------------
// Tabs
// ---------------------------------------------------------------------------
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = {};
  Array.prototype.forEach.call(document.querySelectorAll('.panel'), function (p) {
    panels[p.dataset.panel] = p;
  });

  function activate(name) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    Object.keys(panels).forEach(function (key) {
      panels[key].hidden = key !== name;
    });
    try { location.hash = name; } catch (e) {}
  }

  tabs.forEach(function (t) {
    t.addEventListener('click', function () { activate(t.dataset.tab); });
  });

  var initial = (location.hash || '').replace('#', '');
  activate(panels[initial] ? initial : 'log');
})();

function el(tag, cls, text) {
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function readDroppedFile(dropzoneId, fileInputId, pickBtnId, targetTextareaId) {
  var drop = document.getElementById(dropzoneId);
  var input = document.getElementById(fileInputId);
  var pick = document.getElementById(pickBtnId);
  var target = document.getElementById(targetTextareaId);
  if (!drop || !input || !target) return;

  function load(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      target.value = String(reader.result || '');
      target.dispatchEvent(new Event('input'));
    };
    reader.readAsText(file);
  }

  if (pick) pick.addEventListener('click', function () { input.click(); });
  input.addEventListener('change', function () { load(input.files[0]); });

  ['dragenter', 'dragover'].forEach(function (evt) {
    drop.addEventListener(evt, function (e) {
      e.preventDefault();
      drop.classList.add('drag');
    });
  });
  ['dragleave', 'drop'].forEach(function (evt) {
    drop.addEventListener(evt, function (e) {
      e.preventDefault();
      drop.classList.remove('drag');
    });
  });
  drop.addEventListener('drop', function (e) {
    var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    load(f);
  });
}

// ---------------------------------------------------------------------------
// 1. Log viewer
// ---------------------------------------------------------------------------
(function () {
  var input = document.getElementById('log-input');
  var searchBox = document.getElementById('log-search');
  var filtersBox = document.getElementById('log-level-filters');
  var countsEl = document.getElementById('log-counts');
  var tbody = document.querySelector('#log-table tbody');
  var emptyEl = document.getElementById('log-empty');
  if (!input) return;

  readDroppedFile('log-drop', 'log-file', 'log-pick', 'log-input');

  var LINE_RE = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2},\d{3})\s+\[(\w+)\]\s?(.*)$/;
  var activeLevels = null; // null = all

  function parse(text) {
    var lines = String(text || '').split(/\r?\n/);
    var entries = [];
    lines.forEach(function (line) {
      var m = line.match(LINE_RE);
      if (m) {
        entries.push({ time: m[1], level: m[2].toUpperCase(), message: m[3] });
      } else if (entries.length && line.trim()) {
        entries[entries.length - 1].message += '\n' + line;
      }
    });
    return entries;
  }

  function levelClass(level) {
    var l = level.toLowerCase();
    if (l === 'error' || l === 'critical') return 'error';
    if (l === 'warning' || l === 'warn') return 'warning';
    return 'info';
  }

  function renderFilters(entries) {
    var levels = [];
    entries.forEach(function (e) { if (levels.indexOf(e.level) === -1) levels.push(e.level); });
    filtersBox.innerHTML = '';
    levels.forEach(function (lvl) {
      var chip = el('button', 'chip', lvl);
      chip.type = 'button';
      chip.setAttribute('aria-pressed', activeLevels === null || activeLevels.indexOf(lvl) !== -1 ? 'true' : 'false');
      chip.addEventListener('click', function () {
        if (activeLevels === null) activeLevels = levels.slice();
        var idx = activeLevels.indexOf(lvl);
        if (idx === -1) activeLevels.push(lvl); else activeLevels.splice(idx, 1);
        render();
      });
      filtersBox.appendChild(chip);
    });
  }

  function render() {
    var entries = parse(input.value);
    if (!entries.length) {
      tbody.innerHTML = '';
      countsEl.textContent = '';
      filtersBox.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    renderFilters(entries);

    var q = (searchBox.value || '').toLowerCase();
    var shown = entries.filter(function (e) {
      if (activeLevels !== null && activeLevels.indexOf(e.level) === -1) return false;
      if (q && e.message.toLowerCase().indexOf(q) === -1 && e.time.indexOf(q) === -1) return false;
      return true;
    });

    tbody.innerHTML = '';
    shown.forEach(function (e) {
      var tr = document.createElement('tr');
      tr.appendChild(el('td', null, e.time));
      var badgeTd = el('td');
      badgeTd.appendChild(el('span', 'badge ' + levelClass(e.level), e.level));
      tr.appendChild(badgeTd);
      tr.appendChild(el('td', 'msg', e.message));
      tbody.appendChild(tr);
    });

    var byLevel = {};
    entries.forEach(function (e) { byLevel[e.level] = (byLevel[e.level] || 0) + 1; });
    countsEl.textContent = Object.keys(byLevel).map(function (l) {
      return l + ': ' + byLevel[l];
    }).join(' · ') + '  (' + shown.length + ' / ' + entries.length + ' sor látszik)';
  }

  input.addEventListener('input', function () { activeLevels = null; render(); });
  searchBox.addEventListener('input', render);
  render();
})();

// ---------------------------------------------------------------------------
// 2. Telemetria idővonal
// ---------------------------------------------------------------------------
(function () {
  var input = document.getElementById('tl-input');
  var btn = document.getElementById('tl-render');
  var out = document.getElementById('tl-output');
  if (!input) return;

  function statusClass(s) {
    s = String(s || '').toLowerCase();
    if (s === 'ok') return 'ok';
    if (s === 'error') return 'error';
    if (s === 'warn' || s === 'warning') return 'warning';
    return 'running';
  }

  function fmtDur(ms) {
    if (ms == null || isNaN(ms) || ms < 0) return '';
    var s = Math.round(ms / 1000);
    if (s < 60) return s + ' mp';
    var m = Math.floor(s / 60);
    return m + ' perc ' + (s % 60) + ' mp';
  }

  btn.addEventListener('click', function () {
    out.innerHTML = '';
    var data;
    try {
      data = JSON.parse(input.value);
    } catch (e) {
      out.appendChild(el('p', 'hint', 'Érvénytelen JSON: ' + e.message));
      return;
    }
    if (!Array.isArray(data)) {
      out.appendChild(el('p', 'hint', 'A bemenetnek egy JSON tömbnek kell lennie.'));
      return;
    }
    data.sort(function (a, b) { return new Date(a.timestamp) - new Date(b.timestamp); });

    var byPhase = {};
    data.forEach(function (e) {
      var ph = e.phase != null ? e.phase : '?';
      (byPhase[ph] = byPhase[ph] || []).push(e);
    });

    Object.keys(byPhase).sort().forEach(function (phase) {
      var phaseBox = el('div', 'tl-phase');
      phaseBox.appendChild(el('h3', null, 'Fázis ' + phase));

      var byMachine = {};
      byPhase[phase].forEach(function (e) {
        var m = e.machine || '?';
        (byMachine[m] = byMachine[m] || []).push(e);
      });

      Object.keys(byMachine).forEach(function (machine) {
        phaseBox.appendChild(el('div', 'tl-machine', machine));
        var events = byMachine[machine];
        var runningStart = {};
        events.forEach(function (e) {
          var row = el('div', 'tl-row');
          row.appendChild(el('span', 'tl-stage', e.stage || ''));
          row.appendChild(el('span', 'badge ' + statusClass(e.status), String(e.status || '')));
          if (String(e.status).toLowerCase() === 'running') {
            runningStart[e.stage] = new Date(e.timestamp).getTime();
          } else if (runningStart[e.stage] != null) {
            var dur = new Date(e.timestamp).getTime() - runningStart[e.stage];
            row.appendChild(el('span', 'tl-dur', fmtDur(dur)));
            delete runningStart[e.stage];
          }
          if (e.message) row.appendChild(el('span', 'hint', e.message));
          phaseBox.appendChild(row);
        });
      });

      out.appendChild(phaseBox);
    });

    if (!Object.keys(byPhase).length) {
      out.appendChild(el('p', 'hint', 'Nincs megjeleníthető esemény.'));
    }
  });
})();

// ---------------------------------------------------------------------------
// 3. IP/hostname calculator
// ---------------------------------------------------------------------------
(function () {
  var typeSel = document.getElementById('calc-type');
  var roomInp = document.getElementById('calc-room');
  var hostInp = document.getElementById('calc-host');
  var offsetInp = document.getElementById('calc-offset');
  var brandInp = document.getElementById('calc-brand');
  var runBtn = document.getElementById('calc-run');
  var out = document.getElementById('calc-output');
  if (!typeSel) return;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function toggleFields() {
    var isLaptop = typeSel.value === 'laptop';
    document.getElementById('calc-room-wrap').style.display = isLaptop ? 'none' : '';
    document.getElementById('calc-offset-wrap').style.display = isLaptop ? 'none' : '';
    document.getElementById('calc-brand-wrap').style.display = isLaptop ? '' : 'none';
  }
  typeSel.addEventListener('change', toggleFields);
  toggleFields();

  runBtn.addEventListener('click', function () {
    var type = typeSel.value;
    var host = parseInt(hostInp.value, 10);
    var lines = [];

    if (type === 'laptop') {
      var brand = (brandInp.value || 'BRAND').trim().toUpperCase();
      lines.push('hostname : ' + brand + host);
      lines.push('room     : (pool, nem fizikai terem)');
      lines.push('type     : laptop');
      lines.push('ip       : NINCS fix IP (DHCP, WiFi)');
    } else {
      var room = parseInt(roomInp.value, 10);
      var offset = parseInt(offsetInp.value, 10) || 0;
      if (isNaN(room) || isNaN(host)) {
        out.textContent = 'Adj meg érvényes terem és host számot.';
        out.hidden = false;
        return;
      }
      var hostname = 'T' + pad2(room) + 'E' + pad2(host);
      var ip = '192.168.' + room + '.' + (host + offset);
      var gateway = '192.168.' + room + '.1';
      lines.push('hostname : ' + hostname);
      lines.push('ip       : ' + ip + '  (host ' + host + ' + offset ' + offset + ')');
      lines.push('gateway  : ' + gateway);
      lines.push('dns      : ' + gateway + ', 8.8.8.8');
      lines.push('prefix   : 24');
      lines.push('type     : ' + type);
    }
    out.textContent = lines.join('\n');
    out.hidden = false;
  });
})();

// ---------------------------------------------------------------------------
// 4. Stage reference
// ---------------------------------------------------------------------------
(function () {
  var tbody = document.querySelector('#stage-table tbody');
  var search = document.getElementById('stage-search');
  if (!tbody) return;

  var STAGES = [
    { stage: 'ip_config', phase: '1', fatal: true, desc: 'Statikus IP beállítása (mac_ip_map alapján)' },
    { stage: 'hostname', phase: '1', fatal: true, desc: 'Gépnév átnevezés (Rename-Computer)' },
    { stage: 'choco', phase: '2', fatal: true, desc: 'Chocolatey bootstrap telepítése' },
    { stage: 'pkgs', phase: '2', fatal: true, desc: 'Choco csomagok telepítése (apps.applications)' },
    { stage: 'manual', phase: '2', fatal: false, desc: 'Manuális exe telepítők (apps.manual / manual_laptop)' },
    { stage: 'drivers', phase: '2', fatal: false, desc: 'Laptop-specifikus driverek (pnputil), csak laptopon' },
    { stage: 'office', phase: '2', fatal: true, desc: 'Office telepítés (copy.bat)' },
    { stage: 'win_kms', phase: '2', fatal: false, desc: 'Windows KMS aktiválás' },
    { stage: 'off_kms', phase: '2', fatal: false, desc: 'Office KMS aktiválás' },
    { stage: 'veyon', phase: '2', fatal: false, desc: 'Veyon konfiguráció importálása (laptopon kihagyva)' },
    { stage: 'domain', phase: '2', fatal: true, desc: 'Active Directory domain csatlakozás' },
    { stage: 'check_domain', phase: '3', fatal: true, desc: 'Domain-tagság ellenőrzése' },
    { stage: 'check_win_act', phase: '3', fatal: true, desc: 'Windows aktiválás ellenőrzése' },
    { stage: 'check_off_act', phase: '3', fatal: true, desc: 'Office aktiválás ellenőrzése' },
    { stage: 'check_office', phase: '3', fatal: true, desc: 'Office telepítés meglétének ellenőrzése' },
    { stage: 'check_veyon', phase: '3', fatal: true, desc: 'Veyon szolgáltatás ellenőrzése (laptopon kihagyva)' },
    { stage: 'phase_complete', phase: '1 / 2 / 3', fatal: false, desc: 'A fázis végét jelző, összefoglaló esemény' }
  ];

  function render() {
    var q = (search.value || '').toLowerCase();
    tbody.innerHTML = '';
    STAGES.filter(function (s) {
      return !q || s.stage.toLowerCase().indexOf(q) !== -1 || s.desc.toLowerCase().indexOf(q) !== -1;
    }).forEach(function (s) {
      var tr = document.createElement('tr');
      var codeTd = el('td');
      codeTd.appendChild(el('code', null, s.stage));
      tr.appendChild(codeTd);
      tr.appendChild(el('td', null, s.phase));
      var fatalTd = el('td');
      fatalTd.appendChild(el('span', 'badge ' + (s.fatal ? 'fatal' : 'nonfatal'), s.fatal ? 'Fatális' : 'Nem fatális'));
      tr.appendChild(fatalTd);
      tr.appendChild(el('td', null, s.desc));
      tbody.appendChild(tr);
    });
  }

  search.addEventListener('input', render);
  render();
})();

// ---------------------------------------------------------------------------
// 5. settings.json linter
// ---------------------------------------------------------------------------
(function () {
  var input = document.getElementById('lint-input');
  var btn = document.getElementById('lint-run');
  var out = document.getElementById('lint-output');
  if (!input) return;

  var KNOWN_TOP_KEYS = [
    'domain', 'domain_presets', 'local_admin', 'network', 'choco', 'apps',
    'drivers', 'office', 'kms', 'veyon', 'email', 'api', 'installer', 'after_check', 'kiosk'
  ];
  var SECRET_PATHS = [
    ['local_admin', 'final_password'],
    ['email', 'pass'],
    ['api', 'token']
  ];

  function finding(level, text) {
    var li = document.createElement('li');
    li.className = level;
    li.textContent = text;
    return li;
  }

  function isEncrypted(v) {
    return typeof v === 'string' && (v.indexOf('enc:') === 0 || v === '' || v === 'FILL_IN_API_TOKEN');
  }

  btn.addEventListener('click', function () {
    out.innerHTML = '';
    var cfg;
    try {
      cfg = JSON.parse(input.value);
    } catch (e) {
      out.appendChild(finding('error', 'Érvénytelen JSON: ' + e.message));
      return;
    }

    var found = false;

    KNOWN_TOP_KEYS.forEach(function (key) {
      if (!(key in cfg) && ['domain', 'apps', 'network', 'installer'].indexOf(key) !== -1) {
        out.appendChild(finding('error', 'Hiányzó, valószínűleg kötelező szekció: "' + key + '"'));
        found = true;
      }
    });

    Object.keys(cfg).forEach(function (key) {
      if (KNOWN_TOP_KEYS.indexOf(key) === -1) {
        out.appendChild(finding('warn', 'Ismeretlen, nem dokumentált kulcs a gyökérben: "' + key + '"'));
        found = true;
      }
    });

    SECRET_PATHS.forEach(function (path) {
      var v = cfg;
      for (var i = 0; i < path.length && v != null; i++) v = v[path[i]];
      if (v != null && !isEncrypted(v)) {
        out.appendChild(finding('warn', '"' + path.join('.') + '" nem enc:-vel titkosított érték – valószínűleg plaintext jelszó/token.'));
        found = true;
      }
    });

    if (cfg.domain_presets && typeof cfg.domain_presets === 'object') {
      Object.keys(cfg.domain_presets).forEach(function (presetKey) {
        var preset = cfg.domain_presets[presetKey];
        if (preset && preset.pass != null && !isEncrypted(preset.pass)) {
          out.appendChild(finding('warn', 'domain_presets.' + presetKey + '.pass nem enc:-vel titkosított.'));
          found = true;
        }
      });
    }

    if (cfg.apps) {
      if (cfg.apps.applications && !Array.isArray(cfg.apps.applications)) {
        out.appendChild(finding('error', 'apps.applications nem tömb.'));
        found = true;
      }
      if (cfg.apps.manual && !Array.isArray(cfg.apps.manual)) {
        out.appendChild(finding('error', 'apps.manual nem tömb.'));
        found = true;
      }
    }

    if (cfg.office && cfg.office.server_copy_rooms && !Array.isArray(cfg.office.server_copy_rooms)) {
      out.appendChild(finding('error', 'office.server_copy_rooms nem tömb.'));
      found = true;
    }

    if (cfg.api && cfg.api.enabled && !cfg.api.base_url) {
      out.appendChild(finding('error', 'api.enabled=true, de nincs api.base_url megadva.'));
      found = true;
    }

    if (!found) {
      out.appendChild(finding('ok', 'Nem találtam problémát a fenti ellenőrzések alapján.'));
    }
  });
})();

// ---------------------------------------------------------------------------
// 6. Fleet audit CSV dashboard
// ---------------------------------------------------------------------------
(function () {
  var input = document.getElementById('fleet-input');
  var search = document.getElementById('fleet-search');
  var summaryEl = document.getElementById('fleet-summary');
  var thead = document.querySelector('#fleet-table thead');
  var tbody = document.querySelector('#fleet-table tbody');
  var emptyEl = document.getElementById('fleet-empty');
  if (!input) return;

  readDroppedFile('fleet-drop', 'fleet-file', 'fleet-pick', 'fleet-input');

  var sortCol = null;
  var sortDir = 1;

  function parseCsv(text) {
    var lines = String(text || '').split(/\r?\n/).filter(function (l) { return l.trim().length; });
    if (!lines.length) return { headers: [], rows: [] };
    var headers = lines[0].split(',').map(function (h) { return h.trim(); });
    var rows = lines.slice(1).map(function (line) {
      var cells = line.split(',');
      var row = {};
      headers.forEach(function (h, i) { row[h] = (cells[i] || '').trim(); });
      return row;
    });
    return { headers: headers, rows: rows };
  }

  function summarize(headers, rows) {
    summaryEl.innerHTML = '';
    var card = el('div', 'summary-card');
    card.appendChild(el('b', null, String(rows.length)));
    card.appendChild(el('span', null, 'gép összesen'));
    summaryEl.appendChild(card);

    ['Phase1CompletedAt', 'Phase2CompletedAt', 'Phase3CompletedAt'].forEach(function (col) {
      if (headers.indexOf(col) === -1) return;
      var done = rows.filter(function (r) { return r[col] && r[col].trim(); }).length;
      var c = el('div', 'summary-card');
      c.appendChild(el('b', null, done + ' / ' + rows.length));
      c.appendChild(el('span', null, col + ' kitöltve'));
      summaryEl.appendChild(c);
    });

    if (headers.indexOf('Reachable') !== -1) {
      var unreachable = rows.filter(function (r) {
        var v = (r.Reachable || '').toLowerCase();
        return v === 'false' || v === '0' || v === 'no';
      }).length;
      var c2 = el('div', 'summary-card');
      c2.appendChild(el('b', null, String(unreachable)));
      c2.appendChild(el('span', null, 'nem elérhető gép'));
      summaryEl.appendChild(c2);
    }
  }

  function render() {
    var parsed = parseCsv(input.value);
    if (!parsed.headers.length) {
      thead.innerHTML = '';
      tbody.innerHTML = '';
      summaryEl.innerHTML = '';
      emptyEl.hidden = false;
      return;
    }
    emptyEl.hidden = true;
    summarize(parsed.headers, parsed.rows);

    var q = (search.value || '').toLowerCase();
    var rows = parsed.rows.filter(function (r) {
      if (!q) return true;
      return parsed.headers.some(function (h) { return (r[h] || '').toLowerCase().indexOf(q) !== -1; });
    });

    if (sortCol) {
      rows.sort(function (a, b) {
        var av = a[sortCol] || '', bv = b[sortCol] || '';
        return av.localeCompare(bv, undefined, { numeric: true }) * sortDir;
      });
    }

    thead.innerHTML = '';
    var htr = document.createElement('tr');
    parsed.headers.forEach(function (h) {
      var th = el('th', null, h + (sortCol === h ? (sortDir === 1 ? ' ▲' : ' ▼') : ''));
      th.addEventListener('click', function () {
        if (sortCol === h) sortDir *= -1; else { sortCol = h; sortDir = 1; }
        render();
      });
      htr.appendChild(th);
    });
    thead.appendChild(htr);

    tbody.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      parsed.headers.forEach(function (h) { tr.appendChild(el('td', null, r[h] || '')); });
      tbody.appendChild(tr);
    });
  }

  input.addEventListener('input', render);
  search.addEventListener('input', render);
  render();
})();

// ---------------------------------------------------------------------------
// 7. mac_ip_map entry generator
// ---------------------------------------------------------------------------
(function () {
  var typeSel = document.getElementById('entry-type');
  var roomInp = document.getElementById('entry-room');
  var hostInp = document.getElementById('entry-host');
  var offsetInp = document.getElementById('entry-offset');
  var brandInp = document.getElementById('entry-brand');
  var macInp = document.getElementById('entry-mac');
  var addBtn = document.getElementById('entry-add');
  var clearBtn = document.getElementById('entry-clear');
  var copyBtn = document.getElementById('entry-copy');
  var downloadBtn = document.getElementById('entry-download');
  var out = document.getElementById('entry-output');
  if (!typeSel) return;

  var collected = {};
  var autoCounter = 1;

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function toggleFields() {
    var isLaptop = typeSel.value === 'laptop';
    document.getElementById('entry-room-wrap').style.display = isLaptop ? 'none' : '';
    document.getElementById('entry-offset-wrap').style.display = isLaptop ? 'none' : '';
    document.getElementById('entry-brand-wrap').style.display = isLaptop ? '' : 'none';
  }
  typeSel.addEventListener('change', toggleFields);
  toggleFields();

  function buildEntry() {
    var type = typeSel.value;
    var host = parseInt(hostInp.value, 10) || 0;

    if (type === 'laptop') {
      var brand = (brandInp.value || 'BRAND').trim().toUpperCase();
      return {
        key: (macInp.value || 'REPLACE_MAC_' + (autoCounter++)).trim(),
        entry: { hostname: brand + host, room: 'pool', host: host, type: 'laptop', brand: brand }
      };
    }
    var room = parseInt(roomInp.value, 10) || 0;
    var offset = parseInt(offsetInp.value, 10) || 0;
    var hostname = 'T' + pad2(room) + 'E' + pad2(host);
    var ip = '192.168.' + room + '.' + (host + offset);
    var gateway = '192.168.' + room + '.1';
    return {
      key: (macInp.value || 'REPLACE_MAC_' + (autoCounter++)).trim(),
      entry: {
        hostname: hostname, ip: ip, gateway: gateway, dns: [gateway, '8.8.8.8'],
        prefix_length: 24, room: room, host: host, type: type
      }
    };
  }

  function renderOutput() {
    out.textContent = JSON.stringify(collected, null, 2);
  }

  addBtn.addEventListener('click', function () {
    var built = buildEntry();
    collected[built.key] = built.entry;
    renderOutput();
  });

  clearBtn.addEventListener('click', function () {
    collected = {};
    renderOutput();
  });

  copyBtn.addEventListener('click', function () {
    var text = out.textContent;
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
  });

  downloadBtn.addEventListener('click', function () {
    var blob = new Blob([out.textContent], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mac_ip_map.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });

  renderOutput();
})();
