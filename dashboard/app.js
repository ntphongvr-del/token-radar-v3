/* Token Radar — board logic. Reads window.RADAR from data.js (written by
   main.ts from board.json). No network, no fetch: everything renders from
   that one object. Farm plans are NEVER generated here: the detail view
   shows row.farm_steps verbatim, exactly as the data file carries them.
   A row without farm_steps shows a plain "no plan in the data file" note. */
(function () {
  'use strict';

  var root = document.getElementById('rows');
  var detailEl = document.getElementById('detail');
  var countEl = document.getElementById('count');
  var emptyEl = document.getElementById('empty');
  var data = window.RADAR;

  if (!data || !Array.isArray(data.rows) || data.rows.length === 0) {
    detailEl.innerHTML = '<p class="detail-hint">No board data loaded. The page needs data.js next to this dashboard folder.</p>';
    countEl.textContent = '';
    return;
  }

  var WATCH = new Set(Array.isArray(data.watchlist) ? data.watchlist : []);
  var MODEL = data.model || {};
  var GLOBAL_BASE = typeof MODEL.base_multiple === 'number' ? MODEL.base_multiple : 0.25;
  var CAT_MULTS = (MODEL.category_multiples && typeof MODEL.category_multiples === 'object') ? MODEL.category_multiples : {};

  var state = { view: 'board', q: '', cat: '', chain: '', sort: 'rank', dir: 1, watchOnly: false, selected: null };

  /* ---------- small helpers ---------- */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    if (n == null || !isFinite(n)) return '—';
    var abs = Math.abs(n);
    if (abs >= 1e9) return '$' + trimNum(n / 1e9) + 'B';
    if (abs >= 1e6) return '$' + trimNum(n / 1e6) + 'M';
    if (abs >= 1e3) return '$' + trimNum(n / 1e3) + 'K';
    return '$' + Math.round(n);
  }

  function trimNum(n) {
    var s = n.toFixed(n >= 100 ? 0 : n >= 10 ? 1 : 2);
    return s.replace(/\.0+$/, '').replace(/(\.\d)0$/, '$1');
  }

  function pct(v) {
    if (v == null || !isFinite(v)) return '—';
    return (v > 0 ? '+' : '') + v.toFixed(1) + '%';
  }

  function pctClass(v) {
    if (v == null) return 'flat';
    return v > 0 ? 'up' : v < 0 ? 'down' : 'flat';
  }

  function ageLabel(days) {
    if (days == null || !isFinite(days)) return '—';
    if (days >= 365) return (days / 365).toFixed(1).replace(/\.0$/, '') + 'y';
    return days + 'd';
  }

  function chainOf(row) {
    return (row.chains && row.chains[0]) || 'its main chain';
  }

  /* The per-category multiple actually applied to this row: the row's own
     base_multiple first, then the model's table for its category, then the
     global fallback. Never invented here — every source is the data file. */
  function baseMultiple(row) {
    if (typeof row.base_multiple === 'number' && isFinite(row.base_multiple)) return row.base_multiple;
    var cat = row.category || '';
    if (typeof CAT_MULTS[cat] === 'number' && isFinite(CAT_MULTS[cat])) return CAT_MULTS[cat];
    return GLOBAL_BASE;
  }

  function plausibility(row) {
    if (typeof row.plausibility === 'number' && isFinite(row.plausibility)) return row.plausibility;
    return 1;
  }

  function notFarmableReason(row) {
    return (typeof row.not_farmable_reason === 'string' && row.not_farmable_reason.trim()) ? row.not_farmable_reason.trim() : null;
  }

  /* ---------- header, stats, filters ---------- */

  var statsEl = document.getElementById('stats');
  statsEl.innerHTML =
    '<div><dt>Board rows</dt><dd>' + (data.board_size || data.rows.length) + '</dd></div>' +
    '<div><dt>Watchlist</dt><dd>' + (data.watchlist_size || WATCH.size) + '</dd></div>' +
    '<div><dt>Watchlist floor</dt><dd>' + money(data.floor_usd) + '</dd></div>' +
    '<div><dt>Data as of</dt><dd>' + esc(data.as_of || '—') + '</dd></div>';
  document.getElementById('asOf').textContent = data.as_of || '—';

  /* Method text, built from the model's own numbers at runtime so it can
     never go stale when the model is recalibrated. */
  (function methodText() {
    var el = document.getElementById('method');
    var floor = MODEL.growth_floor, cap = MODEL.growth_cap;
    var growthPart;
    if (typeof floor === 'number' && typeof cap === 'number') {
      growthPart = 'Growth turns the 7-day TVL change, clamped to ' + floor + '% … ' + cap + '%, into a ' +
        (1 + floor / 100).toFixed(2) + '–' + (1 + cap / 100).toFixed(2) + '× multiplier.';
    } else {
      growthPart = 'Growth turns the 7-day TVL change into a multiplier, clamped at both ends.';
    }
    var maturityPart = (typeof MODEL.maturity_days === 'number')
      ? 'Maturity rises with age, reaching its full value at ' + MODEL.maturity_days + ' days listed.'
      : 'Maturity rises with age up to the model’s maturity horizon.';
    var catCount = Object.keys(CAT_MULTS).length;
    var catPart = catCount > 0
      ? 'Each category’s multiple is the median mcap/TVL of live protocols in that category, shrunk toward the global median (' + GLOBAL_BASE + '×) where a category has few live protocols — ' + catCount + ' categories carry their own multiple in this build.'
      : 'The category multiple is calibrated from the live protocols in that category; categories with too few live protocols fall back to the global median (' + GLOBAL_BASE + '×).';
    el.textContent =
      'Model (' + (data.model_version || 'radar') + '): implied value = TVL × per-category multiple × growth multiplier × maturity multiplier. ' +
      catPart + ' ' + growthPart + ' ' + maturityPart +
      ' Rows the model judges unlikely ever to launch carry a plausibility haircut and a Not farmable flag instead of being dropped, because the gate requires every watchlist protocol to stay on the board.';
  })();

  document.getElementById('boardNote').textContent =
    'The watchlist is the floor, never the ceiling: ' + (data.early_size || 0) + ' of these rows sit below it — the early finds the radar exists to spot. Rows say the protocol “records no token”, never that it has none.';

  var catSel = document.getElementById('cat');
  var chainSel = document.getElementById('chain');
  var watchWrap = document.getElementById('watchOnlyWrap');
  var watchBox = document.getElementById('watchOnly');

  var cats = {}, chains = {};
  data.rows.forEach(function (r) {
    if (r.category) cats[r.category] = true;
    (r.chains || []).forEach(function (c) { chains[c] = true; });
  });
  Object.keys(cats).sort().forEach(function (c) {
    catSel.add(new Option(c, c));
  });
  Object.keys(chains).sort().forEach(function (c) {
    chainSel.add(new Option(c, c));
  });

  if (WATCH.size === 0) {
    watchBox.disabled = true;
    watchWrap.classList.add('is-disabled');
    watchWrap.title = 'The data file carries no watchlist, so this filter is off';
  }

  /* ---------- sorting ---------- */

  var COMPARATORS = {
    rank: function (a, b) { return a.rank - b.rank; },
    value: function (a, b) { return ((b.implied_value_usd || b.mcap_usd || 0) - (a.implied_value_usd || a.mcap_usd || 0)); },
    tvl: function (a, b) { return b.tvl_usd - a.tvl_usd; },
    change: function (a, b) { return (b.change_7d == null ? -Infinity : b.change_7d) - (a.change_7d == null ? -Infinity : a.change_7d); },
    age: function (a, b) { return (b.age_days == null ? -1 : b.age_days) - (a.age_days == null ? -1 : a.age_days); },
    name: function (a, b) { return String(a.name).localeCompare(String(b.name)); }
  };

  function sortedRows(rows) {
    var key = state.sort;
    var cmp = COMPARATORS[key] || COMPARATORS.rank;
    return rows.slice().sort(function (a, b) {
      var d = cmp(a, b);
      return state.dir === 1 ? d : -d;
    });
  }

  /* ---------- filtering ---------- */

  function currentRows() {
    var pool = state.view === 'live' ? (data.live || []) : data.rows;
    var q = state.q.trim().toLowerCase();
    return pool.filter(function (r) {
      if (q && String(r.name).toLowerCase().indexOf(q) === -1 && String(r.slug).toLowerCase().indexOf(q) === -1) return false;
      if (state.cat && r.category !== state.cat) return false;
      if (state.chain && (r.chains || []).indexOf(state.chain) === -1) return false;
      if (state.watchOnly && !WATCH.has(r.slug)) return false;
      return true;
    });
  }

  /* ---------- rendering ---------- */

  function rowHtml(r, i) {
    var live = state.view === 'live';
    var valueCell = live ? money(r.mcap_usd) : money(r.implied_value_usd);
    var rankCell = live ? (i + 1) : r.rank;
    var sub = esc(r.category || 'No category') + ' · ' + esc((r.chains || []).slice(0, 3).join(', ')) + ((r.chains || []).length > 3 ? ' +' + ((r.chains || []).length - 3) : '');
    var watchTag = WATCH.has(r.slug) ? '<span class="pill">Watchlist</span>' : '';
    var farmTag = (!live && notFarmableReason(r)) ? '<span class="pill pill-not">Not farmable</span>' : '';
    return '<tr data-slug="' + esc(r.slug) + '" tabindex="0" class="' + (state.selected === r.slug ? 'is-selected' : '') + '">' +
      '<td class="rank">' + rankCell + '</td>' +
      '<td><div class="p-name">' + esc(r.name) + watchTag + farmTag + '</div><div class="p-sub">' + sub + '</div></td>' +
      '<td class="num">' + money(r.tvl_usd) + '</td>' +
      '<td class="num ' + pctClass(r.change_7d) + '">' + pct(r.change_7d) + '</td>' +
      '<td class="num"><b>' + valueCell + '</b></td>' +
      '<td class="num">' + ageLabel(r.age_days) + '</td></tr>';
  }

  function render() {
    var rows = sortedRows(currentRows());
    root.innerHTML = rows.map(rowHtml).join('');
    emptyEl.hidden = rows.length > 0;
    var total = state.view === 'live' ? (data.live || []).length : data.rows.length;
    countEl.textContent = 'Showing ' + rows.length + ' of ' + total;
    document.querySelectorAll('#board thead button').forEach(function (b) {
      var key = b.getAttribute('data-sort');
      b.removeAttribute('aria-sort');
      if (key === state.sort) b.setAttribute('aria-sort', state.dir === 1 ? 'ascending' : 'descending');
    });
  }

  /* Farm steps are rendered verbatim from row.farm_steps: same text, same
     order, same count. No invented steps, no wrapper steps, no cost/time
     meta added by this page — cost and time live inside the step text. */
  function stepsHtml(r) {
    var steps = (Array.isArray(r.farm_steps) && r.farm_steps.length > 0) ? r.farm_steps : null;
    if (!steps) {
      return '<h3>Farm plan</h3><p class="tagline">No farm plan in the data file for this row.</p>';
    }
    return '<h3>Farm plan · ' + steps.length + ' steps</h3><ol class="steps">' +
      steps.map(function (s) { return '<li><div><p>' + esc(String(s)) + '</p></div></li>'; }).join('') + '</ol>' +
      '<button type="button" class="copy-btn" id="copyPlan">Copy farm plan</button>';
  }

  function detailHtml(r) {
    var live = state.view === 'live';
    var badge = live
      ? '<span class="badge live">Token live</span>'
      : '<span class="badge pre">Records no token</span>';
    var kicker = live ? 'Live token · by market cap' : 'Rank ' + r.rank + ' of ' + data.rows.length + ' · pre-token';
    var valueLabel = live ? 'Market cap' : 'Implied value';
    var value = live ? money(r.mcap_usd) : money(r.implied_value_usd);
    var base = baseMultiple(r).toFixed(4); /* display only — growth/maturity already use toFixed(4) */
    var valueSub = live
      ? 'TVL ' + money(r.tvl_usd) + ' · mcap/TVL ' + (r.tvl_usd ? (r.mcap_usd / r.tvl_usd).toFixed(2) + '×' : '—')
      : 'TVL ' + money(r.tvl_usd) + ' × ' + base + '× category multiple';
    var growth = r.growth_multiplier, maturity = r.maturity_multiplier;
    var math = '';
    if (!live && growth != null && maturity != null) {
      var pl = plausibility(r);
      var plPart = (pl !== 1) ? ' × <b>' + pl.toFixed(4) + '</b> plausibility' : '';
      math = '<h3>How the value is built</h3><p class="model-math">' +
        money(r.tvl_usd) + ' TVL × <b>' + base + '×</b> base (' + esc(r.category || 'no category') + ' multiple' +
        (typeof rowHasOwnBase(r) === 'string' ? ', ' + esc(rowHasOwnBase(r)) : '') + ') × <b>' + growth.toFixed(4) +
        '</b> growth × <b>' + maturity.toFixed(4) + '</b> maturity' + plPart + ' = <b>' + money(r.implied_value_usd) + '</b></p>' +
        '<p class="tagline">Growth follows the 7-day TVL change (' + pct(r.change_7d) + '); maturity follows age (' + ageLabel(r.age_days) + ' since ' + esc(r.listed_at || 'first tracked') + ').</p>';
    } else if (!live) {
      math = '<h3>How the value is built</h3><p class="tagline">Implied value = TVL × ' + base + '× category multiple (' + esc(r.category || 'no category') + ') × growth multiplier × maturity multiplier. The data file carries no multipliers for this row.</p>';
    }

    var reason = live ? null : notFarmableReason(r);
    var farmFlag = '';
    if (reason) {
      farmFlag = '<p class="not-farmable"><span class="badge not">Not farmable</span> ' + esc(reason) +
        '</p><p class="tagline">This row is kept on the board only because the gate requires every watchlist protocol to appear — not because a launch is expected.</p>';
    }

    var planHtml;
    if (live) {
      planHtml = '<h3>Farm plan</h3><p class="tagline">This protocol’s token already trades, so there is no pre-token farm plan here. It is listed as a reference: the board’s pre-token rows are the ones to farm.</p>';
    } else {
      planHtml = stepsHtml(r);
    }

    return '<p class="kicker">' + esc(kicker) + '</p>' +
      '<h2>' + esc(r.name) + '</h2>' +
      '<p class="tagline">' + badge + ' ' + esc(r.category || 'No category') + '</p>' +
      farmFlag +
      '<div class="chips">' + (r.chains || []).map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
      '<dl class="kv">' +
      '<div><dt>' + valueLabel + '</dt><dd>' + value + '<small>' + esc(valueSub) + '</small></dd></div>' +
      '<div><dt>TVL</dt><dd>' + money(r.tvl_usd) + '<small>7-day ' + pct(r.change_7d) + '</small></dd></div>' +
      '<div><dt>Listed</dt><dd>' + esc(r.listed_at || '—') + '<small>' + ageLabel(r.age_days) + ' old</small></dd></div>' +
      '<div><dt>Chains</dt><dd>' + (r.chains || []).length + '<small>' + esc(chainOf(r)) + ' first</small></dd></div>' +
      '</dl>' + math + planHtml;
  }

  /* Where the row's base multiple came from, for the math line. Returns a
     short label, or null when the row carries its own multiple. */
  function rowHasOwnBase(r) {
    if (typeof r.base_multiple === 'number' && isFinite(r.base_multiple)) return null;
    if (typeof CAT_MULTS[r.category || ''] === 'number') return 'category table';
    return 'global fallback';
  }

  function select(slug) {
    state.selected = slug;
    var pool = state.view === 'live' ? (data.live || []) : data.rows;
    var row = null;
    for (var i = 0; i < pool.length; i++) if (pool[i].slug === slug) { row = pool[i]; break; }
    if (!row) return;
    detailEl.innerHTML = detailHtml(row);
    var copyBtn = document.getElementById('copyPlan');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var steps = (Array.isArray(row.farm_steps) && row.farm_steps.length > 0) ? row.farm_steps : [];
        var text = row.name + ' — farm plan (Token Radar, data as of ' + (data.as_of || '') + ')\n' +
          steps.map(function (s, i) { return (i + 1) + '. ' + String(s); }).join('\n');
        var done = function () { copyBtn.textContent = 'Copied'; setTimeout(function () { copyBtn.textContent = 'Copy farm plan'; }, 1500); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { copyBtn.textContent = 'Copy failed — select the text'; });
        } else {
          copyBtn.textContent = 'Copy failed — select the text';
        }
      });
    }
    document.querySelectorAll('#rows tr').forEach(function (tr) {
      tr.classList.toggle('is-selected', tr.getAttribute('data-slug') === slug);
    });
    if (window.matchMedia('(max-width: 900px)').matches) detailEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- events ---------- */

  root.addEventListener('click', function (e) {
    var tr = e.target.closest('tr');
    if (tr) select(tr.getAttribute('data-slug'));
  });
  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var tr = e.target.closest('tr');
    if (tr) { e.preventDefault(); select(tr.getAttribute('data-slug')); }
  });

  var sortSel = document.getElementById('sort');

  document.querySelectorAll('#board thead button').forEach(function (b) {
    b.addEventListener('click', function () {
      var key = b.getAttribute('data-sort');
      if (state.sort === key) { state.dir = -state.dir; }
      else { state.sort = key; state.dir = 1; }
      /* Sync the header click into the sort select (both directions are
         kept in step: the select change handler below re-renders, which
         refreshes the header aria-sort state). */
      if (sortSel.querySelector('option[value="' + key + '"]')) sortSel.value = key;
      render();
    });
  });

  document.getElementById('q').addEventListener('input', function (e) { state.q = e.target.value; render(); });
  catSel.addEventListener('change', function (e) { state.cat = e.target.value; render(); });
  chainSel.addEventListener('change', function (e) { state.chain = e.target.value; render(); });
  sortSel.addEventListener('change', function (e) {
    state.sort = e.target.value;
    state.dir = 1;
    render();
  });
  watchBox.addEventListener('change', function (e) { state.watchOnly = e.target.checked; render(); });

  document.querySelectorAll('.view-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      state.view = b.getAttribute('data-view');
      state.selected = null;
      detailEl.innerHTML = '<p class="detail-hint">Select a row to see the protocol’s detail and farm plan.</p>';
      document.querySelectorAll('.view-btn').forEach(function (x) {
        var on = x === b;
        x.classList.toggle('is-active', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      var head = document.querySelector('#board thead tr').children;
      head[4].firstChild.textContent = state.view === 'live' ? 'Market cap' : 'Implied value';
      head[0].firstChild.textContent = state.view === 'live' ? '#' : 'Rank';
      if (state.view === 'live' && state.sort === 'rank') { state.sort = 'value'; sortSel.value = 'value'; }
      render();
    });
  });

  /* ---------- first paint ---------- */
  render();
  if (data.rows.length > 0) select(data.rows[0].slug);
})();
