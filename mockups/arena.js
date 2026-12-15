/* Cardlash — Arena interactive prototype.
   Turn loop, card throws, ward cards, activation / shatter animations.
   Standalone mockup; not the shipped rules engine. */
(() => {
  'use strict';

  const STAGE_W = 1600, STAGE_H = 900;
  const MAX_HP = 50, MAX_ENERGY = 3, HAND_SIZE = 5, TURN_TIME = 30;
  const WARD_W = 104, FIELD_W = 130, WARD_GAP = 8;

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const other = side => (side === 'foe' ? 'player' : 'foe');
  const rand = (a, b) => a + Math.random() * (b - a);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= ICONS & CARD ART (inline SVG, viewBox 120x80) ================= */
  const ICONS = {
    sword: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  };
  const LOG_ICONS = {
    attack: '<svg viewBox="0 0 14 14"><use href="#sword-mini"/></svg>',
    skill: '<svg viewBox="0 0 24 24" fill="#e2f1ff"><path d="M12 2 4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3z"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="#fff3cf"><path d="M12 2l2.2 6.4L21 10l-6.8 1.6L12 18l-2.2-6.4L3 10l6.8-1.6z"/></svg>',
  };

  const ART = {
    strike: `<svg viewBox="0 0 120 80" width="100%" height="100%">
      <circle cx="60" cy="42" r="32" fill="rgba(255,130,90,0.28)"/>
      <path d="M16,62 L48,30 M24,70 L62,32 M12,50 L36,26" stroke="#ffd0c8" stroke-width="2.4" stroke-linecap="round" opacity="0.5" fill="none"/>
      <g transform="rotate(42 62 40)">
        <polygon points="62,4 69,16 68,54 56,54 55,16" fill="#fff1e8"/>
        <polygon points="62,4 69,16 68,54 62,54" fill="#e3a79a"/>
        <rect x="48" y="54" width="28" height="5" rx="2.5" fill="#e5bf62"/>
        <rect x="59" y="59" width="6" height="12" rx="1" fill="#634522"/>
        <circle cx="62" cy="73" r="4" fill="#e5bf62"/>
      </g>
    </svg>`,
    sunder: `<svg viewBox="0 0 120 80" width="100%" height="100%">
      <circle cx="60" cy="40" r="36" fill="rgba(255,190,90,0.26)"/>
      <g transform="translate(-8 4) rotate(-9 56 40)">
        <path d="M56,10 L28,20 L28,40 C28,56 41,66 56,71 Z" fill="#a7b3c9" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M56,18 L36,25 L36,40 C36,51 45,58 56,62 Z" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"/>
      </g>
      <g transform="translate(9 5) rotate(10 64 40)">
        <path d="M64,10 L92,20 L92,40 C92,56 79,66 64,71 Z" fill="#8e9ab1" stroke="#f3f7ff" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M64,18 L84,25 L84,40 C84,51 75,58 64,62 Z" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.4"/>
      </g>
      <path d="M60,2 L65,22 L60,36 L55,22 Z" fill="#fff2c4"/>
      <path d="M60,36 L64,52 L60,78 L56,52 Z" fill="#ffc65c"/>
      <polygon points="24,58 30,56 27,63" fill="#dfe6f5"/>
      <polygon points="92,52 99,56 93,60" fill="#c9d3e8"/>
      <polygon points="78,66 85,68 81,74" fill="#dfe6f5"/>
    </svg>`,
    defend: `<svg viewBox="0 0 120 80" width="100%" height="100%">
      <circle cx="60" cy="40" r="32" fill="rgba(120,190,255,0.25)"/>
      <path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z" fill="#9aa6bd" stroke="#eef3fc" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 Z" fill="#74809a"/>
      <path d="M60,16 L82,24.5 L82,42 C82,54 72,62 60,66.5 C48,62 38,54 38,42 L38,24.5 Z" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>
      <path d="M60,26 L66,36 L60,50 L54,36 Z" fill="#ffe5a0" stroke="#fff6d8" stroke-width="1.2"/>
    </svg>`,
    sharpen: `<svg viewBox="0 0 120 80" width="100%" height="100%">
      <circle cx="58" cy="38" r="32" fill="rgba(255,220,120,0.3)"/>
      <path d="M22,68 Q42,58 58,64 L42,74 Z" fill="#8c98b3" stroke="#e9f0ff" stroke-width="1.8" stroke-linejoin="round"/>
      <g transform="rotate(-38 62 40)">
        <polygon points="45,58 73,50 79,54 47,64" fill="#ffe9a8" opacity="0.55"/>
        <polygon points="62,2 69,14 68,56 56,56 55,14" fill="#fffbe8"/>
        <polygon points="62,2 69,14 68,56 62,56" fill="#e9c97a"/>
        <rect x="46" y="56" width="32" height="6" rx="3" fill="#f0cd78" stroke="#8a6a2a" stroke-width="1"/>
        <rect x="59" y="62" width="6" height="13" rx="1.5" fill="#6b4a1f"/>
        <circle cx="62" cy="76" r="4.5" fill="#f0cd78"/>
      </g>
      <g fill="#fff3c4">
        <path d="M24,24 l2.2,5.8 5.8,2.2 -5.8,2.2 -2.2,5.8 -2.2-5.8 -5.8-2.2 5.8-2.2z"/>
        <path d="M97,18 l1.6,4.2 4.2,1.6 -4.2,1.6 -1.6,4.2 -1.6-4.2 -4.2-1.6 4.2-1.6z" opacity=".9"/>
        <circle cx="92" cy="52" r="2"/><circle cx="100" cy="58" r="1.5"/><circle cx="30" cy="46" r="1.8"/>
      </g>
    </svg>`,
  };

  const CRACK_PATHS = [
    'M50 72 L38 58 L44 46 L32 34 L37 20 L29 8',
    'M50 72 L64 60 L71 47 L85 43 L93 30',
    'M50 72 L62 84 L59 98 L73 110 L69 124 L81 136',
    'M50 72 L40 86 L44 102 L29 110 L22 125 L10 133',
    'M44 46 L57 39 L63 27 L74 22',
    'M62 84 L77 80 L87 89 L96 86',
    'M40 86 L27 76 L15 80 L7 72',
    'M59 98 L46 106 L39 118',
  ];
  const CRACK_SVG = `<svg viewBox="0 0 100 140" preserveAspectRatio="none" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="rgba(8,6,12,.82)" stroke-width="3.4">${CRACK_PATHS.map(d => `<path d="${d}"/>`).join('')}</g>
    <g stroke="rgba(255,255,255,.92)" stroke-width="1.3">${CRACK_PATHS.map(d => `<path d="${d}"/>`).join('')}</g>
  </svg>`;

  /* ================= CARD DATA ================= */
  const CARD_DEFS = {
    strike: {
      id: 'strike', name: 'Strike', type: 'attack', cost: 1, dmg: 6, art: () => ART.strike,
      desc: 'Deal <b>6</b> damage.', pill: { icon: 'sword', value: 6 },
    },
    sunder: {
      id: 'sunder', name: 'Sunder', type: 'attack', cost: 2, dmg: 8, vuln: 2, art: () => ART.sunder,
      desc: 'Deal <b>8</b> damage.<br>Apply <b>2 Vulnerable</b>.', pill: { icon: 'sword', value: 8 },
    },
    defend: {
      id: 'defend', name: 'Defend', type: 'skill', cost: 1, ward: 5, art: () => ART.defend,
      desc: 'Leave a <b>5</b> Block ward on the table.', pill: { icon: 'shield', value: 5 },
    },
    sharpen: {
      id: 'sharpen', name: 'Sharpen', type: 'power', cost: 1, str: 2, art: () => ART.sharpen,
      desc: 'Gain <b>2 Strength</b> for the rest of the duel.', pill: { icon: 'flame', value: 2 },
    },
  };
  const STARTER_DECK = ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'sunder', 'sharpen'];
  const TYPE_PALETTE = {
    attack: ['#c94044', '#7d2024', '#f07578', '#ffd9d2', '#ffe9e4'],
    skill: ['#2f78c9', '#1b447d', '#75b4f0', '#cfe8ff', '#eef7ff'],
    power: ['#c99a3a', '#7d5a1d', '#f0cf78', '#ffe9a8', '#fff7dc'],
  };

  let uidCounter = 0;
  const nextUid = () => `c${++uidCounter}`;

  /* ================= CARD DOM ================= */
  function buildCard(def, opts = {}) {
    const el = document.createElement('div');
    el.className = `card card--${def.type}`;
    if (opts.cls) el.classList.add(...opts.cls.split(' '));
    const pillValue = opts.pillValue != null ? opts.pillValue : def.pill.value;
    el.dataset.card = def.id;
    el.innerHTML = `
      <div class="card__cost">${def.cost}</div>
      <div class="card__frame">
        <div class="card__art">${def.art()}</div>
        <div class="card__title">${def.name}</div>
        <div class="card__desc"><span>${def.desc}</span></div>
      </div>
      <div class="card__pill">${ICONS[def.pill.icon]}<span>${pillValue}</span></div>
      <div class="card__cracks"${opts.cracks != null ? ` style="opacity:${opts.cracks}"` : ''}>${CRACK_SVG}</div>
      <div class="card__flash"></div>`;
    return el;
  }

  /* ================= STAGE GEOMETRY HELPERS ================= */
  let els = {};

  function scaleNow() { return els.stage.getBoundingClientRect().width / STAGE_W; }

  function rectInStage(el) {
    const s = scaleNow();
    const r = el.getBoundingClientRect();
    const st = els.stage.getBoundingClientRect();
    return { x: (r.left - st.left) / s, y: (r.top - st.top) / s, w: r.width / s, h: r.height / s };
  }
  function centerOf(el) {
    const r = rectInStage(el);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
  }
  function rectCenter(r) { return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; }

  /* ================= FX PRIMITIVES (stage coordinates) ================= */
  function floatText(text, pos, cls, dur = 900, dy = 0) {
    const el = document.createElement('div');
    el.className = `float ${cls}`;
    el.textContent = text;
    el.style.left = (pos.x + rand(-8, 8)) + 'px';
    el.style.top = (pos.y + dy) + 'px';
    els.fx.appendChild(el);
    const anim = el.animate([
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(12px) scale(.7)' },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(-16px) scale(1.14)', offset: 0.22 },
      { opacity: 1, transform: 'translate(-50%,-50%) translateY(-34px) scale(1)', offset: 0.7 },
      { opacity: 0, transform: 'translate(-50%,-50%) translateY(-58px) scale(1)' },
    ], { duration: dur, easing: 'ease-out', fill: 'forwards' });
    anim.finished.then(() => el.remove()).catch(() => {});
  }

  function spawnRing(pos, opts = {}) {
    const { color = '#ffe08a', from = 0.4, to = 1.2, size = 140, duration = 380, delay = 0, border = 3 } = opts;
    const el = document.createElement('div');
    el.className = 'ring';
    el.style.setProperty('--ring', color);
    el.style.width = el.style.height = size + 'px';
    el.style.left = (pos.x - size / 2) + 'px';
    el.style.top = (pos.y - size / 2) + 'px';
    el.style.borderWidth = border + 'px';
    els.fx.appendChild(el);
    const anim = el.animate([
      { transform: `scale(${from})`, opacity: 0.85 },
      { transform: `scale(${to})`, opacity: 0 },
    ], { duration, delay, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
    anim.finished.then(() => el.remove()).catch(() => {});
  }

  function spawnShards(pos, type, opts = {}) {
    if (REDUCED) return;
    const { count = 16, power = 1, palette = TYPE_PALETTE[type] || TYPE_PALETTE.attack } = opts;
    const shapes = ['polygon(0 0,100% 20%,70% 100%,10% 80%)', 'polygon(20% 0,100% 40%,40% 100%,0 60%)', 'polygon(0 30%,80% 0,100% 100%,20% 90%)', 'polygon(50% 0,100% 100%,0 80%)'];
    for (let i = 0; i < count; i++) {
      const sh = document.createElement('div');
      sh.className = 'shard';
      const w = rand(7, 20), h = rand(5, 13);
      sh.style.width = w + 'px';
      sh.style.height = h + 'px';
      sh.style.left = (pos.x - w / 2 + rand(-14, 14)) + 'px';
      sh.style.top = (pos.y - h / 2 + rand(-16, 16)) + 'px';
      sh.style.background = palette[Math.floor(Math.random() * palette.length)];
      sh.style.clipPath = shapes[Math.floor(Math.random() * shapes.length)];
      els.fx.appendChild(sh);
      const ang = rand(-Math.PI, 0); // upward hemisphere
      const dist = rand(50, 150) * power;
      const vx = Math.cos(ang) * dist, vy = Math.sin(ang) * dist;
      const rot = rand(-360, 360);
      const dur = rand(460, 760);
      const anim = sh.animate([
        { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
        { transform: `translate(${vx * 0.62}px, ${vy * 0.62}px) rotate(${rot * 0.55}deg) scale(.95)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${vx}px, ${vy * 0.62 + 130}px) rotate(${rot}deg) scale(.55)`, opacity: 0 },
      ], { duration: dur, easing: 'cubic-bezier(.2,.55,.45,1)', fill: 'forwards' });
      anim.finished.then(() => sh.remove()).catch(() => {});
    }
  }

  function spawnBolt(from, to, color) {
    if (REDUCED) return;
    const size = 30;
    const el = document.createElement('div');
    el.className = 'bolt';
    el.style.setProperty('--bolt', color);
    el.style.width = el.style.height = size + 'px';
    el.style.left = (from.x - size / 2) + 'px';
    el.style.top = (from.y - size / 2) + 'px';
    els.fx.appendChild(el);
    const dx = to.x - from.x, dy = to.y - from.y;
    const anim = el.animate([
      { transform: 'translate(0,0) scale(.4)', opacity: 0.15 },
      { transform: `translate(${dx * 0.25}px, ${dy * 0.25 - 14}px) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${dx}px, ${dy}px) scale(1.25)`, opacity: 1 },
    ], { duration: 175, easing: 'cubic-bezier(.45,.05,.85,.6)', fill: 'forwards' });
    anim.finished.then(() => el.remove()).catch(() => {});
  }

  function flashScreen(color, alpha = 0.22) {
    const el = els.flash;
    el.style.background = color;
    el.animate([{ opacity: 0 }, { opacity: alpha, offset: 0.25 }, { opacity: 0 }], { duration: 340, easing: 'ease-out' });
  }

  /* VAAPI on the individual `translate` property so CSS transforms (fan, hover) stay intact. */
  function shake(el, amp = 8, dur = 320) {
    if (!el || REDUCED) return;
    el.animate([
      { translate: '0 0' }, { translate: `${-amp}px 1px`, offset: 0.15 }, { translate: `${amp * 0.85}px -2px`, offset: 0.32 },
      { translate: `${-amp * 0.6}px 1px`, offset: 0.5 }, { translate: `${amp * 0.35}px 0`, offset: 0.68 },
      { translate: `${-amp * 0.15}px 0`, offset: 0.84 }, { translate: '0 0' },
    ], { duration: dur, easing: 'ease-out' });
  }

  function pulseFlash(el, to = 0.95, dur = 240) {
    const f = el.querySelector('.card__flash');
    if (!f) return;
    f.animate([{ opacity: 0 }, { opacity: to, offset: 0.35 }, { opacity: 0 }], { duration: dur, easing: 'ease-out' });
  }

  /* ================= GAME STATE ================= */
  let S = null;

  function newPlayer(side, name) {
    return {
      side, name, hp: MAX_HP, maxHp: MAX_HP, energy: MAX_ENERGY, strength: 0, vuln: 0,
      hand: [], draw: [], discard: [], wards: [], turnPlays: [],
    };
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function makeDeck() { return shuffle(STARTER_DECK.map(id => ({ uid: nextUid(), id }))); }
  const wardTotal = p => p.wards.reduce((n, w) => n + w.hp, 0);
  const crackOpacity = w => (w.hp >= w.max ? 0 : 0.45 + 0.55 * (1 - w.hp / w.max));

  function drawCards(p, n) {
    for (let i = 0; i < n; i++) {
      if (!p.draw.length) {
        if (!p.discard.length) break;
        p.draw = shuffle(p.discard);
        p.discard = [];
      }
      p.hand.push(p.draw.pop());
    }
  }

  /* ================= RENDER: HUD / HAND / PILES / LOG ================= */
  function renderHud(side) {
    const p = S.players[side], pre = side === 'foe' ? 'foe' : 'self';
    els[pre + 'HpFill'].style.width = Math.max(0, (p.hp / p.maxHp) * 100) + '%';
    els[pre + 'HpText'].innerHTML = `${Math.max(0, p.hp)} <small>/ ${p.maxHp} HP</small>`;

    let mana = '';
    for (let i = 0; i < MAX_ENERGY; i++) {
      const lit = i < p.energy;
      const gem = lit ? (side === 'foe' ? 'purple' : 'blue') : 'empty';
      mana += `<svg class="mana-gem ${side === 'foe' ? '' : 'blue'} ${lit ? '' : 'empty'}" width="20" height="20" viewBox="0 0 20 18"><use href="#gem-${gem}"/></svg>`;
    }
    mana += `<span class="mana-label">${Math.max(0, p.energy)} / ${MAX_ENERGY}</span>`;
    els[pre + 'Mana'].innerHTML = mana;

    let st = '';
    if (p.vuln > 0) st += `<span class="status status--vuln">${p.vuln} Vulnerable</span>`;
    if (p.strength !== 0) st += `<span class="status status--str">${p.strength} Strength</span>`;
    els[pre + 'Status'].innerHTML = st;
    els[pre + 'Status'].hidden = !st;

    const total = wardTotal(p);
    const shield = els[pre + 'Shield'];
    shield.hidden = total <= 0;
    shield.querySelector('.def-num').textContent = total;
  }

  function handFan(i, n) {
    const half = n <= 1 ? 0 : [0, 5, 8, 10, 12][Math.min(n, 5)];
    const ang = n <= 1 ? 0 : -half + (2 * half) * (i / (n - 1));
    return { ang, y: Math.abs(ang) * 1.55 };
  }

  function renderHand() {
    const p = S.players.player, wrap = els.playerHand, hand = p.hand;
    wrap.innerHTML = '';
    const n = hand.length;
    hand.forEach((inst, i) => {
      const def = CARD_DEFS[inst.id];
      const el = buildCard(def, { cls: 'hand-card' });
      el.dataset.uid = inst.uid;
      const f = handFan(i, n);
      el.style.transform = `rotate(${f.ang}deg) translateY(${f.y}px)`;
      el.style.zIndex = i + 1;
      if (def.cost > p.energy) el.classList.add('is-unaffordable');
      el.addEventListener('click', () => onHandCardClick(inst.uid, el));
      wrap.appendChild(el);
    });
    refreshLock();
  }

  function refreshLock() {
    const ph = els.playerHand;
    ph.classList.toggle('is-locked', S.active !== 'player' || S.over);
    ph.classList.toggle('is-busy', S.busy && S.active === 'player' && !S.over);
    els.endTurnBtn.disabled = !(S.active === 'player' && !S.busy && !S.over);
  }

  function renderTurn() {
    els.turnMain.textContent = `TURN ${S.turn}`;
    els.turnSub.textContent = S.over ? 'DUEL OVER' : (S.active === 'player' ? 'YOUR TURN' : "OPPONENT'S TURN");
    refreshLock();
  }

  function renderFieldHint() {
    els.fieldHint.textContent = S.active === 'player' ? 'YOUR TURN — THROW A CARD ONTO THE TABLE' : "OPPONENT'S TURN…";
    els.fieldHint.style.visibility = (S.busy || S.over) ? 'hidden' : 'visible';
  }

  function renderOppHand() {
    const n = S.players.foe.hand.length, wrap = els.oppCards;
    wrap.innerHTML = '';
    const step = n > 1 ? Math.min(12, 28 / (n - 1)) : 0;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('div');
      d.className = 'opp-card-back';
      const off = i - (n - 1) / 2;
      d.style.cssText = `margin:0 -6px; z-index:${i}; transform:rotate(${off * step}deg) translateY(${Math.abs(off) * 2.2}px)`;
      wrap.appendChild(d);
    }
    els.oppHandText.textContent = `OPPONENT HAND: ${n} CARD${n === 1 ? '' : 'S'}`;
  }

  function renderPiles() {
    const p = S.players.player;
    els.deckLabel.textContent = `DECK: ${p.draw.length}`;
    els.discardLabel.textContent = `DISCARD: ${p.discard.length}`;
  }

  function renderAll() {
    renderTurn();
    renderHud('foe');
    renderHud('player');
    renderHand();
    renderWards('foe');
    renderWards('player');
    renderOppHand();
    renderPiles();
    renderFieldHint();
  }

  function addLog(kind, html) {
    const pill = document.createElement('div');
    pill.className = 'log-pill';
    pill.innerHTML = `<div class="log-icon ${kind}">${LOG_ICONS[kind]}</div><span>${html}</span>`;
    els.logItems.prepend(pill);
    while (els.logItems.children.length > 4) els.logItems.lastElementChild.remove();
  }

  /* ================= WARD DOM ================= */
  function buildWardEl(w) {
    const el = buildCard(CARD_DEFS[w.id], { pillValue: w.hp, cracks: crackOpacity(w), cls: 'ward-card' });
    el.dataset.ward = w.uid;
    return el;
  }
  function renderWards(side) {
    const row = side === 'foe' ? els.foeWards : els.selfWards;
    row.innerHTML = '';
    S.players[side].wards.forEach(w => row.appendChild(buildWardEl(w)));
  }
  const wardRow = side => (side === 'foe' ? els.foeWards : els.selfWards);
  const wardEl = (side, uid) => wardRow(side).querySelector(`[data-ward="${uid}"]`);
  function updateWardEl(el, w) {
    el.querySelector('.card__pill span').textContent = w.hp;
    el.querySelector('.card__cracks').style.opacity = crackOpacity(w);
  }

  /* Anchor points for floats / bolts, in stage coords. */
  function anchor(side, kind) {
    if (kind === 'hp') return centerOf(side === 'foe' ? els.foeHpTrack : els.selfHpTrack);
    if (kind === 'hud') return centerOf(side === 'foe' ? els.foeHud : els.selfHud);
    if (kind === 'wards') {
      const row = wardRow(side);
      const first = row.firstElementChild;
      return first ? centerOf(first) : centerOf(row);
    }
    return centerOf(side === 'foe' ? els.foeHud : els.selfHud);
  }

  /* ================= THROW / ACTIVATE / SHATTER VISUALS ================= */
  function captureHandSource(el) {
    // Visual center, width and rotation of a hand card, in stage coords (so hover scale is kept).
    const c = centerOf(el);
    const tf = getComputedStyle(el).transform;
    const m = new DOMMatrix(tf === 'none' ? '' : tf);
    const sc = Math.hypot(m.a, m.b) || 1;
    return { cx: c.x, cy: c.y, w: el.offsetWidth * sc, rot: Math.atan2(m.b, m.a) * 180 / Math.PI };
  }
  function oppSource() {
    const c = centerOf(els.oppCards);
    return { cx: c.x, cy: c.y, w: 46, rot: rand(-22, -10) };
  }

  function createFlyCard(def, destW, target, opts = {}) {
    const el = buildCard(def, { pillValue: opts.pillValue });
    el.classList.add('fly-card');
    el.style.setProperty('--card-w', destW + 'px');
    el.style.left = (target.x - destW / 2) + 'px';
    el.style.top = (target.y - destW * 0.7) + 'px';
    els.flyLayer.appendChild(el);
    return el;
  }

  function throwCard(el, destW, src, target, opts = {}) {
    const { arc = 80, fromFoe = false, duration = 330 } = opts;
    const dx = src.cx - target.x, dy = src.cy - target.y;
    const s0 = Math.max(0.2, src.w / destW);
    const spin = fromFoe ? 1 : -1;
    const frames = [
      { transform: `translate(${dx}px, ${dy}px) rotate(${src.rot}deg) scale(${s0})`, opacity: fromFoe ? 0.35 : 1 },
      { offset: 0.5, transform: `translate(${dx * 0.45}px, ${dy * 0.55 - arc}px) rotate(${src.rot * 0.3 + spin * 7}deg) scale(${((s0 + 1) / 2) * 1.08})`, opacity: 1 },
      { transform: 'translate(0px, 0px) rotate(0deg) scale(1.05)', opacity: 1 },
    ];
    return el.animate(frames, { duration, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' }).finished.catch(() => {});
  }

  function landCard(el, center) {
    el.getAnimations().forEach(a => a.cancel());
    const anim = el.animate([
      { transform: 'translate(0,0) scale(1.09)' },
      { transform: 'translate(0,3px) scale(.955)', offset: 0.42 },
      { transform: 'translate(0,0) scale(1)' },
    ], { duration: 200, easing: 'ease-out' });
    spawnRing(center, { color: 'rgba(255,225,160,.9)', from: 0.45, to: 1.15, size: 150, duration: 320, border: 2 });
    return anim.finished.catch(() => {});
  }

  async function chargeCard(el) {
    el.querySelector('.card__cracks').animate([{ opacity: 0 }, { opacity: 0.45, offset: 0.6 }, { opacity: 1 }], { duration: 240, fill: 'forwards', easing: 'ease-in' });
    pulseFlash(el, 0.9, 230);
    shake(el, 3.5, 240);
    const anim = el.animate([
      { filter: 'brightness(1) drop-shadow(0 0 0 rgba(255,205,100,0))' },
      { filter: 'brightness(1.6) drop-shadow(0 0 18px rgba(255,210,110,.9))', offset: 0.6 },
      { filter: 'brightness(2.1) drop-shadow(0 0 26px rgba(255,230,170,1))' },
    ], { duration: 240, easing: 'ease-in' });
    await anim.finished.catch(() => {});
  }

  function shatterCard(el, center, type, opts = {}) {
    const pal = TYPE_PALETTE[type] || TYPE_PALETTE.attack;
    pulseFlash(el, 1, 150);
    spawnRing(center, { color: pal[2], from: 0.55, to: 1.45, size: 170, duration: 360, border: 4 });
    spawnShards(center, type, opts);
    const anim = el.animate([
      { opacity: 1, transform: 'scale(1.06)', filter: 'brightness(1.6)' },
      { opacity: 0, transform: 'scale(1.2)', filter: 'brightness(2.4)' },
    ], { duration: 110, easing: 'ease-out', fill: 'forwards' });
    anim.finished.then(() => el.remove()).catch(() => {});
  }

  function celebrateWard(el) {
    const c = centerOf(el);
    spawnRing(c, { color: '#8fc6ff', from: 0.55, to: 1.35, size: 160, duration: 380, border: 3 });
    el.animate([
      { filter: 'brightness(1.9) drop-shadow(0 0 20px rgba(120,190,255,.9))' },
      { filter: 'brightness(1.15) drop-shadow(0 0 10px rgba(120,190,255,.5))', offset: 0.5 },
      { filter: 'brightness(1) drop-shadow(0 0 0 rgba(120,190,255,0))' },
    ], { duration: 420, easing: 'ease-out' });
  }

  function denyCard(el) {
    shake(el, 6, 280);
    els.selfMana.animate([{ opacity: 1 }, { opacity: 0.3, offset: 0.3 }, { opacity: 1 }, { opacity: 0.3, offset: 0.75 }, { opacity: 1 }], { duration: 420 });
  }

  /* ================= RULES-ISH EFFECTS ================= */
  function wardSlotCenter(side, index, count) {
    const zc = centerOf(wardRow(side));
    const total = count * WARD_W + (count - 1) * WARD_GAP;
    return { x: zc.x - total / 2 + index * (WARD_W + WARD_GAP) + WARD_W / 2, y: zc.y };
  }

  function createGhostAt(w, rect) {
    const ghost = buildCard(CARD_DEFS[w.id], { pillValue: w.hp, cracks: crackOpacity(w) });
    ghost.classList.add('fly-card');
    ghost.style.setProperty('--card-w', rect.w + 'px');
    ghost.style.left = rect.x + 'px';
    ghost.style.top = rect.y + 'px';
    els.flyLayer.appendChild(ghost);
    return ghost;
  }

  async function applyDamage(targetSide, amount) {
    const t = S.players[targetSide];
    let remaining = amount, absorbed = 0, hpDmg = 0;
    // Wards soak first, oldest first, mirroring one pooled Block total.
    let i = 0;
    while (i < t.wards.length && remaining > 0) {
      const w = t.wards[i];
      const take = Math.min(w.hp, remaining);
      w.hp -= take; remaining -= take; absorbed += take;
      const el = wardEl(targetSide, w.uid);
      const rect = el ? rectInStage(el) : null;
      if (w.hp <= 0) {
        t.wards.splice(i, 1);
        t.discard.push(w.card); // a shattered ward goes to its owner's discard pile
        renderPiles();
        if (el) {
          const ghost = createGhostAt(w, rect);
          el.remove();
          shatterCard(ghost, rectCenter(rect), 'skill', { count: 14, power: 0.9 });
        }
        if (rect) floatText(`-${take}`, rectCenter(rect), 'float--block', 650);
      } else {
        if (el) { updateWardEl(el, w); pulseFlash(el, 0.95, 220); shake(el, 9, 340); }
        if (rect) floatText(`-${take}`, rectCenter(rect), 'float--block', 650);
      }
    }
    const hpPos = anchor(targetSide, 'hp');
    if (absorbed > 0) await sleep(170);
    if (remaining > 0) {
      hpDmg = Math.min(remaining, t.hp);
      t.hp = Math.max(0, t.hp - hpDmg);
      renderHud(targetSide);
      const hudEl = targetSide === 'foe' ? els.foeHud : els.selfHud;
      shake(hudEl, 10, 360);
      flashScreen(
        targetSide === 'player'
          ? 'radial-gradient(circle at 50% 82%, rgba(255,60,50,.8), rgba(255,60,50,0) 62%)'
          : 'radial-gradient(circle at 22% 16%, rgba(255,210,130,.6), rgba(255,210,130,0) 56%)',
        targetSide === 'player' ? 0.42 : 0.3
      );
      floatText(`-${hpDmg}`, hpPos, 'float--dmg', 980);
      await sleep(130);
    } else {
      renderHud(targetSide); // refresh shield badge
      if (absorbed > 0) floatText('BLOCKED', hpPos, 'float--absorb', 840);
      await sleep(90);
    }
    return { absorbed, hpDmg };
  }

  async function applyAttack(side, def, origin) {
    const target = other(side), t = S.players[target];
    const raw = def.dmg + S.players[side].strength;
    const dmg = t.vuln > 0 ? Math.floor(raw * 1.5) : raw;
    const boltColor = side === 'player' ? '#ffb14a' : '#c084fc';
    const impact = anchor(target, t.wards.length ? 'wards' : (target === 'player' ? 'hud' : 'hp'));
    spawnBolt(origin, impact, boltColor);
    await sleep(175);
    spawnRing(impact, { color: boltColor, from: 0.3, to: 1.15, size: 120, duration: 300 });
    const res = await applyDamage(target, dmg);
    if (def.vuln && t.hp > 0) {
      t.vuln += def.vuln;
      renderHud(target);
      await sleep(130);
      const vp = anchor(target, 'hp');
      if (res.absorbed > 0) vp.x += 150; // keep clear of the BLOCKED float
      floatText(`${def.vuln} VULNERABLE`, vp, 'float--debuff', 980, 10);
      spawnRing(anchor(target, 'hp'), { color: '#ff7a66', from: 0.35, to: 1.0, size: 150, duration: 340, border: 2 });
    }
    return { dmg, ...res };
  }

  async function applyPower(side, def) {
    const p = S.players[side];
    p.strength += def.str;
    renderHud(side);
    floatText(`+${def.str} STRENGTH`, anchor(side, 'hp'), 'float--buff', 950);
    spawnRing(centerOf(side === 'foe' ? els.foeHud : els.selfHud), { color: '#ffe08a', from: 0.5, to: 1.3, size: 200, duration: 420 });
    await sleep(140);
  }

  /* ================= PLAY ONE CARD ================= */
  async function playCard(side, inst, sourceEl) {
    const p = S.players[side], def = CARD_DEFS[inst.id];
    const who = side === 'player' ? 'You' : 'Malakor';
    const src = side === 'player' ? captureHandSource(sourceEl) : oppSource();

    S.busy = true;
    refreshLock(); renderTurn(); renderFieldHint();

    // The card leaves the hand and pays its energy the moment it is released.
    p.hand = p.hand.filter(c => c !== inst);
    p.energy -= def.cost;
    p.turnPlays.push(def.id);
    if (side === 'player') renderHand(); else renderOppHand();
    renderHud(side); renderTurn();

    if (def.ward) {
      // Defense cards are thrown straight onto the owner's ward line and stay there.
      const target = wardSlotCenter(side, p.wards.length, p.wards.length + 1);
      const clone = createFlyCard(def, WARD_W, target);
      await throwCard(clone, WARD_W, src, target, { arc: 70, fromFoe: side === 'foe' });
      await landCard(clone, target);
      clone.remove();
      const ward = { uid: inst.uid, id: inst.id, hp: def.ward, max: def.ward, card: inst };
      p.wards.push(ward);
      const real = buildWardEl(ward);
      wardRow(side).appendChild(real);
      celebrateWard(real);
      renderHud(side); renderTurn(); renderFieldHint();
      addLog('skill', `<b>${who}:</b> ${def.name} — ${def.ward} Block ward`);
      await sleep(170);
      return;
    }

    // Everything else is thrown onto the centre of the table, cracks as it fires, and shatters.
    const fieldC = centerOf(els.field);
    const clone = createFlyCard(def, FIELD_W, fieldC);
    await throwCard(clone, FIELD_W, src, fieldC, { arc: 95, fromFoe: side === 'foe' });
    await landCard(clone, fieldC);
    await sleep(170);
    await chargeCard(clone);

    // --- activation ---
    shatterCard(clone, fieldC, def.type, { count: def.dmg ? 18 : 12, power: def.dmg ? 1.1 : 0.8 });
    if (def.dmg) {
      const target = other(side);
      const res = await applyAttack(side, def, fieldC);
      p.discard.push(inst); renderPiles(); // spent cards go to their owner's discard pile
      const stillAlive = S.players[target].hp > 0;
      const vulnTxt = def.vuln && stillAlive ? ` + ${def.vuln} Vulnerable` : '';
      addLog('attack', `<b>${who}:</b> ${def.name} — ${res.dmg} damage${vulnTxt}`);
      if (S.players[target].hp <= 0) { await finishMatch(side); return; }
    } else if (def.str) {
      await applyPower(side, def);
      p.discard.push(inst); renderPiles();
      addLog('power', `<b>${who}:</b> ${def.name} — +${def.str} Strength`);
    }
    renderHud(side); renderTurn(); renderFieldHint();
    await sleep(200);
  }

  async function onHandCardClick(uid, el) {
    if (S.over || S.busy || S.active !== 'player') return;
    const p = S.players.player;
    const inst = p.hand.find(c => c.uid === uid);
    if (!inst) return;
    const def = CARD_DEFS[inst.id];
    if (def.cost > p.energy) { denyCard(el); return; }
    stopTimer();
    S.busy = true;
    refreshLock();
    await playCard('player', inst, el);
    if (S.over) return;
    S.busy = false;
    renderTurn(); renderFieldHint();
    startTimer();
    if (S.auto) scheduleAuto();
  }

  /* ================= TIMER ================= */
  let timerHandle = null, timerDeadline = 0, timerLeft = TURN_TIME;
  let autoTimer = null, restartTimer = null;

  function updateTimerText() {
    els.timerText.textContent = `${Math.max(0, Math.ceil(timerLeft))}s`;
    els.timerWrap.style.opacity = S.active === 'player' ? '1' : '0.55';
  }
  function stopTimer() {
    if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
  }
  function startTimer() {
    stopTimer();
    if (S.over || S.active !== 'player') { updateTimerText(); return; }
    timerLeft = TURN_TIME;
    timerDeadline = performance.now() + TURN_TIME * 1000;
    updateTimerText();
    timerHandle = setInterval(() => {
      if (S.over || S.active !== 'player' || S.busy) return;
      timerLeft = Math.max(0, (timerDeadline - performance.now()) / 1000);
      updateTimerText();
      if (timerLeft <= 0) { stopTimer(); endPlayerTurn(); }
    }, 150);
  }

  /* ================= TURNS ================= */
  async function dealHandIn() {
    if (REDUCED) return;
    const cards = [...els.playerHand.children];
    cards.forEach((el, i) => {
      el.animate([
        { opacity: 0, translate: '0 80px' },
        { opacity: 1, translate: '0 0' },
      ], { duration: 320, delay: 60 + i * 65, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
    });
    await sleep(60 + cards.length * 65 + 260);
  }

  // Block does not carry over: surviving wards crumble at the start of their owner's turn.
  async function expireWards(side) {
    const p = S.players[side];
    const row = wardRow(side);
    if (!p.wards.length) return;
    const cards = [...row.children];
    floatText('EXPIRED', centerOf(row), 'float--absorb', 780, -8);
    cards.forEach((el, i) => {
      el.animate([
        { opacity: 1, translate: '0 0', filter: 'brightness(1) blur(0)' },
        { opacity: 0, translate: '0 16px', filter: 'brightness(1.5) blur(4px)' },
      ], { duration: 360, delay: i * 60, easing: 'ease-in', fill: 'forwards' });
    });
    await sleep(360 + (cards.length - 1) * 60 + 20);
    p.discard.push(...p.wards.map(w => w.card)); // expired wards go back to their owner's discard pile
    p.wards = [];
    row.innerHTML = '';
    renderHud(side); renderPiles();
  }

  async function beginPlayerTurn(first = false) {
    const p = S.players.player;
    S.active = 'player';
    S.busy = true;
    if (!first) S.turn += 1;
    timerLeft = TURN_TIME; updateTimerText();
    renderTurn(); renderFieldHint();
    if (!first) await expireWards('player');
    p.energy = MAX_ENERGY;
    p.turnPlays = [];
    drawCards(p, HAND_SIZE);
    S.busy = false;
    renderAll();
    await dealHandIn();
    startTimer();
    if (S.auto) scheduleAuto();
  }

  async function endPlayerTurn() {
    if (S.over || S.busy || S.active !== 'player') return;
    S.busy = true;
    stopTimer();
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    refreshLock(); renderFieldHint();
    const p = S.players.player;

    // Discard whatever is left in hand.
    const cards = [...els.playerHand.children];
    cards.forEach((el, i) => el.animate(
      [{ opacity: 1 }, { opacity: 0, translate: '0 70px' }],
      { duration: 240, delay: i * 28, easing: 'ease-in', fill: 'forwards' }
    ));
    await sleep(cards.length ? 240 + (cards.length - 1) * 28 + 20 : 0);
    p.discard.push(...p.hand);
    p.hand = [];
    renderHand(); renderPiles();
    // Vulnerable ticks down at the end of the afflicted player's own turn.
    if (p.vuln > 0) { p.vuln -= 1; renderHud('player'); }
    await sleep(200);
    await runOpponentTurn();
  }

  async function runOpponentTurn() {
    const foe = S.players.foe;
    S.active = 'foe';
    S.busy = true;
    timerLeft = TURN_TIME; updateTimerText(); // dimmed placeholder while the foe plays
    renderTurn(); renderFieldHint();
    els.playerHand.classList.add('is-locked');
    renderOppHand();
    await sleep(420);

    // Foe turn start: old wards crumble, energy refills, draw a fresh hand.
    await expireWards('foe');
    foe.energy = MAX_ENERGY;
    foe.turnPlays = [];
    // The foe already holds their opening hand on turn 1; later turns draw a fresh one.
    if (foe.hand.length < HAND_SIZE) drawCards(foe, HAND_SIZE - foe.hand.length);
    renderHud('foe'); renderOppHand(); renderPiles(); renderTurn(); renderFieldHint();
    await sleep(620);

    let guard = 0;
    while (!S.over && guard++ < 6) {
      const inst = pickAiCard(foe);
      if (!inst) break;
      await playCard('foe', inst, null);
      if (S.over) return;
      await sleep(230);
    }

    // Foe end of turn: discard, tick their Vulnerable.
    foe.discard.push(...foe.hand);
    foe.hand = [];
    if (foe.vuln > 0) foe.vuln -= 1;
    await sleep(280);
    renderOppHand(); renderPiles(); renderHud('foe');
    await sleep(320);
    await beginPlayerTurn(false);
  }

  /* ================= OPPONENT / AUTO-PLAY DECISION ================= */
  function pickAiCard(p) {
    const playable = p.hand.filter(c => CARD_DEFS[c.id].cost <= p.energy);
    if (!playable.length) return null;
    const tgt = S.players[other(p.side)];
    const tgtBlock = wardTotal(tgt);
    const plays = p.turnPlays;
    const find = id => playable.find(c => c.id === id);
    const sharpen = find('sharpen'), sunder = find('sunder'), strike = find('strike'), defend = find('defend');
    if (sharpen) return sharpen; // once per turn; boosts everything thrown after it
    if (sunder) return sunder; // cost 2: biggest hit + Vulnerable
    if (strike && (tgtBlock <= 5 || plays.includes('defend') || !defend)) return strike;
    if (defend && p.wards.length < 2) return defend; // at most two wards on the table
    return null;
  }

  function scheduleAuto() {
    if (autoTimer) clearTimeout(autoTimer);
    autoTimer = setTimeout(async () => {
      autoTimer = null;
      if (!S.auto || S.over || S.busy || S.active !== 'player') return;
      const inst = pickAiCard(S.players.player);
      const el = inst && els.playerHand.querySelector(`[data-uid="${inst.uid}"]`);
      if (inst && el) {
        stopTimer();
        S.busy = true;
        refreshLock();
        await playCard('player', inst, el);
        if (S.over) return;
        S.busy = false;
        renderTurn(); renderFieldHint();
        startTimer();
        if (S.auto) scheduleAuto();
      } else {
        endPlayerTurn();
      }
    }, 800);
  }

  /* ================= MATCH END / START ================= */
  async function finishMatch(winner) {
    if (S.over) return;
    S.over = true;
    S.busy = true;
    stopTimer();
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    renderTurn(); refreshLock(); renderFieldHint();
    const won = winner === 'player';
    addLog('power', won ? '<b>Victory!</b> Malakor falls.' : '<b>Defeat.</b> Aeloria falls.');
    await sleep(750);
    els.overlayTitle.textContent = won ? 'VICTORY' : 'DEFEAT';
    els.overlayText.textContent = won ? 'Malakor falls. The arena is yours.' : 'Aeloria falls. Malakor takes the arena.';
    els.overlay.hidden = false;
    if (S.auto) {
      // Scheduled rather than awaited so the finished match's async chain can bail out on S.over.
      restartTimer = setTimeout(() => {
        restartTimer = null;
        if (S.over) startGame(true);
      }, 2800);
    }
  }

  function syncAutoUi() {
    els.autoBtn.setAttribute('aria-pressed', String(!!S.auto));
    els.autoLabel.textContent = S.auto ? 'AUTO-PLAY: ON' : 'AUTO-PLAY: OFF';
  }

  function startGame(auto = false) {
    stopTimer();
    if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
    if (restartTimer) { clearTimeout(restartTimer); restartTimer = null; }
    els.overlay.hidden = true;
    els.logItems.innerHTML = '';
    els.fx.innerHTML = '';
    els.flyLayer.innerHTML = '';
    S = {
      turn: 1, active: 'player', busy: true, over: false, auto: !!auto,
      players: { player: newPlayer('player', 'Aeloria'), foe: newPlayer('foe', 'Malakor') },
    };
    S.players.player.draw = makeDeck();
    S.players.foe.draw = makeDeck();
    drawCards(S.players.foe, HAND_SIZE); // foe opening hand (hidden behind card backs)
    const p = S.players.player;
    p.energy = MAX_ENERGY;
    p.turnPlays = [];
    drawCards(p, HAND_SIZE);
    S.busy = false;
    syncAutoUi();
    renderAll();
    addLog('power', '<b>Duel start.</b> Throw a card onto the table.');
    updateTimerText();
    dealHandIn().then(() => { startTimer(); if (S.auto) scheduleAuto(); });
  }

  /* ================= BOOT ================= */
  function rescaleStage() {
    const s = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
    els.stage.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  function bindEvents() {
    window.addEventListener('resize', rescaleStage);
    els.endTurnBtn.addEventListener('click', endPlayerTurn);
    els.againBtn.addEventListener('click', () => startGame(S.auto));
    els.autoBtn.addEventListener('click', () => {
      if (S.over) return;
      S.auto = !S.auto;
      syncAutoUi();
      if (S.auto) {
        if (S.active === 'player' && !S.busy) scheduleAuto();
      } else if (autoTimer) {
        clearTimeout(autoTimer);
        autoTimer = null;
      }
    });
    window.addEventListener('keydown', e => {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'e' || e.key === 'E') endPlayerTurn();
    });
  }

  function init() {
    els = {};
    document.querySelectorAll('[id]').forEach(el => { els[el.id] = el; });
    rescaleStage();
    bindEvents();
    startGame(false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
