// ConfigureFlow — client-side product demo
// =====================================================================
'use strict';

// ---------- TINY DOM HELPERS ----------
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
function h(tag, attrs = {}, children = []) {
  const el = document.createElement(tag);
  for (const k in attrs) {
    if (k === 'class') el.className = attrs[k];
    else if (k === 'html') el.innerHTML = attrs[k];
    else if (k.startsWith('on') && typeof attrs[k] === 'function') {
      el.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
    } else if (k === 'style' && typeof attrs[k] === 'object') {
      Object.assign(el.style, attrs[k]);
    } else if (attrs[k] !== false && attrs[k] != null) {
      el.setAttribute(k, attrs[k]);
    }
  }
  (Array.isArray(children) ? children : [children]).forEach(c => {
    if (c == null || c === false) return;
    if (typeof c === 'string' || typeof c === 'number') {
      el.appendChild(document.createTextNode(String(c)));
    } else if (c instanceof Node) {
      el.appendChild(c);
    } else if (Array.isArray(c)) {
      // tolerate nested arrays
      c.forEach(cc => {
        if (cc == null || cc === false) return;
        if (typeof cc === 'string' || typeof cc === 'number') el.appendChild(document.createTextNode(String(cc)));
        else if (cc instanceof Node) el.appendChild(cc);
      });
    }
  });
  return el;
}
const fmt$ = n => '$' + Math.round(n).toLocaleString('en-US');
const fmtMono$ = n => '$' + Math.round(n).toLocaleString('en-US');

