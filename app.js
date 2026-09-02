'use strict';

// Résztvevői app. A QR-kód a #/<utvonalId>/<lepesSzam> hash-re visz.
(function () {
  var checkAnswer = window.GNCheck.checkAnswer;

  function parseHash() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var parts = h.split('/').filter(function (p) { return p.length; });
    if (parts.length !== 2) return { ok: false };
    var idx = parseInt(parts[1], 10);
    if (isNaN(idx) || idx < 0) return { ok: false };
    return { ok: true, routeId: parts[0], stepIndex: idx };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function paragraphs(container, text) {
    String(text || '').split('\n').forEach(function (line) {
      container.appendChild(el('p', null, line));
    });
  }

  function showError(app, msg) {
    app.textContent = '';
    var h = el('h1', null, 'Hoppá');
    var p = el('p', 'error', msg);
    app.appendChild(h);
    app.appendChild(p);
  }

  function unlockedKey(routeId, idx) {
    return 'gn_unlocked_' + routeId + '_' + idx;
  }

  function isUnlocked(routeId, idx) {
    try { return localStorage.getItem(unlockedKey(routeId, idx)) === '1'; }
    catch (e) { return false; }
  }

  function markUnlocked(routeId, idx) {
    try { localStorage.setItem(unlockedKey(routeId, idx), '1'); } catch (e) {}
  }

  function hasReveal(step) {
    return !!(step && step.reveal && String(step.reveal).trim());
  }

  function revealPanel(step, isLast) {
    var txt = (step.reveal || '').trim();
    var box = el('div', 'reveal');
    box.appendChild(el('h2', null, isLast ? 'Célegyenes' : (txt ? 'Következő nyom' : 'Helyes!')));
    if (txt) paragraphs(box, txt);
    else box.appendChild(el('p', null, isLast ? 'Készen vagytok!' : 'Mehettek tovább.'));
    return box;
  }

  function renderStep(app, route, step, idx) {
    app.textContent = '';

    var crumbs = el('div', 'crumbs');
    crumbs.appendChild(el('span', null, route.name));
    crumbs.appendChild(el('span', null, (idx + 1) + ' / ' + route.steps.length));
    app.appendChild(crumbs);

    app.appendChild(el('h1', null, step.title || 'Állomás'));

    var card = el('div', 'card');
    app.appendChild(card);

    var isLast = idx === route.steps.length - 1;
    var unlocked = isUnlocked(route.id, idx);

    function doUnlock() {
      markUnlocked(route.id, idx);
      renderStep(app, route, step, idx);
      var r = document.querySelector('.reveal');
      if (r) r.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (step.type === 'text') {
      var bt = el('div', 'body-text');
      paragraphs(bt, step.body);
      card.appendChild(bt);
      if (!unlocked && hasReveal(step)) {
        var tbtn = el('button', null, 'Tovább');
        tbtn.addEventListener('click', doUnlock);
        card.appendChild(tbtn);
      }

    } else if (step.type === 'map') {
      var mt = el('div', 'body-text');
      paragraphs(mt, step.body);
      card.appendChild(mt);

      var lat = step.map ? step.map.lat : 0;
      var lng = step.map ? step.map.lng : 0;
      var q = encodeURIComponent(lat + ',' + lng);

      var frame = document.createElement('iframe');
      frame.className = 'mapframe';
      frame.loading = 'lazy';
      frame.referrerPolicy = 'no-referrer';
      var d = 0.0016;
      frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=' +
        (lng - d) + ',' + (lat - d) + ',' + (lng + d) + ',' + (lat + d) +
        '&layer=mapnik&marker=' + lat + ',' + lng;
      card.appendChild(frame);

      var gLink = el('a', 'maplink', 'Megnyitás Google Maps-ben');
      gLink.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
      gLink.target = '_blank';
      gLink.rel = 'noopener';
      card.appendChild(gLink);

      var aLink = el('a', 'maplink secondary', 'Megnyitás Apple Térképen');
      aLink.href = 'https://maps.apple.com/?ll=' + q + '&q=' + q;
      aLink.target = '_blank';
      aLink.rel = 'noopener';
      card.appendChild(aLink);

      card.appendChild(el('div', 'coord', lat + ', ' + lng));
      if (step.map && step.map.text && String(step.map.text).trim()) {
        card.appendChild(el('p', 'hint', step.map.text));
      }

    } else if (step.type === 'single' || step.type === 'multi') {
      var multi = step.type === 'multi';
      if (unlocked) {
        card.appendChild(el('p', 'body-text', step.question || ''));
      } else {
        var fs = el('fieldset');
        fs.appendChild(el('legend', null, step.question || ''));
        (step.options || []).forEach(function (opt, i) {
          var label = el('label', 'opt');
          var input = document.createElement('input');
          input.type = multi ? 'checkbox' : 'radio';
          input.name = 'opt';
          input.value = String(i);
          label.appendChild(input);
          label.appendChild(el('span', null, opt));
          fs.appendChild(label);
        });
        card.appendChild(fs);
        if (multi) {
          card.appendChild(el('p', 'hint', 'Egy vagy több válasz is lehet.'));
        }

        var feedback = el('div');
        var cbtn = el('button', null, 'Ellenőrzés');
        cbtn.addEventListener('click', function () {
          var checked = fs.querySelectorAll('input:checked');
          var given;
          if (multi) {
            given = Array.prototype.map.call(checked, function (c) { return parseInt(c.value, 10); });
          } else {
            given = checked.length ? parseInt(checked[0].value, 10) : null;
          }
          if (checkAnswer(step, given)) {
            doUnlock();
          } else {
            feedback.textContent = '';
            feedback.appendChild(el('div', 'feedback bad', 'Nem jó – próbáljátok újra!'));
          }
        });
        card.appendChild(cbtn);
        card.appendChild(feedback);
      }

    } else {
      showError(app, 'Ismeretlen állomástípus: ' + step.type);
      return;
    }

    // map steps show only the map – no "következő nyom"; the clue is a real
    // object they have to find at the location.
    if (step.type !== 'map' && unlocked && !(step.type === 'text' && !hasReveal(step))) {
      app.appendChild(revealPanel(step, isLast));
    }
  }

  function main() {
    var app = document.getElementById('app');
    var cfg = window.GN_CONFIG;
    if (!cfg || !Array.isArray(cfg.routes)) {
      return showError(app, 'Nincs betöltve a tartalom (config.js).');
    }
    var h = parseHash();
    if (!h.ok) {
      return showError(app, 'Hibás cím. Olvasd be újra az állomás QR-kódját.');
    }
    var route = null;
    for (var i = 0; i < cfg.routes.length; i++) {
      if (cfg.routes[i].id === h.routeId) { route = cfg.routes[i]; break; }
    }
    if (!route) {
      return showError(app, 'Ismeretlen csapat (' + h.routeId + '). Olvasd be újra a QR-kódot.');
    }
    var step = route.steps && route.steps[h.stepIndex];
    if (!step) {
      return showError(app, 'Ehhez a csapathoz nincs ' + (h.stepIndex + 1) + '. állomás.');
    }
    renderStep(app, route, step, h.stepIndex);
  }

  window.addEventListener('hashchange', main);
  main();
})();
