/* Interconnection Watch — application script.
 * Data lives in the artifact's `db` store (collections: updates, emtMatrix,
 * milestones, digests, reviews, projects, meta). When the store isn't
 * available (page served outside claude.ai) documents come from the
 * snapshot in data.js and reviews/projects are kept in this browser. */
(function(){
  'use strict';

  /* ---------------- configuration ---------------- */
  const ENTITIES = [
    {code:'PJM',    name:'PJM Interconnection', region:'US', group:'iso'},
    {code:'MISO',   name:'MISO',                region:'US', group:'iso'},
    {code:'SPP',    name:'Southwest Power Pool',region:'US', group:'iso'},
    {code:'ERCOT',  name:'ERCOT',               region:'US', group:'iso'},
    {code:'CAISO',  name:'California ISO',      region:'US', group:'iso'},
    {code:'NYISO',  name:'New York ISO',        region:'US', group:'iso'},
    {code:'ISO-NE', name:'ISO New England',     region:'US', group:'iso'},
    {code:'IESO',   name:'IESO (Ontario)',      region:'CA', group:'ca'},
    {code:'AESO',   name:'AESO (Alberta)',      region:'CA', group:'ca'},
    {code:'HQ',     name:'Hydro-Québec',        region:'CA', group:'ca'},
    {code:'BCH',    name:'BC Hydro',            region:'CA', group:'ca'},
    {code:'SASK', name:'SaskPower', region:'CA', group:'ca'},
    {code:'MBH', name:'Manitoba Hydro', region:'CA', group:'ca'},
    {code:'NBP', name:'NB Power', region:'CA', group:'ca'},
    {code:'NSPI', name:'Nova Scotia Power', region:'CA', group:'ca'},
    {code:'SOCO',   name:'Southern Company',    region:'US', group:'util'},
    {code:'TVA',    name:'TVA', region:'US', group:'util'},
    {code:'APS',    name:'Arizona Public Service', region:'US', group:'util'},
    {code:'BPA',    name:'Bonneville Power (BPA)', region:'US', group:'util'},
    {code:'NVE',    name:'NV Energy',           region:'US', group:'util'},
    {code:'PAC', name:'PacifiCorp', region:'US', group:'util'},
    {code:'IPC', name:'Idaho Power', region:'US', group:'util'},
    {code:'PSE', name:'Puget Sound Energy', region:'US', group:'util'},
    {code:'PGN', name:'Portland General Electric', region:'US', group:'util'},
    {code:'SRP', name:'Salt River Project', region:'US', group:'util'},
    {code:'TEP', name:'Tucson Electric Power', region:'US', group:'util'},
    {code:'EPE', name:'El Paso Electric', region:'US', group:'util'},
    {code:'WAPA', name:'WAPA (Western Area Power)', region:'US', group:'util'},
    {code:'LGEKU', name:'LG&E and KU', region:'US', group:'util'},
    {code:'SCPSA', name:'Santee Cooper', region:'US', group:'util'},
    {code:'NERC',   name:'NERC',                region:'NA', group:'rel'},
    {code:'WECC',   name:'WECC',                region:'NA', group:'rel'},
    {code:'FERC',   name:'FERC',                region:'US', group:'rel'},
    {code:'PGE',    name:'PG&E',                region:'US', group:'to', parents:['CAISO']},
    {code:'SCE',    name:'Southern California Edison', region:'US', group:'to', parents:['CAISO']},
    {code:'SDGE',   name:'SDG&E',               region:'US', group:'to', parents:['CAISO']},
    {code:'DOM',    name:'Dominion Energy',     region:'US', group:'to', parents:['PJM']},
    {code:'EXELON', name:'Exelon (ComEd, PECO, BGE, Pepco, DPL, ACE)', region:'US', group:'to', parents:['PJM']},
    {code:'FE',     name:'FirstEnergy',         region:'US', group:'to', parents:['PJM']},
    {code:'PPL',    name:'PPL Electric',        region:'US', group:'to', parents:['PJM']},
    {code:'AEP',    name:'AEP',                 region:'US', group:'to', parents:['PJM','SPP','ERCOT']},
    {code:'DUKE',   name:'Duke Energy',         region:'US', group:'to', parents:['MISO','PJM']},
    {code:'ENTERGY',name:'Entergy',             region:'US', group:'to', parents:['MISO']},
    {code:'AMEREN', name:'Ameren',              region:'US', group:'to', parents:['MISO']},
    {code:'XCEL',   name:'Xcel Energy',         region:'US', group:'to', parents:['MISO','SPP']},
    {code:'EVERGY', name:'Evergy',              region:'US', group:'to', parents:['SPP']},
    {code:'ONCOR',  name:'Oncor',               region:'US', group:'to', parents:['ERCOT']},
    {code:'LCRA',   name:'LCRA TSC',            region:'US', group:'to', parents:['ERCOT']},
    {code:'NGRID',  name:'National Grid',       region:'US', group:'to', parents:['NYISO','ISO-NE']},
    {code:'CONED',  name:'Con Edison',          region:'US', group:'to', parents:['NYISO']},
    {code:'EVERSOURCE', name:'Eversource',      region:'US', group:'to', parents:['ISO-NE']},
    {code:'CNP', name:'CenterPoint Energy', region:'US', group:'to', parents:['ERCOT']},
    {code:'CLECO', name:'Cleco', region:'US', group:'to', parents:['MISO']},
    {code:'MIDAM', name:'MidAmerican Energy', region:'US', group:'to', parents:['MISO']},
    {code:'ATC', name:'American Transmission Co.', region:'US', group:'to', parents:['MISO']},
    {code:'ITC', name:'ITC Holdings', region:'US', group:'to', parents:['MISO','SPP']},
    {code:'HONI', name:'Hydro One', region:'CA', group:'to', parents:['IESO']},
    {code:'ALTALINK', name:'AltaLink', region:'CA', group:'to', parents:['AESO']},
    {code:'ATCO', name:'ATCO Electric', region:'CA', group:'to', parents:['AESO']},
  ];
  const GROUPS = [
    {key:'iso', label:'US grid operators'},
    {key:'ca',  label:'Canadian operators'},
    {key:'util',label:'Non-RTO utilities'},
    {key:'rel', label:'Regulators & reliability bodies'},
    {key:'to',  label:'Transmission owners'},
  ];
  const ENTITY = Object.fromEntries(ENTITIES.map(e => [e.code, e]));
  const OPERATORS = ENTITIES.filter(e => e.group === 'iso' || e.group === 'ca' || e.group === 'util');
  const TOS = ENTITIES.filter(e => e.group === 'to');
  const WESTERN = new Set(['CAISO','AESO','BCH','PGE','SCE','SDGE','APS','BPA','NVE','PAC','IPC','PSE','PGN','SRP','TEP','EPE','WAPA','ALTALINK','ATCO']);
  const REGION_LABEL = {US:'US', CA:'Canada', NA:'N. America'};
  const STATUS = {
    none:{label:'Not reviewed', cls:'s-none'},
    new:{label:'New', cls:'s-new'},
    reviewed:{label:'Reviewed', cls:'s-reviewed'},
    action:{label:'Action needed', cls:'s-action'},
  };
  const IBR_TECH = new Set(['Solar PV','Wind','Battery storage','Hybrid (solar + storage)','HVDC / FACTS','Large load']);
  const LIVE_URL = 'https://claude.ai/artifact/ATpyMFcT1je9XRz4A6p6w9';
  // What an OASIS node (OATI webSmartOASIS or an RTO's own OASIS) publishes, and what the weekly check watches for.
  const OASIS_CATALOG = [
    {key:'oatt',      label:'OATT and tariff revisions',               basis:'18 CFR Part 37; eTariff',               watch:'New tariff filings and revised attachments (LGIP/SGIP, Attachment K/M), with effective dates'},
    {key:'bp',        label:'Business practices',                      basis:'NAESB WEQ-001; Order 676',              watch:'New or revised business practices and their advance-notice posting periods'},
    {key:'atc',       label:'ATC / AFC and TTC',                        basis:'18 CFR 37.6; MOD-001',                  watch:'Posted path and flowgate values, CBM and TRM changes'},
    {key:'atcid',     label:'ATC methodology (ATCID)',                  basis:'Order 890; MOD-001-2',                  watch:'Revised ATC implementation documents and calculation changes'},
    {key:'tsr',       label:'Transmission service requests and reservations', basis:'18 CFR 37.6; WEQ-001/-013 (Order 676-K)', watch:'Queue status, redirects, rollover rights, consolidation, preemption/ROFR audit trail (WEQ v004 from 2026-08-27)'},
    {key:'curtail',   label:'Curtailments and interruptions',          basis:'18 CFR 37.6; WEQ-001',                  watch:'Curtailment and TLR postings and their explanations'},
    {key:'outage',    label:'Transmission outages',                    basis:'18 CFR 37.6',                           watch:'Planned and forced outages that change ATC'},
    {key:'aar',       label:'Line ratings and rating methodology',      basis:'Order 881 (AAR)',                       watch:'Ambient-adjusted and seasonal ratings, rating methodologies and exceptions'},
    {key:'sis',       label:'Transmission service study metrics',       basis:'Order 890 (OATT §19.9)',                watch:'Quarterly system impact / facilities study completion metrics and late-study notices'},
    {key:'giq',       label:'Generator interconnection queue and study reports', basis:'Orders 2003 / 2023 (LGIP)',   watch:'Queue entries, cluster study reports, restudies and withdrawals'},
    {key:'gimetrics', label:'Interconnection study metrics',            basis:'Order 845 (LGIP §3.5)',                 watch:'Quarterly study-timeliness postings and penalty triggers'},
    {key:'heatmap',   label:'Interconnection information (heatmap)',    basis:'Order 2023',                            watch:'Available-capacity heatmap and its update cadence'},
    {key:'planning',  label:'Transmission planning (Attachment K, local plans)', basis:'Orders 890 / 1000 / 1920',     watch:'Planning meeting materials, local plans and models posted for stakeholders'},
    {key:'soc',       label:'Standards of Conduct',                    basis:'18 CFR Part 358',                       watch:'Implementation procedures, transmission-function employees, affiliate postings'},
    {key:'ancillary', label:'Ancillary services and rates',            basis:'18 CFR 37.6; OATT Schedules 1–6',        watch:'Rate and offering changes'},
    {key:'nits',      label:'NITS and network resource designations',  basis:'NAESB WEQ-002 / -013',                  watch:'Designation and undesignation postings, NITS queries'},
    {key:'redispatch',label:'Conditional firm and planning redispatch',basis:'Order 890',                             watch:'Redispatch offers and conditional-firm postings'},
    {key:'waiver',    label:'Discounts, waivers and notices',          basis:'18 CFR 37.6; Part 358',                  watch:'Discount postings, waivers and deviations'},
  ];
  const OASIS_LABEL = Object.fromEntries(OASIS_CATALOG.map(c => [c.key, c.label]));
  const LOAD_RE = /large[- ]load|computational load|data[- ]cent|\bLCLs?\b|\bHILLs?\b|load interconnection|co-located load|\bLARS\b|batch zero/i;
  const OASIS_RE = /\bOASIS\b|business practice|standards of conduct|\bATC\b|\bATCID\b|line ratings/i;
  const isLoadDoc = d => d.category === 'Load Interconnection' || LOAD_RE.test(d.title || '');
  const isOasisDoc = d => d.category === 'OASIS Posting' || OASIS_RE.test(d.title || '');
  const TOPICS = [{key:'load', label:'Large-load / load application', test:isLoadDoc}, {key:'oasis', label:'OASIS postings', test:isOasisDoc}];

  /* ---------------- state ---------------- */
  const S = {
    docs:[], matrix:[], loads:[], oasis:[], milestones:[], digests:[], reviews:{}, projects:[], meta:null,
    view:'feed', region:'ALL', entity:null, cats:new Set(), topics:new Set(), q:'', sort:'effective', status:'ALL', recentOnly:false,
    matrixMode:'glance', loadsMode:'glance', oasisPost:'', upDays:180, upEntity:'',
    emtFind:'', loadsFind:'', oasisFind:'',
    density:'full', feedLimit:40, feedKey:'', sourceFind:'', groupsClosed:new Set(),
    live:false, fallback:false, local:null, canWrite:false, meId:null, weekly:null,
    db:null, user:null, downloads:null,
    openReview:new Set(), openHist:new Set(), drafts:{}, ownerHits:{},
    editingProject:null, confirmDelete:null, names:{}, openProj:new Set(),
  };

  /* ---------------- helpers ---------------- */
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
  const known = d => !!d && d !== 'unknown';
  const pad = n => String(n).padStart(2,'0');
  const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
  const fmtDate = d => known(d) ? d : 'undated';
  function toDate(s){
    if(!known(s)) return null;
    const m = String(s).match(/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
    if(!m) return null;
    return new Date(+m[1], (m[2] ? +m[2] : 1) - 1, m[3] ? +m[3] : 1);
  }
  // 'day', 'month' or 'year': how precise a YYYY / YYYY-MM / YYYY-MM-DD date is
  function precisionOf(s){
    const m = known(s) && String(s).match(/^\d{4}(-\d{2})?(-\d{2})?/);
    return !m ? null : m[2] ? 'day' : m[1] ? 'month' : 'year';
  }
  function endOf(s){
    const d = toDate(s), p = precisionOf(s); if(!d) return null;
    if(p === 'month') return new Date(d.getFullYear(), d.getMonth() + 1, 0);
    if(p === 'year') return new Date(d.getFullYear(), 11, 31);
    return d;
  }
  // days to the start of the date's period; 0 while today falls inside a month/year;
  // negative days since the end of the period once it has passed
  function daysUntil(s){
    const d = toDate(s); if(!d) return null;
    const t = toDate(todayStr()), e = endOf(s);
    if(t < d) return Math.round((d - t) / 86400000);
    if(t > e) return Math.round((e - t) / 86400000);
    return 0;
  }
  // countdown label that doesn't claim more precision than the date has
  function whenLabel(s){
    const n = daysUntil(s), p = precisionOf(s);
    if(n == null) return '';
    if(p === 'day') return inLabel(n);
    const d = toDate(s), t = new Date();
    const unit = p === 'month' ? 'month' : 'year';
    if(n === 0) return 'this ' + unit;
    const k = p === 'month' ? (d.getFullYear() - t.getFullYear()) * 12 + d.getMonth() - t.getMonth() : d.getFullYear() - t.getFullYear();
    if(k === 1) return 'next ' + unit;
    if(k === -1) return 'last ' + unit;
    return k > 0 ? `in ${k} ${unit}s` : `${-k} ${unit}s ago`;
  }
  function inLabel(n){
    if(n == null) return '';
    if(n === 0) return 'today';
    if(n === 1) return 'tomorrow';
    if(n > 0) return n < 60 ? `in ${n} days` : `in ${Math.round(n/30.4)} months`;
    const a = -n; return a < 60 ? `${a} days ago` : `${Math.round(a/30.4)} months ago`;
  }
  // the date a document applies from: its effective date, else its publication date ('' when it has neither)
  const docDate = d => known(d.effectiveDate) ? String(d.effectiveDate) : known(d.date) ? String(d.date) : '';
  // newest first, undated last (an empty string would otherwise sort as the oldest, and 'unknown' as the newest)
  const byDocDateDesc = (a, b) => { const x = docDate(a), y = docDate(b); return !x - !y || y.localeCompare(x); };
  // "Recent": published, revised or taking effect within the trailing 12 months (or later). Worked out from the
  // dates so it ages out on its own; the stored isRecentChange flag is used only for a document with no dates at all.
  function isRecent(d){
    const dates = [d.date, d.effectiveDate].concat((Array.isArray(d.revisions) ? d.revisions : []).map(r => r && r.date)).filter(known);
    const n = dates.map(daysUntil).filter(v => v != null);
    return n.length ? n.some(v => v >= -365) : !!d.isRecentChange;
  }
  const monthLabel = s =>{ const d = toDate(s); return d ? d.toLocaleString('en-US', {month:'long', year:'numeric'}) : 'Undated'; };
  const entityName = c => ENTITY[c] ? ENTITY[c].name : c;
  function catClass(cat){
    if(cat === 'EMT Guideline') return 'cat-emt';
    if(cat === 'Interconnection Procedure') return 'cat-proc';
    if(cat === 'Study Guideline') return 'cat-study';
    if(cat === 'Reliability Standard') return 'cat-std';
    if(cat === 'Load Interconnection') return 'cat-load';
    if(cat === 'OASIS Posting') return 'cat-oasis';
    return 'cat-other';
  }
  let toastTimer = null;
  function toast(msg){
    const t = $('toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  }
  function reviewOf(id){ return S.reviews[id] || null; }
  function statusOf(id){ const r = reviewOf(id); return r && STATUS[r.status] ? r.status : 'none'; }

  /* ---------------- derived data ---------------- */
  function upcomingItems(){
    const items = [];
    S.milestones.forEach(m => items.push({kind:'milestone', id:m.id, entity:m.entity, date:m.date, label:m.label, detail:m.detail, url:m.url, lowConfidence:m.confidence === 'low'}));
    S.docs.forEach(d => {
      const n = daysUntil(d.effectiveDate);
      if(n != null && n >= -30) items.push({kind:'effective', id:'eff-'+d.id, docId:d.id, entity:d.entity, date:d.effectiveDate, label:'Takes effect: ' + (d.title || ''), detail:d.effectiveNote || d.summary, url:d.url, lowConfidence:!!d.lowConfidence});
    });
    return items.filter(i => daysUntil(i.date) != null).sort((a,b) => String(a.date).localeCompare(String(b.date)));
  }
  function counts(){
    const up = upcomingItems().filter(i => { const n = daysUntil(i.date); return n >= 0 && n <= 90; }).length;
    const action = Object.values(S.reviews).filter(r => r && r.status === 'action').length;
    return {up, action};
  }

  /* ---------------- top-level render ---------------- */
  let raf = 0, feedDeferred = false;
  function scheduleRender(){ if(raf) return; raf = requestAnimationFrame(() => { raf = 0; renderAll(); }); }
  function renderAll(){
    renderMeta(); renderStats(); renderTabs(); renderStatusOptions();
    if(S.view === 'feed'){
      const ae = document.activeElement;
      if(ae && $('feedList').contains(ae) && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)){ feedDeferred = true; }
      else { renderRail(); renderFeed(); }
    }
    if(S.view === 'emt') renderMatrix();
    if(S.view === 'loads') renderLoads();
    if(S.view === 'oasis') renderOasis();
    if(S.view === 'upcoming') renderUpcoming();
    if(S.view === 'projects') renderProjects();
    if(S.view === 'digest') renderDigest();
    resolveNames();
  }

  function renderMeta(){
    const m = S.meta;
    $('runVal').textContent = m && m.lastRun ? m.lastRun : 'not yet run';
    // the check runs weekly, so a last run more than 9 days old means at least one run was missed
    const age = m && m.lastRun ? daysUntil(m.lastRun) : null;
    const stale = age == null || age < -9, w = S.weekly;
    $('runChip').classList.toggle('stale', stale);
    // the GitHub check's own problems show on the chip rather than in a page-wide notice
    $('runChip').classList.toggle('partial', !stale && !!(w && w.problem));
    $('runChip').title = age != null && age < -9 ? 'The weekly check has not run for over a week.'
      : w && w.problem ? `The last check was incomplete. ${w.problem}`
      : w ? `Documents come from the snapshot bundled with this site plus the weekly GitHub check${w.added ? ` (${w.added} new)` : ''}.` : '';
    $('nextVal').textContent = m && m.nextRun && daysUntil(m.nextRun) >= 0 ? m.nextRun : 'Mondays, IST';
  }
  // "Assigned to me" needs a signed-in viewer; without one (e.g. a static host) it would always show nothing
  function renderStatusOptions(){
    const mine = $('statusSel').querySelector('option[value="mine"]'); if(!mine) return;
    mine.hidden = mine.disabled = !S.meId;
    if(!S.meId && S.status === 'mine'){ S.status = 'ALL'; $('statusSel').value = 'ALL'; }
  }
  function renderStats(){
    const c = counts();
    $('statSources').textContent = ENTITIES.length;
    $('statTotal').textContent = S.docs.length;
    $('statNew').textContent = S.docs.filter(isRecent).length;
    $('statEmt').textContent = S.docs.filter(d => d.category === 'EMT Guideline').length;
    $('statLoad').textContent = S.docs.filter(isLoadDoc).length;
    $('statSoon').textContent = c.up;
    $('statAction').textContent = c.action;
  }
  function renderTabs(){
    $('cFeed').textContent = S.docs.length;
    $('cEmt').textContent = S.matrix.length;
    $('cLoads').textContent = S.loads.length;
    $('cOasis').textContent = S.oasis.length;
    $('cUp').textContent = upcomingItems().filter(i => daysUntil(i.date) >= 0).length;
    $('cProj').textContent = S.projects.length;
    $('cDig').textContent = S.digests.length;
    document.querySelectorAll('#tabs a').forEach(a => a.setAttribute('aria-current', a.dataset.view === S.view ? 'page' : 'false'));
    document.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== S.view; });
  }

  /* ---------------- feed ---------------- */
  function renderRail(){
    const cnt = {}, emt = {};
    S.docs.forEach(d => { cnt[d.entity] = (cnt[d.entity] || 0) + 1; if(d.category === 'EMT Guideline') emt[d.entity] = true; });
    const visible = ENTITIES.filter(e => S.region === 'ALL' || e.region === S.region);
    const f = S.sourceFind.trim().toLowerCase();
    const match = e => !f || e.name.toLowerCase().includes(f) || e.code.toLowerCase().includes(f);
    let html = '';
    GROUPS.forEach(g => {
      const rows = visible.filter(e => e.group === g.key && (match(e) || S.entity === e.code));
      if(!rows.length) return;
      const open = f || !S.groupsClosed.has(g.key) || rows.some(e => e.code === S.entity);
      html += `<details class="group" data-group="${esc(g.key)}" ${open ? 'open' : ''}><summary>${esc(g.label)} <span class="gcount">${rows.length}</span></summary><div class="entity-list">` + rows.map(e => `
        <button type="button" class="entity-row ${S.entity === e.code ? 'active' : ''}" data-entity="${esc(e.code)}" aria-pressed="${S.entity === e.code}" title="${esc(e.name)}">
          <span class="name">${esc(e.name)}</span>
          <span class="meta">${emt[e.code] ? '<span class="emt-dot" title="Has an EMT guideline">EMT</span>' : ''}<span class="count">${cnt[e.code] || 0}</span></span>
        </button>`).join('') + '</div></details>';
    });
    if(!html) html = '<div class="muted" style="font-size:12px;padding:8px">No source matches.</div>';
    $('entityList').innerHTML = html;

    $('topicList').innerHTML = TOPICS.map(t => `
      <label class="cat-check" for="topic-${t.key}"><input type="checkbox" id="topic-${t.key}" data-topic="${t.key}" ${S.topics.has(t.key) ? 'checked' : ''}> ${esc(t.label)} <span class="count">${S.docs.filter(t.test).length}</span></label>`).join('');
    const order = ['EMT Guideline','Interconnection Procedure','Load Interconnection','Study Guideline','Reliability Standard','Tariff Filing','Regulatory Filing','OASIS Posting','Other'];
    const cats = Array.from(new Set(S.docs.map(d => d.category).filter(Boolean)))
      .sort((a,b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99) || a.localeCompare(b));
    $('catList').innerHTML = cats.length ? cats.map((c,i) => `
      <label class="cat-check" for="cat-${i}"><input type="checkbox" id="cat-${i}" data-cat="${esc(c)}" ${S.cats.has(c) ? 'checked' : ''}> ${esc(c)}</label>`).join('')
      : '<div class="muted" style="font-size:12px">No categories yet</div>';
  }

  /* ---------------- feed filters: chips, clearing, address bar ---------------- */
  // every active feed filter, with a key clearFilter() understands
  function activeFilters(){
    const f = [];
    if(S.recentOnly) f.push({k:'recent', label:'Changed in 12 mo'});
    if(S.region !== 'ALL') f.push({k:'region', label:REGION_LABEL[S.region] || S.region});
    if(S.entity) f.push({k:'entity', label:entityName(S.entity)});
    S.topics.forEach(t => { const T = TOPICS.find(x => x.key === t); f.push({k:'topic:' + t, label:T ? T.label : t}); });
    S.cats.forEach(c => f.push({k:'cat:' + c, label:c}));
    if(S.status !== 'ALL'){ const o = $('statusSel').querySelector(`option[value="${S.status}"]`); f.push({k:'status', label:o ? o.textContent : S.status}); }
    if(S.q.trim()) f.push({k:'q', label:`“${S.q.trim()}”`});
    return f;
  }
  function clearFilter(k){
    if(k === 'recent') S.recentOnly = false;
    else if(k === 'region') S.region = 'ALL';
    else if(k === 'entity') S.entity = null;
    else if(k === 'status') S.status = 'ALL';
    else if(k === 'q'){ S.q = ''; clearTimeout(qTimer); }
    else if(k.startsWith('topic:')) S.topics.delete(k.slice(6));
    else if(k.startsWith('cat:')) S.cats.delete(k.slice(4));
  }
  function clearAllFilters(){
    S.recentOnly = false; S.region = 'ALL'; S.entity = null; S.cats.clear(); S.topics.clear(); S.status = 'ALL'; S.q = ''; clearTimeout(qTimer);
  }
  // put the controls in step with S after filters change from elsewhere (chips, counters, the address bar)
  function syncFeedControls(){
    document.querySelectorAll('#regionSeg button').forEach(x => x.classList.toggle('active', x.dataset.region === S.region));
    if($('q').value !== S.q) $('q').value = S.q;
    $('sortSel').value = S.sort; $('statusSel').value = S.status;
  }
  function refreshFeed(){ syncFeedControls(); renderRail(); renderFeed(); }
  // the feed's filters live in the address bar (#feed?source=PJM&q=…), so a reload or a shared link keeps them
  const SORTS = ['effective','published','added','entity'], STATUSES = ['unreviewed','new','reviewed','action','mine','broken'];
  function feedHash(){
    const p = new URLSearchParams();
    if(S.recentOnly) p.set('recent', '1');
    if(S.region !== 'ALL') p.set('region', S.region);
    if(S.entity) p.set('source', S.entity);
    if(S.topics.size) p.set('topic', [...S.topics].join('|'));
    if(S.cats.size) p.set('cat', [...S.cats].join('|'));
    if(S.status !== 'ALL') p.set('status', S.status);
    if(S.sort !== 'effective') p.set('sort', S.sort);
    if(S.q.trim()) p.set('q', S.q.trim());
    const qs = p.toString();
    return '#feed' + (qs ? '?' + qs : '');
  }
  function syncUrl(){
    if(S.view !== 'feed') return;
    const h = feedHash();
    if(location.hash !== h){ try{ history.replaceState(history.state, '', h); }catch(e){} }
  }
  function applyFeedParams(qs){
    const p = new URLSearchParams(qs);
    clearAllFilters();
    const r = p.get('region'); if(['US','CA','NA'].includes(r)) S.region = r;
    const s = p.get('source'); if(s && ENTITY[s]) S.entity = s;
    (p.get('topic') || '').split('|').filter(t => TOPICS.some(x => x.key === t)).forEach(t => S.topics.add(t));
    (p.get('cat') || '').split('|').filter(Boolean).forEach(c => S.cats.add(c));
    S.q = p.get('q') || '';
    S.sort = SORTS.includes(p.get('sort')) ? p.get('sort') : 'effective';
    S.status = STATUSES.includes(p.get('status')) ? p.get('status') : 'ALL';
    S.recentOnly = p.get('recent') === '1';
  }
  // "#feed?source=PJM" → ['feed', 'source=PJM']
  function splitHash(h){ h = String(h || '').replace(/^#/, ''); const i = h.indexOf('?'); return i < 0 ? [h, null] : [h.slice(0, i), h.slice(i + 1)]; }
  function goView(v){ if(splitHash(location.hash)[0] === v) setView(v); else location.hash = v; }
  function renderStatPress(){
    const press = (k, on) => { const b = document.querySelector(`.stats [data-stat="${k}"]`); if(b) b.setAttribute('aria-pressed', String(!!on && S.view === 'feed')); };
    press('recent', S.recentOnly);
    press('emt', S.cats.size === 1 && S.cats.has('EMT Guideline'));
    press('load', S.topics.size === 1 && S.topics.has('load'));
    press('action', S.status === 'action');
  }
  function updateFilterSummary(){
    const n = activeFilters().length;
    const el = $('filterSummary'); if(el) el.textContent = n ? `· ${n} active` : '· none';
  }
  function filteredDocs(){
    const q = S.q.trim().toLowerCase();
    let docs = S.docs.filter(d => {
      if(S.region !== 'ALL' && (ENTITY[d.entity] ? ENTITY[d.entity].region : d.region) !== S.region) return false;
      if(S.entity && d.entity !== S.entity) return false;
      if(S.cats.size && !S.cats.has(d.category)) return false;
      if(S.recentOnly && !isRecent(d)) return false;
      if(S.topics.size && !TOPICS.some(t => S.topics.has(t.key) && t.test(d))) return false;
      const st = statusOf(d.id);
      if(S.status === 'unreviewed' && st !== 'none') return false;
      if(['new','reviewed','action'].includes(S.status) && st !== S.status) return false;
      if(S.status === 'mine'){ const r = reviewOf(d.id); if(!r || !S.meId || r.ownerId !== S.meId) return false; }
      if(S.status === 'broken' && !(d.linkStatus === 'broken' || d.linkStatus === 'moved')) return false;
      if(q){
        const r = reviewOf(d.id);
        const hay = [d.title, d.summary, d.entity, entityName(d.entity), d.category, d.effectiveNote, (d.steps || []).join(' '), r && r.notes].join(' ').toLowerCase();
        if(!q.split(/\s+/).every(t => hay.includes(t))) return false;
      }
      return true;
    });
    const eff = d => known(d.effectiveDate) ? d.effectiveDate : known(d.date) ? d.date : (d.detectedAt || '0000');
    const pub = d => known(d.date) ? d.date : '0000';
    const keyFn = {effective:eff, published:pub, added:d => (d.detectedAt || '0000') + eff(d)}[S.sort];
    if(S.sort === 'entity') docs.sort((a,b) => entityName(a.entity).localeCompare(entityName(b.entity)) || eff(b).localeCompare(eff(a)));
    else docs.sort((a,b) => String(keyFn(b)).localeCompare(String(keyFn(a))));
    return docs;
  }

  function linkHtml(d){
    if(d.linkStatus === 'ok') return `<span class="link-ok">Link OK</span>`;
    if(d.linkStatus === 'broken') return `<span class="link-bad">Link broken</span>`;
    if(d.linkStatus === 'moved') return `<span class="link-moved">Link moved</span>`;
    return safeUrl(d.url) ? `<span class="muted">Link not yet checked</span>` : `<span class="muted">No public link</span>`;
  }

  function reviewPanel(d){
    const r = reviewOf(d.id) || {};
    const dr = S.drafts[d.id] || {};
    const status = dr.status != null ? dr.status : (r.status || 'none');
    const ownerId = dr.ownerId !== undefined ? dr.ownerId : (r.ownerId || null);
    const notes = dr.notes != null ? dr.notes : (r.notes || '');
    const hits = S.ownerHits[d.id] || [];
    const dis = S.canWrite ? '' : 'disabled';
    return `
      <div class="review" data-review="${esc(d.id)}">
        <div class="row">
          <label for="st-${esc(d.id)}">Status</label>
          <select class="select" id="st-${esc(d.id)}" data-field="status" data-id="${esc(d.id)}" ${dis}>
            ${Object.entries(STATUS).map(([k,v]) => `<option value="${k}" ${k === status ? 'selected' : ''}>${esc(v.label)}</option>`).join('')}
          </select>
          ${S.user || ownerId ? `<label>Owner</label>
          <span>${ownerId ? `<b data-uid="${esc(ownerId)}">${esc(S.names[ownerId] || 'Someone')}</b>` : '<span class="muted">Unassigned</span>'}</span>` : ''}
          ${S.meId ? `<button type="button" class="btn ghost" data-act="assign-me" data-id="${esc(d.id)}" ${dis}>Assign to me</button>` : ''}
          ${ownerId ? `<button type="button" class="btn ghost" data-act="clear-owner" data-id="${esc(d.id)}" ${dis}>Clear</button>` : ''}
        </div>
        ${S.user ? `<div class="row">
          <label class="sr-only" for="os-${esc(d.id)}">Find a colleague</label>
          <input class="input" style="max-width:260px" id="os-${esc(d.id)}" data-owner-search="${esc(d.id)}" placeholder="Assign to a colleague…" ${dis}>
          <div class="hits">${hits.map(h => `<button type="button" data-act="pick-owner" data-id="${esc(d.id)}" data-uid="${esc(h.id)}">${esc(h.name)}</button>`).join('')}</div>
        </div>` : ''}
        <div class="field">
          <label for="nt-${esc(d.id)}">Notes</label>
          <textarea class="textarea" id="nt-${esc(d.id)}" data-field="notes" data-id="${esc(d.id)}" maxlength="4000" placeholder="What changed for us, who needs to know, follow-ups…" ${dis}>${esc(notes)}</textarea>
        </div>
        <div class="row">
          <button type="button" class="btn primary" data-act="save-review" data-id="${esc(d.id)}" ${dis}>Save review</button>
          <button type="button" class="btn ghost" data-act="toggle-review" data-id="${esc(d.id)}">Close</button>
          ${r.updatedAt ? `<span class="who">Last saved ${esc(String(r.updatedAt).slice(0,10))}${r.updatedBy ? ` by <span data-uid="${esc(r.updatedBy)}">${esc(S.names[r.updatedBy] || 'someone')}</span>` : ''}</span>` : ''}
          ${S.canWrite ? '' : '<span class="who">Read-only: you can view reviews but not change them.</span>'}
        </div>
      </div>`;
  }

  function cardHtml(d){
    const isNew = isRecent(d), isEmt = d.category === 'EMT Guideline';
    const url = safeUrl(d.url), title = esc(d.title || 'Untitled document');
    const steps = Array.isArray(d.steps) ? d.steps.filter(Boolean) : [];
    const revs = Array.isArray(d.revisions) ? d.revisions.filter(r => r && (r.rev || r.note)) : [];
    const hasEff = known(d.effectiveDate);
    const st = statusOf(d.id), r = reviewOf(d.id);
    const effN = daysUntil(d.effectiveDate);
    return `
      <article class="card ${isNew ? 'is-new' : ''} ${isEmt ? 'is-emt' : ''}" data-doc="${esc(d.id)}">
        <div class="card-top">
          <span class="tag entity" title="${esc(entityName(d.entity))}">${esc(d.entity || '—')}</span>
          <span class="tag region">${esc(REGION_LABEL[(ENTITY[d.entity] || {}).region || d.region] || d.region || '')}</span>
          ${d.category ? `<span class="tag ${catClass(d.category)}">${esc(d.category)}</span>` : ''}
          ${isLoadDoc(d) && d.category !== 'Load Interconnection' ? '<span class="tag cat-load">Large load</span>' : ''}
          ${isNew ? '<span class="tag new">Recent</span>' : ''}
          ${d.lowConfidence ? '<span class="tag unconf">Date unconfirmed</span>' : ''}
          <span class="right"><span class="pill ${STATUS[st].cls}">${esc(STATUS[st].label)}</span></span>
        </div>
        <h3>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${title}</a>` : title}</h3>
        ${d.summary ? `<p>${esc(d.summary)}</p>` : ''}
        ${steps.length ? `<ol class="steps" aria-label="Procedure stages">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}
        <div class="dates">
          <div class="d eff ${hasEff ? '' : 'none'}"><span class="k">Effective</span><span class="v">${hasEff ? esc(d.effectiveDate) : ('effectiveDate' in d ? 'not stated by source' : 'not yet captured')}</span>${effN != null && effN > 0 ? `<span class="pill warn">${esc(whenLabel(d.effectiveDate))}</span>` : ''}</div>
          <div class="d"><span class="k">Published</span><span class="v">${esc(fmtDate(d.date))}</span></div>
          ${d.detectedAt ? `<div class="d"><span class="k">Added</span><span class="v">${esc(d.detectedAt)}</span></div>` : ''}
          <div class="d"><span class="k">Verified</span><span class="v">${esc(d.lastVerified || d.detectedAt || '—')}</span> ${linkHtml(d)}</div>
          ${d.effectiveNote ? `<div class="eff-note">${esc(d.effectiveNote)}</div>` : ''}
        </div>
        ${revs.length ? `<details class="hist" data-hist="${esc(d.id)}" ${S.openHist.has(d.id) ? 'open' : ''}>
          <summary>Revision history (${revs.length})</summary>
          <ol>${revs.map(v => `<li><span class="r">${esc(v.rev || '—')}</span><span class="rd">${esc(fmtDate(v.date))}</span>${v.note ? `<span class="rn">${esc(v.note)}</span>` : ''}</li>`).join('')}</ol>
        </details>` : ''}
        <div class="card-foot">
          <button type="button" class="btn" data-act="toggle-review" data-id="${esc(d.id)}" aria-expanded="${S.openReview.has(d.id)}" ${S.live ? '' : 'disabled title="Open the live dashboard to review"'}>${S.openReview.has(d.id) ? 'Hide review' : (r ? 'Edit review' : 'Review')}</button>
          ${r && r.ownerId ? `<span class="owner">Owner <b data-uid="${esc(r.ownerId)}">${esc(S.names[r.ownerId] || 'Someone')}</b></span>` : ''}
          ${r && r.notes && !S.openReview.has(d.id) ? `<span class="owner" title="${esc(r.notes)}">Has notes</span>` : ''}
        </div>
        ${S.openReview.has(d.id) && S.live ? reviewPanel(d) : ''}
      </article>`;
  }

  function renderFeed(){
    feedDeferred = false;
    updateFilterSummary(); renderStatPress(); syncUrl();
    const docs = filteredDocs();
    const af = activeFilters();
    $('activeFilters').hidden = !af.length;
    $('activeFilters').innerHTML = af.map(x => `<button type="button" class="fchip" data-clear="${esc(x.k)}" aria-label="Remove filter: ${esc(x.label)}">${esc(x.label)}<span class="x" aria-hidden="true">×</span></button>`).join('')
      + (af.length > 1 ? '<button type="button" class="linkish" data-clear="all">Clear all</button>' : '');
    $('resultLine').textContent = `Showing ${docs.length} of ${S.docs.length} documents`;
    const feed = $('feedList');
    if(!docs.length){
      feed.innerHTML = S.docs.length
        ? `<div class="empty">Nothing matches these filters.<br><button type="button" class="btn" data-act="clear-filters">Clear filters</button></div>`
        : '<div class="empty">Documents appear here once the first check has run.</div>';
      return;
    }
    // reset paging whenever the filters change; long lists render in pages so the page stays fast to scroll
    const key = JSON.stringify([S.region, S.entity, [...S.cats], [...S.topics], S.q, S.sort, S.status, S.recentOnly]);
    if(key !== S.feedKey){ S.feedKey = key; S.feedLimit = 40; }
    const recent = docs.filter(isRecent), base = docs.filter(d => !isRecent(d));
    let left = S.feedLimit, html = '';
    const take = list => { const n = Math.max(0, Math.min(list.length, left)); left -= n; return list.slice(0, n); };
    const r = take(recent), b = take(base);
    if(recent.length) html += `<div class="section-head"><h2>Recent regulatory activity</h2><span class="badge">${recent.length}</span><div class="rule"></div></div><div class="cards">${r.map(cardHtml).join('')}</div>`;
    if(b.length) html += `<div class="section-head"><h2>${recent.length ? 'Established baseline' : 'Tracked guidance'}</h2><span class="badge">${base.length}</span><div class="rule"></div></div><div class="cards">${b.map(cardHtml).join('')}</div>`;
    const hidden = docs.length - r.length - b.length;
    if(hidden > 0) html += `<div class="more-row"><button type="button" class="btn" data-act="feed-more">Show ${Math.min(40, hidden)} more</button><button type="button" class="btn ghost" data-act="feed-all">Show all ${docs.length}</button><span class="muted" style="align-self:center;font-size:12px">${hidden} not shown</span></div>`;
    feed.innerHTML = html;
    feed.classList.toggle('compact', S.density === 'compact');
  }

  /* ---------------- EMT matrix ---------------- */
  function classify(text, kind){
    const t = String(text || '').trim();
    if(!t || /^not specified/i.test(t)) return {label:'Not specified', cls:'na'};
    if(kind === 'ieee'){
      if(/^(not adopted|no\b)/i.test(t)) return {label:'Not adopted', cls:'bad'};
      if(/^(partial|pending|proposed|phase i\b|in progress)/i.test(t)) return {label:'Partial / pending', cls:'warn'};
      if(/^(adopted|yes)/i.test(t)) return {label:'Adopted', cls:'good'};
      return {label:'See detail', cls:'na'};
    }
    if(/^yes/i.test(t)) return {label:'Yes', cls:'good'};
    if(/^partial/i.test(t)) return {label:'Partial', cls:'warn'};
    if(/^no\b/i.test(t)) return {label:'No', cls:'bad'};
    return {label:'See detail', cls:'na'};
  }
  // text up to the first ';' or '. ' that is not inside brackets
  const firstClause = t => {
    const s = String(t || ''); let depth = 0, end = s.length;
    for(let i = 0; i < s.length; i++){
      const ch = s[i];
      if(ch === '(' || ch === '[') depth++;
      else if((ch === ')' || ch === ']') && depth) depth--;
      else if(!depth && (ch === ';' || (ch === '.' && s[i+1] === ' '))){ end = i; break; }
    }
    const c = s.slice(0, end);
    return c.length > 140 ? c.slice(0,137) + '…' : c;
  };
  // text filter for the comparison tables: matches code, name, group label or any cell text
  function rowMatch(r, q){
    q = String(q || '').trim().toLowerCase(); if(!q) return true;
    const e = ENTITY[r.entity] || {}; const g = GROUPS.find(x => x.key === e.group) || {};
    const hay = [r.entity, e.name, g.label, (e.parents || []).join(' ')].concat(Object.values(r).filter(v => typeof v === 'string')).join(' ').toLowerCase();
    return q.split(/\s+/).every(t => hay.includes(t));
  }
  function sortedMatrix(){
    const order = ENTITIES.map(e => e.code);
    return S.matrix.slice().sort((a,b) => (order.indexOf(a.entity) + 1 || 99) - (order.indexOf(b.entity) + 1 || 99));
  }
  function renderMatrix(){
    const rows = sortedMatrix().filter(r => rowMatch(r, S.emtFind));
    document.querySelectorAll('#matrixMode button').forEach(b => b.classList.toggle('active', b.dataset.mode === S.matrixMode));
    if(!rows.length){ $('matrix').innerHTML = `<div class="empty">${S.matrix.length ? 'No row matches the filter.' : 'The EMT comparison fills in after the first check.'}</div>`; return; }
    const docLink = r => safeUrl(r.primaryUrl) ? `<a href="${esc(r.primaryUrl)}" target="_blank" rel="noopener">${esc(r.primaryDoc || 'Source')}</a>` : esc(r.primaryDoc || '—');
    const rowHead = r => `<th scope="row">${esc(r.entity)}<span class="sub">${esc(entityName(r.entity))}</span></th>`;
    let html;
    if(S.matrixMode === 'glance'){
      html = `<table class="matrix"><thead><tr><th scope="col">Operator</th><th scope="col">IEEE 2800</th><th scope="col">PSS/E benchmark</th><th scope="col">EMT tool</th><th scope="col">Model due</th><th scope="col">Governing document</th><th scope="col">Effective</th></tr></thead><tbody>` +
        rows.map(r => {
          const ie = classify(r.ieee2800, 'ieee'), ps = classify(r.psseBenchmark, 'yn');
          return `<tr class="${r.entity === 'NERC' ? 'baseline' : ''} ${r.confidence === 'low' ? 'lowconf' : ''}">${rowHead(r)}
            <td><span class="pill ${ie.cls}">${esc(ie.label)}</span></td>
            <td><span class="pill ${ps.cls}">${esc(ps.label)}</span></td>
            <td>${esc(firstClause(r.tool))}</td>
            <td>${esc(firstClause(r.whenDue))}</td>
            <td>${docLink(r)}${r.confidence === 'low' ? '<span class="cell-sub">Low confidence: needs manual review</span>' : ''}</td>
            <td class="mono">${esc(fmtDate(r.effectiveDate))}</td></tr>`;
        }).join('') + '</tbody></table>';
    } else {
      html = `<table class="matrix full"><thead><tr><th scope="col">Operator</th><th scope="col">EMT tool &amp; version</th><th scope="col">When the model is due</th><th scope="col">Applies to</th><th scope="col">Model tests</th><th scope="col">PSS/E benchmark</th><th scope="col">IEEE 2800</th><th scope="col">Ride-through standard</th><th scope="col">Governing document</th><th scope="col">Notes</th></tr></thead><tbody>` +
        rows.map(r => `<tr class="${r.entity === 'NERC' ? 'baseline' : ''}">${rowHead(r)}
          <td>${esc(r.tool)}</td><td>${esc(r.whenDue)}</td><td>${esc(r.applicability)}</td><td>${esc(r.tests)}</td>
          <td>${esc(r.psseBenchmark)}</td><td>${esc(r.ieee2800)}</td><td>${esc(r.rideThrough)}</td>
          <td class="narrow">${docLink(r)}<span class="cell-sub">Effective ${esc(fmtDate(r.effectiveDate))} · ${esc(r.confidence || '')} confidence</span></td>
          <td>${esc(r.notes)}</td></tr>`).join('') + '</tbody></table>';
    }
    $('matrix').innerHTML = `<div class="table-wrap">${html}</div>`;
    $('matrixLegend').innerHTML = `<span>NERC row (shaded) is the continent-wide baseline.</span><span>“Not specified” means the source document is silent, not that the requirement is absent.</span>${S.meta && S.meta.matrixUpdated ? `<span>Comparison last updated ${esc(S.meta.matrixUpdated)}.</span>` : ''}`;
  }

  /* ---------------- large-load comparison ---------------- */
  const LOAD_COLS = [
    ['threshold','Threshold / who it applies to'],['process','Application and study process'],['timeline','Timeline'],
    ['technical','Technical requirements (ride-through, ramp, telemetry)'],['modeling','Models (EMT / dynamic)'],
    ['commercial','Commercial terms (security, cost recovery)'],['status','Status'],
  ];
  const specified = t => !!t && !/^(not specified|n\/a)/i.test(String(t).trim());
  function sortedLoads(){
    const order = ENTITIES.map(e => e.code);
    const rank = r => { const e = ENTITY[r.entity]; const g = e ? GROUPS.findIndex(x => x.key === e.group) : 9; return g * 100 + (order.indexOf(r.entity) + 1 || 99); };
    return S.loads.slice().sort((a,b) => rank(a) - rank(b));
  }
  function renderLoads(){
    const rows = sortedLoads().filter(r => rowMatch(r, S.loadsFind));
    document.querySelectorAll('#loadsMode button').forEach(b => b.classList.toggle('active', b.dataset.mode === S.loadsMode));
    if(!rows.length){ $('loadsTable').innerHTML = `<div class="empty">${S.loads.length ? 'No row matches the filter.' : 'The large-load comparison fills in after the next check.'}</div>`; return; }
    const docLink = r => safeUrl(r.primaryUrl) ? `<a href="${esc(r.primaryUrl)}" target="_blank" rel="noopener">${esc(r.primaryDoc || 'Source')}</a>` : esc(r.primaryDoc || '—');
    const grp = r => { const e = ENTITY[r.entity]; return e && e.group === 'to' ? `TO · ${esc((e.parents || []).join(', '))}` : e && e.group === 'util' ? 'Non-RTO utility' : esc(entityName(r.entity)); };
    const rowHead = r => `<th scope="row">${esc(r.entity)}<span class="sub">${grp(r)}</span></th>`;
    const cell = (t, glance) => specified(t) ? esc(glance ? firstClause(t) : t) : `<span class="muted">${esc(t || 'Not specified')}</span>`;
    const cls = r => (r.entity === 'NERC' ? 'baseline' : (ENTITY[r.entity] && ENTITY[r.entity].group === 'to') ? 'to-row' : '') + (r.confidence === 'low' ? ' lowconf' : '');
    let html;
    if(S.loadsMode === 'glance'){
      html = `<table class="matrix"><thead><tr><th scope="col">Operator / utility</th><th scope="col">Threshold</th><th scope="col">Process</th><th scope="col">Technical</th><th scope="col">Models</th><th scope="col">Status</th><th scope="col">Governing document</th><th scope="col">Effective</th></tr></thead><tbody>` +
        rows.map(r => `<tr class="${cls(r)}">${rowHead(r)}<td>${cell(r.threshold, true)}</td><td>${cell(r.process, true)}</td><td>${cell(r.technical, true)}</td><td>${cell(r.modeling, true)}</td><td>${cell(r.status, true)}</td>
          <td>${docLink(r)}${r.confidence === 'low' ? '<span class="cell-sub">Low confidence: needs manual review</span>' : ''}</td><td class="mono">${esc(fmtDate(r.effectiveDate))}</td></tr>`).join('') + '</tbody></table>';
    } else {
      html = `<table class="matrix full"><thead><tr><th scope="col">Operator / utility</th>${LOAD_COLS.map(c => `<th scope="col">${esc(c[1])}</th>`).join('')}<th scope="col">Governing document</th><th scope="col">Notes</th></tr></thead><tbody>` +
        rows.map(r => `<tr class="${cls(r)}">${rowHead(r)}${LOAD_COLS.map(c => `<td>${cell(r[c[0]], false)}</td>`).join('')}
          <td class="narrow">${docLink(r)}<span class="cell-sub">Effective ${esc(fmtDate(r.effectiveDate))} · ${esc(r.confidence || '')} confidence</span></td><td>${esc(r.notes || '')}</td></tr>`).join('') + '</tbody></table>';
    }
    $('loadsTable').innerHTML = `<div class="table-wrap">${html}</div>`;
    const n = S.docs.filter(isLoadDoc).length;
    $('loadsLegend').innerHTML = `<span>NERC row (shaded) is the continent-wide baseline; transmission-owner rows are tinted.</span><span>Effective is the requested or actual date of the governing document; most RTO filings from Nov 2026 are pending FERC.</span><span><button type="button" class="linkish" data-act="topic-feed" data-topic="load">Open the ${n} large-load documents in the feed</button></span>${S.meta && S.meta.loadsUpdated ? `<span>Comparison last updated ${esc(S.meta.loadsUpdated)}.</span>` : ''}`;
  }

  /* ---------------- OASIS monitoring ---------------- */
  function withBundled(live, bundled){
    const have = new Set(live.map(r => r.id));
    return live.concat((bundled || []).filter(r => !have.has(r.id)));
  }
  function sortedOasis(){
    const order = ENTITIES.map(e => e.code);
    // providers tracked only on this tab (no feed entity) carry their own group and sort by name after the tracked ones
    const rank = r => { const e = ENTITY[r.entity]; const g = GROUPS.findIndex(x => x.key === (e ? e.group : r.group)); return (g < 0 ? 9 : g) * 100 + (order.indexOf(r.entity) + 1 || 99); };
    const name = r => r.name || entityName(r.entity);
    return S.oasis.slice().sort((a,b) => rank(a) - rank(b) || name(a).localeCompare(name(b)));
  }
  function renderOasis(){
    const rows = sortedOasis();
    const sel = $('oasisPost');
    if(sel.options.length <= 1){ sel.innerHTML = '<option value="">All posting types</option>' + OASIS_CATALOG.map(c => `<option value="${esc(c.key)}">${esc(c.label)}</option>`).join(''); sel.value = S.oasisPost; }
    const covers = (r, k) => Array.isArray(r.postings) && r.postings.includes(k);
    const oati = rows.filter(r => /OATI/i.test(r.platform || '')).length;
    $('oasisCatalog').innerHTML = `<div class="table-wrap short"><table class="matrix"><thead><tr><th scope="col">Posting type</th><th scope="col">Regulatory basis</th><th scope="col">What the weekly check watches for</th><th scope="col">Providers</th></tr></thead><tbody>` +
      OASIS_CATALOG.map(c => `<tr class="${S.oasisPost === c.key ? 'baseline' : ''}"><th scope="row">${esc(c.label)}</th><td>${esc(c.basis)}</td><td>${esc(c.watch)}</td><td class="mono"><button type="button" class="linkish" data-act="oasis-filter" data-key="${esc(c.key)}">${rows.filter(r => covers(r, c.key)).length}</button></td></tr>`).join('') + '</tbody></table></div>';
    const shown = rows.filter(r => (!S.oasisPost || covers(r, S.oasisPost)) && rowMatch(r, S.oasisFind));
    const link = r => safeUrl(r.url) ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">Open</a>` : '<span class="muted">—</span>';
    $('oasisProviders').innerHTML = !shown.length ? '<div class="empty">No provider posts this type.</div>' : `<div class="table-wrap"><table class="matrix full"><thead><tr><th scope="col">Provider</th><th scope="col">Platform</th><th scope="col">Node</th><th scope="col">Postings monitored</th><th scope="col">Notes</th><th scope="col">Link</th></tr></thead><tbody>` +
      shown.map(r => `<tr class="${/OATI/i.test(r.platform || '') ? 'oati-row' : ''} ${r.confidence === 'low' ? 'lowconf' : ''}"><th scope="row">${esc(r.entity)}<span class="sub">${esc(r.name || entityName(r.entity))}</span></th>
        <td>${esc(r.platform)}${r.confidence === 'low' ? '<span class="cell-sub">Not confirmed</span>' : ''}</td><td class="mono">${esc(r.node || '—')}</td>
        <td>${(r.postings || []).length ? `<div class="chips">${r.postings.map(k => `<span class="tag ${k === S.oasisPost ? 'cat-oasis' : 'region'}">${esc(OASIS_LABEL[k] || k)}</span>`).join('')}</div>` : '<span class="muted">None</span>'}</td>
        <td>${esc(r.notes || '')}</td><td>${link(r)}</td></tr>`).join('') + '</tbody></table></div>';
    const n = S.docs.filter(isOasisDoc).length;
    $('oasisLegend').innerHTML = `<span>${oati} of ${rows.length} providers run on OATI webSmartOASIS; RTO members post through their RTO's OASIS.</span><span>“Not confirmed” means the node or platform is inferred and needs a manual check.</span><span><button type="button" class="linkish" data-act="topic-feed" data-topic="oasis">Open the ${n} OASIS documents in the feed</button></span>${S.meta && S.meta.oasisUpdated ? `<span>Provider list last updated ${esc(S.meta.oasisUpdated)}.</span>` : ''}`;
  }

  /* ---------------- upcoming ---------------- */
  function renderUpcoming(){
    document.querySelectorAll('#upRange button').forEach(b => b.classList.toggle('active', +b.dataset.days === S.upDays));
    const sel = $('upEntity');
    if(sel.options.length <= 1){
      sel.innerHTML = '<option value="">All operators</option>' + GROUPS.map(g => `<optgroup label="${esc(g.label)}">${ENTITIES.filter(e => e.group === g.key).map(e => `<option value="${esc(e.code)}">${esc(e.name)}</option>`).join('')}</optgroup>`).join('');
      sel.value = S.upEntity;
    }
    const all = upcomingItems().filter(i => !S.upEntity || i.entity === S.upEntity);
    const future = all.filter(i => { const n = daysUntil(i.date); return n >= 0 && n <= S.upDays; });
    const past = all.filter(i => { const n = daysUntil(i.date); return n < 0 && n >= -30; });
    const box = $('upcomingList');
    if(!future.length && !past.length){ box.innerHTML = '<div class="empty">No dated requirements in this window. Try a longer range.</div>'; return; }
    const item = i => {
      const n = daysUntil(i.date), url = safeUrl(i.url);
      return `<div class="ms">
        <div class="when"><span class="d">${esc(i.date)}</span><span class="in ${n < 0 ? 'past' : n <= 30 && precisionOf(i.date) === 'day' ? 'soon' : ''}">${esc(whenLabel(i.date))}</span></div>
        <div class="what"><div class="tags"><span class="tag entity">${esc(i.entity)}</span>${i.kind === 'effective' ? '<span class="tag cat-proc">Effective date</span>' : '<span class="tag cat-other">Milestone</span>'}${i.lowConfidence ? '<span class="tag unconf">Date unconfirmed</span>' : ''}</div>
          <h4>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(i.label)}</a>` : esc(i.label)}</h4>
          ${i.detail ? `<p>${esc(i.detail)}</p>` : ''}</div></div>`;
    };
    const months = {};
    future.forEach(i => { const k = String(i.date).slice(0,7); (months[k] = months[k] || []).push(i); });
    let html = '<div class="timeline">' + Object.keys(months).sort().map(k => `<section class="month"><h3>${esc(monthLabel(k))}</h3><div class="ms-list">${months[k].map(item).join('')}</div></section>`).join('');
    if(past.length) html += `<section class="month"><h3>Passed in the last 30 days</h3><div class="ms-list">${past.map(item).join('')}</div></section>`;
    box.innerHTML = html + '</div>';
  }

  /* ---------------- projects ---------------- */
  function projectChecklist(p){
    const items = [];
    const m = S.matrix.find(r => r.entity === p.entity);
    const ibr = IBR_TECH.has(p.tech);
    const isLoad = p.tech === 'Large load';
    if(isLoad){
      // load application checklist from the large-load comparison (operator row, then TO row)
      [p.entity, p.to].filter(Boolean).forEach((code, i) => {
        const L = S.loads.find(r => r.entity === code); if(!L) return;
        const pre = i ? 'll-to-' : 'll-', src = `${code} · ${L.primaryDoc || 'large-load requirements'}`;
        if(specified(L.threshold)) items.push({key:pre+'threshold', t:`Confirm large-load applicability: ${firstClause(L.threshold)}`, src});
        if(specified(L.process)) items.push({key:pre+'process', t:`Apply through: ${firstClause(L.process)}`, src});
        if(specified(L.technical)) items.push({key:pre+'technical', t:`Meet technical requirements: ${firstClause(L.technical)}`, src});
        if(specified(L.modeling)) items.push({key:pre+'models', t:`Provide models: ${firstClause(L.modeling)}`, src});
        if(specified(L.commercial)) items.push({key:pre+'commercial', t:`Plan for commercial terms: ${firstClause(L.commercial)}`, src});
      });
      if(p.to) S.docs.filter(d => d.entity === p.to && d.category === 'Load Interconnection').forEach(d => items.push({key:'to-ll-'+d.id, t:`Review ${entityName(p.to)} large-load requirements`, src:d.title}));
      items.push({key:'nerc-clo', t:'Check NERC Computational Load Site registration (≥50 MW at ≥100 kV) and CLO-001/002/003-1', src:'NERC Project 2026-02 (pending FERC)'});
    }
    if(m && ibr && !isLoad){
      items.push({key:'emt-model', t:`Submit EMT model: ${firstClause(m.whenDue)}`, src:`${m.entity} · ${m.primaryDoc || 'EMT requirements'}`});
      if(m.tool && !/^not specified/i.test(m.tool)) items.push({key:'emt-tool', t:`Build in ${firstClause(m.tool)}`, src:`${m.entity} tool requirement`});
      if(m.tests && !/^not specified/i.test(m.tests)) items.push({key:'emt-tests', t:'Run the model quality tests', src:firstClause(m.tests)});
      if(/^(yes|partial)/i.test(m.psseBenchmark || '')) items.push({key:'psse', t:'Benchmark EMT model against the PSS/E model', src:firstClause(m.psseBenchmark)});
      if(/^(adopted|yes|partial|pending|proposed|phase)/i.test(m.ieee2800 || '')) items.push({key:'ieee2800', t:'Confirm IEEE 2800 performance requirements apply', src:firstClause(m.ieee2800)});
      if(m.rideThrough && !/^not specified/i.test(m.rideThrough)) items.push({key:'ride', t:`Ride-through: ${firstClause(m.rideThrough)}`, src:'Ride-through standard'});
    }
    if(p.to){
      const toEmt = ibr && !isLoad ? S.docs.filter(d => d.entity === p.to && d.category === 'EMT Guideline') : [];
      toEmt.forEach(d => items.push({key:'to-emt-'+d.id, t:`Meet ${entityName(p.to)} model requirements`, src:d.title}));
      const fir = S.docs.find(d => d.entity === p.to && d.category === 'Interconnection Procedure');
      if(fir) items.push({key:'to-fir', t:`Review ${entityName(p.to)} facility interconnection requirements`, src:fir.title});
    }
    if(ibr && p.tech !== 'Large load'){
      items.push({key:'mod026', t:'Plan model verification under NERC MOD-026-2', src:'NERC MOD-026-2'});
      items.push({key:'prc029', t:'Design to NERC PRC-029-1 ride-through', src:'NERC PRC-029-1'});
    }
    if(WESTERN.has(p.entity) || WESTERN.has(p.to)) items.push({key:'wecc', t:'Use WECC-approved dynamic models', src:'WECC Approved Dynamic Model Library'});
    return items;
  }
  /* Basis of design: the documents a project is designed against, newest first per category. */
  const BOD_CATS = ['Interconnection Procedure','EMT Guideline','Study Guideline','Load Interconnection','Tariff Filing','Reliability Standard'];
  function projectBasis(p){
    const isLoad = p.tech === 'Large load', ibr = IBR_TECH.has(p.tech);
    const want = d => {
      if(d.linkStatus === 'broken') return false;
      if(d.category === 'Load Interconnection' || isLoadDoc(d)) return isLoad;
      if(d.category === 'EMT Guideline') return ibr && !isLoad;
      return BOD_CATS.includes(d.category);
    };
    const pick = code => S.docs.filter(d => d.entity === code && want(d))
      .sort((a,b) => BOD_CATS.indexOf(a.category) - BOD_CATS.indexOf(b.category) || byDocDateDesc(a, b));
    const CAP = {'Interconnection Procedure':4, 'EMT Guideline':3, 'Study Guideline':2, 'Load Interconnection':3, 'Tariff Filing':2, 'Reliability Standard':1};
    const out = [];
    [p.entity, p.to].filter(Boolean).forEach(code => { const n = {}; pick(code).forEach(d => { n[d.category] = (n[d.category] || 0) + 1; if(n[d.category] <= CAP[d.category]) out.push(d); }); });
    const nerc = ibr && !isLoad ? ['PRC-029','MOD-026','PRC-024'] : isLoad ? ['CLO-00','Computational Load','Large Load'] : [];
    S.docs.filter(d => d.entity === 'NERC' && nerc.some(k => (d.title || '').includes(k))).slice(0, 3).forEach(d => out.push(d));
    return out.slice(0, 16);
  }
  /* Scoping questions: gaps and low-confidence items to raise with the operator or TO before design freeze. */
  function projectQuestions(p){
    const qs = [], isLoad = p.tech === 'Large load', ibr = IBR_TECH.has(p.tech);
    if(isLoad){
      [p.entity, p.to].filter(Boolean).forEach(code => {
        const L = S.loads.find(r => r.entity === code);
        if(!L){ qs.push({key:'q-noload-'+code, t:`Ask ${entityName(code)} which large-load application process, threshold and study timeline apply.`, why:'No large-load row tracked for this operator.'}); return; }
        LOAD_COLS.forEach(c => { if(!specified(L[c[0]])) qs.push({key:`q-ll-${code}-${c[0]}`, t:`Ask ${entityName(code)}: ${c[1].replace(/ \(.*\)$/, '').toLowerCase()}?`, why:'Not specified in tracked sources.'}); });
        if(L.confidence === 'low') qs.push({key:'q-ll-conf-'+code, t:`Confirm ${entityName(code)}'s large-load requirements with the utility directly.`, why:'Large-load row is low confidence.'});
      });
    }
    if(ibr && !isLoad){
      const m = S.matrix.find(r => r.entity === p.entity);
      if(!m) qs.push({key:'q-noemt', t:`Ask ${entityName(p.entity)} whether an EMT/PSCAD model is required, when it is due and which tests apply.`, why:'No EMT row tracked for this operator.'});
      else [['whenDue','When is the EMT model due'],['tool','Which EMT tool and version'],['tests','Which model quality tests'],['psseBenchmark','Is a PSS/E benchmark required'],['ieee2800','Does IEEE 2800 apply'],['rideThrough','Which ride-through standard applies']]
        .forEach(([f, label]) => { if(!m[f] || /^not specified/i.test(m[f])) qs.push({key:'q-emt-'+f, t:`Ask ${entityName(p.entity)}: ${label}?`, why:'Not specified in tracked sources.'}); });
      if(p.to && !S.docs.some(d => d.entity === p.to && d.category === 'EMT Guideline')) qs.push({key:'q-to-emt', t:`Ask ${entityName(p.to)} whether it has model requirements beyond ${p.entity}'s.`, why:'No TO model document tracked.'});
    }
    if(p.to && !S.docs.some(d => d.entity === p.to && d.category === 'Interconnection Procedure')) qs.push({key:'q-to-fir', t:`Request ${entityName(p.to)}'s facility interconnection requirements (current revision).`, why:'Not found publicly.'});
    projectBasis(p).filter(d => d.lowConfidence || !docDate(d))
      .forEach(d => qs.push({key:'q-rev-'+d.id, t:`Confirm the current revision and effective date of "${d.title}".`, why:d.lowConfidence ? 'Low confidence in tracked details.' : 'No date found on the document.'}));
    return qs;
  }
  function exportProject(p){
    const done = projField(p, 'checks'), bod = projField(p, 'bod'), ans = projField(p, 'answered');
    const rows = [];
    projectChecklist(p).forEach(c => rows.push({sec:'Requirement', item:c.t, src:c.src, status:done[c.key] ? 'Done' : 'Open', date:'', url:''}));
    projectBasis(p).forEach(d => rows.push({sec:'Basis of design', item:d.title, src:`${d.entity} · ${d.category}`, status:bod[d.id] ? 'Revision confirmed' : 'Not confirmed', date:docDate(d), url:safeUrl(d.url) || ''}));
    projectQuestions(p).forEach(q => rows.push({sec:'Scoping question', item:q.t, src:q.why, status:ans[q.key] ? 'Answered' : 'Open', date:'', url:''}));
    projectDates(p).forEach(i => rows.push({sec:'Date', item:i.label, src:i.entity, status:'', date:i.date, url:safeUrl(i.url) || ''}));
    const slug = String(p.name || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'project';
    saveFile(`${slug}-requirements-${todayStr()}.csv`, csv(rows, [['Section','sec'],['Item','item'],['Source / reason','src'],['Status','status'],['Date','date'],['Link','url']]));
  }
  function projectDates(p){
    const ents = new Set([p.entity, p.to, 'NERC', ENTITY[p.entity] && ENTITY[p.entity].region === 'US' ? 'FERC' : null].filter(Boolean));
    if(WESTERN.has(p.entity)) ents.add('WECC');
    return upcomingItems().filter(i => ents.has(i.entity) && daysUntil(i.date) >= 0 && daysUntil(i.date) <= 365).slice(0, 6);
  }
  function renderProjectSelects(){
    const e = $('p-entity'), t = $('p-to');
    if(e.options.length) return;
    e.innerHTML = OPERATORS.map(o => `<option value="${esc(o.code)}">${esc(o.name)}</option>`).join('');
    t.innerHTML = '<option value="">None / other</option>' + TOS.map(o => `<option value="${esc(o.code)}">${esc(o.name)}</option>`).join('');
  }
  function renderProjects(){
    renderProjectSelects();
    const formOk = S.live && S.canWrite;
    $('projForm').querySelectorAll('input,select,textarea,button').forEach(el => { if(el.id !== 'p-cancel') el.disabled = !formOk; });
    $('p-hint').textContent = !S.live ? 'Projects need the live dashboard.' : !S.canWrite ? 'You have view-only access, so you can see projects but not add them.' : 'Each project gets a checklist from its operator\'s EMT and ride-through requirements (or the large-load requirements), a basis-of-design document list, scoping questions built from gaps in tracked sources, and the dates that affect it. Export any project as a CSV.' + (S.local ? ' Projects are saved in this browser only.' : '');
    $('localBackup').hidden = !S.local;
    const box = $('projectList');
    if(!S.projects.length){
      box.innerHTML = S.fallback
        ? `<div class="empty">Projects can't be shown right now because the live data store couldn't be reached. They haven't been deleted. Reload the page to try again.</div>`
        : `<div class="empty">No projects yet. Add one on the right to get a requirements checklist and the dates that affect it.</div>`;
      return;
    }
    const list = S.projects.slice().sort((a,b) => String(a.name || '').localeCompare(String(b.name || '')));
    box.innerHTML = '<div class="cards">' + list.map(p => {
      const checks = projectChecklist(p), done = projField(p, 'checks');
      const noChecks = p.tech === 'Large load'
        ? 'No checklist items: the large-load comparison has no row for this operator yet.'
        : !IBR_TECH.has(p.tech)
        ? `No checklist items: the EMT and ride-through requirements tracked here apply to inverter-based resources, not ${esc(String(p.tech || 'these').toLowerCase())} projects.`
        : 'No checklist items: the EMT comparison has no row for this operator yet.';
      const nDone = checks.filter(c => done[c.key]).length;
      const pct = checks.length ? Math.round(nDone / checks.length * 100) : 0;
      const dates = projectDates(p);
      const docCount = code => S.docs.filter(d => d.entity === code).length;
      const feedBtn = code => `<button type="button" class="btn" data-act="proj-feed" data-pid="${esc(p.id)}" data-entity="${esc(code)}">Open ${docCount(code)} ${esc(code)} in feed</button>`;
      const dis = S.canWrite ? '' : 'disabled';
      return `<article class="proj" data-project="${esc(p.id)}">
        <div class="proj-head">
          <h3>${esc(p.name || 'Untitled project')}</h3>
          <div class="proj-meta">
            <span class="tag entity">${esc(p.entity)}</span>${p.to ? `<span class="tag region">${esc(entityName(p.to))}</span>` : ''}
            ${p.client ? `<span>${esc(p.client)}</span>` : ''}${p.mw ? `<span class="mono">${esc(p.mw)} MW</span>` : ''}<span>${esc(p.tech || '')}</span>
            ${p.cycle ? `<span>${esc(p.cycle)}</span>` : ''}${p.cod ? `<span>COD <span class="mono">${esc(p.cod)}</span></span>` : ''}
          </div>
        </div>
        <div class="proj-grid">
          <div>
            <div class="box-title">Requirements checklist · ${nDone}/${checks.length}</div>
            <div class="progress" aria-hidden="true"><span style="width:${pct}%"></span></div>
            <ul class="checklist" style="margin-top:10px">${checks.length ? checks.map(c => `
              <li class="${done[c.key] ? 'done' : ''}"><input type="checkbox" id="ck-${esc(p.id)}-${esc(c.key)}" data-check="${esc(c.key)}" data-pid="${esc(p.id)}" ${done[c.key] ? 'checked' : ''} ${dis}>
              <label for="ck-${esc(p.id)}-${esc(c.key)}"><span class="t">${esc(c.t)}</span><span class="src">${esc(c.src)}</span></label></li>`).join('') : `<li class="muted">${noChecks}</li>`}</ul>
          </div>
          <div>
            <div class="box-title">Dates in the next year</div>
            ${dates.length ? `<ul class="mini">${dates.map(i => `<li><span class="d">${esc(i.date)}</span><span>${esc(i.entity)} · ${esc(i.label)}</span></li>`).join('')}</ul>` : '<p class="muted" style="margin:0;font-size:12.5px">No dated requirements in the next year.</p>'}
            <div class="box-title" style="margin-top:12px">Documents</div>
            <div class="row" style="display:flex;gap:8px;flex-wrap:wrap">${feedBtn(p.entity)}${p.to ? feedBtn(p.to) : ''}</div>
          </div>
        </div>
        ${(() => {
          const basis = projectBasis(p), bod = projField(p, 'bod'), qs = projectQuestions(p), ans = projField(p, 'answered');
          const nB = basis.filter(d => bod[d.id]).length, nQ = qs.filter(q => ans[q.key]).length;
          const bodRows = basis.map(d => { const u = safeUrl(d.url); const dt = docDate(d) || '—';
            return `<li class="${bod[d.id] ? 'done' : ''}"><input type="checkbox" id="bd-${esc(p.id)}-${esc(d.id)}" data-bod="${esc(d.id)}" data-pid="${esc(p.id)}" ${bod[d.id] ? 'checked' : ''} ${dis} aria-label="Revision confirmed: ${esc(d.title)}">
              <span><span class="t">${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(d.title)}</a>` : esc(d.title)}</span>
              <span class="src">${esc(d.entity)} · ${esc(d.category)} · <span class="mono">${esc(dt)}</span>${d.lowConfidence ? ' · <span class="lowconf">low confidence</span>' : ''}</span></span></li>`; }).join('');
          const qRows = qs.map(q => `<li class="${ans[q.key] ? 'done' : ''}"><input type="checkbox" id="qa-${esc(p.id)}-${esc(q.key)}" data-ans="${esc(q.key)}" data-pid="${esc(p.id)}" ${ans[q.key] ? 'checked' : ''} ${dis}>
              <label for="qa-${esc(p.id)}-${esc(q.key)}"><span class="t">${esc(q.t)}</span><span class="src">${esc(q.why)}</span></label></li>`).join('');
          return `<details class="proj-more" ${S.openProj.has(p.id + ':bod') ? 'open' : ''} data-pmore="${esc(p.id)}:bod"><summary>Basis of design · ${nB}/${basis.length} revisions confirmed</summary>
              <p class="muted small">Tick each document once you have confirmed you are designing to its current revision.</p>
              <ul class="checklist bod">${bodRows || '<li class="muted">No design documents tracked for this operator yet.</li>'}</ul></details>
            <details class="proj-more" ${S.openProj.has(p.id + ':q') ? 'open' : ''} data-pmore="${esc(p.id)}:q"><summary>Scoping questions · ${qs.length - nQ} open</summary>
              <p class="muted small">Built from gaps and low-confidence items. Raise these at the scoping meeting; tick when answered.</p>
              <ul class="checklist">${qRows || '<li class="muted">No open questions from tracked sources.</li>'}</ul></details>`;
        })()}
        ${p.notes ? `<p class="muted" style="margin:0;font-size:12.5px;white-space:pre-wrap">${esc(p.notes)}</p>` : ''}
        <div class="card-foot">
          <button type="button" class="btn" data-act="proj-edit" data-pid="${esc(p.id)}" ${dis}>Edit</button>
          <button type="button" class="btn" data-act="proj-export" data-pid="${esc(p.id)}">Export requirements (CSV)</button>
          ${S.confirmDelete === p.id
            ? `<span class="confirm">Remove this project${S.local ? '' : ' for everyone'}? <button type="button" class="btn danger" data-act="proj-delete" data-pid="${esc(p.id)}">Remove</button><button type="button" class="btn ghost" data-act="proj-delete-cancel">Keep</button></span>`
            : `<button type="button" class="btn ghost danger" data-act="proj-delete-ask" data-pid="${esc(p.id)}" ${dis}>Remove</button>`}
          ${p.createdBy ? `<span class="owner">Added by <span data-uid="${esc(p.createdBy)}">${esc(S.names[p.createdBy] || 'someone')}</span></span>` : ''}
        </div>
      </article>`;
    }).join('') + '</div>';
  }

  /* ---------------- digest ---------------- */
  function renderDigest(){
    const m = S.meta || {};
    $('exportSnapshot').hidden = !(S.live && !S.local && !S.fallback);
    $('digestNote').textContent = S.local
      ? 'These digests come from the snapshot bundled with this site. The weekly GitHub check adds new documents to the feed but doesn\'t write digests.'
      : `The weekly check writes a digest here and emails it to the dashboard owner. ${m.schedule ? 'Schedule: ' + m.schedule + '.' : ''}`;
    const list = S.digests.slice().sort((a,b) => String(b.date || b.id).localeCompare(String(a.date || a.id)));
    if(!list.length){ $('digestList').innerHTML = '<div class="empty">The first digest appears after the next scheduled check.</div>'; return; }
    const li = x => { const u = safeUrl(x.url); const t = esc(x.title || x.label || ''); return `<li><span class="e">${esc(x.entity || '')}</span>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : t}${x.change ? ` <span class="muted">· ${esc(x.change)}</span>` : ''}${x.date ? ` <span class="muted mono">${esc(x.date)}</span>` : ''}</li>`; };
    $('digestList').innerHTML = list.map(d => `
      <article class="digest">
        <div class="proj-head"><h3>Week of ${esc(d.date || d.id)}</h3><span class="muted" style="font-size:12px">${esc((d.changes || []).length)} changes · ${esc((d.upcoming || []).length)} upcoming</span></div>
        ${d.summary ? `<p class="summary">${esc(d.summary)}</p>` : ''}
        ${(d.changes || []).length ? `<div><div class="box-title">What changed</div><ul>${d.changes.map(li).join('')}</ul></div>` : ''}
        ${(d.upcoming || []).length ? `<div><div class="box-title">Coming up</div><ul>${d.upcoming.map(li).join('')}</ul></div>` : ''}
        ${(d.linkIssues || []).length ? `<div><div class="box-title">Link problems</div><ul>${d.linkIssues.map(li).join('')}</ul></div>` : ''}
      </article>`).join('');
  }

  /* ---------------- names ---------------- */
  // Names are cached for the session; only ids not seen before are looked up.
  const namesPending = new Set();
  let namesRetryAt = 0;
  function applyNames(){
    document.querySelectorAll('[data-uid]').forEach(el => {
      if(el.tagName === 'BUTTON') return;
      const id = el.getAttribute('data-uid');
      if(id === S.meId) el.textContent = 'you';
      else if(S.names[id]) el.textContent = S.names[id];
    });
  }
  async function resolveNames(){
    if(!S.user) return;
    applyNames();
    const ids = Array.from(new Set(Array.from(document.querySelectorAll('[data-uid]')).map(e => e.getAttribute('data-uid'))))
      .filter(id => id && id !== S.meId && !(id in S.names) && !namesPending.has(id));
    if(!ids.length || Date.now() < namesRetryAt) return;
    ids.forEach(id => namesPending.add(id));
    try{
      const ps = await S.user.profiles(ids) || {};
      ids.forEach(id => { const p = ps[id]; S.names[id] = p && p.name ? p.name : (S.names[id] || ''); });
      applyNames();
    }catch(e){
      console.error('profile lookup failed', e);
      namesRetryAt = Date.now() + 30000; // don't hammer a failing service on every render
    }finally{
      ids.forEach(id => namesPending.delete(id));
    }
  }

  /* ---------------- CSV export ---------------- */
  function csv(rows, cols){
    const cell = v => {
      let s = Array.isArray(v) ? v.join(' > ') : String(v == null ? '' : v);
      // stop spreadsheet apps from running text cells as formulas
      if(typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g,'""') + '"' : s;
    };
    return '﻿' + [cols.map(c => cell(c[0])).join(',')].concat(rows.map(r => cols.map(c => cell(typeof c[1] === 'function' ? c[1](r) : r[c[1]])).join(','))).join('\r\n');
  }
  async function saveFile(filename, data, type){
    try{
      if(S.downloads){ await S.downloads.save({filename, data}); toast('Export ready'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([data], {type:type || 'text/csv'}));
      a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    }catch(e){
      if(e && e.code === 'declined') return;
      toast(e && e.code === 'rate_limited' ? 'A save prompt is already open.' : 'The export could not be saved here.');
    }
  }

  /* ---------------- writes ---------------- */
  async function saveReview(id){
    if(!S.db || !S.canWrite) return;
    const cur = reviewOf(id) || {}, dr = S.drafts[id] || {};
    const body = {
      status: dr.status != null ? dr.status : (cur.status || 'none'),
      ownerId: dr.ownerId !== undefined ? dr.ownerId : (cur.ownerId || null),
      notes: dr.notes != null ? dr.notes : (cur.notes || ''),
      updatedBy: S.meId || null,
      updatedAt: new Date().toISOString(),
    };
    try{
      await S.db.doc('reviews/' + id).set(body);
      delete S.drafts[id]; delete S.ownerHits[id];
      toast('Review saved');
    }catch(e){
      if(e && e.code === 'invalid_argument' && await writeDenied()){ S.canWrite = false; toast('You have view-only access to reviews.'); }
      else if(e && e.code === 'invalid_argument') toast('The review was rejected by the data store. Shorten the notes and try again.');
      else toast('Could not save the review. Try again in a moment.');
    }
    scheduleRender();
  }
  // invalid_argument can mean "no write access" or "bad payload"; ask before locking the page
  async function writeDenied(){
    if(!S.user) return false;
    try{ return (await S.user.can('data.write')) === false; }catch(e){ return false; }
  }
  async function saveProject(ev){
    ev.preventDefault();
    if(!S.db || !S.canWrite) return;
    const v = id => $(id).value.trim();
    const body = {name:v('p-name'), client:v('p-client'), entity:v('p-entity'), to:v('p-to'), cycle:v('p-cycle'), mw:v('p-mw'), tech:v('p-tech'), cod:v('p-cod'), notes:v('p-notes')};
    if(!body.name){ toast('Give the project a name.'); return; }
    try{
      if(S.editingProject){
        await S.db.doc('projects/' + S.editingProject).update(Object.assign(body, {updatedAt:new Date().toISOString()}));
        toast('Project updated');
      } else {
        await S.db.collection('projects').add(Object.assign(body, {checks:{}, createdBy:S.meId || null, createdAt:new Date().toISOString()}));
        toast('Project added');
      }
      resetProjectForm();
    }catch(e){
      const code = e && e.code;
      if(code === 'not_found'){ resetProjectForm(); toast('That project was removed elsewhere, so the changes were not saved.'); }
      else if(code === 'quota_exceeded') toast('The project list is full. Remove an old project first.');
      else if(code === 'invalid_argument' && await writeDenied()){ S.canWrite = false; scheduleRender(); toast('You have view-only access to projects.'); }
      else if(code === 'invalid_argument') toast('The project was rejected by the data store. Check the fields and try again.');
      else toast('Could not save the project. Try again in a moment.');
    }
  }
  function resetProjectForm(){
    S.editingProject = null;
    $('projForm').reset();
    $('p-submit').textContent = 'Add project';
    $('projFormTitle').textContent = 'Add a project';
    $('p-cancel').hidden = true;
  }
  function editProject(pid){
    const p = S.projects.find(x => x.id === pid); if(!p) return;
    S.editingProject = pid;
    [['p-name','name'],['p-client','client'],['p-entity','entity'],['p-to','to'],['p-cycle','cycle'],['p-mw','mw'],['p-tech','tech'],['p-cod','cod'],['p-notes','notes']].forEach(([id,k]) => { $(id).value = p[k] || ''; });
    $('p-submit').textContent = 'Save changes';
    $('projFormTitle').textContent = 'Edit project';
    $('p-cancel').hidden = false;
    $('p-name').focus();
  }

  /* ---------------- events ---------------- */
  function setView(v){
    const valid = ['feed','emt','loads','oasis','upcoming','projects','digest'];
    S.view = valid.includes(v) ? v : 'feed';
    try{ localStorage.setItem('iw-view', S.view); }catch(e){}
    renderAll();
    // start each view at its top (the hash would otherwise jump to an element or keep the old scroll position)
    requestAnimationFrame(() => {
      const tabs = $('tabs'), top = $('tabsAnchor').getBoundingClientRect().top + window.scrollY;
      if(window.scrollY > top) window.scrollTo({top, behavior:'auto'});
      const cur = tabs.querySelector('[aria-current="page"]'); if(cur && cur.scrollIntoView) cur.scrollIntoView({block:'nearest', inline:'nearest'});
    });
  }
  // a hash with feed filters (a shared link, or back/forward) applies them; a bare "#feed" keeps the current ones
  window.addEventListener('hashchange', () => {
    const [v, qs] = splitHash(location.hash);
    if(v === 'feed' && qs != null && qs !== splitHash(feedHash())[1]){ applyFeedParams(qs); syncFeedControls(); }
    setView(v);
  });

  const narrowMQ = window.matchMedia ? window.matchMedia('(max-width:860px)') : null;
  const isNarrow = () => !!(narrowMQ && narrowMQ.matches);
  const smoothScroll = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  // the filter panel folds away on narrow screens; widening the window must bring it back, as wide layouts have no toggle for it
  if(narrowMQ){ const onWidth = () => { if(!narrowMQ.matches) $('railToggle').open = true; }; narrowMQ.addEventListener ? narrowMQ.addEventListener('change', onWidth) : narrowMQ.addListener(onWidth); }
  // on a phone the results sit below a long filter panel: after picking a source, fold the panel and show the results
  function showResults(){
    if(!isNarrow()) return;
    $('railToggle').open = false;
    requestAnimationFrame(() => $('railToggle').scrollIntoView({block:'start', behavior:smoothScroll() ? 'smooth' : 'auto'}));
  }

  $('regionSeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    S.region = b.dataset.region; S.entity = null;
    document.querySelectorAll('#regionSeg button').forEach(x => x.classList.toggle('active', x === b));
    renderRail(); renderFeed();
  });
  $('entityList').addEventListener('click', e => {
    const b = e.target.closest('[data-entity]'); if(!b) return;
    S.entity = S.entity === b.dataset.entity ? null : b.dataset.entity;
    renderRail(); renderFeed();
    if(S.entity) showResults();
  });
  // active filter chips: remove one, or all
  $('activeFilters').addEventListener('click', e => {
    const b = e.target.closest('[data-clear]'); if(!b) return;
    const k = b.dataset.clear, chips = [...$('activeFilters').querySelectorAll('[data-clear]')], i = chips.indexOf(b);
    k === 'all' ? clearAllFilters() : clearFilter(k);
    refreshFeed();
    // keep keyboard focus in the chip row (the clicked chip is gone), or return it to the search box
    const left = $('activeFilters').querySelectorAll('.fchip');
    (left[Math.min(i, left.length - 1)] || $('q')).focus();
  });
  // summary counters: shortcuts into the feed or the upcoming dates
  document.querySelector('.stats').addEventListener('click', e => {
    const b = e.target.closest('[data-stat]'); if(!b) return;
    const k = b.dataset.stat, on = b.getAttribute('aria-pressed') === 'true';
    if(k === 'soon'){ S.upDays = 90; goView('upcoming'); return; }
    if(k === 'all') clearAllFilters();
    if(k === 'recent') S.recentOnly = !on;
    if(k === 'emt'){ S.cats.clear(); if(!on) S.cats.add('EMT Guideline'); }
    if(k === 'load'){ S.topics.clear(); if(!on) S.topics.add('load'); }
    if(k === 'action') S.status = on ? 'ALL' : 'action';
    syncFeedControls();
    goView('feed');
    if(k === 'sources'){ $('railToggle').open = true; requestAnimationFrame(() => { $('sourceFind').scrollIntoView({block:'center'}); $('sourceFind').focus({preventScroll:true}); }); }
  });
  // "/" jumps to the search box from anywhere; Esc in the box clears it
  document.addEventListener('keydown', e => {
    if(e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target;
    if(t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
    e.preventDefault();
    const focusSearch = () => { $('q').focus(); $('q').select(); };
    if(S.view === 'feed') focusSearch();
    else { goView('feed'); setTimeout(focusSearch, 50); } // after the hash change has shown the feed
  });
  $('q').addEventListener('keydown', e => {
    if(e.key !== 'Escape' || !$('q').value) return;
    e.preventDefault(); $('q').value = ''; clearFilter('q'); renderFeed();
  });
  $('catList').addEventListener('change', e => {
    const c = e.target.getAttribute('data-cat'); if(!c) return;
    e.target.checked ? S.cats.add(c) : S.cats.delete(c);
    renderFeed();
  });
  let qTimer = null;
  $('q').addEventListener('input', e => { clearTimeout(qTimer); qTimer = setTimeout(() => { S.q = e.target.value; renderFeed(); resolveNames(); }, 120); });
  $('sortSel').addEventListener('change', e => { S.sort = e.target.value; renderFeed(); });
  $('statusSel').addEventListener('change', e => { S.status = e.target.value; renderFeed(); });

  $('exportFeed').addEventListener('click', () => {
    const rows = filteredDocs();
    saveFile(`interconnection-watch-${todayStr()}.csv`, csv(rows, [
      ['Operator','entity'],['Category','category'],['Title','title'],['Effective date','effectiveDate'],['Effective note','effectiveNote'],
      ['Published','date'],['Added','detectedAt'],['Last verified','lastVerified'],['Link status','linkStatus'],['Recent',d => isRecent(d) ? 'yes' : ''],
      ['Review status',d => STATUS[statusOf(d.id)].label],['Owner',d => { const r = reviewOf(d.id); return r && r.ownerId ? (S.names[r.ownerId] || '') : ''; }],
      ['Notes',d => (reviewOf(d.id) || {}).notes || ''],['Stages','steps'],['Summary','summary'],['URL','url']]));
  });
  $('exportMatrix').addEventListener('click', () => {
    saveFile(`emt-requirements-${todayStr()}.csv`, csv(sortedMatrix(), [
      ['Operator','entity'],['EMT tool','tool'],['Model due','whenDue'],['Applies to','applicability'],['Tests','tests'],['PSS/E benchmark','psseBenchmark'],
      ['IEEE 2800','ieee2800'],['Ride-through','rideThrough'],['Governing document','primaryDoc'],['Effective','effectiveDate'],['Confidence','confidence'],['Notes','notes'],['URL','primaryUrl']]));
  });
  $('exportUp').addEventListener('click', () => {
    const rows = upcomingItems().filter(i => (!S.upEntity || i.entity === S.upEntity) && daysUntil(i.date) >= 0 && daysUntil(i.date) <= S.upDays);
    saveFile(`upcoming-dates-${todayStr()}.csv`, csv(rows, [['Date','date'],['Days away',i => daysUntil(i.date)],['Operator','entity'],['Type',i => i.kind === 'effective' ? 'Effective date' : 'Milestone'],['What','label'],['Detail','detail'],['URL','url']]));
  });
  // Rebuild data.js from what this page has loaded, so a static copy can be refreshed from the live dashboard.
  $('exportSnapshot').addEventListener('click', () => {
    const strip = r => { const o = Object.assign({}, r); return o; };
    const snap = {updates:S.docs.map(strip), emtMatrix:S.matrix.map(strip), loadMatrix:S.loads.map(strip), oasis:S.oasis.map(strip),
      milestones:S.milestones.map(strip), digests:S.digests.map(strip), meta:Object.assign({}, S.meta || {}, {snapshotAt:todayStr(), totalUpdates:S.docs.length})};
    const body = `/* Interconnection Watch — bundled snapshot used only when the live data store is unavailable. Exported from the live dashboard ${todayStr()}. */\nwindow.IW_SNAPSHOT = ${JSON.stringify(snap)};\n`;
    saveFile('data.js', body, 'text/javascript');
  });
  $('exportLoads').addEventListener('click', () => {
    saveFile(`large-load-requirements-${todayStr()}.csv`, csv(sortedLoads(), [['Operator / utility','entity']].concat(LOAD_COLS.map(c => [c[1], c[0]])).concat([
      ['Governing document','primaryDoc'],['Effective','effectiveDate'],['Confidence','confidence'],['Notes','notes'],['URL','primaryUrl']])));
  });
  $('exportOasis').addEventListener('click', () => {
    saveFile(`oasis-monitoring-${todayStr()}.csv`, csv(sortedOasis(), [['Provider','entity'],['Name',r => r.name || entityName(r.entity)],['Platform','platform'],['Node','node'],
      ['Postings monitored',r => (r.postings || []).map(k => OASIS_LABEL[k] || k)],['Confidence','confidence'],['Notes','notes'],['URL','url']]));
  });
  $('loadsMode').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; S.loadsMode = b.dataset.mode; renderLoads(); });
  $('oasisPost').addEventListener('change', e => { S.oasisPost = e.target.value; renderOasis(); });
  $('emtFind').addEventListener('input', e => { S.emtFind = e.target.value; renderMatrix(); });
  $('loadsFind').addEventListener('input', e => { S.loadsFind = e.target.value; renderLoads(); });
  $('oasisFind').addEventListener('input', e => { S.oasisFind = e.target.value; renderOasis(); });
  // "open in feed" links on the Large loads and OASIS tabs, and the catalogue counts
  function openTopic(topic){
    clearAllFilters(); S.topics.add(topic); syncFeedControls();
    goView('feed');
  }
  ['view-loads','view-oasis'].forEach(id => $(id).addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if(!b) return;
    if(b.dataset.act === 'topic-feed') openTopic(b.dataset.topic);
    if(b.dataset.act === 'oasis-filter'){ S.oasisPost = S.oasisPost === b.dataset.key ? '' : b.dataset.key; $('oasisPost').value = S.oasisPost; renderOasis(); }
  }));
  $('sourceFind').addEventListener('input', e => { S.sourceFind = e.target.value; renderRail(); });
  $('entityList').addEventListener('toggle', e => {
    const g = e.target.dataset && e.target.dataset.group; if(!g || S.sourceFind) return;
    e.target.open ? S.groupsClosed.delete(g) : S.groupsClosed.add(g);
  }, true);
  $('densitySeg').addEventListener('click', e => {
    const b = e.target.closest('button'); if(!b) return;
    S.density = b.dataset.density;
    document.querySelectorAll('#densitySeg button').forEach(x => x.classList.toggle('active', x === b));
    try{ localStorage.setItem('iw-density', S.density); }catch(err){}
    $('feedList').classList.toggle('compact', S.density === 'compact');
  });
  $('toTop').addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));
  function measureTabs(){ document.documentElement.style.setProperty('--tabs-h', $('tabs').offsetHeight + 'px'); }
  let scrollTick = 0;
  window.addEventListener('scroll', () => {
    if(scrollTick) return;
    scrollTick = requestAnimationFrame(() => {
      scrollTick = 0;
      $('toTop').hidden = window.scrollY < 900;
      $('tabs').classList.toggle('stuck', $('tabsAnchor').getBoundingClientRect().top < 0);
    });
  }, {passive:true});
  window.addEventListener('resize', measureTabs);
  $('topicList').addEventListener('change', e => {
    const t = e.target.getAttribute('data-topic'); if(!t) return;
    e.target.checked ? S.topics.add(t) : S.topics.delete(t);
    renderFeed();
  });
  $('matrixMode').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; S.matrixMode = b.dataset.mode; renderMatrix(); });
  $('upRange').addEventListener('click', e => { const b = e.target.closest('button'); if(!b) return; S.upDays = +b.dataset.days; renderUpcoming(); });
  $('upEntity').addEventListener('change', e => { S.upEntity = e.target.value; renderUpcoming(); });

  // Feed card interactions (delegated)
  const feedEl = $('feedList');
  const ownerTimers = {}, ownerSeq = {};
  feedEl.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if(!b) return;
    const id = b.dataset.id, act = b.dataset.act;
    if(act === 'clear-filters'){ clearAllFilters(); refreshFeed(); $('q').focus(); return; }
    if(act === 'feed-more'){ S.feedLimit += 40; renderFeed(); return; }
    if(act === 'feed-all'){ S.feedLimit = 100000; renderFeed(); return; }
    if(act === 'toggle-review'){ S.openReview.has(id) ? S.openReview.delete(id) : S.openReview.add(id); renderFeed(); resolveNames(); }
    if(act === 'save-review') saveReview(id);
    if(act === 'assign-me'){ (S.drafts[id] = S.drafts[id] || {}).ownerId = S.meId; renderFeed(); resolveNames(); }
    if(act === 'clear-owner'){ (S.drafts[id] = S.drafts[id] || {}).ownerId = null; renderFeed(); }
    if(act === 'pick-owner'){ (S.drafts[id] = S.drafts[id] || {}).ownerId = b.dataset.uid; S.names[b.dataset.uid] = b.textContent; S.ownerHits[id] = []; renderFeed(); resolveNames(); }
  });
  feedEl.addEventListener('input', e => {
    const f = e.target.dataset.field, id = e.target.dataset.id;
    if(f && id){ (S.drafts[id] = S.drafts[id] || {})[f] = e.target.value; }
    const sid = e.target.dataset.ownerSearch;
    if(sid && S.user){
      const input = e.target, q = input.value.trim();
      clearTimeout(ownerTimers[sid]);
      const seq = ownerSeq[sid] = (ownerSeq[sid] || 0) + 1;
      const show = hits => {
        if(seq !== ownerSeq[sid]) return; // a newer keystroke owns the list
        S.ownerHits[sid] = (hits || []).slice(0, 8);
        const wrap = input.parentElement && input.parentElement.querySelector('.hits');
        if(wrap){ wrap.innerHTML = ''; S.ownerHits[sid].forEach(h => { const bt = document.createElement('button'); bt.type = 'button'; bt.dataset.act = 'pick-owner'; bt.dataset.id = sid; bt.dataset.uid = h.id; bt.textContent = h.name; wrap.appendChild(bt); }); }
      };
      if(!q){ show([]); return; }
      ownerTimers[sid] = setTimeout(() => {
        S.user.search(q).then(show, err => { console.error('colleague search failed', err); show([]); });
      }, 200);
    }
  });
  feedEl.addEventListener('change', e => { const f = e.target.dataset.field, id = e.target.dataset.id; if(f && id) (S.drafts[id] = S.drafts[id] || {})[f] = e.target.value; });
  feedEl.addEventListener('toggle', e => { const id = e.target.dataset && e.target.dataset.hist; if(id){ e.target.open ? S.openHist.add(id) : S.openHist.delete(id); } }, true);
  feedEl.addEventListener('focusout', () => { setTimeout(() => { if(feedDeferred && !feedEl.contains(document.activeElement)){ renderRail(); renderFeed(); resolveNames(); } }, 0); });

  // Projects
  $('projForm').addEventListener('submit', saveProject);
  $('p-cancel').addEventListener('click', resetProjectForm);
  $('projectList').addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if(!b) return;
    const pid = b.dataset.pid, act = b.dataset.act;
    if(act === 'proj-edit') editProject(pid);
    if(act === 'proj-export'){ const p = S.projects.find(x => x.id === pid); if(p) exportProject(p); }
    if(act === 'proj-delete-ask'){ S.confirmDelete = pid; renderProjects(); }
    if(act === 'proj-delete-cancel'){ S.confirmDelete = null; renderProjects(); }
    if(act === 'proj-delete'){
      if(!S.db || !S.canWrite) return;
      try{ await S.db.doc('projects/' + pid).delete(); toast('Project removed'); }catch(err){ toast('Could not remove the project.'); }
      S.confirmDelete = null; if(S.editingProject === pid) resetProjectForm();
    }
    if(act === 'proj-feed'){
      const p = S.projects.find(x => x.id === pid); if(!p) return;
      // clear every feed filter so the feed shows exactly the count on the button
      clearAllFilters(); S.entity = b.dataset.entity || p.entity; syncFeedControls();
      goView('feed');
    }
  });
  $('backupExport').addEventListener('click', () => {
    if(!S.local) return;
    saveFile(`interconnection-watch-backup-${todayStr()}.json`, JSON.stringify(Object.assign({app:'interconnection-watch', version:1, exportedAt:new Date().toISOString()}, S.local.dump()), null, 1), 'application/json');
  });
  $('backupImport').addEventListener('click', () => { if(S.local) $('backupFile').click(); });
  $('backupFile').addEventListener('change', async e => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if(!f || !S.local) return;
    try{
      if(f.size > 5e6) throw new Error('too large');
      const o = JSON.parse(await f.text());
      if(!o || o.app !== 'interconnection-watch') throw new Error('not a backup');
      const n = S.local.load(o);
      toast(`Restored ${n.projects} project${n.projects === 1 ? '' : 's'} and ${n.reviews} review${n.reviews === 1 ? '' : 's'}`);
    }catch(err){ toast(err && err.code === 'quota_exceeded' ? 'This browser has no room left to save the backup.' : 'That file isn\'t an Interconnection Watch backup.'); }
  });
  $('projectList').addEventListener('toggle', e => { const k = e.target.dataset && e.target.dataset.pmore; if(k){ e.target.open ? S.openProj.add(k) : S.openProj.delete(k); } }, true);
  $('projectList').addEventListener('change', async e => {
    const ds = e.target.dataset, pid = ds.pid;
    const field = ds.check ? 'checks' : ds.bod ? 'bod' : ds.ans ? 'answered' : null, key = ds.check || ds.bod || ds.ans;
    if(!field || !pid || !S.db || !S.canWrite) return;
    const p = S.projects.find(x => x.id === pid);
    if(!p) return;
    // send the whole map so the result doesn't depend on whether update() merges nested fields;
    // build it on top of earlier ticks whose saves haven't come back yet, so they aren't overwritten
    const k = pendKey(pid, field), checked = e.target.checked;
    (pendingTicks[k] = pendingTicks[k] || {})[key] = checked;
    const map = projField(p, field);
    try{
      await S.db.doc('projects/' + pid).update({[field]: map});
      // normally cleared when the saved project arrives; this covers a save that never shows up
      setTimeout(() => { const t = pendingTicks[k]; if(t && t[key] === checked){ delete t[key]; if(!Object.keys(t).length) delete pendingTicks[k]; scheduleRender(); } }, 15000);
    }catch(err){
      const t = pendingTicks[k]; if(t){ delete t[key]; if(!Object.keys(t).length) delete pendingTicks[k]; }
      e.target.checked = !checked; toast('Could not update the project.');
    }
  });
  /* Ticks on project checklists that the data store hasn't confirmed yet, by project and field. */
  const pendingTicks = {};
  const pendKey = (pid, field) => pid + '|' + field;
  function projField(p, field){ return Object.assign({}, p[field], pendingTicks[pendKey(p.id, field)]); }
  // take a new list of projects, dropping pending ticks that it now confirms
  function setProjects(docs){
    S.projects = docs;
    Object.keys(pendingTicks).forEach(k => {
      const i = k.lastIndexOf('|'), p = docs.find(x => x.id === k.slice(0, i)), field = k.slice(i + 1), t = pendingTicks[k];
      if(!p){ delete pendingTicks[k]; return; }
      Object.keys(t).forEach(key => { if(!!(p[field] || {})[key] === t[key]) delete t[key]; });
      if(!Object.keys(t).length) delete pendingTicks[k];
    });
  }

  /* ---------------- browser-only store ----------------
   * Off claude.ai (e.g. a static host) reviews and projects are kept in this
   * browser's localStorage behind the same small API the page uses for `db`. */
  const LOCAL_KEY = 'iw-local-v1';
  function localStore(){
    const clone = v => JSON.parse(JSON.stringify(v));
    const isObj = v => !!v && typeof v === 'object' && !Array.isArray(v);
    const merge = (a,b) => { Object.keys(b).forEach(k => { if(isObj(b[k]) && isObj(a[k])) merge(a[k], b[k]); else a[k] = b[k]; }); return a; };
    const parse = raw => { const o = raw ? JSON.parse(raw) : {}; return {reviews:isObj(o.reviews) ? o.reviews : {}, projects:isObj(o.projects) ? o.projects : {}}; };
    let mem = {reviews:{}, projects:{}}, persistent = true;
    try{ mem = parse(localStorage.getItem(LOCAL_KEY)); localStorage.setItem(LOCAL_KEY, JSON.stringify(mem)); }catch(e){ persistent = false; }
    const subs = [];
    function emit(c){ subs.filter(s => s.c === c).forEach(s => s.cb({docs:Object.keys(mem[c]).slice(0, s.limit || Infinity).map(id => ({id, data:() => clone(mem[c][id])}))})); }
    // apply a change to a copy, persist it, then commit, so a full storage leaves the page unchanged
    function write(c, fn){
      if(!mem[c]) throw {code:'invalid_argument'};
      const next = clone(mem); fn(next[c]);
      if(persistent){ try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(next)); }catch(e){ throw {code:'quota_exceeded'}; } }
      mem = next; emit(c);
    }
    function doc(path){
      const [c, id] = String(path).split('/');
      return {
        set: async d => write(c, col => { col[id] = clone(d); }),
        update: async d => write(c, col => { if(!col[id]) throw {code:'not_found'}; merge(col[id], clone(d)); }),
        delete: async () => write(c, col => { delete col[id]; }),
      };
    }
    function collection(c, limit){
      return {
        limit: n => collection(c, n),
        onSnapshot(cb){ subs.push({c, cb, limit}); if(mem[c]) setTimeout(() => emit(c), 0); return () => {}; },
        add: async d => { const id = Date.now().toString(36) + Math.random().toString(36).slice(2,7); await doc(c + '/' + id).set(d); return {id}; },
      };
    }
    // keep other tabs of this site in step
    window.addEventListener('storage', e => { if(e.key !== LOCAL_KEY) return; try{ mem = parse(e.newValue); emit('reviews'); emit('projects'); }catch(err){} });
    return {
      persistent, doc, collection:c => collection(c),
      dump: () => clone(mem),
      load(o){
        const n = {reviews:0, projects:0};
        const next = clone(mem);
        ['reviews','projects'].forEach(c => Object.entries(isObj(o[c]) ? o[c] : {}).forEach(([id, v]) => {
          if(!isObj(v) || /\//.test(id) || (c === 'projects' && typeof v.name !== 'string')) return;
          if(c === 'projects' && !isObj(v.checks)) v.checks = {};
          next[c][id] = v; n[c]++;
        }));
        if(persistent){ try{ localStorage.setItem(LOCAL_KEY, JSON.stringify(next)); }catch(e){ throw {code:'quota_exceeded'}; } }
        mem = next; emit('reviews'); emit('projects');
        return n;
      },
    };
  }

  /* ---------------- data loading ---------------- */
  function useSnapshot(){
    const snap = window.IW_SNAPSHOT || {};
    // read-only from here on: stop taking live snapshots and block writes
    S.fallback = true; S.live = false; S.canWrite = false;
    S.openReview.clear(); S.drafts = {}; S.confirmDelete = null;
    S.docs = snap.updates || []; S.matrix = snap.emtMatrix || []; S.milestones = snap.milestones || [];
    S.loads = snap.loadMatrix || []; S.oasis = snap.oasis || [];
    S.digests = snap.digests || []; S.meta = snap.meta || null; S.reviews = {}; S.projects = [];
    $('snapshotBanner').hidden = false;
    scheduleRender();
  }
  // one short line about where reviews and projects are kept; where documents come from is on the
  // "Last checked" chip and in the footer. It can be dismissed, unless storage is blocked (then work is at risk).
  const BANNER_KEY = 'iw-banner-local-v1';
  function localBanner(){
    const blocked = !!(S.local && !S.local.persistent);
    $('snapshotBanner').classList.toggle('info', !blocked);
    $('bannerIcon').textContent = blocked ? '⚠' : 'ⓘ';
    $('bannerText').innerHTML = blocked
      ? 'This browser blocks site storage, so reviews and projects last only until you close the page. Use <a href="#projects">Back up</a> on the Projects tab before leaving.'
      : 'Reviews and projects are saved in this browser only. <a href="#projects">Back up</a> to keep a copy or move them to another device.';
    let dismissed = false; try{ dismissed = localStorage.getItem(BANNER_KEY) === '1'; }catch(e){}
    $('bannerClose').hidden = blocked;
    $('snapshotBanner').hidden = !blocked && dismissed;
  }
  $('bannerClose').addEventListener('click', () => {
    try{ localStorage.setItem(BANNER_KEY, '1'); }catch(e){}
    $('snapshotBanner').hidden = true;
  });
  function useLocal(){
    const local = localStore();
    S.db = local; S.local = local; S.live = true; S.canWrite = true;
    localBanner();
    // the footer describes the claude.ai dashboard's weekly check; this copy works differently
    $('about').innerHTML = `<b>How this copy works.</b> Documents, the comparisons, upcoming dates and digests come from the snapshot bundled with this site. If the site also runs the weekly GitHub check, new documents it finds at the 11 grid operators are added to the feed; it doesn't re-check links, record revisions or update the comparisons. <b>Effective</b> is the date a requirement took effect as the source states it; where a source states none the card says so and shows the publication date. <b>Added</b> is the day the item entered this tracker. <b>Changed in 12 mo</b> counts documents published, revised or taking effect in the trailing 12 months. Reviews and projects are saved in this browser only; the <a href="${LIVE_URL}" target="_blank" rel="noopener">live dashboard</a> shares them with your team. Always confirm against the linked source before relying on a document for filings or engineering work; this tracker is a change-detection aid, not a legal record.`;
    subscribe('reviews', docs => { S.reviews = Object.fromEntries(docs.map(d => [d.id, d])); });
    subscribe('projects', setProjects);
    scheduleRender();
  }
  /* ---------------- weekly GitHub check ----------------
   * On a static host the GitHub Actions job (scripts/check-updates.mjs) writes
   * data/updates.json every Monday. Its documents are added to the bundled
   * snapshot; a document the snapshot already has (same id, URL or title)
   * keeps the snapshot's fuller record. */
  const normUrl = u => String(u || '').trim().toLowerCase().replace(/^https?:\/\/(www\.)?/, '').replace(/#.*$/, '').replace(/\/+$/, '');
  const normTitle = t => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  function nextMonday(){
    const d = toDate(todayStr()); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  }
  function mergeWeekly(data){
    const ids = new Set(S.docs.map(d => d.id));
    const urls = new Set(S.docs.map(d => normUrl(d.url)).filter(Boolean));
    const titles = new Set(S.docs.map(d => normTitle(d.title)).filter(Boolean));
    const added = [];
    data.updates.forEach(u => {
      if(!u || typeof u !== 'object' || !u.title || !u.entity) return;
      const nu = normUrl(u.url), nt = normTitle(u.title);
      if((nu && urls.has(nu)) || titles.has(nt) || (!nu && ids.has(u.id))) return; // already tracked
      let id = String(u.id || ''), n = 2;
      if(!id || ids.has(id)) { const base = 'gh-' + (id || nt.replace(/ /g, '-').slice(0, 40)); id = base; while(ids.has(id)) id = base + '-' + n++; }
      ids.add(id); if(nu) urls.add(nu); titles.add(nt);
      added.push(Object.assign({}, u, {id, region:(ENTITY[u.entity] || {}).region || u.region}));
    });
    S.docs = S.docs.concat(added);
    const m = data.meta || {}, cur = S.meta || {};
    if(m.lastRun && (!cur.lastRun || String(m.lastRun) > String(cur.lastRun))){
      S.meta = Object.assign({}, cur, {lastRun:m.lastRun, nextRun:nextMonday(), schedule:'every Monday at 08:00 IST (GitHub Actions)'});
    }
    const problem = /could not complete/i.test(m.notes || '') ? String(m.notes).replace(/^.*?(could not complete)/i, '$1') : '';
    S.weekly = {added:added.length, lastRun:m.lastRun || null, problem};
  }
  async function loadWeeklyCheck(){
    let data;
    try{
      const res = await fetch('data/updates.json', {cache:'no-store'});
      if(!res.ok) return;
      data = await res.json();
    }catch(e){ return; } // opened from disk, or the site has no weekly check
    if(!data || !Array.isArray(data.updates)) return;
    mergeWeekly(data);
    localBanner();
    scheduleRender();
  }
  function subscribe(path, onDocs, opts){
    let q = S.db.collection(path);
    if(opts && opts.limit) q = q.limit(opts.limit);
    q.onSnapshot(snap => { if(S.fallback) return; onDocs(snap.docs.map(d => Object.assign({id:d.id}, d.data()))); scheduleRender(); },
      err => { console.error(path + ' subscription error', err); if(path === 'updates' && !S.fallback) useSnapshot(); });
  }
  async function init(){
    let [initial, params] = splitHash(location.hash);
    if(!initial){ try{ initial = localStorage.getItem('iw-view') || ''; }catch(e){} }
    S.view = ['feed','emt','loads','oasis','upcoming','projects','digest'].includes(initial) ? initial : 'feed';
    // filters from a shared or reloaded feed link
    if(S.view === 'feed' && params != null){ applyFeedParams(params); syncFeedControls(); }
    try{ S.density = localStorage.getItem('iw-density') === 'compact' ? 'compact' : 'full'; }catch(e){}
    document.querySelectorAll('#densitySeg button').forEach(x => x.classList.toggle('active', x.dataset.density === S.density));
    const narrow = window.matchMedia && window.matchMedia('(max-width:860px)').matches;
    if(narrow){ $('railToggle').open = false; ['util','to','ca'].forEach(g => S.groupsClosed.add(g)); }
    else ['to'].forEach(g => S.groupsClosed.add(g));
    measureTabs();
    try{ if('scrollRestoration' in history) history.scrollRestoration = 'manual'; }catch(e){}
    // first frame from the bundled snapshot so the page is never empty
    const snap = window.IW_SNAPSHOT || {};
    S.docs = snap.updates || []; S.matrix = snap.emtMatrix || []; S.milestones = snap.milestones || []; S.digests = snap.digests || []; S.meta = snap.meta || null;
    S.loads = snap.loadMatrix || []; S.oasis = snap.oasis || [];
    renderAll();
    // a #view in the address bar would otherwise jump to an element with the same id
    requestAnimationFrame(() => window.scrollTo(0, 0));

    let db = null;
    try{ db = (window.claude && typeof window.claude.use === 'function') ? await window.claude.use('db') : null; }catch(e){ db = null; }
    if(!db){ useLocal(); loadWeeklyCheck(); return; }
    S.db = db; S.live = true;
    try{ S.user = await window.claude.use('user'); }catch(e){ S.user = null; }
    try{ S.downloads = await window.claude.use('downloads'); }catch(e){ S.downloads = null; }
    if(S.user){
      try{ S.meId = await S.user.id(); }catch(e){ S.meId = null; }
      let w = null; try{ w = await S.user.can('data.write'); }catch(e){ w = null; }
      S.canWrite = w !== false;
    } else S.canWrite = true;

    subscribe('updates', docs => { S.docs = docs; }, {limit:1000});
    subscribe('emtMatrix', docs => { S.matrix = docs; }, {limit:200});
    // keep the bundled rows until the live collections have content
    subscribe('loadMatrix', docs => { if(docs.length) S.loads = docs; }, {limit:200});
    // live rows win; bundled providers the live collection doesn't have yet are kept
    subscribe('oasis', docs => { if(docs.length) S.oasis = withBundled(docs, snap.oasis); }, {limit:300});
    subscribe('milestones', docs => { S.milestones = docs; }, {limit:500});
    subscribe('digests', docs => { S.digests = docs; }, {limit:60});
    subscribe('reviews', docs => { S.reviews = Object.fromEntries(docs.map(d => [d.id, d])); }, {limit:1000});
    subscribe('projects', setProjects, {limit:300});
    db.doc('meta/status').onSnapshot(s => { if(S.fallback) return; S.meta = s.exists ? s.data() : S.meta; scheduleRender(); }, err => console.error('meta subscription error', err));
    scheduleRender();
  }
  init();
})();
