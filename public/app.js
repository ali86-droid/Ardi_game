/* Ardi (أرضي) client: plain JS, no build step. */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const app = $('#app');
  const overlayRoot = $('#overlay-root');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('ardi:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem('ardi:' + k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem('ardi:' + k); } catch {} },
  };

  const params = new URLSearchParams(location.search);
  { // An invite link for a different game replaces any saved session.
    const saved = store.get('session', null);
    const linkCode = (params.get('code') || '').toUpperCase();
    if (saved && linkCode && saved.code !== linkCode) store.del('session');
  }
  const S = {
    lang: store.get('lang', (navigator.language || '').startsWith('en') ? 'en' : 'ar'),
    name: store.get('name', ''),
    session: store.get('session', null),
    catalog: null,
    game: null,
    receivedAt: 0,
    view: 'home',
    joinCode: (params.get('code') || '').toUpperCase(),
    peek: null,
    create: { mode: 'party', region: 'jo', maxPlayers: 6, clockSeconds: 45, answerMode: 'choices', uniqueCategories: true,
      teams: 2, rounds: 12, categories: null },
    board: (params.get('board') || '').toUpperCase() || null,
    duelKey: null,
    lastFlashAt: 0,
    spin: null,
    connected: false,
  };

  // ---------- i18n ----------
  const t = (k, vars = {}) => {
    let s = (I18N[S.lang] && I18N[S.lang][k]) ?? I18N.en[k] ?? k;
    if (typeof s === 'string') for (const [a, b] of Object.entries(vars)) s = s.replaceAll('{' + a + '}', b);
    return s;
  };
  const L = (pair) => (Array.isArray(pair) ? pair[S.lang === 'en' ? 0 : 1] : pair);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function applyLang() {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = `${t('brand')} · ${S.lang === 'ar' ? 'Ardi' : 'أرضي'}`;
  }

  // ---------- helpers ----------
  const cat = (id) => S.catalog?.categories.find((c) => c.id === id);
  const region = (id) => S.catalog?.regions.find((r) => r.id === id);
  const player = (id) => S.game?.players.find((p) => p.id === id);
  const meId = () => S.session?.playerId;
  const isHost = () => S.game && S.game.hostId === meId();
  const toastEl = $('#toast');
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }
  const announce = (msg) => { $('#sr').textContent = msg; };
  const serverRemaining = (deadline) => {
    if (!deadline || !S.game) return 0;
    return Math.max(0, deadline - S.game.serverNow - (Date.now() - S.receivedAt));
  };
  const logo = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="2" y="2" width="13" height="13" rx="3" fill="#1F4BFF"/><rect x="17" y="2" width="13" height="13" rx="3" fill="#FFC83D"/><rect x="2" y="17" width="13" height="13" rx="3" fill="#19C2B0"/><rect x="17" y="17" width="13" height="13" rx="3" fill="#8B5CF6"/></svg>`;

  function topbar(extra = '') {
    return `<header class="topbar">
      <div class="brand">${logo}<span>${t('brand')}</span></div>
      <div class="row">${extra}<button class="btn-ghost" data-act="lang" data-key="lang">${t('lang')}</button></div>
    </header>`;
  }

  // ---------- socket ----------
  const socket = io({ transports: ['websocket', 'polling'] });
  const emit = (ev, payload = {}) => new Promise((resolve) => {
    socket.timeout(8000).emit(ev, payload, (e, res) => {
      if (e) { toast(t('err_server')); return resolve({ ok: false, error: 'server' }); }
      if (!res.ok && res.error !== 'turn') toast(t('err_' + res.error));
      resolve(res);
    });
  });

  socket.on('connect', async () => {
    S.connected = true;
    if (S.board) {
      const res = await new Promise((r) => socket.emit('watch', { code: S.board }, r));
      if (!res?.ok) { toast(t('err_nogame')); S.board = null; }
      render(); return;
    }
    if (S.session) {
      const res = await new Promise((r) => socket.emit('resume', S.session, r));
      if (!res?.ok) { S.session = null; store.del('session'); S.game = null; render(); }
    }
    render();
  });
  socket.on('disconnect', () => { S.connected = false; if (S.game) toast(t('reconnecting')); });
  socket.on('state', (g) => {
    const prev = S.game;
    S.game = g;
    S.receivedAt = Date.now();
    onTransition(prev, g);
    render();
  });
  socket.on('reaction', ({ from, emoji }) => {
    const el = document.createElement('div');
    el.className = 'float';
    el.textContent = emoji;
    el.style.insetInlineStart = (10 + Math.random() * 80) + '%';
    el.title = player(from)?.name || '';
    $('#reactions').appendChild(el);
    setTimeout(() => el.remove(), 2100);
  });

  function onTransition(prev, g) {
    if (!prev || prev.phase !== g.phase) {
      if (g.phase === 'spinning') startSpin(g);
      if (g.phase === 'choosing' && g.challengerId === meId()) { announce(t('yourTurnPick')); navigator.vibrate?.(60); }
      if (g.phase === 'duel-result' && g.duel) {
        const w = player(g.duel.winnerId);
        announce(t('wins', { name: w?.name || '' }));
      }
    }
    if (g.phase === 'duel' && g.duel?.active === meId() && prev?.duel?.active !== meId()) navigator.vibrate?.(40);
  }

  // ---------- spin animation ----------
  function startSpin(g) {
    clearInterval(S.spin);
    const alive = g.players.filter((p) => p.alive).map((p) => p.id);
    const until = Date.now() + Math.max(0, (g.deadline - g.serverNow) - 400);
    S.spin = setInterval(() => {
      const board = $('.board');
      if (!board) return;
      board.querySelectorAll('.spin-hi').forEach((el) => el.classList.remove('spin-hi'));
      const done = Date.now() >= until || S.game?.phase !== 'spinning';
      const pick = done ? S.game.challengerId : alive[Math.floor(Math.random() * alive.length)];
      board.querySelectorAll(`[data-owner="${pick}"]`).forEach((el) => el.classList.add('spin-hi'));
      if (done) clearInterval(S.spin);
    }, 120);
  }

  // ---------- views ----------
  function render() {
    applyLang();
    const focusKey = document.activeElement?.dataset?.key;
    if (!S.catalog) { app.innerHTML = topbar(); return; }
    const g = S.game;
    if (g?.mode === 'party') { overlayRoot.innerHTML = ''; S.duelKey = null; window.ArdiParty.render(g); restoreFocus(focusKey); return; }
    if (!g) S.view === 'create' ? renderCreate() : renderHome();
    else if (g.phase === 'lobby') renderLobby(g);
    else if (g.phase === 'finished') renderFinished(g);
    else renderGame(g);
    renderDuel(g);
    if (g?.grid && g.phase !== 'duel-result') rememberOwners(g);
    restoreFocus(focusKey);
  }
  function restoreFocus(key) { if (key) $(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true }); }

  function renderHome() {
    const peek = S.peek;
    app.innerHTML = `${topbar()}
    <div class="stack">
      <div class="hero">
        <div class="hero-tiles" aria-hidden="true">${['#E69F00','#56B4E9','#009E73','#F0E442','#0072B2','#D55E00','#CC79A7','#56B4E9','#E69F00','#009E73','#CC79A7','#F0E442'].map((c, i) => `<span style="--c:${c};--i:${i}"></span>`).join('')}</div>
        <h1>${t('tagline')}</h1>
      </div>
      <div class="card stack">
        <div>
          <label for="name">${t('yourName')}</label>
          <input type="text" id="name" data-key="name" maxlength="20" autocomplete="nickname" placeholder="${esc(t('namePh'))}" value="${esc(S.name)}" />
        </div>
        <div class="stack-sm">
          <label for="code">${t('joinCode')}</label>
          <div class="row">
            <input type="text" id="code" data-key="code" class="code grow" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="${t('codePh')}" value="${esc(S.joinCode)}" />
            <button class="btn-primary" data-act="join" data-key="join">${t('join')}</button>
          </div>
          ${peek ? `<p class="field-hint">${peek.mode === 'party' ? (peek.dj ? '🎤 ' + t('modeDj') : '🎧 ' + t('modeParty')) : `${region(peek.region)?.flag || ''} ${esc(L(region(peek.region)?.name))}`} · ${peek.players}/${peek.maxPlayers}</p>` : ''}
        </div>
        <div class="divider">${t('or')}</div>
        <button class="btn-block btn-lg" data-act="toCreate" data-key="toCreate">${t('create')}</button>
      </div>
      <details class="card how">
        <summary><h3 style="display:inline">${t('how')}</h3></summary>
        <ol style="margin-top:12px">${t('howSteps').map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
      </details>
    </div>`;
    $('#name').addEventListener('input', (e) => { S.name = e.target.value; store.set('name', S.name); });
    const code = $('#code');
    code.addEventListener('input', (e) => {
      S.joinCode = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
      e.target.value = S.joinCode;
      if (S.joinCode.length === 5) doPeek();
    });
    code.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });
  }

  async function doPeek() {
    const res = await new Promise((r) => socket.emit('peek', { code: S.joinCode }, r));
    S.peek = res?.ok ? res : null;
    if (!S.game && S.view === 'home') {
      const hint = $('.field-hint');
      if (S.peek && !hint) render();
    }
  }

  function renderCreate() {
    const c = S.create;
    app.innerHTML = `${topbar()}
    <div class="stack">
      <div class="row"><button class="btn-ghost" data-act="toHome" data-key="back">${S.lang === 'ar' ? '→' : '←'} ${t('back')}</button></div>
      <h1>${t('newGame')}</h1>
      <div class="card stack">
        <div>
          <label for="name">${t('yourName')}</label>
          <input type="text" id="name" data-key="name" maxlength="20" autocomplete="nickname" placeholder="${esc(t('namePh'))}" value="${esc(S.name)}" />
        </div>
        <div>
          <label id="lbl-gm">${t('gameMode')}</label>
          <div class="mode-grid" role="group" aria-labelledby="lbl-gm">
            <button class="mode-card" data-act="gmode" data-m="party" data-key="gm-party" aria-pressed="${c.mode === 'party' && !c.dj}"><span class="mc-ico">🎧</span><span class="mc-nm">${t('modeParty')}</span><span class="mc-sub">${t('modePartySub')}</span></button>
            <button class="mode-card" data-act="gmode" data-m="dj" data-key="gm-dj" aria-pressed="${c.mode === 'party' && !!c.dj}"><span class="mc-ico">🎤</span><span class="mc-nm">${t('modeDj')}</span><span class="mc-sub">${t('modeDjSub')}</span></button>
            <button class="mode-card" data-act="gmode" data-m="floor" data-key="gm-floor" aria-pressed="${c.mode === 'floor'}"><span class="mc-ico">🗺️</span><span class="mc-nm">${t('modeFloor')}</span><span class="mc-sub">${t('modeFloorSub')}</span></button>
          </div>
        </div>
        ${c.mode === 'party' ? window.ArdiParty.createFields(c) : `
        <div>
          <label id="lbl-region">${t('region')}</label>
          <div class="chips" role="group" aria-labelledby="lbl-region">
            ${S.catalog.regions.map((r) => `<button class="chip" data-act="region" data-id="${r.id}" data-key="region-${r.id}" aria-pressed="${c.region === r.id}">${r.flag} ${esc(L(r.name))}</button>`).join('')}
          </div>
        </div>
        <div class="row between">
          <label id="lbl-players" style="margin:0">${t('players')}</label>
          <div class="stepper" role="group" aria-labelledby="lbl-players">
            <button data-act="players" data-d="-1" data-key="pminus" aria-label="−">−</button>
            <output aria-live="polite">${c.maxPlayers}</output>
            <button data-act="players" data-d="1" data-key="pplus" aria-label="+">+</button>
          </div>
        </div>
        <div>
          <label id="lbl-clock">${t('clock')}</label>
          <div class="chips" role="group" aria-labelledby="lbl-clock">
            ${[30, 45, 60, 90].map((s) => `<button class="chip" data-act="clock" data-s="${s}" data-key="clock-${s}" aria-pressed="${c.clockSeconds === s}">${s}${t('seconds')}</button>`).join('')}
          </div>
        </div>
        <div>
          <label id="lbl-mode">${t('answerMode')}</label>
          <div class="chips" role="group" aria-labelledby="lbl-mode">
            ${['choices', 'typed'].map((m) => `<button class="chip" data-act="mode" data-m="${m}" data-key="mode-${m}" aria-pressed="${c.answerMode === m}">${t(m)}</button>`).join('')}
          </div>
        </div>
        <label class="switch"><span>${t('uniqueCats')}</span><input type="checkbox" id="unique" ${c.uniqueCategories ? 'checked' : ''} /></label>`}
      </div>
      <div class="sticky-cta"><button class="btn-primary btn-block btn-lg" data-act="create" data-key="create">${t('createGame')}</button></div>
    </div>`;
    $('#name').addEventListener('input', (e) => { S.name = e.target.value; store.set('name', S.name); });
    $('#unique')?.addEventListener('change', (e) => { S.create.uniqueCategories = e.target.checked; });
  }

  function renderLobby(g) {
    const me = player(meId());
    const reg = region(g.region);
    const pack = S.catalog.categories.filter((c) => c.region === g.region);
    const general = S.catalog.categories.filter((c) => c.region === null && c.type !== 'audio' && c.type !== 'dj');
    const takenBy = (id) => g.players.find((p) => p.category === id && p.id !== meId());
    const catBtn = (c) => {
      const other = takenBy(c.id);
      const blocked = other && g.settings.uniqueCategories;
      return `<button class="cat" data-act="pick" data-id="${c.id}" data-key="cat-${c.id}" aria-pressed="${me?.category === c.id}" ${blocked ? 'disabled' : ''}>
        <span class="ico" aria-hidden="true">${c.icon}</span>
        <span class="nm">${esc(L(c.name))}</span>
        <span class="meta">${other ? `${t('takenBy')} ${esc(other.name)}` : `${t(c.type === 'image' ? 'typeImage' : 'typeText')} · ${c.size} ${t('questionsN')}`}</span>
      </button>`;
    };
    const empties = Math.max(0, g.settings.maxPlayers - g.players.length);
    const allPicked = g.players.every((p) => p.category);
    const enough = g.players.length >= 2;
    app.innerHTML = `${topbar(`<button class="btn-ghost" data-act="leave" data-key="leave">${t('leave')}</button>`)}
    <div class="stack">
      <div class="card stack-sm">
        <div class="code-box">
          <div>
            <p class="muted small">${t('inviteTitle')}</p>
            <div class="code-big">${esc(g.code)}</div>
          </div>
          <div class="stack-sm">
            <button data-act="copy" data-key="copy">${t('copyLink')}</button>
            ${navigator.share ? `<button data-act="share" data-key="share">${t('share')}</button>` : ''}
          </div>
        </div>
        <div class="row wrap small muted">
          <span class="badge">${reg?.flag || ''} ${esc(L(reg?.name))}</span>
          <span class="badge">⏱ ${g.settings.clockSeconds}${t('seconds')}</span>
          <span class="badge">${t(g.settings.answerMode)}</span>
        </div>
      </div>

      <section class="card stack-sm" aria-labelledby="h-seats">
        <div class="row between"><h2 id="h-seats">${t('seats')}</h2><span class="badge">${g.players.length}/${g.settings.maxPlayers}</span></div>
        <ul class="seat-list">
          ${g.players.map((p) => `<li class="seat">
            <span class="dot" style="background:${p.color}"></span>
            <span class="grow"><strong>${esc(p.name)}</strong> ${p.id === meId() ? `<span class="muted small">(${t('you')})</span>` : ''}
              <br><span class="small muted">${p.category ? `${cat(p.category)?.icon} ${esc(L(cat(p.category)?.name))}` : '…'}</span></span>
            ${p.id === g.hostId ? `<span class="badge badge-accent">${t('host')}</span>` : ''}
            ${!p.connected ? `<span class="badge">${t('away')}</span>` : ''}
          </li>`).join('')}
          ${Array.from({ length: empties }, () => `<li class="seat empty">${t('waitingSeat')}</li>`).join('')}
        </ul>
      </section>

      <section class="stack-sm" aria-labelledby="h-cat">
        <h2 id="h-cat">${t('pickCategory')}</h2>
        <h3 class="muted">${reg?.flag || ''} ${t('regionPack')}</h3>
        <div class="cat-grid">${pack.map(catBtn).join('')}</div>
        <h3 class="muted" style="margin-top:8px">${t('general')}</h3>
        <div class="cat-grid">${general.map(catBtn).join('')}</div>
      </section>

      <div class="sticky-cta">
        ${isHost()
          ? `<button class="btn-primary btn-block btn-lg" data-act="start" data-key="start" ${allPicked && enough ? '' : 'disabled'}>${t('start')}</button>
             ${!enough ? `<p class="center small muted" style="margin-top:6px">${t('needPlayers')}</p>` : !allPicked ? `<p class="center small muted" style="margin-top:6px">${t('needPicks')}</p>` : ''}`
          : `<p class="center muted">${t('waitHost')}</p>`}
      </div>
    </div>`;
  }

  function boardHTML(g, { clickable = false } = {}) {
    const { rows, cols, tiles } = g.grid;
    const targets = new Set(g.targets || []);
    const duelTile = g.duel && ['duel-ready', 'duel', 'duel-result'].includes(g.phase) ? g.duel.tileIdx : -1;
    return `<div class="board" style="grid-template-columns:repeat(${cols},minmax(0,1fr));max-width:${Math.min(560, cols * 120)}px" role="grid" aria-rowcount="${rows}" aria-colcount="${cols}">
      ${tiles.map((tile) => {
        if (!tile) return '<div class="tile hole" aria-hidden="true"></div>';
        const owner = player(tile.owner);
        const c = cat(tile.category);
        const isTarget = clickable && targets.has(tile.idx);
        const prev = S.prevOwners?.[tile.idx];
        const cls = ['tile',
          tile.home === tile.owner ? 'home' : '',
          prev && prev !== tile.owner ? 'captured' : '',
          !owner?.connected ? 'away' : '',
          g.phase === 'choosing' && tile.owner === g.challengerId ? 'challenger' : '',
          isTarget ? 'target' : '',
          tile.idx === duelTile ? 'dueling' : '',
        ].join(' ');
        const label = `${owner?.name}, ${L(c?.name)}`;
        return `<button class="${cls}" style="--c:${owner?.color};--i:${tile.idx}" data-owner="${tile.owner}" data-key="tile-${tile.idx}"
          ${isTarget ? `data-act="attack" data-idx="${tile.idx}"` : 'tabindex="-1" aria-disabled="true"'} aria-label="${esc(label)}">
          <span class="t-cat">${esc(L(c?.name) || '')}</span>
          <span class="t-ico" aria-hidden="true">${c?.icon || ''}</span>
          <span class="t-owner"><span class="token" aria-hidden="true">${esc(initial(owner?.name))}</span><span class="t-name">${esc(owner?.name || '')}</span></span>
        </button>`;
      }).join('')}
    </div>`;
  }

  const initial = (name) => [...String(name || '?').trim()][0] || '?';
  function rememberOwners(g) { S.prevOwners = g.grid ? g.grid.tiles.map((x) => x && x.owner) : null; }

  function legendHTML(g) {
    const count = (id) => g.grid.tiles.filter((x) => x && x.owner === id).length;
    return `<div class="legend">${g.players.map((p) => `<span class="row" style="${p.alive ? '' : 'opacity:.5;text-decoration:line-through'}">
      <span class="dot" style="background:${p.color}"></span>${esc(p.name)} · ${count(p.id)}${!p.connected ? ` <span class="badge">${t('away')}</span>` : ''}</span>`).join('')}</div>`;
  }

  function renderGame(g) {
    const me = player(meId());
    const myTurn = g.phase === 'choosing' && g.challengerId === meId();
    const ch = player(g.challengerId);
    let status = '';
    if (g.phase === 'spinning') status = `<span class="msg">🎲 ${t('spinning')}</span>`;
    else if (g.phase === 'choosing') {
      status = myTurn
        ? `<span class="msg grow">${t('yourTurnPick')}</span>
           <button data-act="pass" data-key="pass" ${me.passUsed ? 'disabled' : ''}>${me.passUsed ? t('passUsed') : t('pass')}</button>`
        : `<span class="msg">${t('isChoosing', { name: `<span class="dot" style="display:inline-block;background:${ch?.color}"></span> ${esc(ch?.name)}` })}</span>`;
    }
    const alive = g.players.filter((p) => p.alive).length;
    app.innerHTML = `${topbar(`<span class="badge">${region(g.region)?.flag} ${esc(g.code)}</span>`)}
    <div class="stack">
      ${me && !me.alive ? `<p class="badge" style="align-self:flex-start">👀 ${t('eliminated')}</p>` : ''}
      <div class="card status">${status}<span class="small muted" id="choose-timer"></span></div>
      <div class="board-wrap">${boardHTML(g, { clickable: myTurn })}</div>
      <div class="row between small muted"><span>${t('alive', { n: alive })}</span></div>
      ${legendHTML(g)}
      ${reactBar()}
    </div>`;
  }

  const reactBar = () => `<div class="react-bar">${['👏', '🔥', '😮', '😂', '💪', '🎉'].map((e) => `<button data-act="react" data-e="${e}" aria-label="${e}">${e}</button>`).join('')}</div>`;

  function renderFinished(g) {
    const w = player(g.winnerId);
    const count = (id) => g.grid.tiles.filter((x) => x && x.owner === id).length;
    const ranked = g.players.slice().sort((a, b) => (b.alive - a.alive) || (b.wins - a.wins));
    app.innerHTML = `${topbar()}
    <div class="stack">
      <div class="card result">
        <div class="big" aria-hidden="true">🏆</div>
        <h1>${g.winnerId === meId() ? t('youWon') : t('winner', { name: esc(w?.name) })}</h1>
      </div>
      <div class="board-wrap">${boardHTML(g)}</div>
      <section class="card stack-sm"><h2>${t('standings')}</h2>
        <ol class="seat-list">${ranked.map((p) => `<li class="seat"><span class="dot" style="background:${p.color}"></span>
          <span class="grow"><strong>${esc(p.name)}</strong></span><span class="small muted">${t('duelsWon')}: ${p.wins} · ${count(p.id)} ▦</span></li>`).join('')}</ol>
      </section>
      ${isHost() ? `<button class="btn-primary btn-block btn-lg" data-act="rematch" data-key="rematch">${t('rematch')}</button>` : ''}
      <button class="btn-block" data-act="leave" data-key="home">${t('home')}</button>
    </div>`;
  }

  // ---------- duel overlay (stable DOM so typing isn't interrupted) ----------
  function renderDuel(g) {
    const show = g && g.duel && ['duel-ready', 'duel', 'duel-result'].includes(g.phase);
    if (!show) { overlayRoot.innerHTML = ''; S.duelKey = null; return; }
    const d = g.duel;
    const key = `${d.attackerId}-${d.defenderId}-${d.tileIdx}`;
    const A = player(d.attackerId), D = player(d.defenderId);
    const c = cat(d.category);
    if (S.duelKey !== key) {
      S.duelKey = key;
      S.renderedQ = null;
      overlayRoot.innerHTML = `<div class="overlay" role="dialog" aria-modal="true" aria-label="${esc(A.name)} ${t('vs')} ${esc(D.name)}">
        <div class="overlay-inner">
          <div class="vs-intro" id="vsintro" aria-hidden="true">
            <div class="vs-half vs-a"><span class="vs-role">${t('challenger')}</span><span class="vs-name">${esc(A.name)}</span></div>
            <div class="vs-half vs-d"><span class="vs-role">${t('defender')}</span><span class="vs-name">${esc(D.name)}</span></div>
            <div class="vs-word">VS</div>
            <div class="vs-cat"><span>${c?.icon}</span> ${esc(L(c?.name))}</div>
            <div class="vs-count" id="cd">3</div>
          </div>
          <div class="split">
            <div class="clock side-a" data-pid="${A.id}"><span class="role">${t('challenger')}</span><div class="time">--</div><div class="who"><span class="token" style="--c:${A.color}">${esc(initial(A.name))}</span><span>${esc(A.name)}</span></div></div>
            <div class="clock side-d" data-pid="${D.id}"><span class="role">${t('defender')}</span><div class="time">--</div><div class="who"><span class="token" style="--c:${D.color}">${esc(initial(D.name))}</span><span>${esc(D.name)}</span></div></div>
            <div class="vs-badge" aria-hidden="true">VS</div>
          </div>
          <div class="cat-banner"><span aria-hidden="true">${c?.icon}</span> ${esc(L(c?.name))}</div>
          <div class="turn-banner" id="turn"></div>
          <div class="card q-card" id="qcard"></div>
          <div id="answers"></div>
          <form id="typed" class="row" hidden>
            <input type="text" id="typed-input" class="grow" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(t('typeHere'))}" aria-label="${esc(t('typeHere'))}" />
            <button class="btn-primary" type="submit">${t('submit')}</button>
          </form>
          <button id="skip" data-act="skip" hidden>${t('skip')}</button>
          <p class="flash" id="flash" aria-live="polite"></p>
          ${reactBar()}
        </div>
      </div>`;
      $('#typed').addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = $('#typed-input');
        const text = input.value.trim();
        if (!text) return;
        const res = await emit('answer', { text });
        if (res.ok && res.correct) input.value = '';
        else if (res.ok) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); input.select(); }
      });
    }
    updateDuel(g);
  }

  function updateDuel(g) {
    const d = g.duel;
    const mine = d.active === meId() && !d.pause;
    const participant = meId() === d.attackerId || meId() === d.defenderId;
    const live = g.phase === 'duel';
    overlayRoot.querySelectorAll('.clock').forEach((el) => {
      el.classList.toggle('active', (live && el.dataset.pid === d.active) || el.dataset.pid === d.winnerId);
      el.classList.toggle('idle', live && el.dataset.pid !== d.active);
    });
    const turn = $('#turn');
    const activeP = player(d.active);
    if (g.phase === 'duel' && d.pause) { turn.className = 'turn-banner theirs'; turn.dataset.paused = '1'; turn.textContent = t('waitReconnect', { name: player(d.pause.pid)?.name || '', s: Math.ceil(d.pause.remaining / 1000) }); }
    else if (g.phase === 'duel-ready') { turn.className = 'turn-banner theirs'; turn.textContent = t('getReady'); }
    else if (g.phase === 'duel') {
      turn.className = 'turn-banner ' + (mine ? 'mine' : 'theirs');
      turn.textContent = mine ? t('yourTurn') : t('theirTurn', { name: activeP?.name || '' });
    } else { turn.className = 'turn-banner'; turn.textContent = ''; }
    if (!(g.phase === 'duel' && d.pause)) delete turn.dataset.paused;
    turn.hidden = !turn.textContent;

    const intro = $('#vsintro');
    intro.classList.toggle('show', g.phase === 'duel-ready');
    const qcard = $('#qcard');
    const answers = $('#answers');
    const typed = $('#typed');
    const skip = $('#skip');
    const qKey = `${g.phase}:${d.qn}`;
    if (S.renderedQ !== qKey) {
      S.renderedQ = qKey;
      if (g.phase === 'duel-ready') {
        qcard.innerHTML = '';
      } else if (g.phase === 'duel' && d.question) {
        const q = d.question;
        qcard.innerHTML = `${q.img ? `<div class="q-media"><img src="${esc(q.img)}" alt="" /></div>` : ''}
          ${q.emoji ? `<div class="q-emoji" aria-hidden="true">${q.emoji}</div>` : ''}
          <p class="q-text">${esc(L(q.text))}</p>`;
        answers.innerHTML = q.choices ? `<div class="answers">${q.choices.map((ch, i) =>
          `<button data-act="choice" data-i="${i}" data-key="choice-${i}">${esc(L(ch))}</button>`).join('')}</div>` : '';
      } else if (g.phase === 'duel-result') {
        const w = player(d.winnerId);
        const n = [...g.log].reverse().find((x) => x.type === 'duel')?.captured || 1;
        qcard.innerHTML = `<div class="big" style="font-size:56px" aria-hidden="true">${d.winnerId === meId() ? '🎉' : '⚔️'}</div>
          <h2>${esc(t('wins', { name: w?.name || '' }))}</h2>
          ${d.revealed ? `<p class="muted">${esc(t('answerWas', { a: L(d.revealed) }))}</p>` : ''}
          <p class="muted">${esc(t('takes', { n }))}</p>`;
        answers.innerHTML = '';
      }
    }
    // choice state
    answers.querySelectorAll('button[data-i]').forEach((b) => {
      const i = Number(b.dataset.i);
      const wrong = d.question?.wrong?.includes(i);
      b.classList.toggle('wrong', !!wrong);
      b.disabled = !live || !mine || wrong;
    });
    const showTyped = live && g.settings.answerMode === 'typed' && participant;
    typed.hidden = !showTyped;
    if (showTyped) {
      const input = $('#typed-input');
      const wasDisabled = input.disabled;
      input.disabled = !mine;
      typed.querySelector('button').disabled = !mine;
      if (mine && (wasDisabled || document.activeElement !== input)) input.focus({ preventScroll: true });
      if (!mine) input.value = '';
    }
    skip.hidden = !(live && participant);
    skip.disabled = !mine;

    // flash
    const f = d.flash;
    const flash = $('#flash');
    if (f && f.at !== S.lastFlashAt) {
      S.lastFlashAt = f.at;
      const who = player(f.by)?.name || '';
      if (f.kind === 'correct') { qcard.classList.remove('burst'); void qcard.offsetWidth; qcard.classList.add('burst'); flash.className = 'flash good'; flash.textContent = `✓ ${who}: ${L(f.answer)}`; }
      else if (f.kind === 'wrong') { flash.className = 'flash bad'; flash.textContent = `✗ ${who}${f.guess ? `: "${f.guess}"` : ''}`; }
      else if (f.kind === 'skip') { flash.className = 'flash bad'; flash.textContent = `${who} · ${t('skipped', { a: L(f.answer) })}`; }
      clearTimeout(S.flashTimer);
      S.flashTimer = setTimeout(() => { flash.textContent = ''; }, 2200);
    }
  }

  // ---------- clocks loop ----------
  function frame() {
    const g = S.game;
    if (g && g.duel && overlayRoot.firstChild) {
      const d = g.duel;
      const elapsed = Date.now() - S.receivedAt;
      overlayRoot.querySelectorAll('.clock').forEach((el) => {
        const pid = el.dataset.pid;
        let ms = d.clocks[pid];
        if (g.phase === 'duel' && d.active === pid && !d.pause) ms -= elapsed;
        ms = Math.max(0, ms);
        el.querySelector('.time').textContent = (ms / 1000).toFixed(ms < 10000 ? 1 : 0);
        el.classList.toggle('low', ms < 10000);
      });
      const cd = $('#cd');
      const pz = $('#turn[data-paused]');
      if (pz && d.pause) pz.textContent = t('waitReconnect', { name: player(d.pause.pid)?.name || '', s: Math.ceil(Math.max(0, d.pause.remaining - elapsed) / 1000) });
      if (cd && g.phase === 'duel-ready') cd.textContent = Math.max(1, Math.ceil(serverRemaining(g.deadline) / 1000));
    }
    const ct = $('#choose-timer');
    if (ct && g?.phase === 'choosing') ct.textContent = t('autoIn', { s: Math.ceil(serverRemaining(g.deadline) / 1000) });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- actions ----------
  async function doJoin() {
    if (!S.name.trim()) { toast(t('err_name')); $('#name')?.focus(); return; }
    if (S.joinCode.length !== 5) { toast(t('err_nogame')); $('#code')?.focus(); return; }
    const res = await emit('join', { code: S.joinCode, name: S.name.trim() });
    if (res.ok) saveSession(res);
  }
  function saveSession(res) {
    S.session = { code: res.code, playerId: res.playerId, token: res.token };
    store.set('session', S.session);
    history.replaceState(null, '', '/?code=' + res.code);
  }
  const inviteUrl = () => `${location.origin}/?code=${S.game.code}`;

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const act = el.dataset.act;
    const g = S.game;
    switch (act) {
      case 'lang': S.lang = S.lang === 'ar' ? 'en' : 'ar'; store.set('lang', S.lang); S.duelKey = null; render(); break;
      case 'toCreate': S.view = 'create'; render(); window.scrollTo(0, 0); break;
      case 'toHome': S.view = 'home'; render(); break;
      case 'region': S.create.region = el.dataset.id; render(); break;
      case 'players': S.create.maxPlayers = Math.max(2, Math.min(16, S.create.maxPlayers + Number(el.dataset.d))); render(); break;
      case 'clock': S.create.clockSeconds = Number(el.dataset.s); render(); break;
      case 'mode': S.create.answerMode = el.dataset.m; render(); break;
      case 'gmode': {
        const m = el.dataset.m, dj = m === 'dj';
        if (!!S.create.dj !== dj) { S.create.categories = null; S.create.answerMode = dj ? 'host' : 'choices'; }
        S.create.mode = m === 'floor' ? 'floor' : 'party'; S.create.dj = dj;
        if (m === 'floor' && S.create.answerMode === 'host') S.create.answerMode = 'choices';
        render(); break;
      }
      case 'create': {
        if (!S.name.trim()) { toast(t('err_name')); $('#name')?.focus(); return; }
        const res = await emit('create', { mode: S.create.mode, name: S.name.trim(), region: S.create.region, settings: S.create });
        if (res.ok) saveSession(res);
        break;
      }
      case 'join': doJoin(); break;
      case 'pick': emit('category', { categoryId: el.dataset.id }); break;
      case 'start': emit('start'); break;
      case 'copy':
        try { await navigator.clipboard.writeText(inviteUrl()); toast(t('copied')); }
        catch { toast(inviteUrl()); }
        break;
      case 'share': navigator.share?.({ title: t('brand'), text: `${t('join')}: ${g.code}`, url: inviteUrl() }).catch(() => {}); break;
      case 'attack': emit('attack', { tileIdx: Number(el.dataset.idx) }); break;
      case 'pass': emit('pass'); break;
      case 'choice': {
        el.classList.add('locked');
        const res = await emit('answer', { choice: Number(el.dataset.i) });
        el.classList.remove('locked');
        if (res.ok && !res.correct) navigator.vibrate?.([30, 40, 30]);
        break;
      }
      case 'skip': emit('skip'); break;
      case 'react': emit('react', { emoji: el.dataset.e }); break;
      case 'rematch': emit('rematch'); break;
      case 'leave':
        await emit('leave');
        S.session = null; S.game = null; S.board = null; store.del('session'); S.view = 'home'; S.peek = null; S.joinCode = '';
        history.replaceState(null, '', '/');
        render();
        break;
    }
  });

  // Shared helpers for party.js
  window.Ardi = { S, t, L, esc, emit, socket, toast, announce, topbar, reactBar, store, render, cat, player, meId, isHost,
    serverRemaining, inviteUrl: () => `${location.origin}/?code=${S.game?.code}`, $ };

  // ---------- boot ----------
  fetch('/api/catalog').then((r) => r.json()).then((c) => {
    S.catalog = c;
    if (S.joinCode && !S.session) doPeek();
    render();
  });
  applyLang();
  render();
})();