// =====================================================================
// ICONS (inline SVG, single weight, no external deps)
// =====================================================================
const ICONS = {
  logo: `<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
    <path d="M5 24V8h14M5 16h11" stroke="#2B5D7D" stroke-width="2.2" fill="none" stroke-linecap="square"/>
    <circle cx="25" cy="24" r="3" fill="#6FB7BC"/>
  </svg>`,
  inbox: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>`,
  sliders: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`,
  tag: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
  factory: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20V11l5 3V11l5 3V11l5 3V5h3v15z"/><line x1="6" y1="20" x2="6" y2="17"/><line x1="10" y1="20" x2="10" y2="17"/><line x1="14" y1="20" x2="14" y2="17"/></svg>`,
  feather: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" y1="8" x2="2" y2="22"/><line x1="17.5" y1="15" x2="9" y2="15"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  alert: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  search: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  replay: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>`,
  arrow: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>`,
  handoff: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>`,
  dot: `<svg width="8" height="8" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3" fill="currentColor"/></svg>`,
  send: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  pdf: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
  trend: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 17 9 11 13 15 21 7"/><polyline points="14 7 21 7 21 14"/></svg>`,
  down: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>`,
  up: `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
  copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`,
  gear: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  clock: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  filetext: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>`,
  branch: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>`,
  shield: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
};

// =====================================================================
// APP STATE
// =====================================================================
const state = {
  route: 'desk', // desk | open | catalog | reports
  // pipeline state — starts mid-run with Intake working
  pipeline: {
    stages: [
      { id: 'intake',   status: 'working', progress: 0.6 },
      { id: 'config',   status: 'idle',    progress: 0 },
      { id: 'pricing',  status: 'idle',    progress: 0 },
      { id: 'capacity', status: 'idle',    progress: 0 },
      { id: 'writer',   status: 'idle',    progress: 0 },
    ],
    activeIdx: 0,
    finished: false,
    awaitingApproval: false,
  },
  // BOM state (mutable)
  bom: JSON.parse(JSON.stringify(DATA.ACTIVE_QUOTE.bom)),
  filterChoice: null, // 'sub' | 'override' | null
  // Drilldown agent in lower panel
  drillAgent: 'config',
  // Open quotes
  selectedQuote: null,
  quoteFilter: 'all',
  quoteSearch: '',
  // Catalog
  catalogFamily: 'eru',
  // running animation handles (so we can replay cleanly)
  pipelineTimers: [],
  // value banner only shown after pipeline finishes
  showBanner: false,
  // whether the initial run has been kicked off already (one-shot)
  initialRunStarted: false,
  // whether the HITL modal has been seen / resolved
  hitlResolved: false,
  // ----- Governance additions -----
  // Automation thresholds (deep-copied from DATA.AUTOMATION_RULES, mutable in UI)
  automation: JSON.parse(JSON.stringify(DATA.AUTOMATION_RULES)),
  autoPopoverOpen: false,
  autoSavedAt: null,
  // Active drawer tab: 'overview' | 'versions' | 'approval' | 'audit'
  drawerTab: 'overview',
  // Version peek (which v to show inline in drawer)
  versionPeek: null,
  // Justification text per quote, captured client-side
  justifications: {},
  // Resolved approvals (in-session): quote id -> { decision, when, by, conditions? }
  approvalDecisions: {},
  // Resolved exceptions (in-session): quote id -> { decision, when }
  exceptionDecisions: {},
};

// =====================================================================
// ROUTER
// =====================================================================
function parseRoute() {
  const hash = (window.location.hash || '#/desk').replace(/^#\/?/, '');
  const seg = hash.split('/')[0] || 'desk';
  if (['desk','open','catalog','reports'].includes(seg)) state.route = seg;
  else state.route = 'desk';
}

function nav(to) {
  window.location.hash = '#/' + to;
}

window.addEventListener('hashchange', () => { parseRoute(); render(); });

// =====================================================================
// AUTOMATION RULES POPOVER (settings panel — not a full page)
// =====================================================================
function AutomationRulesTrigger() {
  const a = state.automation;
  const open = state.autoPopoverOpen;
  const savedLabel = state.autoSavedAt
    ? 'Saved · ' + state.autoSavedAt
    : 'Defaults';

  // Outside-click handler (attached once when popover opens)
  if (open && !state._autoOutsideBound) {
    state._autoOutsideBound = true;
    setTimeout(() => {
      const handler = (e) => {
        const pop = document.querySelector('.auto-popover');
        const trig = document.querySelector('.auto-trigger');
        if (!pop) return;
        if (pop.contains(e.target) || (trig && trig.contains(e.target))) return;
        state.autoPopoverOpen = false;
        state._autoOutsideBound = false;
        document.removeEventListener('mousedown', handler);
        render();
      };
      document.addEventListener('mousedown', handler);
    }, 0);
  }

  const defaults = DATA.AUTOMATION_RULES;
  const changed = a.autoMarginPct !== defaults.autoMarginPct
               || a.autoMaxValue  !== defaults.autoMaxValue
               || a.floorPct      !== defaults.floorPct;

  const trigger = h('button', {
    class: 'auto-trigger' + (changed ? ' changed' : ''),
    title: 'Automation rules — ' + savedLabel,
    onClick: (e) => {
      e.stopPropagation();
      state.autoPopoverOpen = !state.autoPopoverOpen;
      if (!state.autoPopoverOpen) state._autoOutsideBound = false;
      render();
    },
  }, [
    h('span', { class: 'd' }),
    h('span', {}, 'Automation rules'),
  ]);

  if (!open) return trigger;

  const numInput = (val, onCommit, opts = {}) => h('input', {
    type: 'number',
    value: String(val),
    min: String(opts.min || 0),
    step: String(opts.step || 1),
    onChange: (e) => onCommit(Number(e.target.value)),
    onBlur: (e) => onCommit(Number(e.target.value)),
  });

  const ruleRow = (cls, name, badge, ctrls, foot) => h('div', { class: 'rule ' + cls }, [
    h('div', { class: 'nm' }, [
      h('span', {}, name),
      h('span', { class: 'bd' }, badge),
    ]),
    h('div', { class: 'ctrls' }, ctrls),
    h('div', { class: 'sub', style: { marginTop: 4, fontSize: '11px' } }, foot),
  ]);

  const popover = h('div', { class: 'auto-popover', onClick: (e) => e.stopPropagation() }, [
    h('h4', {}, 'Automation rules'),
    h('div', { class: 'sub' }, 'Confidence-banded autonomy. Each finished quote is sorted into one of three bands.'),

    ruleRow('auto', 'Auto-finalized', 'AUTO',
      [
        h('span', {}, 'Margin ≥'),
        numInput(a.autoMarginPct, (v) => { state.automation.autoMarginPct = v; render(); }, { step: 0.5 }),
        h('span', { style: { textAlign: 'right' } }, '% · deal ≤'),
      ],
      'Sent without human review.'
    ),
    h('div', { class: 'ctrls', style: { gridTemplateColumns: 'auto 1fr auto', padding: '4px 0 0', fontSize: '11.5px', color: 'var(--ink-3)' } }, [
      h('span', { style: { paddingLeft: 12 } }, '└ max deal value'),
      h('span', {}, ''),
      h('span', {}, [h('span', {}, '$'), numInput(a.autoMaxValue, (v) => { state.automation.autoMaxValue = v; render(); }, { step: 1000 })]),
    ]),

    ruleRow('review', 'Sent to review', 'REVIEW',
      [
        h('span', { style: { gridColumn: '1 / -1', fontSize: '11px', color: 'var(--ink-3)' } },
          'Margin ≥ floor and (margin < auto-threshold OR value > auto-max).'),
      ],
      'Routed to sales engineer for one-click confirm.'
    ),

    ruleRow('hold', 'Held — below floor', 'HOLD',
      [
        h('span', {}, 'Margin floor'),
        h('span', {}, ''),
        h('span', {}, [numInput(a.floorPct, (v) => { state.automation.floorPct = v; render(); }, { step: 0.5 }), h('span', { style: { marginLeft: 4 } }, '%')]),
      ],
      'Sales Mgr < $50K · VP Sales < $250K · CFO ≥ $250K.'
    ),

    h('div', { class: 'foot' }, [
      h('div', { class: 'saved' + (state.autoSavedAt ? ' ok' : '') }, savedLabel),
      h('div', { style: { display: 'flex', gap: 6 } }, [
        h('button', { class: 'btn ghost small', onClick: () => {
          state.automation = JSON.parse(JSON.stringify(DATA.AUTOMATION_RULES));
          state.autoSavedAt = null;
          render();
        } }, 'Reset'),
        h('button', { class: 'btn primary small', onClick: () => {
          const d = new Date();
          const hh = String(d.getHours()).padStart(2,'0');
          const mm = String(d.getMinutes()).padStart(2,'0');
          state.autoSavedAt = 'today ' + hh + ':' + mm;
          state.autoPopoverOpen = false;
          state._autoOutsideBound = false;
          render();
        } }, 'Save'),
      ]),
    ]),
  ]);

  return h('div', { style: { position: 'relative', display: 'inline-block' } }, [trigger, popover]);
}

// =====================================================================
// SHELL: nav + page
// =====================================================================
function NavBar() {
  const tab = (id, label) =>
    h('button', {
      class: 'nav-tab' + (state.route === id ? ' active' : ''),
      onClick: () => nav(id),
      'data-route': id,
    }, label);

  return h('nav', { class: 'nav' }, [
    h('div', { class: 'wordmark', onClick: () => nav('desk') }, [
      h('span', { html: ICONS.logo }),
      h('span', {}, 'Configure'),
      h('span', { class: 'dot' }, 'Flow'),
    ]),
    h('div', { class: 'nav-tabs' }, [
      tab('desk',    'Quote Desk'),
      tab('open',    'Open Quotes'),
      tab('catalog', 'Product Catalog'),
      tab('reports', 'Reports'),
    ]),
    h('div', { class: 'nav-right' }, [
      AutomationRulesTrigger(),
      h('span', { class: 'me' }, [
        h('span', {}, 'R. Roberts · Sales Eng.'),
        h('span', { class: 'avatar' }, 'RR'),
      ]),
    ]),
  ]);
}

// =====================================================================
// PIPELINE BAR
// =====================================================================
function PipelineBar() {
  const wrap = h('div', { class: 'pipeline' }, []);
  const inner = h('div', { class: 'pipeline-inner' }, []);

  // 5 stages
  DATA.AGENTS.forEach((a, idx) => {
    const s = state.pipeline.stages[idx];
    const isActive = idx === state.pipeline.activeIdx;
    let cls = 'stage ' + s.status + (isActive ? ' active' : '');

    const statusLabel = ({
      idle: 'Idle',
      working: 'Working',
      handoff: 'Handing off',
      done: 'Done',
    })[s.status];

    const stage = h('div', { class: cls, 'data-agent': a.id, onClick: () => {
      state.drillAgent = a.id;
      // smooth-scroll to drill panel
      const d = document.getElementById('drill-panel');
      if (d) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      renderDrill();
    }}, [
      h('div', { class: 'stage-icon', html: ICONS[a.icon] }),
      h('div', { class: 'stage-body' }, [
        h('div', { class: 'stage-name' }, a.name),
        h('div', { class: 'stage-status' }, [
          h('span', { class: 'stage-dot' }),
          h('span', {}, statusLabel),
        ]),
      ]),
    ]);
    inner.appendChild(stage);
  });

  // connectors between stages
  const connectors = [];
  for (let i = 0; i < 4; i++) {
    const c = h('div', { class: 'connector' + (state.pipeline.activeIdx === i+1 && state.pipeline.stages[i+1].status === 'working' ? ' flowing' : '') });
    inner.appendChild(c);
    connectors.push(c);
  }

  // position connectors after render (since stages are grid items)
  requestAnimationFrame(() => {
    const stages = inner.querySelectorAll('.stage');
    connectors.forEach((c, i) => {
      const a = stages[i], b = stages[i+1];
      if (!a || !b) return;
      const ar = a.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const parentR = inner.getBoundingClientRect();
      const left = ar.right - parentR.left;
      const width = br.left - ar.right;
      c.style.left = left + 'px';
      c.style.width = width + 'px';
    });
  });

  wrap.appendChild(inner);

  // replay control
  wrap.appendChild(h('div', { class: 'pipeline-meta' }, [
    h('button', { class: 'replay-btn', onClick: () => replayPipeline() }, [
      h('span', { html: ICONS.replay }),
      h('span', {}, 'Replay run'),
    ]),
    h('span', {}, 'Run: Q-2247 · Lincoln HS'),
  ]));

  return wrap;
}

// =====================================================================
// DESK — INTAKE COLUMN
// =====================================================================
function IntakeColumn() {
  const q = DATA.ACTIVE_QUOTE;
  const chipGrid = h('div', { class: 'chip-grid' },
    q.intake.requirements.map((r, i) =>
      h('div', { class: 'chip' + (r.mono ? ' mono' : ''), style: { animationDelay: (i * 50) + 'ms' } }, [
        h('span', { class: 'k' }, r.k.toUpperCase()),
        h('span', {}, r.v),
      ])
    )
  );

  return h('section', { class: 'panel' }, [
    h('div', { class: 'panel-head' }, [
      h('h2', {}, 'RFQ Intake'),
      h('span', { class: 'sub' }, 'Q-2247'),
    ]),
    h('div', { class: 'panel-body' }, [
      h('div', { class: 'intake-meta' }, [
        h('div', {}, [h('b', {}, q.customer)]),
        h('div', {}, q.project),
        h('div', {}, [h('span', {}, 'Ship to: '), h('b', {}, q.location)]),
      ]),
      h('div', { class: 'email-block' }, [
        h('div', { class: 'from' }, 'From ' + q.intake.email.from + ' · ' + q.intake.email.sentRel),
        h('div', { class: 'subj' }, q.intake.email.subject),
        ...q.intake.email.body.split('\n\n').map(p => h('p', {}, p)),
      ]),
      ...q.intake.attachments.map(a =>
        h('div', { class: 'pdf-thumb', title: 'Open ' + a.name }, [
          h('div', { class: 'pdf-icon' }, 'PDF'),
          h('div', { class: 'pdf-meta' }, [
            h('span', { class: 'name' }, a.name),
            h('span', { class: 'size' }, a.pages + ' pages · ' + a.size),
          ]),
        ])
      ),
      h('div', { class: 'section-label' }, 'Extracted requirements'),
      chipGrid,
    ]),
  ]);
}

// =====================================================================
// DESK — BOM CANVAS (CENTER)
// =====================================================================
function BomCanvas() {
  const rows = state.bom;
  const tbody = h('tbody', {});
  rows.forEach((r, i) => {
    const isFlag = r.status === 'flag';
    const isSub  = r.status === 'sub';
    const isStruck = r.status === 'struck';
    const isWaived = r.status === 'waived';
    const isOK = r.status === 'ok' || isSub;
    let cls = '';
    if (isFlag) cls = 'flag flag-pulse';
    if (isSub) cls = 'substitute';
    if (isStruck) cls = 'struck';

    const lineTotal = r.price * (r.qty || 1);
    const statusIcon =
      isFlag ? h('span', { class: 'flag-i', html: ICONS.alert }) :
      isStruck || isWaived ? h('span', { class: 'flag-i', html: ICONS.alert }) :
      h('span', { class: 'ok', html: ICONS.check });

    const tr = h('tr', { class: cls, style: { animationDelay: (i * 80) + 'ms' } }, [
      h('td', { class: 'pn' }, r.pn),
      h('td', { class: 'desc' }, r.desc),
      h('td', { class: 'price', title: 'Unit ' + fmtMono$(r.price) + ' × ' + (r.qty || 1) }, fmtMono$(lineTotal)),
      h('td', { class: 'status' }, statusIcon),
    ]);
    tbody.appendChild(tr);

    // insert flag note row right after flagged line, if not yet resolved
    if (isFlag && !state.filterChoice) {
      const noteTr = h('tr', { class: 'flag-note-row' }, [
        h('td', { colspan: 4, style: { padding: 0, background: 'transparent' } }, [
          h('div', { class: 'bom-rule-note' }, [
            h('span', { class: 'icon', html: ICONS.alert }),
            h('div', {}, [
              h('b', {}, 'Config Agent — Rule R-118: '),
              h('span', {}, 'Hot-gas reheat requires high-temp filter housing. Substitute proposed: '),
              h('span', { class: 'diff' }, 'FLT-MERV13-H → FLT-MERV13-HX (+$240/unit)'),
            ]),
            h('button', { onClick: () => openIncompatibilityModal() }, 'Review'),
          ]),
        ]),
      ]);
      tbody.appendChild(noteTr);
    }
  });

  // total
  const subtotal = rows.reduce((acc, r) => {
    if (r.status === 'struck' || r.status === 'waived-skip') return acc;
    return acc + r.price * (r.qty || 1);
  }, 0);
  const margin = 31.4;
  const marginFloor = 28.0;

  return h('section', { class: 'panel', id: 'bom-panel' }, [
    h('div', { class: 'panel-head' }, [
      h('h2', {}, 'Configuration'),
      h('span', { class: 'sub' }, 'BOM · 7 lines · qty 4'),
    ]),
    h('div', { class: 'panel-body tight' }, [
      h('table', { class: 'bom-table' }, [
        h('thead', {}, [
          h('tr', {}, [
            h('th', {}, 'Part No.'),
            h('th', {}, 'Description'),
            h('th', { style: { textAlign: 'right' } }, 'Line ext.'),
            h('th', {}, ''),
          ]),
        ]),
        tbody,
      ]),
      h('div', { class: 'bom-foot' }, [
        h('div', {}, [
          h('span', { class: 'label' }, 'Margin · '),
          h('span', { class: 'total', style: { color: margin >= marginFloor ? 'var(--confirm)' : 'var(--flag)' } },
            margin.toFixed(1) + '% '),
          h('span', { class: 'label' }, '(floor 28.0%)'),
        ]),
        h('div', {}, [
          h('span', { class: 'label' }, 'Subtotal · '),
          h('span', { class: 'total' }, fmtMono$(subtotal)),
        ]),
      ]),
    ]),
  ]);
}

// =====================================================================
// DESK — AVAILABILITY & QUOTE COLUMN
// =====================================================================
function AvailabilityColumn() {
  const q = DATA.ACTIVE_QUOTE;
  const subtotal = state.bom.reduce((acc, r) => {
    if (r.status === 'struck' || r.status === 'waived-skip') return acc;
    return acc + r.price * (r.qty || 1);
  }, 0);

  return h('section', { class: 'panel' }, [
    h('div', { class: 'panel-head' }, [
      h('h2', {}, 'Availability & Quote'),
      h('span', { class: 'sub' }, 'Capacity Agent'),
    ]),
    h('div', { class: 'panel-body' }, [
      // Heatmap
      h('div', { class: 'section-label', style: { marginTop: 0 } }, 'Plant capacity · next 8 weeks'),
      ...q.plants.map(p =>
        h('div', { class: 'plant-row' }, [
          h('div', { class: 'name' }, [
            h('span', {}, p.name),
            h('span', { class: 'loc' }, p.loc + ' · plant'),
          ]),
          h('div', { class: 'heat' }, p.heat.map(v =>
            h('div', { class: 'heat-cell l' + v, title: v >= 4 ? 'High utilization' : v <= 2 ? 'Open' : 'Booked' })
          )),
          h('div', { class: 'pct' }, p.pct + '%'),
        ])
      ),
      h('div', { class: 'heat-legend' }, [
        h('span', {}, [h('span', { class: 'swatch', style: { background: '#E6EFE9' } }), 'Open']),
        h('span', {}, [h('span', { class: 'swatch', style: { background: 'var(--confirm)' } }), 'Booked']),
        h('span', {}, [h('span', { class: 'swatch', style: { background: 'var(--flag)' } }), 'Tight']),
      ]),

      // Ship date card
      h('div', { class: 'ship-card', style: { marginTop: 14 } }, [
        h('div', { class: 'l' }, 'Earliest ship · ' + q.shipPlant),
        h('div', { class: 'date' }, '2026-08-11'),
        h('div', { class: 'src' }, '1 day ahead of requested 2026-08-12 · LTL flatbed, Tulsa→Denver'),
      ]),

      h('div', { class: 'section-label' }, 'Lead-time breakdown'),
      h('div', { class: 'lead-list' }, q.leadTimes.map(lt =>
        h('div', { class: 'lead-row' }, [
          h('span', { class: 'pn-s' }, lt.pn),
          h('span', { class: 'dys' }, lt.long ? h('b', {}, lt.dys + ' · long-lead') : lt.dys),
        ])
      )),

      // Quote card
      h('div', { class: 'quote-card' }, [
        h('div', { class: 'qhead' }, [
          h('div', { class: 'qmark' }, [
            h('span', {}, 'Configure'),
            h('span', { class: 'sub' }, 'Flow'),
            h('span', {}, ' — Quotation'),
          ]),
          h('div', { class: 'qnum' }, 'Q-2247 · Rev 1 · 2026-06-01'),
        ]),
        h('div', { class: 'qbody' }, [
          h('div', { class: 'row' }, [h('span', {}, 'Customer'), h('b', {}, 'Larson Mechanical')]),
          h('div', { class: 'row' }, [h('span', {}, 'Project'),  h('b', {}, 'Lincoln HS — Gymnasium')]),
          h('div', { class: 'row' }, [h('span', {}, 'Ship to'),  h('b', {}, 'Denver, CO')]),
          h('div', { class: 'row' }, [h('span', {}, 'Ship date'),h('b', {}, '2026-08-11')]),
          h('div', { class: 'row' }, [h('span', {}, 'Validity'), h('b', {}, '30 days')]),
          h('div', { class: 'row total' }, [h('span', {}, 'Total'), h('b', {}, fmtMono$(subtotal))]),
        ]),
        h('div', { class: 'quote-actions' }, [
          h('button', { class: 'btn ghost', onClick: () => alert('Quote Q-2247 — 4-page PDF rendered (mock).') }, [
            h('span', { html: ICONS.pdf, style: { marginRight: 6, display: 'inline-flex', verticalAlign: 'middle' } }),
            h('span', {}, 'Open PDF'),
          ]),
          h('button', { class: 'btn primary', onClick: () => {
            const ta = document.querySelector('.email-draft .eb');
            if (ta) ta.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }} , [
            h('span', { html: ICONS.send, style: { marginRight: 6, display: 'inline-flex', verticalAlign: 'middle' } }),
            h('span', {}, 'Review email'),
          ]),
        ]),
      ]),
    ]),
  ]);
}

// =====================================================================
// DESK — AGENT DRILL PANEL
// =====================================================================
function DrillPanel() {
  const agent = DATA.AGENT_DRILL[state.drillAgent];
  const tabs = h('div', { class: 'agent-tabs' }, DATA.AGENTS.map(a =>
    h('button', {
      class: 'agent-tab' + (state.drillAgent === a.id ? ' active' : ''),
      onClick: () => { state.drillAgent = a.id; renderDrill(); }
    }, a.name)
  ));

  return h('section', { class: 'panel drill', id: 'drill-panel' }, [
    h('div', { class: 'panel-head' }, [
      h('h2', {}, agent.title + ' · reasoning'),
      tabs,
    ]),
    h('div', { class: 'drill-grid' }, [
      h('div', { class: 'drill-col' }, [
        h('div', { style: { fontSize: '12.5px', color: 'var(--ink-2)', marginBottom: 12 } }, agent.role),
        h('h3', {}, 'Inputs read'),
        h('ul', { class: 'drill-list', style: { padding: 0, margin: 0 } },
          agent.inputs.map(s => h('li', { html: s }))),
        h('div', { class: 'confidence' }, [
          h('span', {}, 'Confidence'),
          h('span', { class: 'bar' }, [h('span', { class: 'bar-fill', style: { width: agent.confidence + '%' } })]),
          h('span', { class: 'pct-c' }, agent.confidence + '%'),
        ]),
      ]),
      h('div', { class: 'drill-col' }, [
        h('h3', {}, 'Rules & values applied'),
        h('ul', { class: 'drill-list', style: { padding: 0, margin: 0 } },
          agent.applied.map(s => h('li', { html: s }))),
        h('div', { style: { marginTop: 12, fontSize: '11.5px', color: 'var(--ink-3)' } }, [
          h('span', { class: 'kbd' }, '→'),
          h('span', { style: { marginLeft: 8 } }, agent.handoff),
        ]),
      ]),
    ]),
    h('div', { class: 'prompt-bar' }, [
      h('span', { class: 'hint' }, 'Direct ' + agent.title.split(' ')[0]),
      h('input', {
        placeholder: 'e.g., "re-quote at qty 6"  ·  "tighten margin floor to 30%"  ·  "switch to Schofield plant"',
        onKeydown: (e) => {
          if (e.key === 'Enter' && e.target.value.trim()) {
            handleAgentPrompt(state.drillAgent, e.target.value.trim());
            e.target.value = '';
          }
        }
      }),
      h('button', { class: 'btn small primary', onClick: (e) => {
        const inp = e.target.closest('.prompt-bar').querySelector('input');
        if (inp.value.trim()) {
          handleAgentPrompt(state.drillAgent, inp.value.trim());
          inp.value = '';
        }
      }}, 'Send'),
    ]),
  ]);
}

// =====================================================================
// DESK — ACTIVITY LOG
// =====================================================================
function ActivityLog() {
  return h('section', { class: 'panel', id: 'activity-panel' }, [
    h('div', { class: 'panel-head' }, [
      h('h2', {}, 'Activity log'),
      h('span', { class: 'sub' }, 'Last 24h · all quotes'),
    ]),
    h('div', { class: 'log' }, DATA.ACTIVITY.map(a =>
      h('div', { class: 'log-row kind-' + a.kind }, [
        h('span', { class: 'when' }, a.rel),
        h('span', { class: 'ico', html:
          a.kind === 'flag' ? ICONS.alert :
          a.kind === 'done' ? ICONS.check :
          ICONS.handoff
        }),
        h('div', { class: 'body' }, [
          h('div', { class: 'who' }, [
            a.who,
            h('span', { class: 'q' }, a.q),
          ]),
          h('div', { class: 'what', html: a.what }),
        ]),
      ])
    )),
  ]);
}

// =====================================================================
// DESK — VALUE BANNER + EMAIL DRAFT
// =====================================================================
function ValueBanner() {
  return h('div', { class: 'value-banner' + (state.showBanner ? ' show' : ''), id: 'value-banner' }, [
    h('div', { class: 'check', html: ICONS.check }),
    h('div', { class: 'vb-text' }, [
      h('div', { class: 'h' }, 'Quote assembled, validated, priced, and scheduled in 4 minutes.'),
      h('div', { class: 's', html: 'vs. a <b>1.5-day</b> manual baseline · margin check <b>31.4%</b> (above 28% floor) · ship 1 day ahead of request.' }),
    ]),
    h('button', { class: 'btn small ghost', style: { color: '#fff', borderColor: 'rgba(255,255,255,0.25)', background: 'transparent' },
      onClick: () => { state.showBanner = false; renderDeskFooter(); }
    }, 'Dismiss'),
  ]);
}

function EmailDraft() {
  const subtotal = state.bom.reduce((acc, r) => {
    if (r.status === 'struck' || r.status === 'waived-skip') return acc;
    return acc + r.price * (r.qty || 1);
  }, 0);
  const draft =
`Hi Dean,

Thanks for the Lincoln HS RFQ. Attached is quote Q-2247 covering (4) rooftop ERUs with hot-gas reheat, MERV 13 high-temp filter housing, BACnet/N4 controls, and seismic Z3 curbs — built to your spec packet (schedule M-501).

Highlights:
  • Total: ${fmtMono$(subtotal)} — including freight to Denver
  • Ship date: 2026-08-11 from our Tulsa plant (1 day ahead of your 8/12 request)
  • One spec callout: we substituted the MERV 13 filter housing for the high-temp variant (FLT-MERV13-HX, +$240/unit) — required to keep the hot-gas reheat option.
  • Validity: 30 days, Net 30

Happy to walk through any of it — and we can hold the Tulsa slot if you can confirm by Friday.

Best,
R. Roberts
Senior Sales Engineer`;

  return h('div', { class: 'email-draft' }, [
    h('div', { class: 'eh' }, [
      h('span', { class: 'l' }, 'Customer email · draft'),
      h('div', {}, [
        h('button', { class: 'btn small ghost', onClick: () => alert('Copied to clipboard (mock).') }, [
          h('span', { html: ICONS.copy, style: { marginRight: 4, display: 'inline-flex', verticalAlign: 'middle' } }),
          h('span', {}, 'Copy'),
        ]),
        h('button', { class: 'btn small primary', style: { marginLeft: 6 }, onClick: () => {
          // mock send
          alert('Quote Q-2247 sent to D. Larson (mock).');
        } }, [
          h('span', { html: ICONS.send, style: { marginRight: 4, display: 'inline-flex', verticalAlign: 'middle' } }),
          h('span', {}, 'Send'),
        ]),
      ]),
    ]),
    h('div', { class: 'ef' }, [
      h('div', {}, [h('span', {}, 'To: '), h('b', {}, 'dlarson@larsonmech.com')]),
      h('div', {}, [h('span', {}, 'Subject: '), h('b', {}, 'Quote Q-2247 — Lincoln HS Gymnasium ERU package')]),
      h('div', {}, [h('span', {}, 'Attach: '), h('b', {}, 'Q-2247_Lincoln-HS.pdf (4 pages)')]),
    ]),
    h('textarea', { class: 'eb', spellcheck: 'false' }, draft),
  ]);
}

// =====================================================================
// DESK PAGE
// =====================================================================
function FloorStrip() {
  if (!state.hitlResolved) return null;
  return h('div', { style: { maxWidth: 1640, margin: '0 auto', padding: '0 16px' } }, [
    h('div', { class: 'floor-strip' }, [
      h('span', { class: 'ico', html: ICONS.alert }),
      h('div', { class: 'txt' }, [
        h('b', {}, 'Below-floor approval workflow: '),
        'a new $312K Westgate Construction quote landed at ',
        h('span', { class: 'route' }, '24.1%'),
        ' (3.9pp below the 28% floor) and was routed to ',
        h('span', { class: 'route' }, 'CFO E. Brennan'),
        ' for review.',
      ]),
      h('button', { class: 'btn primary small', onClick: () => {
        state.drawerTab = 'approval';
        window.location.hash = '#/open';
        setTimeout(() => { openQuoteDrawer('Q-2236', { keepTab: true }); }, 80);
      } }, 'Review Q-2236 →'),
    ]),
  ]);
}

function DeskPage() {
  return h('div', {}, [
    PipelineBar(),
    FloorStrip(),
    h('div', { class: 'work' }, [
      IntakeColumn(),
      BomCanvas(),
      AvailabilityColumn(),
    ]),
    h('div', { class: 'below' }, [
      h('div', {}, [DrillPanel(), EmailDraft()]),
      ActivityLog(),
    ]),
    h('div', { style: { maxWidth: 1640, margin: '0 auto', padding: '0 16px 24px' } }, [
      ValueBanner(),
    ]),
  ]);
}

// =====================================================================
// OPEN QUOTES PAGE
// =====================================================================
function statusFilter(quotes, filter) {
  if (filter === 'all')        return quotes.filter(q => q.band !== 'exception');
  if (filter === 'exceptions') return quotes.filter(q => q.band === 'exception');
  if (filter === 'hold')       return quotes.filter(q => q.band === 'hold');
  return quotes.filter(q => q.status === filter && q.band !== 'exception');
}

function OpenQuotesPage() {
  const counts = {
    all:        DATA.OPEN_QUOTES.filter(q => q.band !== 'exception').length,
    draft:      DATA.OPEN_QUOTES.filter(q => q.status === 'draft'  && q.band !== 'exception').length,
    review:     DATA.OPEN_QUOTES.filter(q => q.status === 'review' && q.band !== 'exception').length,
    sent:       DATA.OPEN_QUOTES.filter(q => q.status === 'sent'   && q.band !== 'exception').length,
    won:        DATA.OPEN_QUOTES.filter(q => q.status === 'won'    && q.band !== 'exception').length,
    lost:       DATA.OPEN_QUOTES.filter(q => q.status === 'lost'   && q.band !== 'exception').length,
    hold:       DATA.OPEN_QUOTES.filter(q => q.band === 'hold').length,
    exceptions: DATA.OPEN_QUOTES.filter(q => q.band === 'exception').length,
  };

  let visible = statusFilter(DATA.OPEN_QUOTES, state.quoteFilter);
  if (state.quoteSearch) {
    const s = state.quoteSearch.toLowerCase();
    visible = visible.filter(q =>
      q.id.toLowerCase().includes(s) ||
      q.customer.toLowerCase().includes(s) ||
      q.project.toLowerCase().includes(s)
    );
  }

  const filterChip = (id, label) =>
    h('button', {
      class: 'filter-chip' + (state.quoteFilter === id ? ' active' : ''),
      onClick: () => { state.quoteFilter = id; render(); }
    }, [
      h('span', {}, label),
      h('span', { class: 'n' }, '· ' + counts[id]),
    ]);

  return h('div', {}, [
    h('div', { class: 'page-head' }, [
      h('div', {}, [
        h('div', { class: 'crumb' }, 'Worklist'),
        h('h1', {}, 'Open quotes'),
        h('div', { class: 'lead' }, counts.all + ' quotes in flight · ' + counts.review + ' awaiting review · ' + counts.won + ' won this month'),
      ]),
      h('div', { class: 'page-actions' }, [
        h('button', { class: 'btn ghost' }, 'Export CSV'),
        h('button', { class: 'btn primary', onClick: () => nav('desk') }, '+ New quote'),
      ]),
    ]),
    h('div', { class: 'quote-filters' }, [
      filterChip('all', 'All'),
      filterChip('draft', 'Draft'),
      filterChip('review', 'Awaiting approval'),
      filterChip('sent', 'Sent'),
      filterChip('won', 'Won'),
      filterChip('lost', 'Lost'),
      filterChip('hold', 'Held — below floor'),
      filterChip('exceptions', 'Exceptions'),
      h('div', { style: { flex: 1 } }),
      h('div', { class: 'search-box' }, [
        h('span', { html: ICONS.search }),
        h('input', {
          placeholder: 'Search quote #, customer, project…',
          value: state.quoteSearch,
          onInput: (e) => { state.quoteSearch = e.target.value; renderQuoteRows(); }
        }),
      ]),
    ]),
    // If the user picked the Exceptions filter, render exception cards instead of the table
    state.quoteFilter === 'exceptions'
      ? h('div', { class: 'quote-table-wrap' }, [
          h('div', { style: { fontSize: 12, color: 'var(--ink-3)', margin: '6px 0 12px' } },
            counts.exceptions + ' quote' + (counts.exceptions === 1 ? '' : 's') +
            ' the pipeline could not complete confidently. Each routes to a human with a recommended next step.'),
          ...visible.map(q => ExceptionCard(q)),
          counts.exceptions === 0 ? h('div', { class: 'empty' }, [
            h('h4', {}, 'No exceptions'),
            h('div', {}, 'All in-flight quotes assembled cleanly.'),
          ]) : null,
        ])
      : h('div', { class: 'quote-table-wrap' }, [
          h('div', { class: 'quote-table', id: 'quote-table' }, [
            h('table', {}, [
              h('thead', {}, [
                h('tr', {}, [
                  h('th', {}, 'Quote #'),
                  h('th', {}, 'Customer · Project'),
                  h('th', { style: { textAlign: 'right' } }, 'Value'),
                  h('th', {}, 'Margin'),
                  h('th', { class: 'band-col' }, 'Pipeline outcome'),
                  h('th', {}, 'Status'),
                  h('th', {}, 'Age'),
                ]),
              ]),
              renderQuoteTbody(visible),
            ]),
          ]),
        ]),
  ]);
}

function renderQuoteTbody(visible) {
  return h('tbody', { id: 'quote-tbody' }, visible.map(q =>
    h('tr', {
      class: state.selectedQuote === q.id ? 'active' : '',
      onClick: () => openQuoteDrawer(q.id),
    }, [
      h('td', { class: 'qn' }, q.id),
      h('td', {}, [
        h('div', { class: 'cust' }, q.customer),
        h('span', { class: 'proj' }, q.project),
      ]),
      h('td', { class: 'val' }, q.value ? fmtMono$(q.value) : h('span', { style: { color: 'var(--ink-4)' } }, '—')),
      h('td', { style: { fontFamily: 'var(--font-mono)', fontSize: 12, color: marginColorFor(q.margin) } },
        q.margin == null ? h('span', { style: { color: 'var(--ink-4)' } }, '—') : q.margin.toFixed(1) + '%'),
      h('td', { class: 'band-col' }, bandBadge(q.band)),
      h('td', {}, statusPill(q.status)),
      h('td', { class: 'age' }, q.age),
    ])
  ));
}

function bandBadge(band) {
  const labels = { auto: 'Auto-finalized', review: 'Sent to review', hold: 'Held — below floor', exception: 'Exception' };
  return h('span', { class: 'band-badge ' + band }, [
    h('span', { class: 'd' }),
    h('span', {}, labels[band] || band),
  ]);
}

function marginColorFor(m) {
  if (m == null) return 'var(--ink-4)';
  if (m >= 30) return 'var(--confirm)';
  if (m >= state.automation.floorPct) return 'var(--ink)';
  return '#8C3A2F';
}

// ---------- Exception card (renders in the Exceptions filter view) ----------
function ExceptionCard(q) {
  const ex = DATA.EXCEPTIONS[q.id];
  if (!ex) return null;
  const resolved = state.exceptionDecisions[q.id];
  const KIND_LABEL = {
    missing_spec: 'Missing spec data',
    capacity_unavailable: 'Capacity unavailable',
    option_not_found: 'Option not in catalog',
    config_invalid: 'Invalid configuration',
  };
  return h('div', { class: 'exc-card ' + ex.kind }, [
    h('div', { class: 'body' }, [
      h('div', { class: 'top' }, [
        h('span', { class: 'qn' }, q.id),
        h('span', { class: 'ekind' }, KIND_LABEL[ex.kind] || ex.kind),
        h('span', { class: 'halted' }, 'Halted at ' + ex.haltedAt + ' · ' + ex.haltedAge),
      ]),
      h('h4', {}, ex.title),
      h('div', { class: 'cust' }, [ h('b', {}, ex.customer), ' · ', ex.project ]),
      h('div', { class: 'detail' }, ex.detail),
      ex.missing.length ? h('div', { class: 'missing' },
        ex.missing.map(m => h('div', { class: 'm' }, m))) : null,
      h('div', { class: 'rec' }, [
        h('div', { class: 'lbl' }, [ h('span', { html: ICONS.arrow }), h('span', {}, 'Agent recommendation') ]),
        h('div', { html: ex.recommend }),
      ]),
      resolved ? h('div', { style: { marginTop: 10, fontSize: 11.5, color: 'var(--confirm)' } },
        '✓ ' + resolved.label + ' — ' + resolved.when) : null,
    ]),
    h('div', { class: 'actions' }, [
      h('button', { class: 'btn primary', onClick: () => resolveException(q.id, 'resolve') }, 'Resolve'),
      h('button', { class: 'btn ghost',   onClick: () => resolveException(q.id, 'info')    }, 'Request info from customer'),
      h('button', { class: 'btn ghost',   onClick: () => resolveException(q.id, 'escalate') }, 'Escalate to product'),
      h('button', { class: 'btn small ghost', style: { marginTop: 4 }, onClick: () => openQuoteDrawer(q.id) }, 'Open details →'),
    ]),
  ]);
}

function resolveException(qid, decision) {
  const labels = {
    resolve:  'Marked resolved by R. Roberts',
    info:     'Customer info request drafted (mock)',
    escalate: 'Escalated to Product team (mock)',
  };
  state.exceptionDecisions[qid] = { decision, label: labels[decision], when: 'just now' };
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: qid, kind: 'handoff',
    what: 'Exception <code>' + qid + '</code>: ' + labels[decision].toLowerCase() + '.' });
  render();
}

function statusPill(status) {
  const labels = { draft: 'Draft', review: 'Awaiting approval', sent: 'Sent', won: 'Won', lost: 'Lost' };
  return h('span', { class: 'status-pill ' + status }, [
    h('span', { class: 'd' }),
    h('span', {}, labels[status]),
  ]);
}

function renderQuoteRows() {
  let visible = statusFilter(DATA.OPEN_QUOTES, state.quoteFilter);
  if (state.quoteSearch) {
    const s = state.quoteSearch.toLowerCase();
    visible = visible.filter(q =>
      q.id.toLowerCase().includes(s) ||
      q.customer.toLowerCase().includes(s) ||
      q.project.toLowerCase().includes(s)
    );
  }
  const old = document.getElementById('quote-tbody');
  if (old && old.parentNode) old.parentNode.replaceChild(renderQuoteTbody(visible), old);
}

// quote drawer (tabbed: Overview / Versions / Approval / Audit)
function openQuoteDrawer(id, opts) {
  state.selectedQuote = id;
  if (!(opts && opts.keepTab)) state.drawerTab = 'overview';
  state.versionPeek = null;
  renderDrawer(id);
  // ensure the drawer is animated open even if pre-existing
  setTimeout(() => {
    const d = document.querySelector('.quote-drawer');
    if (d) d.classList.add('open');
  }, 10);
  // re-mark selected row
  $$('.quote-table tbody tr').forEach(tr => tr.classList.remove('active'));
  renderQuoteRows();
}

function renderDrawer(id) {
  const q = DATA.OPEN_QUOTES.find(x => x.id === id);
  if (!q) return;
  const old = document.querySelector('.quote-drawer');
  const wasOpen = !!old && old.classList.contains('open');
  if (old) old.remove();

  const versions = DATA.VERSIONS[id];
  const hasApproval = !!DATA.APPROVALS[id];
  const hasException = q.band === 'exception' && !!DATA.EXCEPTIONS[id];
  const headVersion = versions ? versions[versions.length - 1] : null;
  const revLabel = headVersion ? 'Rev ' + headVersion.v : 'Rev 1';

  const tabBtn = (id, label, count) => h('button', {
    class: 't' + (state.drawerTab === id ? ' active' : ''),
    onClick: () => { state.drawerTab = id; renderDrawer(q.id); },
  }, label + (count != null ? ' · ' + count : ''));

  const drawer = h('aside', { class: 'quote-drawer' }, [
    h('div', { class: 'drawer-head' }, [
      h('div', {}, [
        h('div', { class: 'dn' }, q.id + ' · ' + revLabel),
        h('h2', {}, q.customer),
        h('div', { class: 'sub' }, q.project),
      ]),
      h('button', { class: 'drawer-close', onClick: closeDrawer }, '×'),
    ]),
    h('div', { class: 'drawer-body' }, [
      // tabs
      h('div', { class: 'drawer-tabs' }, [
        tabBtn('overview', 'Overview'),
        versions ? tabBtn('versions', 'Versions', versions.length) : null,
        hasApproval ? tabBtn('approval', 'Approval') : null,
        tabBtn('audit', 'Audit'),
      ]),
      // tab content
      state.drawerTab === 'overview' ? renderDrawerOverview(q, hasException) :
      state.drawerTab === 'versions' ? renderDrawerVersions(q, versions) :
      state.drawerTab === 'approval' ? renderDrawerApproval(q) :
      state.drawerTab === 'audit'    ? renderDrawerAudit(q) : null,
      // footer actions
      h('div', { style: { display: 'flex', gap: 8, marginTop: 14, paddingTop: 12,
        borderTop: '1px solid var(--border)' } }, [
        h('button', { class: 'btn ghost', onClick: () => alert('Opened ' + q.id + ' PDF (mock).') }, 'Open PDF'),
        q.id === 'Q-2247'
          ? h('button', { class: 'btn primary', onClick: () => { closeDrawer(); nav('desk'); } }, 'Open in Quote Desk')
          : h('button', { class: 'btn primary', onClick: () => alert('Loaded ' + q.id + ' into desk (mock).') }, 'Open in Quote Desk'),
      ]),
    ]),
  ]);

  document.getElementById('app').appendChild(drawer);
  if (wasOpen) drawer.classList.add('open');
  else requestAnimationFrame(() => drawer.classList.add('open'));
}

function renderDrawerOverview(q, hasException) {
  const tl = DATA.QUOTE_TIMELINES[q.id] || DATA.QUOTE_TIMELINES['Q-2247'];
  return h('div', {}, [
    h('div', { class: 'drawer-section' }, [
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 } }, [
        factTile('Value', q.value ? fmtMono$(q.value) : '—'),
        factTile('Margin', null,
          h('div', { style: { fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600,
            color: marginColorFor(q.margin), marginTop: 4 } },
            q.margin == null ? '—' : q.margin.toFixed(1) + '%')),
        factTile('Pipeline outcome', null,
          h('div', { style: { marginTop: 4 } }, bandBadge(q.band))),
        factTile('Status', null, statusPill(q.status)),
      ]),
    ]),
    hasException ? h('div', { class: 'drawer-section' }, [
      h('h3', {}, 'Exception detail'),
      ExceptionCard(q),
    ]) : null,
    h('div', { class: 'drawer-section' }, [
      h('h3', {}, 'Configuration summary'),
      renderQuoteBomSummary(q.id),
    ]),
    h('div', { class: 'drawer-section' }, [
      h('h3', {}, 'Agent pipeline timeline'),
      h('div', { class: 'timeline' }, tl.map(r =>
        h('div', { class: 'tl-row ' + r.kind }, [
          h('span', { class: 'who' }, r.who),
          h('span', { class: 'when' }, r.when),
          h('div', { class: 'what' }, r.what),
        ])
      )),
    ]),
  ]);
}

// ---- Drawer: Versions tab ----
function renderDrawerVersions(q, versions) {
  if (!versions || !versions.length) {
    return h('div', { class: 'drawer-section' }, [
      h('div', { class: 'empty' }, [
        h('h4', {}, 'No revision history'),
        h('div', {}, 'No tracked revisions for this quote.'),
      ]),
    ]);
  }
  // newest at top
  const ordered = [...versions].reverse();
  return h('div', { class: 'drawer-section' }, [
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } }, [
      h('h3', {}, 'Revision history'),
      h('span', { style: { fontSize: 11, color: 'var(--ink-3)' } },
        versions.length + ' versions · HEAD = v' + versions[versions.length - 1].v),
    ]),
    h('div', { class: 'ver-list' }, ordered.map(v => VersionRow(q, v))),
    state.versionPeek != null ? VersionPeek(q, versions.find(x => x.v === state.versionPeek)) : null,
  ]);
}

function VersionRow(q, v) {
  return h('div', { class: 'ver-row' + (v.isHead ? ' head' : '') }, [
    h('div', { class: 'vlabel' }, [
      h('span', {}, 'v' + v.v),
      h('span', { class: 'when' }, v.when),
    ]),
    h('div', { class: 'vbody' }, [
      h('div', {}, [
        h('span', { class: 'actor' }, [
          h('span', { class: 'avi ' + (v.actorKind === 'agent' ? 'agent' : '') },
            v.actorKind === 'agent' ? 'AI' : (v.actor.split(' ').map(w => w[0]).join('').slice(0,2))),
          h('span', {}, v.actor),
        ]),
        v.sentToCustomer || v.approved || v.awaitingApproval ? h('span', { class: 'badges' }, [
          v.approved ? h('span', { class: 'b' }, 'Approved') : null,
          v.sentToCustomer ? h('span', { class: 'b sent' }, 'Sent') : null,
          v.awaitingApproval ? h('span', { class: 'b awaiting' }, 'Awaiting approval') : null,
        ]) : null,
      ]),
      h('div', { class: 'changes' }, v.changes.map(c =>
        h('div', { class: 'change ' + c.kind }, [
          h('span', { class: 'chip' }, c.kind.toUpperCase()),
          h('span', {}, c.text),
        ]))),
    ]),
    h('div', { class: 'vsum' }, [
      h('b', {}, v.value ? fmtMono$(v.value) : '—'),
      h('span', {}, v.margin != null ? v.margin.toFixed(1) + '% margin' : ''),
      v.isHead ? null : h('span', { class: 'open',
        onClick: () => { state.versionPeek = v.v; renderDrawer(q.id); } }, 'Open v' + v.v + ' →'),
    ]),
  ]);
}

function VersionPeek(q, v) {
  if (!v) return null;
  // synthesize a few "frozen" BOM lines for the peek so it feels real
  const peekLines = v.v === 1
    ? [['ERU-6000-HGR', 'Energy Recovery Unit, 6,000 CFM, hot-gas reheat', '$171,200'],
       ['FLT-MERV13-H', 'Final Filter Housing, MERV 13', '$12,600'],
       ['CTRL-BMS-N4',  'Controls Package, BACnet, N4', '$27,600'],
       ['CURB-SEIS-Z3', 'Seismic Roof Curb, Zone 3', '$17,000'],
       ['…', '4 more lines', '…']]
    : [['ERU-6000-HGR', 'Energy Recovery Unit, 6,000 CFM, hot-gas reheat', '$171,200'],
       ['FLT-MERV13-H', 'Final Filter Housing, MERV 13 (flagged)', '$12,600'],
       ['CTRL-BMS-N4',  'Controls Package, BACnet, N4', '$27,600'],
       ['CURB-SEIS-Z3', 'Seismic Roof Curb, Zone 3', '$17,000'],
       ['…', '4 more lines', '…']];
  return h('div', { class: 'ver-peek' }, [
    h('div', { class: 'hd' }, [
      h('span', {}, [ h('b', {}, q.id + ' · v' + v.v), ' — ', v.actor, ' · ', v.when ]),
      h('span', {}, v.value ? fmtMono$(v.value) + ' · ' + (v.margin != null ? v.margin.toFixed(1) + '%' : '') : ''),
    ]),
    h('div', { class: 'lines' },
      peekLines.flatMap(([pn, desc, px]) => [
        h('span', { class: 'pn' }, pn),
        h('span', { class: 'desc' }, desc),
        h('span', { class: 'px' }, px),
      ])),
    h('div', { class: 'actions' }, [
      h('button', { class: 'btn small ghost', onClick: () => { state.versionPeek = null; renderDrawer(q.id); } }, 'Close'),
      h('button', { class: 'btn small primary', onClick: () => restoreVersion(q.id, v.v) },
        'Restore as new version'),
    ]),
  ]);
}

function restoreVersion(qid, vNum) {
  const versions = DATA.VERSIONS[qid];
  if (!versions) return;
  const src = versions.find(x => x.v === vNum);
  if (!src) return;
  // unset prior head
  versions.forEach(x => x.isHead = false);
  const newV = {
    v: versions[versions.length - 1].v + 1,
    when: 'just now',
    actor: 'R. Roberts',
    actorKind: 'human',
    value: src.value,
    margin: src.margin,
    changes: [
      { kind: 'note', text: 'Restored from v' + vNum + ' as a new working revision.' },
    ],
    sentToCustomer: false, approved: false, isHead: true,
  };
  versions.push(newV);
  state.versionPeek = null;
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: qid, kind: 'handoff',
    what: 'Restored <code>' + qid + '</code> from v' + vNum + ' → v' + newV.v + '.' });
  renderDrawer(qid);
}

// ---- Drawer: Approval tab ----
function renderDrawerApproval(q) {
  const ap = DATA.APPROVALS[q.id];
  if (!ap) {
    return h('div', { class: 'drawer-section' }, [
      h('div', { class: 'empty' }, [
        h('h4', {}, 'No approval needed'),
        h('div', {}, 'Margin above floor — no discount-approval chain triggered.'),
      ]),
    ]);
  }
  // resolved in-session?
  const sessionDec = state.approvalDecisions[q.id];
  const effectiveStatus = sessionDec ? sessionDec.decision : ap.status;

  return h('div', { class: 'drawer-section' }, [
    h('h3', {}, 'Discount approval'),
    h('div', { style: { fontSize: 11.5, color: 'var(--ink-3)', marginTop: -2, marginBottom: 6 } },
      ap.reason),
    ApprovalChain(ap.chain, sessionDec),
    h('div', { class: 'appr-card' }, [
      h('div', { class: 'head' }, [
        h('div', {}, [
          h('h3', {}, ApprovalHeadline(ap, q)),
          h('div', { class: 'reason' }, ap.reason),
        ]),
        h('div', { class: 'who' }, [
          h('span', {}, 'Submitted by'),
          h('b', {}, ap.requestedBy),
          h('span', { style: { fontSize: 11 } }, ap.requestedAt),
        ]),
      ]),
      h('div', { class: 'appr-grid' }, [
        h('div', { class: 'appr-tile' }, [
          h('div', { class: 'l' }, 'Quote value'),
          h('div', { class: 'v neutral' }, fmtMono$(q.value)),
          h('div', { class: 's' }, 'List + competitive allowance'),
        ]),
        h('div', { class: 'appr-tile' }, [
          h('div', { class: 'l' }, 'Margin now'),
          h('div', { class: 'v bad' }, ap.marginImpact.now.toFixed(1) + '%'),
          h('div', { class: 's' }, ap.marginImpact.vsFloor.toFixed(1) + 'pp vs ' + state.automation.floorPct.toFixed(1) + '% floor'),
        ]),
        h('div', { class: 'appr-tile' }, [
          h('div', { class: 'l' }, 'Margin $ vs floor'),
          h('div', { class: 'v bad' }, '−' + fmtMono$(ap.marginImpact.dollarsLost).replace('$','$')),
          h('div', { class: 's' }, 'Dollars below floor target'),
        ]),
      ]),
      h('div', { class: 'appr-just' }, [
        h('div', { class: 'lbl' }, 'Justification from ' + ap.requestedBy),
        h('div', { class: 'txt' }, ap.justification),
        ap.relatedDeals ? h('div', { class: 'rel' }, [
          h('b', {}, 'Related pipeline:'), ' ' + ap.relatedDeals,
        ]) : null,
      ]),
      // chain history block (any non-pending steps with notes)
      ap.chain.filter(c => c.when).length ? h('div', { style: { marginTop: 14, fontSize: 12, color: 'var(--ink-3)' } },
        ap.chain.filter(c => c.when).map(c =>
          h('div', { style: { padding: '6px 0', borderTop: '1px dashed var(--border)' } }, [
            h('b', { style: { color: 'var(--ink)' } }, c.approver),
            ' — ' + (c.status === 'approved_conditional' ? 'Approved with conditions' : 'Approved') + ' · ' + c.when,
            c.note ? h('div', { style: { color: 'var(--ink-3)', marginTop: 2 } }, c.note) : null,
          ]))) : null,
      // Action row (only for genuinely pending)
      effectiveStatus === 'pending' ? h('div', { class: 'appr-actions' }, [
        h('button', { class: 'btn danger', onClick: () => decideApproval(q.id, 'reject') }, 'Reject — return to SE'),
        h('button', { class: 'btn cond',   onClick: () => decideApproval(q.id, 'conditional') }, 'Approve with conditions'),
        h('button', { class: 'btn primary',onClick: () => decideApproval(q.id, 'approved') }, 'Approve'),
      ]) : h('div', { style: { marginTop: 16, padding: '10px 12px', background: 'var(--confirm-soft)',
        color: '#3F6450', borderRadius: 3, fontSize: 12.5 } },
        '✓ ' + ApprovalResolvedLabel(effectiveStatus, ap, sessionDec)),
    ]),
  ]);
}

function ApprovalHeadline(ap, q) {
  const tierLabel = (DATA.APPROVAL_RULES.tiers.find(t => t.id === ap.tier) || {}).label || 'Approver';
  return fmtMono$(q.value) + ' quote at ' + ap.marginImpact.now.toFixed(1) + '% margin — routed to ' + tierLabel;
}

function ApprovalResolvedLabel(status, ap, sessionDec) {
  if (status === 'approved') return 'Approved by ' + (sessionDec ? 'R. Roberts (you, demo)' : 'L. Vance · VP Sales');
  if (status === 'conditional' || status === 'approved_conditional') {
    const cond = sessionDec ? 'Approved with conditions · conditions recorded for SE to apply.' : 'Approved with conditions: ' + (ap.chain.find(c => c.status === 'approved_conditional')||{}).note;
    return cond;
  }
  if (status === 'reject' || status === 'rejected') return 'Rejected — returned to SE for re-pricing.';
  return status;
}

function ApprovalChain(chain, sessionDec) {
  return h('div', { class: 'appr-chain with-arrows' }, chain.map(step => {
    let status = step.status;
    // If user resolved in session, mark final step accordingly
    if (sessionDec && step.status === 'pending') {
      status = sessionDec.decision === 'approved' ? 'approved'
             : sessionDec.decision === 'conditional' ? 'approved_conditional'
             : 'rejected';
    }
    const stateClass =
      status === 'pending'              ? 'pending'  :
      status === 'auto_passed'          ? 'auto'     :
      status === 'approved_conditional' ? 'cond'     :
      status === 'rejected'             ? 'reject'   : 'approved';
    const stateLabel =
      status === 'pending'              ? 'Pending'                :
      status === 'auto_passed'          ? 'Auto-passed'            :
      status === 'approved_conditional' ? 'Approved · conditional' :
      status === 'rejected'             ? 'Rejected'               : 'Approved';
    const tierObj = DATA.APPROVAL_RULES.tiers.find(t => t.id === step.tier) || {};
    return h('div', { class: 'appr-step' + (status === 'pending' ? ' current' : '') }, [
      h('div', { class: 'tier' }, tierObj.label || step.tier),
      h('div', { class: 'approver' }, step.approver),
      h('div', { class: 'note' }, step.note),
      h('div', { class: 'state ' + stateClass }, stateLabel),
    ]);
  }));
}

function decideApproval(qid, decision) {
  const labels = { approved: 'Approved', conditional: 'Approved with conditions', reject: 'Rejected' };
  state.approvalDecisions[qid] = { decision, when: 'just now' };
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: qid, kind: 'handoff',
    what: 'Discount approval for <code>' + qid + '</code>: <b>' + labels[decision] + '</b>.' });
  renderDrawer(qid);
}

// ---- Drawer: Audit tab ----
function renderDrawerAudit(q) {
  const entries = DATA.AUDIT[q.id] || DATA.DEFAULT_AUDIT;
  return h('div', { class: 'drawer-section' }, [
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' } }, [
      h('h3', {}, 'Audit trail'),
      h('button', { class: 'btn small ghost', onClick: () => exportAuditCsv(q.id, entries) }, [
        h('span', { html: ICONS.copy, style: { marginRight: 4, display: 'inline-flex', verticalAlign: 'middle' } }),
        h('span', {}, 'Export CSV'),
      ]),
    ]),
    h('div', { style: { fontSize: 11.5, color: 'var(--ink-3)', marginTop: -2, marginBottom: 8 } },
      'Every agent action and every human approval, with timestamp, actor, confidence, and source data.'),
    h('div', { class: 'audit-feed' }, entries.map(e =>
      h('div', { class: 'audit-entry' }, [
        h('div', { class: 'au-head' }, [
          h('span', { class: 'ts' }, e.ts),
          h('span', { class: 'who' }, [
            h('span', {}, e.actor),
            h('span', { class: 'a ' + e.actorKind }, e.actorKind === 'agent' ? 'AGENT' : 'HUMAN'),
          ]),
          h('span', { class: 'conf' }, e.conf == null ? h('span', { class: 'dash' }, '—') : ('conf ' + e.conf + '%')),
        ]),
        h('div', { class: 'au-action' }, e.action),
        h('div', { class: 'au-data' }, [
          h('span', { class: 'l' }, 'DATA · '),
          h('span', { class: 'v' }, e.data),
        ]),
      ]))),
  ]);
}

function exportAuditCsv(qid, entries) {
  // Build a CSV blob and trigger a download (no network).
  const header = ['timestamp', 'actor', 'actor_kind', 'action', 'data_used', 'confidence_pct'].join(',');
  const csvSafe = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const rows = entries.map(e => [e.ts, e.actor, e.actorKind, e.action, e.data, e.conf == null ? '' : e.conf]
    .map(csvSafe).join(','));
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = qid + '_audit.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: qid, kind: 'handoff',
    what: 'Exported audit trail CSV for <code>' + qid + '</code> (' + entries.length + ' entries).' });
  renderActivityOnly();
}
function closeDrawer() {
  const d = document.querySelector('.quote-drawer');
  if (!d) return;
  d.classList.remove('open');
  setTimeout(() => d.remove(), 220);
  state.selectedQuote = null;
  renderQuoteRows();
}
function factTile(label, value, valueNode) {
  return h('div', { style: {
    background: 'var(--bg-sunk)', border: '1px solid var(--border)',
    borderRadius: 4, padding: '8px 10px'
  } }, [
    h('div', { style: { fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--ink-3)', fontWeight: 600 } }, label),
    valueNode || h('div', { style: { fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--ink)', marginTop: 4, fontWeight: 600 } }, value),
  ]);
}
function renderQuoteBomSummary(id) {
  // For Q-2247, use the live BOM. For other quotes, fabricate plausible 4-5 line summaries.
  const SUMMARIES = {
    'Q-2246': [
      ['AHU-12000-VAV', 'Air Handler VAV · 12,000 CFM', 78900, 2],
      ['CTRL-BMS-N4',   'Controls Package, BACnet, N4', 6900, 2],
      ['VFD-EC-ARRAY',  'EC Plenum Fan Array', 14200, 2],
      ['WARR-7YR',      '7-Year Extended Warranty', 2800, 2],
      ['FRT-PHX',       'Freight to Phoenix AZ', 4100, 1],
    ],
    'Q-2245': [
      ['CRAC-30-DX',    'CRAC Unit · 30 ton · DX', 64200, 8],
      ['HUM-STEAM',     'Steam Humidifier Module', 5400, 8],
      ['CTRL-BMS-N4',   'Controls Package, BACnet, N4', 6900, 8],
      ['FRT-ATL',       'Freight to Atlanta GA', 9800, 1],
    ],
    'Q-2244': [
      ['HOOD-32-DCV',   'Kitchen Exhaust Hood · 32ft · DCV', 41200, 1],
      ['FAN-EXH-UB',    'Upblast Exhaust Fan · 9,000 CFM', 8400, 1],
      ['FIRE-WC',       'Wet-chemical Fire Suppression', 14600, 1],
      ['FRT-CHI',       'Freight to Chicago IL', 1800, 1],
    ],
  };
  if (id === 'Q-2247') {
    return h('div', { style: { fontSize: 12 } },
      state.bom.filter(r => r.status !== 'struck').map(r =>
        h('div', { style: { display: 'grid', gridTemplateColumns: '110px 1fr 90px', padding: '4px 0', borderTop: '1px dashed var(--border)' } }, [
          h('span', { style: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--structural)', fontWeight: 600 } }, r.pn),
          h('span', { style: { color: 'var(--ink-2)' } }, r.desc),
          h('span', { style: { fontFamily: 'var(--font-mono)', fontSize: 11.5, textAlign: 'right', color: 'var(--ink)' } }, fmtMono$(r.price * (r.qty || 1))),
        ])
      )
    );
  }
  const lines = SUMMARIES[id] || [['—','Configuration details available on the desk', 0, 1]];
  return h('div', { style: { fontSize: 12 } }, lines.map(([pn, desc, price, qty]) =>
    h('div', { style: { display: 'grid', gridTemplateColumns: '110px 1fr 90px', padding: '4px 0', borderTop: '1px dashed var(--border)' } }, [
      h('span', { style: { fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--structural)', fontWeight: 600 } }, pn),
      h('span', { style: { color: 'var(--ink-2)' } }, desc),
      h('span', { style: { fontFamily: 'var(--font-mono)', fontSize: 11.5, textAlign: 'right', color: 'var(--ink)' } }, fmtMono$(price * qty)),
    ])
  ));
}

// =====================================================================
// PRODUCT CATALOG
// =====================================================================
function CatalogPage() {
  const fam = DATA.FAMILIES.find(f => f.id === state.catalogFamily) || DATA.FAMILIES[0];
  return h('div', {}, [
    h('div', { class: 'page-head' }, [
      h('div', {}, [
        h('div', { class: 'crumb' }, 'Catalog'),
        h('h1', {}, 'Product catalog'),
        h('div', { class: 'lead' }, '53 products · 6 families · rule set v4.2 (revised 2026-04-30)'),
      ]),
      h('div', { class: 'page-actions' }, [
        h('div', { class: 'search-box', style: { width: 260 } }, [
          h('span', { html: ICONS.search }),
          h('input', { placeholder: 'Search products, part numbers…' }),
        ]),
      ]),
    ]),
    h('div', { class: 'catalog-grid' }, [
      h('div', { class: 'catalog-side' }, DATA.FAMILIES.map(f =>
        h('div', {
          class: 'fam-row' + (state.catalogFamily === f.id ? ' active' : ''),
          onClick: () => { state.catalogFamily = f.id; render(); }
        }, [
          h('span', {}, f.name),
          h('span', { class: 'ct' }, f.count),
        ])
      )),
      h('div', { class: 'catalog-main' }, fam.products.map(p =>
        h('div', { class: 'product-card' }, [
          h('div', { class: 'ph' }, [
            h('div', {}, [
              h('div', { class: 'pn-h' }, p.pn),
              h('h3', {}, p.name),
            ]),
            h('div', { class: 'meta-row' }, [
              h('div', {}, [h('div', { class: 'l' }, 'Base'),    h('span', { class: 'v' }, fmtMono$(p.base))]),
              h('div', {}, [h('div', { class: 'l' }, 'Airflow'), h('span', { class: 'v' }, p.airflow)]),
              h('div', {}, [h('div', { class: 'l' }, 'Power'),   h('span', { class: 'v' }, p.power)]),
            ]),
          ]),
          h('div', { class: 'pb' }, [
            h('div', { class: 'opt-col' }, [
              h('h4', {}, 'Configurable options'),
              h('table', { class: 'opt-table' },
                p.options.map(o => h('tr', {}, [h('td', { class: 'ok' }, o.k), h('td', { class: 'ov' }, o.v)]))
              ),
            ]),
            h('div', { class: 'rule-col' }, [
              h('h4', {}, 'Compatibility rules (' + p.rules.length + ')'),
              ...p.rules.map(r =>
                h('div', { class: 'rule-row' }, [
                  h('span', { class: 'badge ' + r.kind }, r.kind === 'hard' ? 'Hard' : 'Soft'),
                  h('div', { html: r.text }),
                ])
              ),
            ]),
          ]),
        ])
      )),
    ]),
  ]);
}

// =====================================================================
// REPORTS
// =====================================================================
function ReportsPage() {
  return h('div', {}, [
    h('div', { class: 'page-head' }, [
      h('div', {}, [
        h('div', { class: 'crumb' }, 'Analytics'),
        h('h1', {}, 'Reports'),
        h('div', { class: 'lead' }, 'Rolling 9-week window · all reps · all customers'),
      ]),
      h('div', { class: 'page-actions' }, [
        h('button', { class: 'btn ghost' }, 'Last 9 weeks ▾'),
        h('button', { class: 'btn ghost' }, 'Export CSV'),
      ]),
    ]),
    h('div', { class: 'reports-grid' }, [
      kpiCard('span4', 'Quote cycle time',     DATA.REPORTS.kpi.cycleNow, true),
      kpiCard('span4', 'Win rate (12-wk)',     DATA.REPORTS.kpi.winRate),
      kpiCard('span4', 'Average margin',       DATA.REPORTS.kpi.avgMargin),
      h('div', { class: 'rpt-card span8' }, [
        h('div', { class: 'l-sm' }, 'Trend'),
        h('h3', {}, 'Quote cycle time — pipeline vs. manual baseline'),
        cycleChart(DATA.REPORTS.cycleSeries),
        h('div', { class: 'rpt-foot' }, 'Hours per quote, weekly average. Baseline measured pre-deployment (Q4 2025).'),
      ]),
      h('div', { class: 'rpt-card span4' }, [
        h('div', { class: 'l-sm' }, 'Quality'),
        h('h3', {}, 'Margin floor breaches caught'),
        h('div', { class: 'rpt-num' }, ['14', h('span', { class: 'unit' }, ' qtr-to-date')]),
        h('div', { class: 'rpt-delta down' }, [h('span', { html: ICONS.down }), '−27 vs. prior qtr']),
        h('div', { class: 'rpt-foot' }, 'Quotes flagged below 28.0% margin floor before send.'),
        smallSpark(DATA.REPORTS.breachesSeries),
      ]),
      h('div', { class: 'rpt-card span6' }, [
        h('div', { class: 'l-sm' }, 'Outcomes'),
        h('h3', {}, 'Win rate trend'),
        winChart(DATA.REPORTS.winSeries),
      ]),
      h('div', { class: 'rpt-card span6' }, [
        h('div', { class: 'l-sm' }, 'Mix'),
        h('h3', {}, 'Margin distribution — last 89 quotes'),
        marginChart(DATA.REPORTS.marginHist),
      ]),
      h('div', { class: 'rpt-card span12' }, [
        h('div', { class: 'l-sm' }, 'Throughput'),
        h('h3', {}, 'Quotes per rep per week'),
        repChart(DATA.REPORTS.repSeries),
      ]),
    ]),
  ]);
}

function kpiCard(span, title, k) {
  return h('div', { class: 'rpt-card ' + span }, [
    h('div', { class: 'l-sm' }, title),
    h('div', { class: 'rpt-num' }, [String(k.v), h('span', { class: 'unit' }, ' ' + k.unit)]),
    h('div', { class: 'rpt-delta ' + (k.deltaKind === 'down' ? 'down' : 'up') }, [
      h('span', { html: k.deltaKind === 'down' ? ICONS.down : ICONS.up }),
      k.delta,
    ]),
    h('div', { class: 'rpt-foot' }, k.foot),
  ]);
}

// ----- charts (custom SVG, no deps) -----
function cycleChart(s) {
  const W = 720, H = 220, padL = 36, padR = 18, padT = 12, padB = 28;
  const max = 13, min = 0;
  const x = i => padL + (i / (s.labels.length - 1)) * (W - padL - padR);
  const y = v => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);

  const baseLine = s.baseline.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  const nowLine  = s.now     .map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');

  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block">
      <!-- gridlines -->
      ${[0,4,8,12].map(v => `<line x1="${padL}" y1="${y(v)}" x2="${W-padR}" y2="${y(v)}" stroke="#DEE4E7" stroke-dasharray="2,3"/>`).join('')}
      ${[0,4,8,12].map(v => `<text class="chart-axis-l" x="${padL-6}" y="${y(v)+3}" text-anchor="end">${v}h</text>`).join('')}
      <!-- baseline -->
      <path d="${baseLine}" fill="none" stroke="#C7D0D5" stroke-width="2" stroke-dasharray="4,3"/>
      ${s.baseline.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="2.5" fill="#C7D0D5"/>`).join('')}
      <!-- now line (gradient fill below) -->
      <defs>
        <linearGradient id="gFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#6FB7BC" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#6FB7BC" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${nowLine} L ${x(s.now.length-1)} ${y(0)} L ${x(0)} ${y(0)} Z" fill="url(#gFill)"/>
      <path d="${nowLine}" fill="none" stroke="#2B5D7D" stroke-width="2.5"/>
      ${s.now.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#2B5D7D"/>`).join('')}
      <!-- x labels -->
      ${s.labels.map((l,i) => `<text class="chart-axis-l" x="${x(i)}" y="${H - padB + 16}" text-anchor="middle">${l}</text>`).join('')}
      <!-- legend -->
      <g transform="translate(${W-padR-160}, ${padT + 4})">
        <line x1="0" y1="6" x2="20" y2="6" stroke="#C7D0D5" stroke-width="2" stroke-dasharray="4,3"/>
        <text x="26" y="9" class="chart-axis-l" style="fill:#3E4C59">Manual baseline</text>
        <line x1="0" y1="22" x2="20" y2="22" stroke="#2B5D7D" stroke-width="2.5"/>
        <text x="26" y="25" class="chart-axis-l" style="fill:#3E4C59">ConfigureFlow</text>
      </g>
    </svg>`;
  const wrap = h('div', { class: 'chart-wrap' });
  wrap.innerHTML = svg;
  return wrap;
}

function winChart(s) {
  const W = 460, H = 200, padL = 32, padR = 14, padT = 12, padB = 28;
  const max = 50, min = 30;
  const x = i => padL + (i / (s.labels.length - 1)) * (W - padL - padR);
  const y = v => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const line = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block">
      ${[30,35,40,45,50].map(v => `<line x1="${padL}" y1="${y(v)}" x2="${W-padR}" y2="${y(v)}" stroke="#DEE4E7" stroke-dasharray="2,3"/>`).join('')}
      ${[30,40,50].map(v => `<text class="chart-axis-l" x="${padL-6}" y="${y(v)+3}" text-anchor="end">${v}%</text>`).join('')}
      <defs>
        <linearGradient id="gWin" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#5E8B6A" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#5E8B6A" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${line} L ${x(s.values.length-1)} ${y(min)} L ${x(0)} ${y(min)} Z" fill="url(#gWin)"/>
      <path d="${line}" fill="none" stroke="#5E8B6A" stroke-width="2.5"/>
      ${s.values.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#5E8B6A"/>`).join('')}
      ${s.labels.map((l,i) => `<text class="chart-axis-l" x="${x(i)}" y="${H - padB + 16}" text-anchor="middle">${l}</text>`).join('')}
    </svg>`;
  const wrap = h('div', { class: 'chart-wrap' });
  wrap.innerHTML = svg;
  return wrap;
}

function marginChart(hist) {
  const W = 460, H = 200, padL = 30, padR = 12, padT = 12, padB = 30;
  const max = Math.max(...hist.values) * 1.15;
  const bw = (W - padL - padR) / hist.values.length;
  const y = v => padT + (1 - v / max) * (H - padT - padB);

  const bars = hist.values.map((v, i) => {
    const isBelow = i <= hist.floorIdx;
    const fill = isBelow ? '#E0A030' : '#6FB7BC';
    return `<rect x="${padL + bw*i + 4}" y="${y(v)}" width="${bw - 8}" height="${H - padB - y(v)}" fill="${fill}" rx="2"/>`;
  }).join('');

  // floor line
  const floorX = padL + bw * (hist.floorIdx + 1);
  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block">
      ${[0, Math.round(max/2), Math.round(max)].map(v => `<line x1="${padL}" y1="${y(v)}" x2="${W-padR}" y2="${y(v)}" stroke="#DEE4E7" stroke-dasharray="2,3"/>`).join('')}
      ${[0, Math.round(max/2), Math.round(max)].map(v => `<text class="chart-axis-l" x="${padL-6}" y="${y(v)+3}" text-anchor="end">${v}</text>`).join('')}
      ${bars}
      <line x1="${floorX}" y1="${padT}" x2="${floorX}" y2="${H - padB}" stroke="#1F2933" stroke-width="1" stroke-dasharray="3,3"/>
      <text x="${floorX + 4}" y="${padT + 10}" class="chart-axis-l" style="fill:#1F2933;font-weight:600">28% floor</text>
      ${hist.labels.map((l,i) => `<text class="chart-axis-l" x="${padL + bw*i + bw/2}" y="${H - padB + 16}" text-anchor="middle">${l}</text>`).join('')}
    </svg>`;
  const wrap = h('div', { class: 'chart-wrap' });
  wrap.innerHTML = svg;
  return wrap;
}

