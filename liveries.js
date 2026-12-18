/* Side-view airliner drawings in airline liveries.
   Top 15 airlines (Skytrax World Airline Awards 2025) get a detailed livery with a simplified,
   hand-drawn version of their tail logo. Every other airline gets a basic livery in its colour.
   Logos are rough redraws for a personal display, not official artwork. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Airframe geometry (viewBox 0 0 1000 270, nose to the left) ---------- */
  const BODY = 'M24 168 C24 140 52 118 110 112 L740 104 C812 104 868 114 906 130 L918 136 C884 154 832 186 750 192 L110 198 C56 198 24 188 24 168 Z';
  const FIN = 'M700 108 L838 10 L894 8 L884 24 L870 132 Z';
  const STAB = 'M790 140 L900 116 L920 120 L840 156 Z';
  const WING = 'M300 186 L610 178 L776 126 L794 130 L668 198 L330 208 Z';
  const NACELLE = 'M372 198 C372 184 388 176 406 176 L540 178 C560 178 572 190 574 206 C572 222 560 232 540 232 L406 234 C388 234 372 226 372 212 Z';
  const PYLON = 'M440 180 L522 180 L548 168 L462 168 Z';
  const COCKPIT = 'M46 141 L80 132 L86 142 L52 149 Z';
  const TAILWRAP = 'M650 206 L930 140 L900 100 L812 98 Z';   // livery colour sweeping down from the fin
  const LOGO_AT = 'translate(774 30) scale(.8)';               // logo box (0-100) sits in the fin

  /* ---------- Simplified logos, drawn in a 100 x 100 box ---------- */
  const LOGOS = {
    kangaroo: () => `<path fill="#fff" d="M12 88 C26 80 36 72 44 64 C37 58 35 49 40 41 C46 31 58 26 70 28 C74 21 79 15 85 11 L87 20 C93 22 95 28 90 32 L84 34 C80 42 74 50 66 56 L75 70 L86 74 L68 77 L56 65 C46 73 32 81 12 88 Z"/>`,
    sqbird: () => `<path fill="#f0ab00" d="M6 74 C28 50 52 36 80 30 C90 28 96 30 99 32 C82 34 66 42 52 54 C66 48 80 48 91 52 C72 54 56 62 44 74 C52 72 60 72 67 74 C50 78 36 85 24 95 Z"/>`,
    oryx: () => `<path fill="#fff" d="M18 84 L28 62 C32 53 41 49 50 49 L62 49 L69 38 L75 40 L72 50 L79 51 L91 10 L94 12 L84 54 C82 61 76 65 68 65 L60 65 L57 84 L51 84 L53 68 L41 68 L37 84 L31 84 L34 68 Z"/>`,
    brushwing: () => `<path fill="#fff" d="M4 76 C30 55 58 44 97 42 C72 50 48 60 30 77 C44 71 60 69 75 71 C52 75 34 83 20 95 Z"/>`,
    ana: () => `<text x="50" y="62" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="34" fill="#fff" letter-spacing="1">ANA</text>`,
    turkish: () => `<circle cx="50" cy="52" r="34" fill="#fff"/><path fill="#c8102e" d="M28 62 C38 42 58 32 76 35 C65 40 57 48 53 58 C61 52 69 52 74 56 C63 58 53 64 45 75 Z"/>`,
    taegeuk: () => `<circle cx="50" cy="50" r="31" fill="#fff"/><path fill="#cd2e3a" d="M20 50 A30 30 0 0 1 80 50 A15 15 0 0 1 50 50 A15 15 0 0 0 20 50 Z"/><path fill="#0047a0" d="M20 50 A15 15 0 0 0 50 50 A15 15 0 0 1 80 50 A30 30 0 0 1 20 50 Z"/>`,
    tsuru: () => `<circle cx="50" cy="52" r="34" fill="#e60012"/><path fill="#fff" d="M26 60 C38 40 58 30 80 33 C67 37 58 45 54 55 C62 50 71 50 77 54 C64 56 54 62 45 73 Z"/><circle cx="74" cy="38" r="3" fill="#fff"/>`,
    hainan: () => `<circle cx="50" cy="52" r="30" fill="none" stroke="#f2c14e" stroke-width="6"/><path fill="#f2c14e" d="M34 64 C38 40 62 32 72 46 C62 42 52 48 55 60 C50 56 42 58 34 64 Z"/>`,
    cross: () => `<path fill="#fff" d="M41 22 H59 V41 H78 V59 H59 V78 H41 V59 H22 V41 H41 Z"/>`,
    evaglobe: () => `<circle cx="50" cy="52" r="28" fill="#f39800"/><g fill="none" stroke="#fff" stroke-width="3"><ellipse cx="50" cy="52" rx="12" ry="28"/><path d="M22 52 H78 M27 38 H73 M27 66 H73"/></g>`,
    crane: () => `<circle cx="50" cy="52" r="32" fill="none" stroke="#fff" stroke-width="5"/><path fill="#fff" d="M26 64 C38 52 52 46 68 46 L79 33 L83 37 L73 50 C65 60 52 65 38 65 Z"/>`,
  };

  /* Tail designs that fill the whole fin instead of a logo (absolute coordinates, clipped to the fin). */
  const FINS = {
    emirates: () => `<rect x="690" y="0" width="240" height="44" fill="#00732f"/><rect x="690" y="44" width="240" height="40" fill="#fff"/><rect x="690" y="84" width="240" height="56" fill="#000"/><path d="M690 140 L690 0 L800 0 L740 140 Z" fill="#d71921"/>`,
    airfrance: () => `<path fill="#002157" d="M826 140 L874 6 L890 6 L842 140 Z"/><path fill="#e4002b" d="M848 140 L896 6 L912 6 L864 140 Z"/>`,
    ba: () => `<rect x="690" y="0" width="240" height="140" fill="#1b2a5a"/><path fill="#fff" d="M690 96 C770 66 838 54 930 38 L930 64 C842 76 772 92 690 124 Z"/><path fill="#eb2226" d="M690 106 C770 76 838 64 930 48 L930 56 C840 70 770 86 690 114 Z"/>`,
  };

  /* ---------- The 15 detailed liveries (by ICAO airline code) ---------- */
  const TOP = {
    QTR: { name: 'Qatar Airways', fin: '#5c0632', logo: 'oryx', title: 'QATAR AIRWAYS', titleColor: '#5c0632', wrap: true },
    SIA: { name: 'Singapore Airlines', fin: '#1b2a5a', logo: 'sqbird', title: 'SINGAPORE AIRLINES', titleColor: '#1b2a5a', engine: '#1b2a5a', cheat: ['#1b2a5a', '#f0ab00'] },
    CPA: { name: 'Cathay Pacific', fin: '#00645a', logo: 'brushwing', title: 'CATHAY PACIFIC', titleColor: '#00645a' },
    UAE: { name: 'Emirates', finArt: 'emirates', title: 'Emirates', titleColor: '#c8102e', titleFont: 'Georgia, serif', titleStyle: 'italic' },
    ANA: { name: 'ANA', fin: '#13448f', logo: 'ana', title: 'ANA', titleColor: '#13448f', cheat: ['#13448f', '#00a0e9'] },
    THY: { name: 'Turkish Airlines', fin: '#c8102e', logo: 'turkish', title: 'TURKISH AIRLINES', titleColor: '#1b2a5a' },
    KAL: { name: 'Korean Air', fin: '#ffffff', logo: 'taegeuk', title: 'KOREAN AIR', titleColor: '#1b3f8c', top: '#a9cbe8' },
    AFR: { name: 'Air France', fin: '#ffffff', finArt: 'airfrance', title: 'AIRFRANCE', titleColor: '#002157' },
    JAL: { name: 'Japan Airlines', fin: '#ffffff', logo: 'tsuru', title: 'JAPAN AIRLINES', titleColor: '#1b1b1b' },
    CHH: { name: 'Hainan Airlines', fin: '#c8102e', logo: 'hainan', title: 'HAINAN AIRLINES', titleColor: '#c8102e' },
    SWR: { name: 'Swiss', fin: '#e2001a', logo: 'cross', title: 'SWISS', titleColor: '#1b1b1b' },
    EVA: { name: 'EVA Air', fin: '#00704a', logo: 'evaglobe', title: 'EVA AIR', titleColor: '#00704a', cheat: ['#00704a', '#f39800'] },
    BAW: { name: 'British Airways', finArt: 'ba', title: 'BRITISH AIRWAYS', titleColor: '#1b2a5a', belly: '#1b2a5a' },
    QFA: { name: 'Qantas', fin: '#e40000', logo: 'kangaroo', title: 'QANTAS', titleColor: '#1b1b1b', sub: 'Spirit of Australia', wrap: true },
    DLH: { name: 'Lufthansa', fin: '#05164d', logo: 'crane', title: 'Lufthansa', titleColor: '#05164d', engine: '#05164d', titleStyle: 'normal' },
  };

  let uid = 0;
  function svg({ icao, wide = true, reg = '', name = '', color = '#7b8494' }) {
    const L = TOP[icao] || { fin: color, title: (name || '').toUpperCase(), titleColor: color, basic: true };
    const id = 'lv' + (++uid);
    const fin = L.fin || '#ffffff';
    const outline = '#c9cfd6';
    const windows = [];
    for (let x = 146; x <= 700; x += 11) if (Math.abs(x - 290) > 12 && Math.abs(x - 520) > 12) windows.push(`<rect x="${x}" y="134" width="5.5" height="8" rx="2.5"/>`);
    const cheat = L.cheat ? `<g clip-path="url(#${id}b)"><rect x="0" y="158" width="1000" height="7" fill="${L.cheat[0]}"/><rect x="0" y="165" width="1000" height="3" fill="${L.cheat[1]}"/></g>` : '';
    const title = L.title ? `<text x="${L.title.length > 12 ? 140 : 150}" y="127" font-family="${L.titleFont || 'Helvetica Neue, Arial, sans-serif'}" font-style="${L.titleStyle || 'normal'}" font-weight="800" font-size="${L.title.length > 14 ? 15 : L.title.length > 9 ? 17 : 21}" letter-spacing="${L.titleFont ? 0 : 1.5}" fill="${L.titleColor}">${esc(L.title)}</text>` : '';
    const sub = L.sub ? `<text x="330" y="127" font-family="Helvetica Neue, Arial, sans-serif" font-size="10" fill="#39424f">${esc(L.sub)}</text>` : '';
    const finInner = L.finArt ? FINS[L.finArt]() : (L.logo ? `<g transform="${LOGO_AT}">${LOGOS[L.logo]()}</g>` : '');
    const art = `
      <defs>
        <clipPath id="${id}b"><path d="${BODY}"/></clipPath>
        <clipPath id="${id}f"><path d="${FIN}"/></clipPath>
      </defs>
      <path d="${BODY}" fill="#fbfcfd" stroke="${outline}" stroke-width="1.5"/>
      <g clip-path="url(#${id}b)">
        ${L.top ? `<rect x="0" y="90" width="1000" height="62" fill="${L.top}"/>` : ''}
        <rect x="0" y="176" width="1000" height="30" fill="${L.belly || '#e4e8ec'}"/>
        ${L.wrap ? `<path d="${TAILWRAP}" fill="${fin}"/>` : ''}
      </g>
      ${cheat}
      <g fill="#39424f">${windows.join('')}</g>
      <path d="${COCKPIT}" fill="#2b333e"/>
      <g fill="none" stroke="${outline}" stroke-width="1.2">
        <rect x="116" y="120" width="14" height="40" rx="3"/><rect x="284" y="118" width="14" height="42" rx="3"/>
        <rect x="514" y="116" width="14" height="42" rx="3"/><rect x="712" y="114" width="13" height="38" rx="3"/>
      </g>
      ${title}${sub}
      <path d="${STAB}" fill="#e7eaee" stroke="${outline}" stroke-width="1.2"/>
      <path d="${FIN}" fill="${fin}" stroke="${fin === '#ffffff' ? outline : fin}" stroke-width="1.2"/>
      <g clip-path="url(#${id}f)">${finInner}</g>
      ${reg ? `<text x="752" y="160" font-family="Helvetica Neue, Arial, sans-serif" font-size="9" fill="#39424f">${esc(reg)}</text>` : ''}
      <path d="${WING}" fill="#dde2e7" stroke="${outline}" stroke-width="1.2"/>
      <path d="${PYLON}" fill="#dde1e6"/>
      <path d="${NACELLE}" fill="${L.engine || '#f1f3f5'}" stroke="${outline}" stroke-width="1.2"/>
      <ellipse cx="379" cy="205" rx="8" ry="26" fill="#2b333e"/>
      <path d="M574 196 L604 206 L574 216 Z" fill="#9aa3ad"/>`;
    // Narrowbodies: same airframe drawn shorter and slimmer.
    const g = wide ? art : `<g transform="translate(100 22) scale(.85 .88)">${art}</g>`;
    return `<svg class="liv" viewBox="0 0 1000 270" aria-label="${esc(L.name || name || 'Aircraft')} livery">${g}</svg>`;
  }

  window.Livery = { svg, TOP };
})();
