/* Ardi party mode (اسمع واحزر / DJ الشلة): phones are buzzers, a TV or laptop can be the shared board.
   Plain JS on top of the helpers app.js exposes as window.Ardi. */
(() => {
  const A = window.Ardi;
  const { ico, S, t, L, esc, emit, socket, toast, announce, topbar, reactBar, store, cat, player, meId, isHost, serverRemaining, $ } = A;
  const app = $('#app');

  // ---------- strings ----------
  Object.assign(I18N.en, {
    gameMode: 'Game mode',
    modeParty: 'Listen & Guess', modePartySub: 'Sound and music rounds, teams, phone buzzers',
    modeDj: 'DJ Al-Shilla', modeDjSub: 'You hum or play the song, friends race to name it',
    modeFloor: 'Land Battle', modeFloorSub: 'Duel your neighbours and grow your land',
    teamsLbl: 'Play as', solo: 'Solo', teamsN: '{n} teams', roundsLbl: 'Rounds', answerLbl: 'Answers',
    host_mode: 'Out loud, the DJ judges', packsLbl: 'Categories', packsAudio: 'Sound packs', packsMusic: 'Music, no audio needed',
    packsGeneral: 'General trivia', packsDj: 'DJ song cards', packsRegion: 'Regional', selectAll: 'Select all', selectedN: '{n} selected',
    regionLbl: 'Region', djNote: 'You are the DJ: your phone shows the song privately. Hum it, or play it from your own music app if you have the right to. Ardi never plays the song.',
    boardLink: 'Open the board on a TV or laptop', scanToJoin: 'Scan to join', orGoTo: 'or open {url} and enter',
    teamPick: 'Pick your team', yourAvatar: 'Your avatar', players: 'Players', startParty: 'Start the game',
    needTwo: 'DJ mode needs at least one other player.', soundHere: 'Sound on this device', soundAuto: 'Auto', soundOn: 'On', soundOff: 'Off',
    noSound: 'Play without sound (text clues)', soundTip: 'With a board open, the board plays the sound and phones stay quiet.',
    roundN: 'Round {n} of {m}', getReady: 'Get ready…', listen: 'Listen', stageSec: '{s}s', pts: 'pts', nowWorth: 'Worth {p} now',
    buzz: 'BUZZ!', buzzHint: 'Know it? Buzz first.', lockedOut: 'Your team already tried. Wait for the next one.', lockedOutSolo: 'You already tried this one.',
    answering: '{name} is answering…', yourAnswer: 'Your answer', answerAloud: 'Say your answer out loud!', replay: 'Replay', play: 'Play',
    clueTitle: 'Text clue', audioFail: 'This sound did not load, so here is the text clue.', tapSound: 'Tap to turn on sound',
    nobody: 'Nobody got it', gotIt: '{name} got it!', plusPts: '+{p}', streakBonus: 'Streak bonus +{p}', wrongBy: '{name}: not quite',
    answerWas: 'Answer', credit: 'Sound credit', skipQ: 'Skip question', scores: 'Scores', teamScores: 'Team scores',
    winner: 'Winner', winnersTeam: '{name} win!', bestStreak: 'Best streak', correctN: 'Correct', shareResult: 'Share result',
    shareText: 'We played Ardi! {winner} won with {score} points. كل قعدة إلها لعبة', copiedResult: 'Result copied',
    djCard: 'Your secret card', djHum: 'Hum it now', djArtist: 'Artist', giveHint: 'Give a hint (artist)', hintGiven: 'Hint: {a}',
    correctBtn: 'Correct', wrongBtn: 'Wrong', judgeNow: '{name} buzzed. Did they get it?', djYou: 'You are the DJ', djIs: 'DJ: {name}',
    nameFive: 'Players must name five songs. You decide.', boardWaiting: 'Waiting for players…', onBoard: 'On the board',
    err_locked: 'Your team already tried this one.', err_dj: 'The DJ cannot buzz.', err_aloud: 'Say it out loud, the DJ decides.', err_few: 'Need more players to start.',
  });
  Object.assign(I18N.ar, {
    gameMode: 'نوع اللعبة',
    modeParty: 'اسمع واحزر', modePartySub: 'جولات أصوات وموسيقى، فرق، وجوالك جرس',
    modeDj: 'DJ الشلة', modeDjSub: 'أنت بتدندن أو بتشغّل الأغنية، والشلة بتحزر',
    modeFloor: 'معركة الأرض', modeFloorSub: 'نافس جيرانك وكبّر أرضك',
    teamsLbl: 'طريقة اللعب', solo: 'فردي', teamsN: '{n} فرق', roundsLbl: 'عدد الجولات', answerLbl: 'الإجابة',
    host_mode: 'بصوت عالي، والـDJ يحكم', packsLbl: 'الفئات', packsAudio: 'باقات الأصوات', packsMusic: 'موسيقى بدون صوت',
    packsGeneral: 'معلومات عامة', packsDj: 'بطاقات أغاني الـDJ', packsRegion: 'فئات محلية', selectAll: 'اختر الكل', selectedN: '{n} مختارة',
    regionLbl: 'المنطقة', djNote: 'أنت الـDJ: جوالك بيعرض اسم الأغنية إلك بس. دندنها، أو شغّلها من تطبيق الموسيقى تبعك إذا عندك الحق. أرضي ما بيشغّل الأغنية أبداً.',
    boardLink: 'افتح الشاشة على تلفزيون أو لابتوب', scanToJoin: 'امسح للانضمام', orGoTo: 'أو افتح {url} وادخل الرمز',
    teamPick: 'اختر فريقك', yourAvatar: 'شخصيتك', players: 'اللاعبون', startParty: 'ابدأ اللعبة',
    needTwo: 'وضع الـDJ بحاجة للاعب واحد ثاني على الأقل.', soundHere: 'الصوت على هذا الجهاز', soundAuto: 'تلقائي', soundOn: 'تشغيل', soundOff: 'إيقاف',
    noSound: 'العب بدون صوت (تلميحات مكتوبة)', soundTip: 'إذا الشاشة مفتوحة، الصوت بيطلع منها والجوالات بتسكت.',
    roundN: 'الجولة {n} من {m}', getReady: 'استعد…', listen: 'اسمع', stageSec: '{s} ث', pts: 'نقطة', nowWorth: 'قيمتها الآن {p}',
    buzz: 'اضغط!', buzzHint: 'عرفتها؟ اضغط أول واحد.', lockedOut: 'فريقك جرّب. استنى السؤال الجاي.', lockedOutSolo: 'جرّبت هذا السؤال.',
    answering: '{name} بيجاوب…', yourAnswer: 'إجابتك', answerAloud: 'قول الإجابة بصوت عالي!', replay: 'أعد', play: 'شغّل',
    clueTitle: 'تلميح مكتوب', audioFail: 'الصوت ما اشتغل، هذا التلميح المكتوب.', tapSound: 'اضغط لتشغيل الصوت',
    nobody: 'ولا حدا عرفها', gotIt: '{name} عرفها!', plusPts: '+{p}', streakBonus: 'مكافأة السلسلة +{p}', wrongBy: '{name}: مش هيك',
    answerWas: 'الإجابة', credit: 'مصدر الصوت', skipQ: 'تخطَّ السؤال', scores: 'النقاط', teamScores: 'نقاط الفرق',
    winner: 'الفائز', winnersTeam: 'فاز {name}!', bestStreak: 'أطول سلسلة', correctN: 'إجابات صحيحة', shareResult: 'شارك النتيجة',
    shareText: 'لعبنا أرضي! فاز {winner} بـ{score} نقطة. كل قعدة إلها لعبة', copiedResult: 'تم نسخ النتيجة',
    djCard: 'بطاقتك السرية', djHum: 'دندنها هلأ', djArtist: 'الفنان', giveHint: 'أعطِ تلميح (الفنان)', hintGiven: 'تلميح: {a}',
    correctBtn: 'صح', wrongBtn: 'غلط', judgeNow: '{name} ضغط. جاوب صح؟', djYou: 'أنت الـDJ', djIs: 'الـDJ: {name}',
    nameFive: 'لازم يذكروا خمس أغاني. أنت بتحكم.', boardWaiting: 'بانتظار اللاعبين…', onBoard: 'على الشاشة',
    err_locked: 'فريقك جرّب هذا السؤال.', err_dj: 'الـDJ ما بيقدر يضغط.', err_aloud: 'قولها بصوت عالي، والـDJ بيحكم.', err_few: 'بحاجة للاعبين أكثر للبدء.',
  });

  // ---------- local (per-device) state ----------
  const P = {
    sound: store.get('sound', 'auto'), // auto | on | off
    nosound: store.get('nosound', false),
    playId: null, secret: null, secretRound: 0, lastPhase: null, lastRound: 0,
  };
  const onBoard = () => !!S.board && !S.session;
  const team = (g, i) => g.teams[i];
  const avatarOf = (p) => p?.avatar || '🙂';

  // ---------- audio engine ----------
  const AudioEngine = (() => {
    let ctx = null, gain = null, src = null;
    const buffers = new Map(), pending = new Map(), failed = new Set();
    let playing = null; // { url, start, sec }
    function unlock() {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return;
        ctx = new C(); gain = ctx.createGain(); gain.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
    }
    async function load(url) {
      if (!url || buffers.has(url) || failed.has(url)) return buffers.get(url);
      if (pending.has(url)) return pending.get(url);
      const job = (async () => {
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const r = await fetch(url);
            if (!r.ok) throw new Error(r.status);
            const data = await r.arrayBuffer();
            unlock();
            if (!ctx) throw new Error('noaudio');
            const buf = await new Promise((res, rej) => ctx.decodeAudioData(data, res, rej));
            buffers.set(url, buf); return buf;
          } catch (e) { if (attempt) { failed.add(url); return null; } }
        }
      })();
      pending.set(url, job);
      const out = await job; pending.delete(url); return out;
    }
    async function play(url, sec) {
      stop();
      unlock();
      const buf = await load(url);
      if (!buf || !ctx) return false;
      src = ctx.createBufferSource(); src.buffer = buf;
      const g = ctx.createGain(); src.connect(g); g.connect(gain);
      const now = ctx.currentTime, dur = Math.min(sec, buf.duration);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(1, now + .02);
      g.gain.setValueAtTime(1, now + dur - .06); g.gain.linearRampToValueAtTime(0, now + dur);
      src.start(now, 0, dur);
      playing = { url, start: performance.now(), sec: dur };
      src.onended = () => { if (playing?.url === url) playing = null; };
      return true;
    }
    function stop() { try { src?.stop(); } catch {} src = null; playing = null; }
    // 120 peak bars for the waveform drawing.
    function peaks(url, n = 120) {
      const buf = buffers.get(url); if (!buf) return null;
      if (buf._peaks) return buf._peaks;
      const d = buf.getChannelData(0), step = Math.floor(d.length / n), out = [];
      for (let i = 0; i < n; i++) { let m = 0; for (let j = i * step; j < (i + 1) * step; j += 8) m = Math.max(m, Math.abs(d[j])); out.push(m); }
      const top = Math.max(...out) || 1; buf._peaks = out.map((v) => v / top); return buf._peaks;
    }
    return { unlock, load, play, stop, peaks, failed, get playing() { return playing; }, get ready() { return !!ctx && ctx.state === 'running'; }, duration: (url) => buffers.get(url)?.duration || 10 };
  })();
  document.addEventListener('pointerdown', () => AudioEngine.unlock(), { capture: true });
  document.addEventListener('keydown', () => AudioEngine.unlock(), { capture: true });

  function soundOnHere(g) {
    if (P.nosound) return false;
    if (onBoard()) return true;
    if (P.sound === 'on') return true;
    if (P.sound === 'off') return false;
    return !g.boards; // auto: the board plays when one is open
  }

  // ---------- create screen fields ----------
  function createFields(c) {
    const cats = S.catalog.categories;
    const dj = !!c.dj;
    const groups = dj
      ? [['packsDj', cats.filter((x) => x.type === 'dj')]]
      : [['packsAudio', cats.filter((x) => x.type === 'audio')], ['packsMusic', cats.filter((x) => x.type === 'music')],
        ['packsGeneral', cats.filter((x) => x.region === null && !['audio', 'music', 'dj'].includes(x.type))],
        ['packsRegion', cats.filter((x) => x.region === c.region)]];
    const sel = new Set(c.categories || defaultsFor(c));
    const modes = dj ? ['host', 'choices', 'typed'] : ['choices', 'typed'];
    return `
      ${dj ? `<p class="dj-note small">🎧 ${t('djNote')}</p>` : ''}
      <div>
        <label id="lbl-teams">${t('teamsLbl')}</label>
        <div class="chips" role="group" aria-labelledby="lbl-teams">
          ${[0, 2, 3, 4].map((n) => `<button class="chip" data-act="p-cteams" data-n="${n}" data-key="ct-${n}" aria-pressed="${c.teams === n}">${n ? t('teamsN', { n }) : t('solo')}</button>`).join('')}
        </div>
      </div>
      <div>
        <label id="lbl-rounds">${t('roundsLbl')}</label>
        <div class="chips" role="group" aria-labelledby="lbl-rounds">
          ${[8, 12, 20].map((n) => `<button class="chip" data-act="p-crounds" data-n="${n}" data-key="cr-${n}" aria-pressed="${c.rounds === n}">${n}</button>`).join('')}
        </div>
      </div>
      <div>
        <label id="lbl-amode">${t('answerLbl')}</label>
        <div class="chips" role="group" aria-labelledby="lbl-amode">
          ${modes.map((m) => `<button class="chip" data-act="p-cmode" data-m="${m}" data-key="cm-${m}" aria-pressed="${c.answerMode === m}">${t(m === 'host' ? 'host_mode' : m)}</button>`).join('')}
        </div>
      </div>
      ${dj ? '' : `<div>
        <label id="lbl-reg">${t('regionLbl')}</label>
        <div class="chips" role="group" aria-labelledby="lbl-reg">
          ${S.catalog.regions.map((r) => `<button class="chip" data-act="region" data-id="${r.id}" data-key="region-${r.id}" aria-pressed="${c.region === r.id}">${r.flag} ${esc(L(r.name))}</button>`).join('')}
        </div>
      </div>`}
      <div class="stack-sm">
        <div class="row between"><label style="margin:0">${t('packsLbl')}</label><span class="badge">${t('selectedN', { n: sel.size })}</span></div>
        ${groups.filter(([, list]) => list.length).map(([k, list]) => `
          <div class="row between"><h3 class="muted">${t(k)}</h3><button class="btn-ghost small" data-act="p-call" data-ids="${list.map((x) => x.id).join(',')}" data-key="call-${k}">${t('selectAll')}</button></div>
          <div class="pack-grid">${list.map((x) => `<button class="pack" data-act="p-ccat" data-id="${x.id}" data-key="cc-${x.id}" aria-pressed="${sel.has(x.id)}">
            <span class="ico" aria-hidden="true">${ico(x)}</span><span class="nm">${esc(L(x.name))}</span><span class="meta">${x.size}</span></button>`).join('')}</div>`).join('')}
      </div>`;
  }

  // ---------- rendering ----------
  let lastKey = '';
  function render(g) {
    // Keep the typed answer and DJ card stable while the same question is on screen.
    const typed = $('#p-typed-input'); const typedVal = typed?.value;
    const key = [g.phase, g.round, g.stage, g.buzzer, g.locked.join(), P.secret?.round, g.players.length, g.boards].join('|');
    trackTransitions(g);
    if (onBoard()) app.innerHTML = boardView(g);
    else app.innerHTML = phoneView(g);
    if (typedVal && $('#p-typed-input')) $('#p-typed-input').value = typedVal;
    if (key !== lastKey && g.phase === 'answer' && g.buzzer === meId()) $('#p-typed-input')?.focus();
    lastKey = key;
    drawWave(g);
  }

  function trackTransitions(g) {
    // Fetch the DJ's private card once per round.
    if (g.dj && isHost() && !onBoard() && g.round && P.secretRound !== g.round && g.phase !== 'lobby' && g.phase !== 'finished') {
      P.secretRound = g.round;
      socket.emit('p:secret', {}, (r) => { if (r?.ok) { P.secret = r; A.render(); } });
    }
    if (g.phase === 'intro' && g.question?.audio) AudioEngine.load(g.question.audio); // preload while the round card shows
    if (g.phase === 'listen' && g.question?.audio && P.playId !== g.stagePlayId) {
      P.playId = g.stagePlayId;
      if (soundOnHere(g)) {
        const sec = g.stages[g.stage].sec;
        AudioEngine.play(g.question.audio, sec).then((ok) => { if (!ok && AudioEngine.failed.has(g.question.audio)) A.render(); });
      }
    }
    if (g.phase !== 'listen') { if (g.phase === 'answer' || g.phase === 'reveal') AudioEngine.stop(); }
    if (P.lastPhase !== g.phase) {
      if (g.phase === 'reveal' && g.last) {
        const w = player(g.last.by);
        announce(g.last.kind === 'correct' ? t('gotIt', { name: w?.name || '' }) : t('nobody'));
        if (g.last.by === meId() && g.last.kind === 'correct') navigator.vibrate?.([40, 30, 80]);
      }
      if (g.phase === 'answer' && g.buzzer === meId()) navigator.vibrate?.(60);
      if (g.phase === 'intro') announce(t('roundN', { n: g.round, m: g.rounds }));
    }
    P.lastPhase = g.phase;
  }

  const stagePills = (g) => `<ol class="stages" aria-label="${esc(t('listen'))}">
    ${g.stages.map((s, i) => `<li class="${i < g.stage ? 'past' : i === g.stage ? 'now' : ''}">${g.dj ? '' : `<span class="st-s">${t('stageSec', { s: s.sec })}</span>`}<span class="st-p">${s.pts}</span></li>`).join('')}
  </ol>`;

  function timerBar(g, deadline, total) {
    return `<div class="tbar" role="timer" aria-label="${esc(t('getReady'))}"><span data-deadline="${deadline || 0}" data-total="${total || 1}" data-now="${g.serverNow}"></span></div>`;
  }

  function scoreStrip(g, big = false) {
    if (g.teams.length) {
      const max = Math.max(1, ...g.teams.map((x) => x.score));
      return `<section class="scores ${big ? 'big' : ''}" aria-label="${esc(t('teamScores'))}">
        ${g.teams.map((x, i) => `<div class="sc team" style="--c:${x.color}">
          <span class="sc-ico" aria-hidden="true">${x.icon}</span><span class="sc-nm">${esc(L(x.name))}</span>
          <span class="sc-bar"><i style="width:${(x.score / max) * 100}%"></i></span><span class="sc-pt">${x.score}</span></div>`).join('')}
      </section>`;
    }
    const ranked = g.players.filter((p) => !(g.dj && p.id === g.hostId)).slice().sort((a, b) => b.score - a.score);
    const shown = big ? ranked : ranked.slice(0, 4);
    const me = ranked.find((p) => p.id === meId());
    if (me && !shown.includes(me)) shown.push(me);
    return `<section class="scores ${big ? 'big' : ''}" aria-label="${esc(t('scores'))}">
      ${shown.map((p) => `<div class="sc ${p.id === meId() ? 'me' : ''}" style="--c:${p.color}">
        <span class="sc-ico" aria-hidden="true">${avatarOf(p)}</span><span class="sc-nm">${esc(p.name)}</span>
        ${p.streak >= 2 ? `<span class="sc-streak" title="${esc(t('bestStreak'))}">🔥${p.streak}</span>` : ''}
        <span class="sc-pt">${p.score}</span></div>`).join('')}
    </section>`;
  }

  function lockedForMe(g) {
    const me = player(meId());
    if (!me) return false;
    const ent = g.teams.length && me.team !== null ? 't' + me.team : 'p' + me.id;
    return g.locked.includes(ent);
  }

  // The question body: waveform for sound, emoji/text/image otherwise, clue in no-sound mode.
  function questionBody(g, big = false) {
    const q = g.question;
    if (!q) return '';
    const c = cat(q.categoryId);
    const failed = q.audio && AudioEngine.failed.has(q.audio);
    const showClue = q.audio && (P.nosound || failed) && !onBoard();
    const head = `<div class="q-cat"><span aria-hidden="true">${ico(c)}</span> ${esc(L(c?.name))}</div>`;
    let body = '';
    if (q.audio) {
      body = `<p class="q-text">${esc(L(q.text))}</p>
        ${showClue
          ? `<div class="clue"><strong>${t('clueTitle')}</strong>${failed ? `<span class="small muted">${t('audioFail')}</span>` : ''}<p>${esc(L(q.clue))}</p></div>`
          : `<div class="wave-wrap"><canvas class="wave" id="wave" aria-hidden="true"></canvas>
             ${!big ? `<button class="replay" data-act="p-replay" data-key="replay" aria-label="${esc(t('replay'))}">▶ ${t('replay')}</button>` : ''}</div>`}`;
    } else {
      body = `${q.img ? `<div class="q-media"><img src="${esc(q.img)}" alt="" /></div>` : ''}
        ${q.emoji && !q.dj ? `<div class="q-emoji" aria-hidden="true">${esc(q.emoji)}</div>` : ''}
        <p class="q-text">${esc(q.emoji && !q.dj ? L(q.text).replace(q.emoji, '').trim() : L(q.text))}</p>
        ${q.dj ? `<div class="dj-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>` : ''}
        ${q.dj && q.hint && q.clue ? `<p class="hint-pill">💡 ${t('hintGiven', { a: esc(L(q.clue)) })}</p>` : ''}`;
    }
    return `<div class="card pq ${big ? 'big' : ''}">${head}${body}</div>`;
  }

  function answerArea(g) {
    const q = g.question;
    if (g.answerMode === 'host') return `<p class="aloud">🗣️ ${t('answerAloud')}</p>`;
    if (q.choices) {
      return `<div class="answers p-answers">${q.choices.map((ch, i) =>
        `<button data-act="p-choice" data-i="${i}" data-key="pc-${i}">${esc(L(ch))}</button>`).join('')}</div>`;
    }
    return `<form id="p-typed" class="row">
      <input type="text" id="p-typed-input" class="grow" autocomplete="off" autocorrect="off" spellcheck="false" placeholder="${esc(t('typeHere'))}" aria-label="${esc(t('yourAnswer'))}" />
      <button class="btn-primary" type="submit">${t('submit')}</button>
    </form>`;
  }

  function djPanel(g) {
    const s = P.secret;
    const q = g.question;
    const buzzer = player(g.buzzer);
    return `<section class="card dj-card" aria-labelledby="h-dj">
      <div class="row between"><h2 id="h-dj">🎧 ${t('djCard')}</h2><span class="badge">${t('roundN', { n: g.round, m: g.rounds })}</span></div>
      ${s && s.round === g.round ? `
        <p class="dj-title">${esc(L(s.answer))}</p>
        ${s.judge ? `<p class="small muted">${t('nameFive')}</p>` : `<p class="dj-artist"><span class="muted small">${t('djArtist')}:</span> ${esc(L(s.clue))}</p>`}` : `<p class="muted">…</p>`}
      ${g.phase === 'listen' ? `<p class="dj-cta">${t('djHum')} 🎶</p>` : ''}
      ${g.phase === 'answer' && g.answerMode === 'host' ? `
        <p class="judge-q">${t('judgeNow', { name: esc(buzzer?.name || '') })}</p>
        <div class="judge">
          <button class="good" data-act="p-judge" data-c="1" data-key="j-yes">✓ ${t('correctBtn')}</button>
          <button class="bad" data-act="p-judge" data-c="0" data-key="j-no">✗ ${t('wrongBtn')}</button>
        </div>` : g.phase === 'answer' ? `<p class="muted">${t('answering', { name: esc(buzzer?.name || '') })}</p>` : ''}
      <div class="row wrap">
        ${g.phase === 'listen' && !q?.hint && !s?.judge ? `<button data-act="p-hint" data-key="hint">${ArdiIcons.svg('hint')} ${t('giveHint')}</button>` : ''}
        ${['listen', 'answer'].includes(g.phase) ? `<button class="btn-ghost" data-act="p-skip" data-key="skip">${t('skipQ')}</button>` : ''}
      </div>
    </section>`;
  }

  function revealCard(g) {
    const q = g.question, l = g.last || {};
    const w = player(l.by);
    return `<div class="card reveal ${l.kind === 'correct' ? 'good' : ''}">
      <p class="muted small">${t('answerWas')}</p>
      <p class="rv-answer">${esc(L(q?.answer))}</p>
      ${(q?.audio || q?.dj) && q?.clue && !q?.judge ? `<p class="small muted">${esc(L(q.clue))}</p>` : ''}
      ${l.kind === 'correct'
        ? `<p class="rv-who">${avatarOf(w)} ${t('gotIt', { name: esc(w?.name || '') })} <strong class="gold">${t('plusPts', { p: l.gained })}</strong></p>
           ${l.bonus ? `<p class="rv-bonus">🔥 ${t('streakBonus', { p: l.bonus })}</p>` : ''}`
        : `<p class="rv-who">${t('nobody')}</p>`}
      ${q?.credit ? `<p class="credit small muted">${t('credit')}: ${esc(q.credit)}</p>` : ''}
    </div>`;
  }

  // ---------- phone ----------
  function phoneView(g) {
    const me = player(meId());
    const leave = `<button class="btn-ghost" data-act="leave" data-key="leave">${t('leave')}</button>`;
    if (g.phase === 'lobby') return lobbyPhone(g, me, leave);
    if (g.phase === 'finished') return finishedView(g, false);
    const amDj = g.dj && isHost();
    let main = '';
    if (g.phase === 'intro') {
      const c = cat(g.question?.categoryId);
      main = `<div class="intro-card" aria-live="polite">
        <p class="muted">${t('roundN', { n: g.round, m: g.rounds })}</p>
        <div class="intro-ico" aria-hidden="true">${ico(c) || ArdiIcons.svg('mode_party')}</div>
        <h1>${esc(L(c?.name))}</h1>
        <p class="muted">${t('getReady')}</p>
      </div>`;
      if (amDj) main += djPanel(g);
    } else if (g.phase === 'reveal') {
      main = revealCard(g);
    } else {
      const staged = !!(g.question?.audio || g.question?.dj);
      main = `<div class="row between small"><span class="muted">${t('roundN', { n: g.round, m: g.rounds })}</span><span class="worth">${t('nowWorth', { p: g.points })}</span></div>
        ${staged ? stagePills(g) : ''}
        ${timerBar(g, g.deadline, null)}
        ${amDj ? '' : questionBody(g)}`;
      if (amDj) main += djPanel(g);
      else if (g.phase === 'answer' && g.buzzer === meId()) main += `<section class="your-turn stack-sm"><h2>${t('yourAnswer')}</h2>${answerArea(g)}</section>`;
      else if (g.phase === 'answer') {
        const b = player(g.buzzer);
        main += `<p class="answering">${avatarOf(b)} ${t('answering', { name: esc(b?.name || '') })}</p>`;
      } else {
        const locked = lockedForMe(g);
        main += `<div class="buzz-wrap">
          <button class="buzz" data-act="p-buzz" data-key="buzz" ${locked ? 'disabled' : ''} aria-describedby="buzz-hint">${t('buzz')}</button>
          <p id="buzz-hint" class="small muted center">${locked ? t(g.teams.length ? 'lockedOut' : 'lockedOutSolo') : t('buzzHint')}</p>
        </div>`;
      }
      if (g.last?.kind === 'wrong' && Date.now() - S.receivedAt < 4000 && g.phase === 'listen') {
        main += `<p class="flash bad">${t('wrongBy', { name: esc(player(g.last.by)?.name || '') })}</p>`;
      }
      if (isHost() && !g.dj) main += `<button class="btn-ghost small skip-q" data-act="p-skip" data-key="skip">${t('skipQ')}</button>`;
    }
    return `${topbar(leave)}
      <div class="stack party">
        ${g.dj ? `<p class="dj-badge small">${amDj ? '🎧 ' + t('djYou') : '🎧 ' + t('djIs', { name: esc(player(g.hostId)?.name || '') })}</p>` : ''}
        ${main}
        ${scoreStrip(g)}
        ${reactBar()}
      </div>`;
  }

  function lobbyPhone(g, me, leave) {
    const host = isHost();
    const url = `${location.host}`;
    const teamCards = g.teams.length ? `<section class="stack-sm" aria-labelledby="h-team">
        <h2 id="h-team">${t('teamPick')}</h2>
        <div class="team-grid">${g.teams.map((x, i) => {
          const members = g.players.filter((p) => p.team === i);
          return `<button class="team-card" style="--c:${x.color}" data-act="p-team" data-i="${i}" data-key="team-${i}" aria-pressed="${me?.team === i}">
            <span class="tc-ico" aria-hidden="true">${x.icon}</span><span class="tc-nm">${esc(L(x.name))}</span>
            <span class="tc-mem">${members.map((p) => `<span title="${esc(p.name)}">${avatarOf(p)}</span>`).join('') || '—'}</span></button>`;
        }).join('')}</div></section>` : '';
    return `${topbar(leave)}
    <div class="stack party">
      <div class="card join-card">
        <img class="qr" src="/qr/${esc(g.code)}.svg" alt="${esc(t('scanToJoin'))}" width="132" height="132" />
        <div class="stack-sm grow">
          <p class="muted small">${t('inviteTitle')}</p>
          <div class="code-big">${esc(g.code)}</div>
          <div class="row wrap">
            <button data-act="copy" data-key="copy">${t('copyLink')}</button>
            ${navigator.share ? `<button data-act="share" data-key="share">${t('share')}</button>` : ''}
          </div>
        </div>
      </div>
      <a class="board-link" href="/?board=${esc(g.code)}" target="_blank" rel="noopener">${ArdiIcons.svg('tv')} ${t('boardLink')}</a>
      <div class="row wrap small">
        ${g.dj ? `<span class="badge badge-accent">🎧 ${t('modeDj')}</span>` : ''}
        <span class="badge">${g.teams.length ? t('teamsN', { n: g.teams.length }) : t('solo')}</span>
        <span class="badge">${g.rounds} ${t('roundsLbl')}</span>
        <span class="badge">${t(g.answerMode === 'host' ? 'host_mode' : g.answerMode)}</span>
        ${g.boards ? `<span class="badge">📺 ${t('onBoard')}</span>` : ''}
      </div>
      ${teamCards}
      <section class="stack-sm" aria-labelledby="h-av">
        <h2 id="h-av">${t('yourAvatar')}</h2>
        <div class="avatars">${AVATARS.map((a) => `<button data-act="p-avatar" data-a="${a}" data-key="av-${a}" aria-pressed="${me?.avatar === a}" aria-label="${a}">${a}</button>`).join('')}</div>
      </section>
      <section class="card stack-sm" aria-labelledby="h-pl">
        <div class="row between"><h2 id="h-pl">${t('players')}</h2><span class="badge">${g.players.length}</span></div>
        <ul class="seat-list">${g.players.map((p) => `<li class="seat">
          <span class="av" aria-hidden="true">${avatarOf(p)}</span>
          <span class="grow"><strong>${esc(p.name)}</strong> ${p.id === meId() ? `<span class="muted small">(${t('you')})</span>` : ''}
          ${p.team !== null && g.teams[p.team] ? `<br><span class="small" style="color:${g.teams[p.team].color}">${g.teams[p.team].icon} ${esc(L(g.teams[p.team].name))}</span>` : ''}</span>
          ${p.id === g.hostId ? `<span class="badge badge-accent">${g.dj ? 'DJ' : t('host')}</span>` : ''}
          ${!p.connected ? `<span class="badge">${t('away')}</span>` : ''}</li>`).join('')}</ul>
      </section>
      ${soundSettings(g)}
      <div class="sticky-cta">
        ${host ? `<button class="btn-primary btn-block btn-lg" data-act="start" data-key="start" ${g.dj && g.players.length < 2 ? 'disabled' : ''}>${t('startParty')}</button>
          ${g.dj && g.players.length < 2 ? `<p class="center small muted" style="margin-top:6px">${t('needTwo')}</p>` : ''}`
        : `<p class="center muted">${t('waitHost')}</p>`}
      </div>
    </div>`;
  }

  function soundSettings(g) {
    if (g.dj) return '';
    return `<details class="card sound-set">
      <summary>${ArdiIcons.svg('sound')} ${t('soundHere')}</summary>
      <div class="stack-sm" style="margin-top:8px">
        <div class="chips" role="group" aria-label="${esc(t('soundHere'))}">
          ${['auto', 'on', 'off'].map((m) => `<button class="chip" data-act="p-sound" data-m="${m}" data-key="snd-${m}" aria-pressed="${P.sound === m}">${t('sound' + m[0].toUpperCase() + m.slice(1))}</button>`).join('')}
        </div>
        <p class="small muted">${t('soundTip')}</p>
        <label class="check"><input type="checkbox" id="p-nosound" ${P.nosound ? 'checked' : ''} /> ${t('noSound')}</label>
      </div>
    </details>`;
  }

  function finishedView(g, big) {
    const pl = g.players.filter((p) => !(g.dj && p.id === g.hostId));
    const ranked = g.teams.length
      ? g.teams.map((x, i) => ({ name: L(x.name), icon: x.icon, color: x.color, score: x.score, i })).sort((a, b) => b.score - a.score)
      : pl.slice().sort((a, b) => b.score - a.score).map((p) => ({ name: p.name, icon: avatarOf(p), color: p.color, score: p.score, id: p.id }));
    const top = ranked[0];
    const podium = ranked.slice(0, 3);
    const order = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;
    const best = pl.slice().sort((a, b) => b.best - a.best)[0];
    const credits = [...new Set((g.history || []).map((h) => h.credit).filter(Boolean))];
    return `${big ? '' : topbar()}
    <div class="stack party finished ${big ? 'big' : ''}">
      <div class="center stack-sm">
        <p class="muted">${t('winner')}</p>
        <h1 class="win-name">${top ? `${top.icon} ${esc(top.name)}` : ''}</h1>
      </div>
      <div class="podium" aria-label="${esc(t('scores'))}">
        ${order.map((x) => { const rank = ranked.indexOf(x) + 1; return `<div class="pod r${rank}" style="--c:${x.color}">
          <span class="pod-ico" aria-hidden="true">${x.icon}</span><span class="pod-nm">${esc(x.name)}</span><span class="pod-pt">${x.score}</span><span class="pod-bl">${rank}</span></div>`; }).join('')}
      </div>
      ${scoreStrip(g, true)}
      ${best?.best ? `<p class="center small">🔥 ${t('bestStreak')}: <strong>${esc(best.name)}</strong> (${best.best})</p>` : ''}
      ${credits.length ? `<p class="small muted">${t('credit')}: ${credits.map(esc).join(' · ')}</p>` : ''}
      ${big ? '' : `<button class="btn-block" data-act="p-shareres" data-key="shareres">${ArdiIcons.svg('share')} ${t('shareResult')}</button>
        ${isHost() ? `<button class="btn-primary btn-block btn-lg" data-act="rematch" data-key="rematch">${t('rematch')}</button>` : ''}
        <button class="btn-block" data-act="leave" data-key="home">${t('home')}</button>`}
    </div>`;
  }

  // ---------- TV / laptop board ----------
  function boardView(g) {
    const sound = !AudioEngine.ready && !g.dj ? `<button class="tap-sound" data-act="p-unlock" data-key="unlock">🔊 ${t('tapSound')}</button>` : '';
    const brand = `<div class="b-brand">${t('brand')}${g.dj ? ' · 🎧 DJ' : ''}</div>`;
    if (g.phase === 'lobby') {
      return `<div class="board-tv lobby">
        ${brand}
        <div class="b-join">
          <img class="qr big" src="/qr/${esc(g.code)}.svg" alt="${esc(t('scanToJoin'))}" />
          <div class="stack">
            <h1>${t('scanToJoin')}</h1>
            <p class="muted">${t('orGoTo', { url: esc(location.host) })}</p>
            <div class="code-big huge">${esc(g.code)}</div>
          </div>
        </div>
        <div class="b-players">${g.players.length ? g.players.map((p) => `<span class="b-pl" style="--c:${g.teams[p.team]?.color || p.color}">${avatarOf(p)} ${esc(p.name)}</span>`).join('') : `<span class="muted">${t('boardWaiting')}</span>`}</div>
        ${sound}
      </div>`;
    }
    if (g.phase === 'finished') return `<div class="board-tv">${brand}${finishedView(g, true)}</div>`;
    let center = '';
    if (g.phase === 'intro') {
      const c = cat(g.question?.categoryId);
      center = `<div class="intro-card big"><p class="muted">${t('roundN', { n: g.round, m: g.rounds })}</p><div class="intro-ico" aria-hidden="true">${ico(c)}</div><h1>${esc(L(c?.name))}</h1></div>`;
    } else if (g.phase === 'reveal') center = revealCard(g);
    else {
      const b = player(g.buzzer);
      center = `${g.question?.audio || g.question?.dj ? stagePills(g) : ''}${timerBar(g, g.deadline, null)}${questionBody(g, true)}
        ${g.phase === 'answer' ? `<p class="answering big">${avatarOf(b)} ${t('answering', { name: esc(b?.name || '') })}</p>` : `<p class="b-worth">${t('nowWorth', { p: g.points })}</p>`}`;
    }
    return `<div class="board-tv">
      ${brand}
      <div class="b-grid"><div class="b-main">${center}</div><aside class="b-side">${scoreStrip(g, true)}</aside></div>
      ${sound}
    </div>`;
  }

  // ---------- waveform ----------
  function drawWave(g) {
    const cv = $('#wave');
    if (!cv || !g.question?.audio) return;
    const url = g.question.audio;
    const dpr = window.devicePixelRatio || 1;
    const w = cv.clientWidth, h = cv.clientHeight;
    if (!w) return;
    cv.width = w * dpr; cv.height = h * dpr;
    const x = cv.getContext('2d'); x.scale(dpr, dpr);
    const pk = AudioEngine.peaks(url);
    if (!pk) { AudioEngine.load(url).then(() => { if ($('#wave')) drawWave(S.game); }); }
    const bars = pk || Array.from({ length: 120 }, (_, i) => .25 + .2 * Math.sin(i / 4));
    const dur = AudioEngine.duration(url);
    const unlocked = g.phase === 'reveal' ? dur : g.stages[g.stage].sec;
    const bw = w / bars.length;
    const pl = AudioEngine.playing;
    const head = pl && pl.url === url ? Math.min(pl.sec, (performance.now() - pl.start) / 1000) : -1;
    const rtl = document.dir === 'rtl';
    bars.forEach((v, i) => {
      const tsec = (i / bars.length) * dur;
      const bh = Math.max(3, v * (h - 8));
      x.fillStyle = tsec < head ? '#ffc83d' : tsec < unlocked ? '#3dd9ff' : 'rgba(150,190,255,.22)';
      const px = rtl ? w - (i + 1) * bw : i * bw;
      x.fillRect(px + 1, (h - bh) / 2, Math.max(1, bw - 2), bh);
    });
    // stage markers
    x.fillStyle = 'rgba(255,255,255,.55)';
    g.stages.forEach((s) => { const px = (s.sec / dur) * w; x.fillRect(rtl ? w - px : px, 2, 1, h - 4); });
  }

  // Animation loop: timer bars and the waveform playhead.
  function frame() {
    const g = S.game;
    if (g?.mode === 'party') {
      document.querySelectorAll('.tbar span[data-deadline]').forEach((el) => {
        const left = serverRemaining(Number(el.dataset.deadline));
        if (!el.dataset.total || el.dataset.total === '1') el.dataset.total = String(Math.max(left, 1));
        el.style.width = (Math.max(0, left) / Number(el.dataset.total)) * 100 + '%';
        el.parentElement.classList.toggle('low', left < 3000);
      });
      if (AudioEngine.playing && $('#wave')) drawWave(g);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- actions ----------
  const AVATARS = ['🦊', '🐼', '🦁', '🐸', '🐙', '🦄', '🐵', '🐧', '🐢', '🦉', '🐝', '🐳', '🦩', '🐨', '🐯', '🐰'];
  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act^="p-"]');
    if (!el || el.disabled) return;
    const g = S.game, c = S.create;
    switch (el.dataset.act) {
      case 'p-cteams': c.teams = Number(el.dataset.n); A.render(); break;
      case 'p-crounds': c.rounds = Number(el.dataset.n); A.render(); break;
      case 'p-cmode': c.answerMode = el.dataset.m; A.render(); break;
      case 'p-ccat': {
        const cur = new Set(c.categories || defaultsFor(c));
        cur.has(el.dataset.id) ? cur.delete(el.dataset.id) : cur.add(el.dataset.id);
        c.categories = cur.size ? [...cur] : null; A.render(); break;
      }
      case 'p-call': {
        const cur = new Set(c.categories || defaultsFor(c));
        el.dataset.ids.split(',').forEach((id) => cur.add(id)); c.categories = [...cur]; A.render(); break;
      }
      case 'p-team': emit('p:team', { team: Number(el.dataset.i) }); break;
      case 'p-avatar': emit('p:avatar', { avatar: el.dataset.a }); break;
      case 'p-sound': P.sound = el.dataset.m; store.set('sound', P.sound); A.render(); break;
      case 'p-buzz': {
        el.classList.add('pressed');
        navigator.vibrate?.(30);
        await emit('p:buzz');
        break;
      }
      case 'p-choice': {
        el.classList.add('locked');
        const res = await emit('answer', { choice: Number(el.dataset.i) });
        if (res.ok && !res.correct) navigator.vibrate?.([30, 40, 30]);
        break;
      }
      case 'p-replay': if (g?.question?.audio) { AudioEngine.unlock(); AudioEngine.play(g.question.audio, g.phase === 'reveal' ? 10 : g.stages[g.stage].sec); } break;
      case 'p-skip': emit('p:skip'); break;
      case 'p-hint': emit('p:hint'); break;
      case 'p-judge': emit('p:judge', { correct: el.dataset.c === '1' }); break;
      case 'p-unlock': AudioEngine.unlock(); setTimeout(A.render, 50); break;
      case 'p-shareres': {
        const fin = S.game;
        const top = fin.teams.length ? fin.teams.slice().sort((a, b) => b.score - a.score)[0] : fin.players.slice().sort((a, b) => b.score - a.score)[0];
        const text = t('shareText', { winner: top ? (Array.isArray(top.name) ? L(top.name) : top.name) : '', score: top?.score || 0 });
        if (navigator.share) navigator.share({ title: t('brand'), text, url: location.origin }).catch(() => {});
        else { try { await navigator.clipboard.writeText(text + ' ' + location.origin); toast(t('copiedResult')); } catch { toast(text); } }
        break;
      }
    }
  });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'p-nosound') { P.nosound = e.target.checked; store.set('nosound', P.nosound); if (P.nosound) AudioEngine.stop(); A.render(); }
  });
  document.addEventListener('submit', async (e) => {
    if (e.target.id !== 'p-typed') return;
    e.preventDefault();
    const input = $('#p-typed-input');
    const text = input.value.trim();
    if (!text) return;
    const res = await emit('answer', { text });
    if (res.ok && !res.correct) { input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); }
  });
  // Space bar buzzes on a phone or laptop with a keyboard.
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.target.matches('input, textarea, button')) return;
    const b = $('.buzz:not(:disabled)');
    if (b) { e.preventDefault(); b.click(); }
  });

  function defaultsFor(c) {
    return S.catalog.categories.filter((x) => (c.dj ? x.type === 'dj' : x.type === 'audio')).map((x) => x.id);
  }

  window.ArdiParty = { render, createFields, audio: AudioEngine };
})();
