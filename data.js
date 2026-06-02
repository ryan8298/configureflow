// ConfigureFlow mock data — fully client-side.
// No persistence, no network. All times are relative-now.

const DATA = (function () {
  const now = new Date('2026-06-01T13:42:00-05:00'); // demo "now"

  // ----- AGENTS -----
  const AGENTS = [
    { id: 'intake',  name: 'Intake',       sub: 'Spec extraction',     icon: 'inbox' },
    { id: 'config',  name: 'Config',       sub: 'Rules & validation',  icon: 'sliders' },
    { id: 'pricing', name: 'Pricing',      sub: 'Tiers, freight',      icon: 'tag' },
    { id: 'capacity',name: 'Capacity',     sub: 'Plant scheduling',    icon: 'factory' },
    { id: 'writer',  name: 'Quote Writer', sub: 'PDF, email draft',    icon: 'feather' },
  ];

  // ----- LINCOLN HS — THE LIVE QUOTE -----
  const ACTIVE_QUOTE = {
    id: 'Q-2247',
    customer: 'Larson Mechanical Contractors',
    project: 'Lincoln HS — Gymnasium Ventilation',
    location: 'Denver, CO',
    rep: 'You',
    requestedShip: '2026-08-12',

    intake: {
      email: {
        from: 'D. Larson <dlarson@larsonmech.com>',
        sentRel: '47 min ago',
        subject: 'RE: Lincoln HS gymnasium reheat package — RFQ',
        body:
`Need pricing on four (4) rooftop ERUs for the Lincoln HS gym retrofit, 6,000 CFM each, MERV 13 final filtration, hot-gas reheat. Spec sheet attached — see schedule M-501. Engineer is specifying BACnet IP controls (N4) and Zone 3 seismic curbs.

Site is Denver. We need to be on site by 8/24, so figure approx 8/12 ship from your closest plant. Sending this to two other vendors as well — quick turnaround appreciated.`
      },
      attachments: [
        { name: 'Lincoln HS Gymnasium — Ventilation Schedule.pdf', size: '418 KB', pages: 6 },
      ],
      requirements: [
        { k: 'Qty',           v: '4',                       mono: true },
        { k: 'Family',        v: 'Rooftop Energy Recovery', mono: false },
        { k: 'Airflow',       v: '6,000 CFM',               mono: true },
        { k: 'Filtration',    v: 'MERV 13 final',           mono: false },
        { k: 'Reheat',        v: 'Hot-gas',                 mono: false },
        { k: 'Seismic',       v: 'Zone 3',                  mono: false },
        { k: 'Controls',      v: 'BACnet · N4',             mono: false },
        { k: 'Ship to',       v: 'Denver, CO',              mono: false },
      ],
    },

    bom: [
      { pn: 'ERU-6000-HGR', desc: 'Energy Recovery Unit, 6,000 CFM, hot-gas reheat',         price: 42800, qty: 4, status: 'ok' },
      { pn: 'FLT-MERV13-H', desc: 'Final Filter Housing, MERV 13',                            price:  3150, qty: 4, status: 'flag',
        flagText: 'Hot-gas reheat incompatible with selected MERV 13 final filter housing. Substrate operating temp exceeds 145°F coil discharge.',
        suggest: { pn: 'FLT-MERV13-HX', desc: 'Final Filter Housing, MERV 13 (high-temp)', price: 3390 }
      },
      { pn: 'CTRL-BMS-N4',  desc: 'Controls Package, BACnet, N4',                             price:  6900, qty: 4, status: 'ok' },
      { pn: 'CURB-SEIS-Z3', desc: 'Seismic Roof Curb, Zone 3',                                price:  4250, qty: 4, status: 'ok' },
      { pn: 'VFD-EC-PLENUM',desc: 'EC Plenum Fan Array w/ VFD',                               price: 11600, qty: 4, status: 'ok' },
      { pn: 'WARR-7YR',     desc: '7-Year Extended Warranty',                                 price:  2800, qty: 4, status: 'ok' },
      { pn: 'FRT-DEN',      desc: 'Freight to Denver CO (LTL flatbed)',                       price:  3400, qty: 1, status: 'ok' },
    ],

    plants: [
      { name: 'Schofield', loc: 'WI', heat: [3,4,3,3,2,2,3,4], pct: 78 },
      { name: 'Tulsa',     loc: 'OK', heat: [2,3,3,2,2,2,2,2], pct: 42 },
      { name: 'Reynosa',   loc: 'MX', heat: [4,5,5,4,4,3,3,3], pct: 91 },
    ],

    leadTimes: [
      { pn: 'ERU-6000-HGR',  dys: '28 days', long: false },
      { pn: 'VFD-EC-PLENUM', dys: '46 days', long: true },
      { pn: 'CTRL-BMS-N4',   dys: '21 days', long: false },
      { pn: 'CURB-SEIS-Z3',  dys: '14 days', long: false },
      { pn: 'FLT-MERV13-HX', dys: '12 days', long: false },
    ],
    shipDate: '2026-08-11',
    shipPlant: 'Tulsa, OK',
  };

  // ----- AGENT DRILL-DOWN -----
  const AGENT_DRILL = {
    intake: {
      title: 'Intake Agent',
      role: 'Extracts structured requirements from inbound RFQ documents.',
      confidence: 96,
      inputs: [
        '1 customer email (47 min ago)',
        '1 PDF attachment — 6 pages',
        'OCR + table extraction on schedule M-501',
      ],
      applied: [
        'Mapped <b>schedule M-501 row 4</b> → 4× rooftop ERU',
        'Parsed <b>6,000 CFM</b> from RFQ §2.1',
        'Detected ship-to <b>Denver, CO</b> via project address block',
        'Inferred <b>MERV 13</b> from spec callout C-3',
      ],
      handoff: 'Handed 8 normalized requirements to Config Agent.',
    },
    config: {
      title: 'Config Agent',
      role: 'Validates configurations against product compatibility rules.',
      confidence: 88,
      inputs: [
        '8 requirements from Intake',
        'Rule set: ERU v4.2 (revised 2026-04-30)',
        'Compatibility matrix: 1,184 pairs',
      ],
      applied: [
        'Rule <b>R-118</b>: hot-gas reheat requires high-temp filter housing → <b>flagged FLT-MERV13-H</b>',
        'Rule <b>R-203</b>: Seismic Z3 → curb model <b>CURB-SEIS-Z3</b> auto-selected',
        'Rule <b>R-310</b>: BACnet/N4 → controls <b>CTRL-BMS-N4</b>',
        '1 incompatibility surfaced — substitution proposed',
      ],
      handoff: 'Awaiting human approval on FLT-MERV13-HX substitution.',
    },
    pricing: {
      title: 'Pricing Agent',
      role: 'Applies price book, volume tiers, freight, and margin checks.',
      confidence: 94,
      inputs: [
        '7 BOM lines from Config',
        'Price book v2026.05 (effective 2026-05-15)',
        'Volume tier table — qty 4 ⇒ tier 2 (3%)',
      ],
      applied: [
        'Base unit pricing applied to <b>6 line items</b>',
        'Volume tier 2 applied — <b>3.0% off</b> ERU, VFD',
        'Freight LTL flatbed Tulsa→Denver: <b>$3,400</b>',
        'Margin check: <b>31.4%</b> — above 28.0% floor',
      ],
      handoff: 'Passed line-priced BOM + margin to Capacity Agent.',
    },
    capacity: {
      title: 'Capacity Agent',
      role: 'Schedules build slot against live plant capacity & long-lead components.',
      confidence: 91,
      inputs: [
        'Plant capacity calendar — 3 plants, 8 weeks forward',
        'Long-lead inventory feed — VFD-EC-PLENUM, ERU-6000',
        'Customer requested ship: 2026-08-12',
      ],
      applied: [
        'Selected plant <b>Tulsa, OK</b> — 42% utilization wk32',
        'Pinned long-lead VFD-EC-PLENUM — <b>46d</b> drives critical path',
        'Earliest ship date: <b>2026-08-11</b> (1d ahead of request)',
        'Freight lane validated — LTL flatbed Tulsa→Denver',
      ],
      handoff: 'Locked build slot — handed to Quote Writer.',
    },
    writer: {
      title: 'Quote Writer Agent',
      role: 'Assembles branded quote and customer-ready email draft.',
      confidence: 99,
      inputs: [
        'Locked BOM + pricing + ship date',
        'Customer profile — Larson Mechanical',
        'Quote template — engineered-rooftop-v3',
      ],
      applied: [
        'Quote <b>Q-2247</b> issued, rev 1',
        'PDF assembled — 4 pages',
        'Email draft prepared for <b>D. Larson</b>',
        'Validity: 30 days · Net 30 terms',
      ],
      handoff: 'Ready for rep review and send.',
    },
  };

  // ----- OPEN QUOTES WORKLIST -----
  // band: 'auto' (auto-finalized) | 'review' (sent to human) | 'hold' (below floor, escalation) | 'exception' (agent couldn't complete)
  const OPEN_QUOTES = [
    { id: 'Q-2247', customer: 'Larson Mechanical Contractors', project: 'Lincoln HS — Gymnasium Ventilation',     value: 285600, by: 'agent', byName: 'Pipeline (5 agents)', status: 'review', age: '47m', isActive: true, margin: 31.4, band: 'review' },
    { id: 'Q-2246', customer: 'Mercy Regional Hospital',        project: 'Tower B — AHU-1 / AHU-2 replacement',     value: 412800, by: 'agent', byName: 'Pipeline + R. Roberts', status: 'sent',  age: '3h',  margin: 29.1, band: 'review' },
    { id: 'Q-2245', customer: 'Trinity Data Centers',           project: 'Pod 4 CRAC units (8) — N+1 redundancy',   value: 728400, by: 'human', byName: 'M. Cho',               status: 'review', age: '5h', margin: null,  band: 'exception', exceptionKind: 'config_invalid' },
    { id: 'Q-2244', customer: 'Coliseum Foodservice',           project: 'Stadium kitchen exhaust hood — 32ft run', value:  98750, by: 'agent', byName: 'Pipeline (5 agents)', status: 'sent',  age: '8h',  margin: 33.8, band: 'auto' },
    { id: 'Q-2243', customer: 'Apex Logistics',                 project: 'Reno DC make-up air units (3)',           value: 156400, by: 'agent', byName: 'Pipeline (5 agents)', status: 'won',   age: '1d',  margin: 30.2, band: 'auto' },
    { id: 'Q-2242', customer: 'St. Aloysius Schools',           project: 'Cafeteria MUA + reheat package',          value:  74200, by: 'human', byName: 'R. Roberts',           status: 'draft', age: '1d', margin: 32.6, band: 'review' },
    { id: 'Q-2241', customer: 'Northstar Brewing',              project: 'Cellar tempering — 2 ERU + controls',     value: 142900, by: 'agent', byName: 'Pipeline (5 agents)', status: 'won',   age: '2d',  margin: 34.7, band: 'auto' },
    { id: 'Q-2240', customer: 'PineRidge Multifamily',          project: 'Corridor pressurization — Tower 2',       value:  64500, by: 'human', byName: 'J. Patel',             status: 'lost',  age: '2d', margin: 27.4, band: 'hold' },
    { id: 'Q-2239', customer: 'Banner Health',                  project: 'OR suite HEPA upgrade — Phase 1',         value: 318900, by: 'agent', byName: 'Pipeline (5 agents)', status: 'sent',  age: '3d',  margin: 29.7, band: 'review' },
    { id: 'Q-2238', customer: 'Vista Auto Group',               project: 'Paint booth make-up air — 2 units',       value: 187300, by: 'agent', byName: 'Pipeline + M. Cho',    status: 'won',   age: '4d',  margin: 31.1, band: 'review' },
    { id: 'Q-2237', customer: 'Riverbend Manufacturing',        project: 'Welding shop louvers + DCV controls',     value:  52800, by: 'human', byName: 'R. Roberts',           status: 'lost',  age: '6d',  margin: 30.9, band: 'auto' },
    // Below-floor deals — discount approval workflow
    { id: 'Q-2236', customer: 'Westgate Construction',          project: 'Tower 4 — corridor MUA · competitive bid', value: 312400, by: 'agent', byName: 'Pipeline (5 agents)', status: 'review', age: '2h', margin: 24.1, band: 'hold', approval: { tier: 'cfo', justification: 'Strategic — competitive displacement vs. incumbent. 4-tower master agreement pending.', status: 'pending', requestedBy: 'R. Roberts', requestedAt: '38m ago' } },
    { id: 'Q-2235', customer: 'Cascade School District',        project: 'Middle school MUA fleet (6 units)',        value:  47800, by: 'agent', byName: 'Pipeline (5 agents)', status: 'review', age: '4h', margin: 26.2, band: 'hold', approval: { tier: 'sales_mgr', justification: 'Public bid — long-term district relationship. Service revenue offsets margin.', status: 'pending', requestedBy: 'R. Roberts', requestedAt: '3h ago' } },
    { id: 'Q-2234', customer: 'Halberd Industrial',             project: 'Plant 2 plenum fan retrofit (12 fans)',     value: 184300, by: 'agent', byName: 'Pipeline (5 agents)', status: 'review', age: '1d', margin: 25.7, band: 'hold', approval: { tier: 'vp', justification: 'Multi-year MSA — $1.2M committed across 3 plants over 24mo.', status: 'approved_conditional', approver: 'L. Vance · VP Sales', approvedAt: '6h ago', conditions: 'Approve at 26.0% floor; reduce freight handling fee by $400.', requestedBy: 'M. Cho' } },
    // Exceptions — agent could not complete
    { id: 'Q-2233', customer: 'Pinecrest Senior Living',        project: 'Memory care wing — HEPA reconfigure',       value: null,   by: 'agent', byName: 'Pipeline (halted)',  status: 'review', age: '6h', margin: null, band: 'exception', exceptionKind: 'missing_spec' },
    { id: 'Q-2232', customer: 'Ironwood Distribution',          project: 'Cold-storage MUA — 14,000 CFM',             value: null,   by: 'agent', byName: 'Pipeline (halted)',  status: 'review', age: '9h', margin: null, band: 'exception', exceptionKind: 'capacity_unavailable' },
    { id: 'Q-2231', customer: 'Allegro Theatres',               project: 'Lobby damper / actuator package',           value:  41200, by: 'agent', byName: 'Pipeline (halted)',  status: 'review', age: '12h', margin: null, band: 'exception', exceptionKind: 'option_not_found' },
  ];

  // ----- DISCOUNT / MARGIN-FLOOR APPROVAL DETAIL -----
  // Routing thresholds (in USD); below floor (28%) triggers the chain.
  const APPROVAL_RULES = {
    floor: 28.0,
    tiers: [
      { id: 'sales_mgr', label: 'Sales Manager', approver: 'D. Mehta',   maxValue:  50000 },
      { id: 'vp',        label: 'VP Sales',      approver: 'L. Vance',   maxValue: 250000 },
      { id: 'cfo',       label: 'CFO',           approver: 'E. Brennan', maxValue: Infinity },
    ],
  };

  // Detailed approval records (chain, history, current decision) keyed by quote id.
  const APPROVALS = {
    'Q-2236': {
      tier: 'cfo',
      reason: 'Quote at $312,400 · margin 24.1% · 3.9pp below 28.0% floor',
      requestedBy: 'R. Roberts',
      requestedAt: '38m ago',
      status: 'pending',
      chain: [
        { tier: 'sales_mgr', approver: 'D. Mehta',   status: 'auto_passed', note: 'Deal value exceeds $50K threshold' },
        { tier: 'vp',        approver: 'L. Vance',   status: 'auto_passed', note: 'Deal value exceeds $250K threshold' },
        { tier: 'cfo',       approver: 'E. Brennan', status: 'pending',     note: 'Awaiting decision' },
      ],
      justification: 'Strategic account — competitive displacement vs. incumbent (CMI). Customer has indicated 4-tower master agreement at $1.4M ARR pending, contingent on landing this lead unit. Recommend approval to keep deal alive; revisit margin on follow-on towers.',
      marginImpact: { now: 24.1, vsFloor: -3.9, dollarsLost: 12100 },
      relatedDeals: '4 future tower quotes ($280K avg) projected at 30.5% margin · payback Q3-2026',
    },
    'Q-2235': {
      tier: 'sales_mgr',
      reason: 'Quote at $47,800 · margin 26.2% · 1.8pp below 28.0% floor',
      requestedBy: 'R. Roberts',
      requestedAt: '3h ago',
      status: 'pending',
      chain: [
        { tier: 'sales_mgr', approver: 'D. Mehta', status: 'pending', note: 'Awaiting decision' },
      ],
      justification: 'Public-bid environment, three competing vendors. Cascade is a long-standing district relationship (12 buildings serviced); MUA fleet refresh opens 6-year service revenue stream ($28K/yr).',
      marginImpact: { now: 26.2, vsFloor: -1.8, dollarsLost: 860 },
      relatedDeals: 'Existing service contract $168K ARR · annual escalator built in',
    },
    'Q-2234': {
      tier: 'vp',
      reason: 'Quote at $184,300 · margin 25.7% · 2.3pp below 28.0% floor',
      requestedBy: 'M. Cho',
      requestedAt: '1d ago',
      status: 'approved_conditional',
      chain: [
        { tier: 'sales_mgr', approver: 'D. Mehta', status: 'auto_passed',        note: 'Deal value exceeds $50K threshold' },
        { tier: 'vp',        approver: 'L. Vance', status: 'approved_conditional', note: 'Approved at 26.0% floor; reduce freight handling fee by $400.', when: '6h ago' },
      ],
      justification: 'Multi-year master service agreement covering 3 plants (Plant 2, Plant 5, Plant 9). $1.2M committed spend over 24 months. Plant 2 retrofit is the gating order — required before remaining plants release POs.',
      marginImpact: { now: 25.7, vsFloor: -2.3, dollarsLost: 4240 },
      relatedDeals: 'Plants 5 & 9 to follow ($420K + $510K projected) · combined-portfolio margin lands at 28.9%',
    },
  };

  // ----- QUOTE VERSIONS / REVISION HISTORY -----
  // Per-quote version stack with diffs. v1 is earliest, head is the most recent.
  const VERSIONS = {
    'Q-2247': [
      { v: 1, when: '47m ago', actor: 'Intake Agent',  actorKind: 'agent', value: 281200, margin: 32.1,
        changes: [
          { kind: 'add',    text: 'Initial BOM assembled from RFQ — 7 lines, qty 4.' },
          { kind: 'note',   text: 'Filter housing FLT-MERV13-H selected from spec.' },
        ],
        sentToCustomer: false, approved: false,
      },
      { v: 2, when: '44m ago', actor: 'Config Agent', actorKind: 'agent', value: 281200, margin: 32.1,
        changes: [
          { kind: 'flag',   text: 'Rule R-118 raised: FLT-MERV13-H incompatible with hot-gas reheat.' },
          { kind: 'note',   text: 'No BOM change — flagged for human decision.' },
        ],
        sentToCustomer: false, approved: false,
      },
      { v: 3, when: 'just now', actor: 'R. Roberts', actorKind: 'human', value: 285600, margin: 31.4,
        changes: [
          { kind: 'swap',   text: 'Swapped FLT-MERV13-H → FLT-MERV13-HX (high-temp variant). +$240/unit.' },
          { kind: 'price',  text: 'Subtotal $281,200 → $285,600 (+$4,400). Margin 32.1% → 31.4%.' },
          { kind: 'note',   text: 'Resolved HITL flag; remaining pipeline auto-completed.' },
        ],
        sentToCustomer: false, approved: false, isHead: true,
      },
    ],
    'Q-2246': [
      { v: 1, when: '3h ago',  actor: 'Pipeline',    actorKind: 'agent', value: 408100, margin: 28.4,
        changes: [ { kind: 'add', text: 'Initial 11-line BOM. List pricing applied.' } ], sentToCustomer: false, approved: false },
      { v: 2, when: '2h ago',  actor: 'R. Roberts',  actorKind: 'human', value: 412800, margin: 29.1,
        changes: [
          { kind: 'swap',  text: 'Switched humidifier from HUM-EVAP-12 → HUM-STEAM-12 (customer preference).' },
          { kind: 'price', text: 'Subtotal $408,100 → $412,800 (+$4,700). Margin 28.4% → 29.1%.' },
        ], sentToCustomer: true, approved: true, approver: 'R. Roberts', isHead: true },
    ],
    'Q-2236': [
      { v: 1, when: '2h ago',  actor: 'Pipeline',    actorKind: 'agent', value: 318600, margin: 22.4,
        changes: [ { kind: 'add',  text: 'Initial 9-line BOM. List pricing applied — margin landed below floor.' } ], sentToCustomer: false, approved: false },
      { v: 2, when: '1h ago',  actor: 'Pricing Agent', actorKind: 'agent', value: 312400, margin: 24.1,
        changes: [
          { kind: 'price', text: 'Applied competitive-displacement discount allowance (-1.9%). Subtotal $318,600 → $312,400.' },
          { kind: 'note',  text: 'Margin 22.4% → 24.1%. Still 3.9pp below floor — routed to CFO for approval.' },
        ], sentToCustomer: false, approved: false, isHead: true, awaitingApproval: true },
    ],
    'Q-2234': [
      { v: 1, when: '1d ago',  actor: 'Pipeline',    actorKind: 'agent', value: 184300, margin: 25.7,
        changes: [ { kind: 'add', text: 'Initial 14-line BOM for plenum fan retrofit (12 fans).' } ], sentToCustomer: false, approved: false },
      { v: 2, when: '6h ago',  actor: 'L. Vance',    actorKind: 'human', value: 184300, margin: 26.0,
        changes: [
          { kind: 'approve', text: 'VP Sales approved with condition: reduce freight handling fee by $400. Floor adjusted to 26.0% for this deal.' },
        ], sentToCustomer: true, approved: true, approver: 'L. Vance', isHead: true },
    ],
  };

  // ----- EXCEPTIONS QUEUE -----
  // Quotes where the pipeline halted; each has a recommended next step.
  const EXCEPTIONS = {
    'Q-2233': {
      kind: 'missing_spec',
      title: 'Spec incomplete — airflow and filtration not specified',
      detail: 'RFQ describes "HEPA reconfigure for memory-care wing" but no airflow target, no current filter MERV rating, and no schedule attached. Config Agent cannot build a valid BOM without these.',
      missing: [ 'Design airflow (CFM)', 'Existing filter MERV / pressure drop', 'Number of AHUs in scope' ],
      recommend: 'Send the customer a 3-question intake form — Intake Agent has a template ready.',
      haltedAt: 'Intake Agent', haltedAge: '6h ago',
      customer: 'Pinecrest Senior Living',
      project: 'Memory care wing — HEPA reconfigure',
    },
    'Q-2232': {
      kind: 'capacity_unavailable',
      title: 'No plant slot in requested window',
      detail: 'Customer requires ship by 2026-07-15. All three plants are booked through 2026-08-04 for 14,000 CFM MUA jobs (Reynosa: 8/04, Tulsa: 8/11, Schofield: 8/18). Earliest plant available is Tulsa, 27 days late.',
      missing: [],
      recommend: 'Two paths: (1) ask customer if 8/11 ship is acceptable, or (2) split into two 7,000 CFM units which fit Reynosa\'s remaining smaller-frame slots on 7/14.',
      haltedAt: 'Capacity Agent', haltedAge: '9h ago',
      customer: 'Ironwood Distribution',
      project: 'Cold-storage MUA — 14,000 CFM',
    },
    'Q-2231': {
      kind: 'option_not_found',
      title: 'Customer-requested option does not exist in catalog',
      detail: 'Customer asked for opposed-blade dampers with integral smoke-sensor (PN per Allegro spec sheet: DMP-OBD-24-SS). Catalog contains DMP-OBD-24 (no smoke-sensor) and DMP-FSD-24 (combination fire/smoke). No exact match.',
      missing: [],
      recommend: 'DMP-FSD-24 satisfies the smoke detection requirement but is fire-rated (overspec). Confirm with customer that combination FSD is acceptable, or escalate to Product to evaluate a new SKU.',
      haltedAt: 'Config Agent', haltedAge: '12h ago',
      customer: 'Allegro Theatres',
      project: 'Lobby damper / actuator package',
    },
    'Q-2245': {
      kind: 'config_invalid',
      title: 'Spec asks N+1 redundancy, BOM only covers N',
      detail: 'Trinity\'s spec packet requires N+1 redundancy on the CRAC array. Current 8-unit BOM covers the N load but the +1 spare is missing. Pricing Agent paused pending decision.',
      missing: [],
      recommend: 'Either add a 9th CRAC-30-DX unit (+$64,200, margin holds at 30.8%) or push back on the spec — many customers accept N-redundancy with a service SLA. Recommend the former for healthcare-adjacent buyers.',
      haltedAt: 'Config Agent', haltedAge: '5h ago',
      customer: 'Trinity Data Centers',
      project: 'Pod 4 CRAC units (8) — N+1 redundancy',
    },
  };

  // ----- AUDIT TRAIL -----
  // Full decision log per quote: every agent action + human approval with timestamp, actor, confidence, and what data was used.
  const AUDIT = {
    'Q-2247': [
      { ts: '2026-06-01 12:55:14', actor: 'Intake Agent',   actorKind: 'agent', conf: 96, action: 'Extracted 8 requirements from RFQ email + PDF.', data: 'email_id=em_8821 · pdf=lincoln-hs-vent.pdf (6 pp, 418 KB) · OCR confidence 0.98' },
      { ts: '2026-06-01 12:55:48', actor: 'Config Agent',   actorKind: 'agent', conf: 88, action: 'Built 7-line BOM from rule set ERU v4.2.', data: 'rules=v4.2 (rev 2026-04-30) · compat_matrix=1,184 pairs · 1 flag raised (R-118)' },
      { ts: '2026-06-01 12:56:02', actor: 'Config Agent',   actorKind: 'agent', conf: 88, action: 'Raised flag R-118 — hot-gas reheat ↔ FLT-MERV13-H incompatibility.', data: 'rule_id=R-118 · severity=hard · proposed_sub=FLT-MERV13-HX' },
      { ts: '2026-06-01 13:02:30', actor: 'R. Roberts',     actorKind: 'human', conf: null, action: 'Reviewed flag R-118 and approved substitution.', data: 'decision=approve_sub · alternatives_considered=[override-waive, FLT-MERV14-HX, FLT-HEPA-HX]' },
      { ts: '2026-06-01 13:02:48', actor: 'Pricing Agent',  actorKind: 'agent', conf: 91, action: 'Applied price book v2026.05 + volume tier 2 (qty 4).', data: 'price_book=v2026.05 · tier=2 · margin=31.4% · floor=28.0% (pass)' },
      { ts: '2026-06-01 13:03:11', actor: 'Capacity Agent', actorKind: 'agent', conf: 84, action: 'Selected Tulsa OK; pinned VFD-EC-PLENUM (46d long-lead).', data: 'plants_considered=3 · long_leads=1 · ship=2026-08-11 · vs_requested=−1d' },
      { ts: '2026-06-01 13:03:30', actor: 'Quote Writer',   actorKind: 'agent', conf: 99, action: 'Drafted Q-2247 rev 1 + customer email to D. Larson.', data: 'template=engineered-rooftop-v3 · pdf_pages=4 · validity=30d · terms=Net 30' },
    ],
    'Q-2236': [
      { ts: '2026-06-01 14:18:02', actor: 'Pipeline',      actorKind: 'agent', conf: 92, action: 'Built initial 9-line BOM for competitive bid.', data: 'rfq_id=Westgate-T4-MUA · 2 alts evaluated' },
      { ts: '2026-06-01 14:30:11', actor: 'Pricing Agent', actorKind: 'agent', conf: 87, action: 'List-price margin 22.4% — applied -1.9% competitive discount allowance.', data: 'tier=competitive · margin_before=22.4% · margin_after=24.1% · floor=28.0% (fail by 3.9pp)' },
      { ts: '2026-06-01 14:30:24', actor: 'Pricing Agent', actorKind: 'agent', conf: 87, action: 'Margin below floor — routing to approval chain.', data: 'routing_value=312400 · tier_resolved=cfo (>$250K) · skipped=[sales_mgr, vp]' },
      { ts: '2026-06-01 15:42:00', actor: 'R. Roberts',    actorKind: 'human', conf: null, action: 'Submitted CFO approval request with justification.', data: 'requested_approver=E. Brennan · justification_chars=287 · attached_deals=4' },
    ],
  };

  // Default audit when no specific record exists
  const DEFAULT_AUDIT = [
    { ts: '—', actor: 'Pipeline', actorKind: 'agent', conf: 90, action: 'Built BOM and quoted per standard rules.', data: 'No detailed audit captured for this quote.' },
  ];

  // ----- AUTOMATION RULES (default thresholds) -----
  const AUTOMATION_RULES = {
    autoMarginPct: 30.0,         // auto-finalize if margin >= this
    autoMaxValue: 100000,        // ... AND deal value < this
    reviewMarginPct: 28.0,       // route to human review if margin >= floor
    floorPct: 28.0,              // below this → escalation
    autoSendEnabled: true,
    notifyChannel: 'in-app',     // 'in-app' | 'email' | 'slack'
    weekendApprovals: false,
  };

  // detailed timeline per quote
  const QUOTE_TIMELINES = {
    'Q-2247': [
      { who: 'Intake Agent',  when: '47m ago', what: 'Parsed 8 requirements from RFQ email + PDF (schedule M-501).', kind: 'done' },
      { who: 'Config Agent',  when: '46m ago', what: 'Validated 7 BOM lines. 1 flag raised: hot-gas reheat ↔ MERV 13 filter housing.', kind: 'flag' },
      { who: 'Pricing Agent', when: '45m ago', what: 'Applied price book v2026.05 + volume tier 2 (qty 4).', kind: 'done' },
      { who: 'Capacity Agent',when: '44m ago', what: 'Selected Tulsa OK; pinned long-lead VFD-EC-PLENUM (46d). Ship 2026-08-11.', kind: 'handoff' },
      { who: 'Quote Writer',  when: '43m ago', what: 'Drafted quote Q-2247 rev 1 + customer email to D. Larson.', kind: 'done' },
    ],
    'Q-2246': [
      { who: 'Intake Agent',  when: '3h ago',  what: 'Parsed AHU schedule from Mercy Regional spec packet (12 pages).', kind: 'done' },
      { who: 'Config Agent',  when: '3h ago',  what: 'Validated 11 BOM lines. No flags.', kind: 'done' },
      { who: 'Pricing Agent', when: '3h ago',  what: 'Applied healthcare GPO contract pricing (HG-2026-Q2).', kind: 'done' },
      { who: 'Capacity Agent',when: '3h ago',  what: 'Selected Schofield WI. Ship 2026-09-04.', kind: 'done' },
      { who: 'R. Roberts',    when: '2h ago',  what: 'Reviewed margin (29.1%) and approved send.', kind: 'handoff' },
      { who: 'Quote Writer',  when: '2h ago',  what: 'Sent quote Q-2246 to facilities@mercyregional.org.', kind: 'done' },
    ],
    'Q-2245': [
      { who: 'M. Cho',        when: '5h ago',  what: 'Imported CRAC schedule from Trinity engineering portal.', kind: 'handoff' },
      { who: 'Config Agent',  when: '5h ago',  what: 'Flagged redundancy mismatch — spec asks N+1, BOM only covers N. Awaiting decision.', kind: 'flag' },
      { who: 'Pricing Agent', when: '4h ago',  what: 'Held pricing pending config resolution.', kind: 'handoff' },
    ],
    'Q-2244': [
      { who: 'Intake Agent',  when: '8h ago',  what: 'Parsed hood schedule + kitchen layout from PDF (4 pages).', kind: 'done' },
      { who: 'Config Agent',  when: '8h ago',  what: '5 BOM lines validated. No flags.', kind: 'done' },
      { who: 'Pricing Agent', when: '8h ago',  what: 'Applied list pricing. Margin 33.8%.', kind: 'done' },
      { who: 'Capacity Agent',when: '8h ago',  what: 'Tulsa OK, ship 2026-07-22.', kind: 'done' },
      { who: 'Quote Writer',  when: '7h ago',  what: 'Sent quote Q-2244 to estimating@coliseumfood.com.', kind: 'done' },
    ],
    'Q-2243': [
      { who: 'Intake Agent',  when: '1d ago',  what: 'Parsed MUA schedule from Apex Logistics email.', kind: 'done' },
      { who: 'Config Agent',  when: '1d ago',  what: '6 BOM lines validated.', kind: 'done' },
      { who: 'Pricing Agent', when: '1d ago',  what: 'Applied repeat-customer discount (-2.5%).', kind: 'done' },
      { who: 'Capacity Agent',when: '1d ago',  what: 'Reynosa MX, ship 2026-08-19.', kind: 'done' },
      { who: 'Quote Writer',  when: '1d ago',  what: 'Sent quote Q-2243.', kind: 'done' },
      { who: 'Customer',      when: '4h ago',  what: 'PO received — moved to Won.', kind: 'done' },
    ],
  };

  // ----- GLOBAL ACTIVITY LOG -----
  const ACTIVITY = [
    { rel: 'just now',  who: 'Quote Writer',   q: 'Q-2247', kind: 'done',    what: 'Drafted quote and customer email for <code>Q-2247</code>.' },
    { rel: '1m ago',    who: 'Capacity Agent', q: 'Q-2247', kind: 'handoff', what: 'Pinned long-lead <code>VFD-EC-PLENUM</code> (46d). Earliest ship <code>2026-08-11</code>.' },
    { rel: '2m ago',    who: 'Pricing Agent',  q: 'Q-2247', kind: 'done',    what: 'Applied volume tier 2 (qty 4). Margin <code>31.4%</code>, above 28.0% floor.' },
    { rel: '3m ago',    who: 'Config Agent',   q: 'Q-2247', kind: 'flag',    what: 'Flagged incompatibility: hot-gas reheat ↔ <code>FLT-MERV13-H</code>. Proposed <code>FLT-MERV13-HX</code>.' },
    { rel: '4m ago',    who: 'Intake Agent',   q: 'Q-2247', kind: 'done',    what: 'Extracted 8 requirements from RFQ email and 6-page spec PDF.' },
    { rel: '12m ago',   who: 'Config Agent',   q: 'Q-2231', kind: 'flag',    what: 'Flagged damper / actuator incompatibility on <code>DMP-OBD-24</code>.' },
    { rel: '38m ago',   who: 'Quote Writer',   q: 'Q-2244', kind: 'done',    what: 'Sent <code>Q-2244</code> Coliseum Foodservice — stadium kitchen exhaust.' },
    { rel: '1h ago',    who: 'Pricing Agent',  q: 'Q-2246', kind: 'done',    what: 'Applied healthcare GPO contract (<code>HG-2026-Q2</code>) to Mercy Regional AHU quote.' },
    { rel: '2h ago',    who: 'R. Roberts',     q: 'Q-2246', kind: 'handoff', what: 'Approved <code>Q-2246</code> for send after margin review.' },
    { rel: '3h ago',    who: 'Capacity Agent', q: 'Q-2246', kind: 'done',    what: 'Selected Schofield WI for AHU-1 / AHU-2 build. Ship 2026-09-04.' },
    { rel: '4h ago',    who: 'Customer',       q: 'Q-2243', kind: 'done',    what: 'PO received from Apex Logistics — quote moved to <b>Won</b>.' },
    { rel: '5h ago',    who: 'Config Agent',   q: 'Q-2245', kind: 'flag',    what: 'Trinity Data Centers: spec asks N+1 redundancy, BOM only N. Held for review.' },
    { rel: '8h ago',    who: 'Intake Agent',   q: 'Q-2244', kind: 'done',    what: 'Parsed Coliseum kitchen hood schedule (4-page PDF).' },
    { rel: '1d ago',    who: 'Quote Writer',   q: 'Q-2243', kind: 'done',    what: 'Sent <code>Q-2243</code> to Apex Logistics.' },
    { rel: '2d ago',    who: 'Pricing Agent',  q: 'Q-2241', kind: 'done',    what: 'Northstar Brewing — applied beverage-vertical tier. Margin <code>34.7%</code>.' },
    { rel: '4d ago',    who: 'Capacity Agent', q: 'Q-2238', kind: 'done',    what: 'Vista Auto Group paint booth MUA — Tulsa OK, ship 2026-07-30.' },
  ];

  // ----- PRODUCT CATALOG -----
  const FAMILIES = [
    {
      id: 'eru', name: 'Energy Recovery Units', count: 14,
      products: [
        {
          pn: 'ERU-6000', name: 'Rooftop Energy Recovery Unit · 6,000 CFM',
          base: 42800,
          airflow: '6,000 CFM',
          power: '460V / 3φ / 60Hz',
          options: [
            { k: 'Reheat',          v: 'Hot-gas / Electric / None' },
            { k: 'Wheel',           v: 'Enthalpy / Sensible' },
            { k: 'Filter housing',  v: 'MERV 8 / 13 / 13-HX / 14' },
            { k: 'Bypass dampers',  v: 'Standard / Smoke-rated' },
            { k: 'Cabinet',         v: 'Galvanized / Stainless 304' },
            { k: 'Outdoor curb',    v: 'Standard / Seismic Z3 / Z4' },
          ],
          rules: [
            { kind: 'hard', text: 'Hot-gas reheat <b>requires</b> filter housing rated to 145°F (MERV13-HX, MERV14).' },
            { kind: 'hard', text: 'Stainless 304 cabinet <b>required</b> for coastal install (<code>SHIP_TO ∈ coastal_zip</code>).' },
            { kind: 'soft', text: 'Enthalpy wheel <b>recommended</b> when ambient design dewpoint > 60°F.' },
            { kind: 'hard', text: 'Smoke-rated bypass dampers required for life-safety occupancies (<code>HEALTHCARE</code>, <code>EDUCATION_K12</code>).' },
          ],
        },
        {
          pn: 'ERU-9000', name: 'Rooftop Energy Recovery Unit · 9,000 CFM',
          base: 61400,
          airflow: '9,000 CFM',
          power: '460V / 3φ / 60Hz',
          options: [
            { k: 'Reheat',          v: 'Hot-gas / Electric / None' },
            { k: 'Wheel',           v: 'Enthalpy / Sensible' },
            { k: 'Filter housing',  v: 'MERV 8 / 13 / 13-HX / 14' },
            { k: 'Outdoor curb',    v: 'Standard / Seismic Z3 / Z4' },
          ],
          rules: [
            { kind: 'hard', text: 'Hot-gas reheat <b>requires</b> filter housing rated to 145°F.' },
            { kind: 'soft', text: 'For >7,500 CFM, plenum fan array <b>recommended</b> over forward-curved.' },
          ],
        },
      ],
    },
    {
      id: 'mua', name: 'Make-Up Air', count: 9,
      products: [
        {
          pn: 'MUA-8000-DG', name: 'Direct-Gas Make-Up Air Unit · 8,000 CFM',
          base: 38900, airflow: '8,000 CFM', power: 'Nat. gas, 800 MBH',
          options: [
            { k: 'Burner',          v: 'Direct-fired / Indirect-fired' },
            { k: 'Discharge',       v: 'Down / Side / Curb' },
            { k: 'Cooling',         v: 'None / DX coil / Evap' },
          ],
          rules: [
            { kind: 'hard', text: 'Direct-fired burners <b>not permitted</b> for residential occupancy (<code>OCCUPANCY = RESIDENTIAL</code>).' },
            { kind: 'soft', text: 'For paint-booth applications, <b>recommend</b> stainless burner shroud.' },
          ],
        },
      ],
    },
    {
      id: 'fan', name: 'Plenum Fan Arrays', count: 11,
      products: [
        {
          pn: 'VFD-EC-PLENUM', name: 'EC Plenum Fan Array w/ VFD',
          base: 11600, airflow: '6,000–18,000 CFM', power: '460V / 3φ',
          options: [
            { k: 'Array size',      v: '2-fan / 3-fan / 4-fan' },
            { k: 'Motor',           v: 'EC / PMSM' },
            { k: 'Inlet cone',      v: 'Stamped / Spun' },
            { k: 'Acoustic',        v: 'Standard / Low-noise' },
          ],
          rules: [
            { kind: 'soft', text: 'Low-noise package <b>recommended</b> for occupancy &lt; 35 dBA NC.' },
            { kind: 'hard', text: '4-fan array <b>requires</b> dual-VFD wiring kit (<code>VFD-DK-2</code>).' },
          ],
        },
      ],
    },
    {
      id: 'ctrl', name: 'Controls', count: 8,
      products: [
        {
          pn: 'CTRL-BMS-N4', name: 'Controls Package · BACnet IP · Tridium N4',
          base: 6900, airflow: '—', power: '24VAC',
          options: [
            { k: 'Protocol',        v: 'BACnet IP / BACnet MS/TP / Modbus' },
            { k: 'Supervisor',      v: 'N4 / Onsite / Cloud relay' },
            { k: 'I/O points',      v: '24 / 48 / 96' },
            { k: 'Touchscreen',     v: '7" / 10"' },
          ],
          rules: [
            { kind: 'hard', text: 'N4 supervisor <b>requires</b> Ethernet drop within 50ft of unit.' },
            { kind: 'soft', text: 'For multi-unit jobs (qty &gt; 4), <b>recommend</b> 96-point I/O for headroom.' },
          ],
        },
      ],
    },
    {
      id: 'curb', name: 'Curbs', count: 6,
      products: [
        {
          pn: 'CURB-SEIS-Z3', name: 'Seismic Roof Curb · Zone 3',
          base: 4250, airflow: '—', power: '—',
          options: [
            { k: 'Height',          v: '14" / 18" / 24"' },
            { k: 'Material',        v: 'Galvanized / Stainless' },
            { k: 'Vibration iso.',  v: 'Standard / Spring' },
          ],
          rules: [
            { kind: 'hard', text: 'Zone 4 sites <b>require</b> <code>CURB-SEIS-Z4</code> — this curb not permitted.' },
            { kind: 'soft', text: 'Spring isolation <b>recommended</b> when curb height &gt; 18".' },
          ],
        },
      ],
    },
    {
      id: 'lvr', name: 'Louvers', count: 5,
      products: [
        {
          pn: 'LVR-DRN-HD', name: 'Drainable Storm Louver · Heavy-Duty',
          base: 1850, airflow: '—', power: '—',
          options: [
            { k: 'Blade depth',     v: '4" / 6" / 8"' },
            { k: 'Finish',          v: 'Mill / Kynar / Anodized' },
            { k: 'Bird screen',     v: '1/2" / 3/4"' },
          ],
          rules: [
            { kind: 'soft', text: '6" or 8" depth <b>recommended</b> in hurricane-zone regions.' },
          ],
        },
      ],
    },
  ];

  // ----- REPORTS DATA -----
  const REPORTS = {
    kpi: {
      cycleNow:    { v: 2.4, unit: 'hours', delta: '−85%', deltaKind: 'down', foot: 'vs. 1.5-day manual baseline' },
      winRate:     { v: 42.8, unit: '%',    delta: '+6.1pp', deltaKind: 'up', foot: 'rolling 12-week window' },
      avgMargin:   { v: 31.6, unit: '%',    delta: '+1.4pp', deltaKind: 'up', foot: 'against 28.0% floor' },
      floorBreach: { v: 14,   unit: '',     delta: '−27',    deltaKind: 'down', foot: 'caught before send (qtr-to-date)' },
      perRep:      { v: 38,   unit: 'quotes/wk', delta: '+22', deltaKind: 'up', foot: 'avg per sales engineer' },
    },
    // Cycle-time trend (weekly, hours), now vs baseline
    cycleSeries: {
      labels: ['Wk 14','Wk 15','Wk 16','Wk 17','Wk 18','Wk 19','Wk 20','Wk 21','Wk 22'],
      baseline: [11.8, 12.1, 11.6, 11.9, 12.2, 11.7, 12.0, 11.8, 12.1],
      now:      [ 8.4,  6.9,  5.2,  4.4,  3.6,  3.1,  2.8,  2.6,  2.4],
    },
    // Win rate trend (weekly, %)
    winSeries: {
      labels: ['Wk 14','Wk 15','Wk 16','Wk 17','Wk 18','Wk 19','Wk 20','Wk 21','Wk 22'],
      values: [ 36.5, 37.1, 38.4, 39.2, 40.1, 41.3, 41.8, 42.6, 42.8 ],
    },
    // Quotes per rep per week — bar chart
    repSeries: {
      labels: ['Roberts','Cho','Patel','Nguyen','Alvarez','Becker'],
      values: [ 42, 39, 38, 36, 35, 34 ],
    },
    // Margin distribution — histogram
    marginHist: {
      labels: ['<24%','24–27%','27–30%','30–33%','33–36%','36–39%','39%+'],
      values: [    2,      6,      14,      28,      24,      11,     4 ],
      floorIdx: 1,
    },
    // Margin floor breaches caught
    breachesSeries: {
      labels: ['Wk 14','Wk 15','Wk 16','Wk 17','Wk 18','Wk 19','Wk 20','Wk 21','Wk 22'],
      values: [   4,    3,     2,     2,     1,     2,     1,     2,     1 ],
    },
  };

  return { now, AGENTS, ACTIVE_QUOTE, AGENT_DRILL, OPEN_QUOTES, QUOTE_TIMELINES, ACTIVITY, FAMILIES, REPORTS,
           APPROVAL_RULES, APPROVALS, VERSIONS, EXCEPTIONS, AUDIT, DEFAULT_AUDIT, AUTOMATION_RULES };
})();