function repChart(s) {
  const W = 1100, H = 180, padL = 90, padR = 24, padT = 10, padB = 24;
  const max = 50;
  const rh = (H - padT - padB) / s.labels.length;
  const x = v => padL + (v / max) * (W - padL - padR);

  const bars = s.values.map((v, i) => {
    const yy = padT + i * rh + 6;
    return `
      <rect x="${padL}" y="${yy}" width="${x(v) - padL}" height="${rh - 12}" fill="#2B5D7D" rx="2"/>
      <text x="${padL - 8}" y="${yy + (rh-12)/2 + 4}" text-anchor="end" class="chart-axis-l" style="fill:#1F2933;font-weight:500;font-size:11.5px">${s.labels[i]}</text>
      <text x="${x(v) + 6}" y="${yy + (rh-12)/2 + 4}" class="chart-axis-l" style="fill:#1F2933;font-family:var(--font-mono);font-size:11.5px;font-weight:600">${v}</text>
    `;
  }).join('');
  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block">
      ${[0,10,20,30,40,50].map(v => `<line x1="${x(v)}" y1="${padT}" x2="${x(v)}" y2="${H - padB}" stroke="#DEE4E7" stroke-dasharray="2,3"/>`).join('')}
      ${[0,10,20,30,40,50].map(v => `<text class="chart-axis-l" x="${x(v)}" y="${H - padB + 14}" text-anchor="middle">${v}</text>`).join('')}
      ${bars}
    </svg>`;
  const wrap = h('div', { class: 'chart-wrap' });
  wrap.innerHTML = svg;
  return wrap;
}

function smallSpark(s) {
  const W = 200, H = 50, padT = 4, padB = 4;
  const max = Math.max(...s.values), min = 0;
  const x = i => (i / (s.values.length - 1)) * W;
  const y = v => padT + (1 - (v - min) / (max - min)) * (H - padT - padB);
  const line = s.values.map((v, i) => `${i ? 'L' : 'M'}${x(i)} ${y(v)}`).join(' ');
  const svg = `
    <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" style="width:100%;height:${H}px;display:block;margin-top:6px">
      <path d="${line}" fill="none" stroke="#5E8B6A" stroke-width="2"/>
      ${s.values.map((v,i) => `<circle cx="${x(i)}" cy="${y(v)}" r="2" fill="#5E8B6A"/>`).join('')}
    </svg>`;
  const wrap = h('div');
  wrap.innerHTML = svg;
  return wrap;
}

// =====================================================================
// MODAL — INCOMPATIBILITY HITL
// =====================================================================
function openIncompatibilityModal() {
  const root = document.getElementById('modal-root');
  root.innerHTML = '';

  // 4 tradeoff options the human is genuinely choosing between
  const rows = [
    {
      label: 'Approve substitute',
      pn: 'FLT-MERV13-HX',
      desc: 'MERV 13 (high-temp). Keeps reheat. Preserves customer ask.',
      unit: 3390, delta: '+$240', deltaCls: 'delta-pos',
      job: '+$960', jobCls: 'delta-pos',
      margin: '31.4%', marginPill: 'pill', marginNote: '−0.7pp',
      lead: '12 days', leadPill: 'pill', leadNote: 'no change',
      recommended: true,
    },
    {
      label: 'Override — waive reheat',
      pn: 'FLT-MERV13-H',
      desc: 'Keep filter, drop the hot-gas reheat option entirely.',
      unit: 3150, delta: '—', deltaCls: '',
      job: '$0', jobCls: '',
      margin: '32.1%', marginPill: 'pill', marginNote: 'unchanged',
      lead: '12 days', leadPill: 'pill', leadNote: 'no change',
      recommended: false,
    },
    {
      label: 'Pick MERV 14-HX',
      pn: 'FLT-MERV14-HX',
      desc: 'Higher filtration grade, high-temp.',
      unit: 3680, delta: '+$530', deltaCls: 'delta-pos',
      job: '+$2,120', jobCls: 'delta-pos',
      margin: '29.6%', marginPill: 'pill warn', marginNote: '−2.5pp',
      lead: '15 days', leadPill: 'pill warn', leadNote: '+3 days',
      recommended: false,
    },
    {
      label: 'Pick HEPA-HX',
      pn: 'FLT-HEPA-HX',
      desc: 'HEPA grade, high-temp. Heavy lift on price and lead time.',
      unit: 4920, delta: '+$1,770', deltaCls: 'delta-neg',
      job: '+$7,080', jobCls: 'delta-neg',
      margin: '24.8%', marginPill: 'pill warn', marginNote: 'below floor',
      lead: '21 days', leadPill: 'pill warn', leadNote: '+9 days',
      recommended: false,
    },
  ];

  const fmt = (n) => '$' + n.toLocaleString();

  const backdrop = h('div', { class: 'modal-backdrop', onClick: (e) => { if (e.target === backdrop) closeModal(); } }, [
    h('div', { class: 'modal wide' }, [
      h('div', { class: 'modal-head' }, [
        h('div', { class: 'icon', html: ICONS.alert }),
        h('div', {}, [
          h('div', { class: 'agent-attr' }, 'Config Agent · Rule R-118 · Human-in-the-loop'),
          h('h2', {}, 'Incompatibility flagged — four real options, four different consequences'),
        ]),
      ]),
      h('div', { class: 'modal-body' }, [
        h('p', { html: 'Filter housing <code style="font-family:var(--font-mono);background:var(--bg-sunk);padding:1px 4px;border-radius:3px">FLT-MERV13-H</code> is rated to <b>110°F</b>; hot-gas reheat discharge reaches <b>145°F</b>. Pick the path — the agent has priced every consequence so you’re making a tradeoff, not rubber-stamping a defect.' }),
        h('table', { class: 'tradeoff-table' }, [
          h('thead', {}, [
            h('tr', {}, [
              h('th', {}, 'Option'),
              h('th', { class: 'num' }, 'Unit'),
              h('th', { class: 'num' }, 'Δ/unit'),
              h('th', { class: 'num' }, 'Job Δ (4 ea)'),
              h('th', {}, 'Margin'),
              h('th', {}, 'Lead time'),
            ]),
          ]),
          h('tbody', {}, rows.map(r => h('tr', { class: r.recommended ? 'recommended' : '' }, [
            h('td', {}, [
              h('span', { class: 'opt' }, r.label),
              ' ',
              h('span', { class: 'pill' }, r.pn),
              h('span', { class: 'what' }, r.desc),
            ]),
            h('td', { class: 'num' }, fmt(r.unit)),
            h('td', { class: 'num ' + r.deltaCls }, r.delta),
            h('td', { class: 'num ' + r.jobCls }, r.job),
            h('td', {}, [h('span', { class: r.marginPill }, r.margin), ' ', h('span', { style: { fontSize: '10.5px', color: 'var(--ink-3)' } }, r.marginNote)]),
            h('td', {}, [h('span', { class: r.leadPill }, r.lead), ' ', h('span', { style: { fontSize: '10.5px', color: 'var(--ink-3)' } }, r.leadNote)]),
          ]))),
        ]),
        h('p', { class: 'tradeoff-foot' }, 'Baseline: FLT-MERV13-H @ $3,150/unit · floor 28.0% · current margin 32.1%. The Config Agent recommends the substitute because it preserves the customer’s reheat ask with the smallest margin and zero schedule impact.'),
      ]),
      h('div', { class: 'modal-actions' }, [
        h('button', { class: 'btn ghost', onClick: () => closeModal() }, 'Cancel'),
        h('button', { class: 'btn ghost', onClick: () => overrideWaive() }, 'Override — waive reheat'),
        h('button', { class: 'btn ghost', onClick: () => pickDifferent() }, 'Pick alternate…'),
        h('button', { class: 'btn primary', onClick: () => approveSubstitute() }, 'Approve substitution'),
      ]),
    ]),
  ]);
  root.appendChild(backdrop);
}

function pickAlternateFromModal(pn) {
  const idx = state.bom.findIndex(r => r.pn === 'FLT-MERV13-H');
  const priceMap = { 'FLT-MERV13-HX': 3390, 'FLT-MERV14-HX': 3680, 'FLT-HEPA-HX': 4920 };
  const descMap  = {
    'FLT-MERV13-HX': 'Final Filter Housing, MERV 13 (high-temp)',
    'FLT-MERV14-HX': 'Final Filter Housing, MERV 14 (high-temp)',
    'FLT-HEPA-HX':   'Final Filter Housing, HEPA (high-temp)',
  };
  if (idx >= 0) {
    state.bom[idx] = { ...state.bom[idx], status: 'struck' };
    state.bom.splice(idx + 1, 0, { pn, desc: descMap[pn], price: priceMap[pn], qty: 4, status: 'sub' });
  }
  state.filterChoice = 'pick';
  state.hitlResolved = true;
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: 'Q-2247', kind: 'handoff',
    what: 'Alternate selected: <code>' + pn + '</code> (chosen from tradeoff modal).' });
  closeModal();
  render();
  continuePipelineAfterApproval();
}
function closeModal() {
  document.getElementById('modal-root').innerHTML = '';
}

function approveSubstitute() {
  // mark the flagged line as struck, insert sub
  const idx = state.bom.findIndex(r => r.pn === 'FLT-MERV13-H');
  if (idx >= 0) {
    state.bom[idx] = { ...state.bom[idx], status: 'struck' };
    state.bom.splice(idx + 1, 0, {
      pn: 'FLT-MERV13-HX', desc: 'Final Filter Housing, MERV 13 (high-temp)', price: 3390, qty: 4, status: 'sub'
    });
  }
  state.filterChoice = 'sub';
  state.hitlResolved = true;
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: 'Q-2247', kind: 'handoff',
    what: 'Approved substitution: <code>FLT-MERV13-H → FLT-MERV13-HX</code>. Margin <code>31.4%</code> retained.' });
  closeModal();
  render();
  continuePipelineAfterApproval();
}
function overrideWaive() {
  const idx = state.bom.findIndex(r => r.pn === 'FLT-MERV13-H');
  if (idx >= 0) state.bom[idx] = { ...state.bom[idx], status: 'ok', desc: state.bom[idx].desc + ' · reheat waived' };
  const eru = state.bom.find(r => r.pn === 'ERU-6000-HGR');
  if (eru && !eru.desc.includes('(reheat waived)')) eru.desc = 'Energy Recovery Unit, 6,000 CFM (reheat waived)';
  state.filterChoice = 'override';
  state.hitlResolved = true;
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: 'Q-2247', kind: 'handoff',
    what: 'Override accepted: kept <code>FLT-MERV13-H</code>, waived hot-gas reheat.' });
  closeModal();
  render();
  continuePipelineAfterApproval();
}
function pickDifferent() {
  const choice = prompt('Pick alternate part number (mock):\n· FLT-MERV13-HX (high-temp)\n· FLT-MERV14-HX (MERV 14, high-temp)\n· FLT-HEPA-HX (HEPA, high-temp)', 'FLT-MERV14-HX');
  if (!choice) return;
  const idx = state.bom.findIndex(r => r.pn === 'FLT-MERV13-H');
  const priceMap = { 'FLT-MERV13-HX': 3390, 'FLT-MERV14-HX': 3680, 'FLT-HEPA-HX': 4920 };
  const descMap  = {
    'FLT-MERV13-HX': 'Final Filter Housing, MERV 13 (high-temp)',
    'FLT-MERV14-HX': 'Final Filter Housing, MERV 14 (high-temp)',
    'FLT-HEPA-HX':   'Final Filter Housing, HEPA (high-temp)',
  };
  const pn = (priceMap[choice] ? choice : 'FLT-MERV14-HX');
  if (idx >= 0) {
    state.bom[idx] = { ...state.bom[idx], status: 'struck' };
    state.bom.splice(idx + 1, 0, { pn, desc: descMap[pn], price: priceMap[pn], qty: 4, status: 'sub' });
  }
  state.filterChoice = 'pick';
  state.hitlResolved = true;
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: 'Q-2247', kind: 'handoff',
    what: 'Alternate selected: <code>' + pn + '</code>.' });
  closeModal();
  render();
  continuePipelineAfterApproval();
}

// =====================================================================
// AGENT PROMPT HANDLING
// =====================================================================
function handleAgentPrompt(agentId, text) {
  const tNorm = text.toLowerCase();
  // log immediately
  DATA.ACTIVITY.unshift({ rel: 'just now', who: 'R. Roberts', q: 'Q-2247', kind: 'handoff',
    what: 'Directed <b>' + DATA.AGENT_DRILL[agentId].title + '</b>: "' + text + '"' });

  // Tiny rule-based responder for plausibility
  let response = null;
  const m = tNorm.match(/qty\s*(\d+)|quantity\s*(\d+)|at\s*(\d+)/);
  if (agentId === 'pricing' && m) {
    const newQty = parseInt(m[1] || m[2] || m[3], 10);
    if (newQty > 0 && newQty < 100) {
      // re-quote at new qty for ERU/filter/fan lines (qty-bearing)
      state.bom.forEach(r => { if (r.qty && r.qty > 1) r.qty = newQty; });
      // adjust volume tier note
      response = 'Re-quoted at qty ' + newQty + '. Volume tier ' + (newQty >= 8 ? '3 (5.0% off)' : newQty >= 4 ? '2 (3.0% off)' : '1 (list)') + ' applied.';
    }
  } else if (agentId === 'capacity' && tNorm.includes('schofield')) {
    response = 'Re-scheduled build to Schofield WI. Earliest ship 2026-08-18 (7 days later). Freight LTL Schofield→Denver: $4,150.';
  } else if (agentId === 'pricing' && tNorm.includes('margin')) {
    response = 'Margin floor adjusted. Current quote sits at 31.4% — still above the new floor.';
  } else if (agentId === 'config' && tNorm.includes('hepa')) {
    response = 'Swapped final filter to HEPA-HX. Rule R-118 still satisfied (high-temp). Net +$1,530.';
  } else {
    response = 'Acknowledged. Replayed reasoning with directive applied. No material change to current quote.';
  }

  setTimeout(() => {
    DATA.ACTIVITY.unshift({ rel: 'just now', who: DATA.AGENT_DRILL[agentId].title, q: 'Q-2247', kind: 'done',
      what: response });
    render();
  }, 650);
  render();
}

// =====================================================================
// PIPELINE REPLAY (mid-story animation)
// =====================================================================
function replayPipeline() {
  // reset BOM + filter choice
  state.bom = JSON.parse(JSON.stringify(DATA.ACTIVE_QUOTE.bom));
  state.filterChoice = null;
  state.showBanner = false;
  // clear all timers
  state.pipelineTimers.forEach(t => clearTimeout(t));
  state.pipelineTimers = [];
  // start mid-run: Intake working
  state.pipeline.stages = [
    { id: 'intake', status: 'working' },
    { id: 'config', status: 'idle' },
    { id: 'pricing', status: 'idle' },
    { id: 'capacity', status: 'idle' },
    { id: 'writer', status: 'idle' },
  ];
  state.pipeline.activeIdx = 0;
  render();

  // schedule transitions
  const schedule = [
    [1400, () => { state.pipeline.stages[0].status = 'handoff'; renderPipelineOnly(); }],
    [2200, () => { state.pipeline.stages[0].status = 'done'; state.pipeline.stages[1].status = 'working'; state.pipeline.activeIdx = 1; renderPipelineOnly(); }],
    [3800, () => { /* config raises flag — keep working until human acts */ state.pipeline.stages[1].status = 'handoff'; renderPipelineOnly(); }],
    [4500, () => { openIncompatibilityModal(); }],
  ];
  schedule.forEach(([d, fn]) => state.pipelineTimers.push(setTimeout(fn, d)));
}

// After approval/override/pick, finish the pipeline:
function continuePipelineAfterApproval() {
  const seq = [
    [400,  () => { state.pipeline.stages[1].status = 'done'; state.pipeline.stages[2].status = 'working'; state.pipeline.activeIdx = 2; renderPipelineOnly(); }],
    [1600, () => { state.pipeline.stages[2].status = 'done'; state.pipeline.stages[3].status = 'working'; state.pipeline.activeIdx = 3; renderPipelineOnly(); }],
    [2700, () => { state.pipeline.stages[3].status = 'done'; state.pipeline.stages[4].status = 'working'; state.pipeline.activeIdx = 4; renderPipelineOnly(); }],
    [3600, () => { state.pipeline.stages[4].status = 'done'; renderPipelineOnly(); state.showBanner = true; renderDeskFooter(); }],
  ];
  seq.forEach(([d, fn]) => state.pipelineTimers.push(setTimeout(fn, d)));
}

// =====================================================================
// PARTIAL RENDERS (avoid full re-render where possible)
// =====================================================================
function renderPipelineOnly() {
  if (state.route !== 'desk') return;
  const old = document.querySelector('.pipeline');
  if (old && old.parentNode) {
    old.parentNode.replaceChild(PipelineBar(), old);
  }
}
function renderDrill() {
  if (state.route !== 'desk') return;
  const old = document.getElementById('drill-panel');
  if (old && old.parentNode) old.parentNode.replaceChild(DrillPanel(), old);
}
function renderDeskFooter() {
  const old = document.getElementById('value-banner');
  if (old && old.parentNode) old.parentNode.replaceChild(ValueBanner(), old);
}
function renderActivityOnly() {
  if (state.route !== 'desk') return;
  const old = document.getElementById('activity-panel');
  if (old && old.parentNode) old.parentNode.replaceChild(ActivityLog(), old);
}

// =====================================================================
// ENTRY
// =====================================================================
function render() {
  parseRoute();
  // mark active nav
  $$('.nav-tab').forEach(t => t.classList.toggle('active', t.dataset.route === state.route));

  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(NavBar());

  let page;
  if (state.route === 'desk')        page = DeskPage();
  else if (state.route === 'open')   page = OpenQuotesPage();
  else if (state.route === 'catalog')page = CatalogPage();
  else if (state.route === 'reports')page = ReportsPage();
  app.appendChild(page);
}

// Boot
parseRoute();
render();

// Kick off the lived-in auto-run on first load (one-shot).
// The pipeline runs in the background; pauses at Config for HITL approval.
function kickoffInitialRun() {
  if (state.initialRunStarted) return;
  if (state.route !== 'desk') return;
  state.initialRunStarted = true;
  const seq = [
    [2200, () => { if (state.route === 'desk') { state.pipeline.stages[0].status = 'handoff'; renderPipelineOnly(); } }],
    [3000, () => {
      if (state.route !== 'desk') return;
      state.pipeline.stages[0].status = 'done';
      state.pipeline.stages[1].status = 'working';
      state.pipeline.activeIdx = 1;
      renderPipelineOnly();
      DATA.ACTIVITY.unshift({ rel: 'just now', who: 'Intake Agent', q: 'Q-2247', kind: 'handoff',
        what: 'Handed 8 normalized requirements to <b>Config Agent</b>.' });
      renderActivityOnly();
    }],
    [4800, () => {
      if (state.route !== 'desk' || state.hitlResolved) return;
      state.pipeline.stages[1].status = 'handoff';
      renderPipelineOnly();
      openIncompatibilityModal();
    }],
  ];
  seq.forEach(([d, fn]) => state.pipelineTimers.push(setTimeout(fn, d)));
}
kickoffInitialRun();
