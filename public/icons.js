/* Ardi glass icons: a vivid gradient shape behind a frosted glass plate, a white line glyph on
   the glass, and a soft colored glow underneath. Pure SVG, shared <defs>, no images. */
(() => {
  const HUES = {
    gold: ['#FFE07A', '#FF9F1C'], orange: ['#FFB65C', '#FF5A36'], pink: ['#FF9EC0', '#E8317A'], purple: ['#CDA6FF', '#7B3FF2'],
    blue: ['#7FD8FF', '#2F6BFF'], teal: ['#7CF5DA', '#11A595'], green: ['#B4F28A', '#25B36A'], red: ['#FF9A8A', '#E5284B'], sky: ['#A8ECFF', '#3D9BFF'],
  };

  // Glyphs on a 24-unit grid, white strokes. `f:` prefix marks filled sub-shapes.
  const G = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    paw: '<g class="f"><ellipse cx="12" cy="16" rx="4.6" ry="3.8"/><circle cx="6.2" cy="10.2" r="2"/><circle cx="9.8" cy="6.6" r="2"/><circle cx="14.2" cy="6.6" r="2"/><circle cx="17.8" cy="10.2" r="2"/></g>',
    flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3M7.6 15h8.8"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4ZM12 8V3.4M15.8 10.8l4.4-1.4M14.3 15.2l2.7 3.7M9.7 15.2 7 18.9M8.2 10.8 3.8 9.4"/>',
    moon: '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.3 6.3 0 0 0 10.1 10.1Z"/><path d="M17 4l.7 1.6L19.3 6l-1.6.7L17 8.3l-.7-1.6L14.7 6l1.6-.4Z" class="f"/>',
    math: '<path d="M5 7h5M7.5 4.5v5M14 7h5M5.5 15.5l4 4M9.5 15.5l-4 4M14 17.5h5"/><g class="f"><circle cx="16.5" cy="14.8" r="1"/><circle cx="16.5" cy="20.2" r="1"/></g>',
    dunes: '<path d="M3 7.5 12 3l9 4.5ZM2.5 10h19M5 10v11M9.5 10v11M14.5 10v11M19 10v11M2 21h20"/>',
    bowl: '<path d="M3 12h18a9 9 0 0 1-18 0ZM8.5 21h7M9 9c0-2 1.6-2 1.6-4M13.4 9c0-2 1.6-2 1.6-4"/>',
    mosque: '<path d="M4 21v-7h16v7M6 14c0-4 3-6 6-8 3 2 6 4 6 8M12 6V2.5M2 21h20M10 21v-3a2 2 0 0 1 4 0v3"/>',
    cup: '<path d="M4 9h12v5a6 6 0 0 1-12 0ZM16 10.2h1.4a2.4 2.4 0 0 1 0 4.8H16M8 3c0 1.5 1 1.5 1 3M12 3c0 1.5 1 1.5 1 3"/>',
    towers: '<path d="M12 2v3M9 22V10l3-5 3 5v12M5 22v-7h4M15 15h4v7M3 22h18"/>',
    falcon: '<path d="M3 11c4-1 6-4 9-4 2 0 3.2 1 4 2l5 .8-4 2.2c-1 4-4 7-9 7l2-4c-3 0-5-2-7-4Z"/><circle cx="15.3" cy="9.2" r=".9" class="f"/>',
    ktower: '<path d="M12 2v20M8 22h8"/><circle cx="12" cy="9" r="3.6"/><circle cx="12" cy="15.5" r="2"/>',
    dhow: '<path d="M3 17h18l-3 4H6ZM12 3v14M12 4l7 11h-7M12 6.5 6.5 15H12"/>',
    stadium: '<ellipse cx="12" cy="10" rx="9" ry="4.5"/><path d="M3 10v5c0 2.5 4 4.5 9 4.5s9-2 9-4.5v-5M7 13.6v5M17 13.6v5M12 14.5v5"/>',
    camel: '<path d="M3 19.5V15c0-2.6 1.6-3.8 2.8-5.6S8 6.6 9 8.4s1.2 2.4 2.2 1.4 2-2.8 3-1.6 1 3.4 2 4.3h1.6l1.8-2.8 1.4.8-1 3c-.8 1-1.8 1.3-3 1.3v4.7M7.2 19.5v-3.6M14.5 19.5v-3.6"/>',
    palm: '<path d="M12 22V12M12 12c-2-3-5-4-9-3M12 12c2-3 5-4 9-3M12 12c-1-4-3-6-6-7M12 12c1-4 3-6 6-7M8 22h8"/>',
    pearl: '<path d="M3 15a9 9 0 0 1 18 0ZM12 6v9M7.4 8l2.4 7M16.6 8l-2.4 7"/><circle cx="12" cy="19" r="2.3" class="f"/>',
    mountain: '<path d="M2 20 9 8l4 6 3-4 6 10ZM7.4 10.8l1.6 1.4 1.5-1.4"/>',
    khanjar: '<path d="M8 3h8M12 3v4M9.5 7h5M10 7c-1 6 0 10 6 14 0-6-1-10-2-14"/>',
    notes: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    piano: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.5 12v7M12 12v7M16.5 12v7"/><g class="f"><rect x="6" y="5" width="3" height="7" rx=".6"/><rect x="10.5" y="5" width="3" height="7" rx=".6"/><rect x="15" y="5" width="3" height="7" rx=".6"/></g>',
    reverse: '<path d="M3 4v6h6M3.6 15a9 9 0 1 0 2.1-9.4L3 10"/>',
    gamepad: '<path d="M6.5 8h11a4.5 4.5 0 0 1 4.5 4.5v2.8a3 3 0 0 1-5.3 1.9L15 15.3H9l-1.7 1.9A3 3 0 0 1 2 15.3v-2.8A4.5 4.5 0 0 1 6.5 8ZM6.5 10.8v4M4.5 12.8h4"/><g class="f"><circle cx="16" cy="11.5" r="1.1"/><circle cx="18.4" cy="13.8" r="1.1"/></g>',
    phone: '<path d="M21 16.4v2.7a1.8 1.8 0 0 1-2 1.8 17.8 17.8 0 0 1-7.8-2.8 17.5 17.5 0 0 1-5.4-5.4A17.8 17.8 0 0 1 3 4.9 1.8 1.8 0 0 1 4.8 3h2.7a1.8 1.8 0 0 1 1.8 1.5c.1.9.3 1.7.6 2.5a1.8 1.8 0 0 1-.4 1.9L8.3 10.1a14.4 14.4 0 0 0 5.4 5.4l1.2-1.2a1.8 1.8 0 0 1 1.9-.4c.8.3 1.6.5 2.5.6a1.8 1.8 0 0 1 1.7 1.9Z"/>',
    house: '<path d="M3 10.5 12 3l9 7.5M5 9v12h14V9M10 21v-6h4v6"/>',
    car: '<path d="M2.5 15.5v-3l2.4-5.5h14.2l2.4 5.5v3a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1ZM2.5 12.5h19"/><g class="f"><circle cx="7" cy="17" r="2.1"/><circle cx="17" cy="17" r="2.1"/></g>',
    laptop: '<rect x="4" y="4" width="16" height="11" rx="1.6"/><path d="M2 19.5h20M4 15l-2 4.5M20 15l2 4.5"/>',
    leaf: '<path d="M5 21c0-9 6-16 16-17-1 10-8 16-16 17ZM5 21l9-9"/>',
    question: '<path d="M8.8 8.6a3.3 3.3 0 1 1 4.9 2.9c-1 .6-1.7 1.4-1.7 2.6v.9"/><circle cx="12" cy="19" r="1.3" class="f"/>',
    oud: '<path d="M5 20.6c-2.8-2.8-2.4-7.6 1-10.4 2.8-2.3 6.6-2.1 8.6-.1s2.2 5.8-.1 8.6c-2.8 3.4-7.6 3.8-9.5 1.9ZM14.6 9.6 19.2 5M19.2 5l2.6 1.4M19.2 5 18 2.4M7.6 17.4l5.2-5.2"/><circle cx="9" cy="15.2" r="1.4" class="f"/>',
    mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8.3 14.2a4.6 4.6 0 0 0 7.4 0"/><g class="f"><circle cx="9" cy="9.6" r="1.2"/><circle cx="15" cy="9.6" r="1.2"/></g>',
    radio: '<rect x="3" y="8" width="18" height="12" rx="2.2"/><path d="M7 8l10-5M15 12.5h3M15 15.5h3"/><circle cx="9" cy="14" r="2.8"/>',
    vinyl: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M6.8 9.3a6 6 0 0 1 2.5-2.5M17.2 14.7a6 6 0 0 1-2.5 2.5"/><circle cx="12" cy="12" r=".9" class="f"/>',
    headphones: '<path d="M3.5 17.5V12a8.5 8.5 0 0 1 17 0v5.5"/><g class="f"><rect x="2.5" y="13.5" width="5" height="7.5" rx="1.8"/><rect x="16.5" y="13.5" width="5" height="7.5" rx="1.8"/></g>',
    hand: '<path d="M7.2 11.5V5.2a1.5 1.5 0 0 1 3 0v5M10.2 10V3.6a1.5 1.5 0 0 1 3 0V10M13.2 10.2V4.8a1.5 1.5 0 0 1 3 0v6M16.2 11V8a1.5 1.5 0 0 1 3 0v6c0 4.4-3.2 8-7.5 8-3.2 0-5.2-2.4-6.7-4.8l-1.7-3a1.5 1.5 0 0 1 2.5-1.6l1.4 1.9v-3"/>',
    map: '<path d="M2 6.5v15l6.5-3.5 7 3.5 6.5-3.5v-15l-6.5 3.5-7-3.5ZM8.5 3v15M15.5 6.5v15"/>',
    grid: '<rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2"/><rect x="13" y="3.5" width="7.5" height="7.5" rx="2" class="f"/><rect x="3.5" y="13" width="7.5" height="7.5" rx="2" class="f"/><rect x="13" y="13" width="7.5" height="7.5" rx="2"/>',
    tv: '<rect x="2.5" y="5" width="19" height="13" rx="2.2"/><path d="M8 21h8M8.5 2l3.5 3 3.5-3"/>',
    sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM15.5 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
    bulb: '<path d="M9 18h6M10 21.5h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0ZM8 6H4.5c0 3 1.5 4.5 3.7 4.8M16 6h3.5c0 3-1.5 4.5-3.7 4.8M12 13v4M8.5 21h7M9.5 21v-2.5h5V21"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 13.3 7.4 4.4M15.7 6.3l-7.4 4.4"/>',
  };

  // id → [glyph, hue, composition]. Composition: 'card' (glass card over a circle) or 'orb' (glass circle over a tile).
  const MAP = {
    capitals: ['globe', 'blue', 'orb'], flags: ['flag', 'red', 'card'], animals: ['paw', 'orange', 'orb'], science: ['flask', 'teal', 'card'],
    football: ['ball', 'green', 'orb'], arab: ['moon', 'gold', 'orb'], math: ['math', 'purple', 'card'],
    jo_places: ['dunes', 'orange', 'card'], jo_culture: ['bowl', 'red', 'orb'], sa_places: ['mosque', 'green', 'card'], sa_culture: ['cup', 'gold', 'orb'],
    ae_places: ['towers', 'sky', 'card'], ae_culture: ['falcon', 'orange', 'orb'], kw_places: ['ktower', 'blue', 'card'], kw_culture: ['dhow', 'sky', 'orb'],
    qa_places: ['stadium', 'purple', 'card'], qa_culture: ['trophy', 'gold', 'orb'], bh_places: ['palm', 'green', 'card'], bh_culture: ['pearl', 'pink', 'orb'],
    om_places: ['mountain', 'teal', 'card'], om_culture: ['khanjar', 'red', 'orb'],
    a_instruments: ['notes', 'pink', 'card'], a_melodies: ['piano', 'purple', 'card'], a_reverse: ['reverse', 'teal', 'orb'], a_retro: ['gamepad', 'purple', 'orb'],
    a_phone: ['phone', 'orange', 'orb'], a_life: ['house', 'sky', 'card'], a_vehicles: ['car', 'red', 'card'], a_tech: ['laptop', 'blue', 'card'],
    a_nature: ['leaf', 'green', 'orb'], a_mystery: ['question', 'purple', 'orb'], a_heritage: ['oud', 'gold', 'card'], a_artists: ['mic', 'pink', 'orb'],
    m_emoji: ['smile', 'gold', 'orb'], m_artist: ['mic', 'purple', 'card'], m_trivia: ['radio', 'teal', 'card'],
    dj_classics: ['vinyl', 'gold', 'orb'], dj_hits: ['headphones', 'pink', 'card'], dj_five: ['hand', 'orange', 'orb'],
    // UI
    mode_party: ['headphones', 'blue', 'card'], mode_dj: ['mic', 'pink', 'orb'], mode_floor: ['map', 'gold', 'card'],
    logo: ['grid', 'blue', 'card'], tv: ['tv', 'sky', 'card'], sound: ['sound', 'teal', 'orb'], hint: ['bulb', 'gold', 'orb'], trophy: ['trophy', 'gold', 'card'], share: ['share', 'purple', 'orb'],
  };

  // Shared defs: gradients per hue, blur filters, and the clip paths of the two glass plates.
  const PLATE = {
    card: '<rect x="6" y="20" width="42" height="38" rx="11"/>',
    orb: '<circle cx="27" cy="38" r="21"/>',
  };
  const BACK = {
    card: '<circle cx="40" cy="24" r="18"/>', // a bright disc behind the glass card
    orb: '<rect x="24" y="5" width="34" height="34" rx="11"/>', // a bright tile behind the glass orb
  };
  const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    ${Object.entries(HUES).map(([k, [a, b]]) => `<linearGradient id="ag-${k}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
    <linearGradient id="ag-glass" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>
    <linearGradient id="ag-edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".5" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
    <filter id="af-frost" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="4"/></filter>
    <filter id="af-glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    ${Object.entries(PLATE).map(([k, s]) => `<clipPath id="ac-${k}">${s}</clipPath>`).join('')}
  </defs></svg>`;
  const mount = () => { if (!document.getElementById('ardi-icon-defs')) { const d = document.createElement('div'); d.id = 'ardi-icon-defs'; d.innerHTML = defs; document.body.prepend(d); } };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  const hueFor = (s) => { const keys = Object.keys(HUES); let h = 0; for (const c of String(s)) h = (h * 31 + c.codePointAt(0)) >>> 0; return keys[h % keys.length]; };
  const escTxt = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /** SVG markup for an icon id. Unknown ids (admin-made categories) get a glass plate with their emoji. */
  function svg(id, { emoji = '', label = '' } = {}) {
    const [glyph, hue, comp] = MAP[id] || [null, hueFor(id), 'card'];
    const back = BACK[comp], plate = PLATE[comp];
    const fill = `url(#ag-${hue})`;
    const inner = glyph
      ? `<g transform="translate(${comp === 'card' ? 12 : 12} ${comp === 'card' ? 24 : 23}) scale(1.25)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${G[glyph]}</g>`
      : `<text x="27" y="39" text-anchor="middle" dominant-baseline="central" font-size="20">${escTxt(emoji || '?')}</text>`;
    return `<svg class="gi" viewBox="0 0 64 64" ${label ? `role="img" aria-label="${escTxt(label)}"` : 'aria-hidden="true"'} focusable="false">
      <g filter="url(#af-glow)" opacity=".6" transform="translate(0 6)" fill="${fill}">${back}${plate}</g>
      <g fill="${fill}">${back}</g>
      <g clip-path="url(#ac-${comp})"><g filter="url(#af-frost)" fill="${fill}">${back}</g></g>
      <g fill="url(#ag-glass)" stroke="url(#ag-edge)" stroke-width="1.2">${plate}</g>
      ${inner}
    </svg>`;
  }

  window.ArdiIcons = { svg, has: (id) => !!MAP[id], ids: Object.keys(MAP) };
})();
