/* Side-view airliner drawings in airline liveries.
   The top 15 airlines (Skytrax World Airline Awards 2025) and airlines common in Australia and
   New Zealand get a detailed livery with a simplified, hand-drawn version of their tail logo. Every other airline gets a basic livery in its colour.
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
    /* Australia, New Zealand and Pacific regulars */
    virgin: () => `<circle cx="40" cy="27" r="7" fill="#fff"/><path fill="#fff" d="M30 40 C42 35 52 40 58 50 L88 32 L93 38 L62 60 C60 74 50 86 33 93 C41 80 43 68 39 58 C33 56 29 50 30 40 Z"/><path fill="#fff" d="M88 32 L97 20 L99 30 Z"/>`,
    jetstar: () => `<polygon fill="#ff5115" points="50.0,20.0 58.2,42.7 82.3,43.5 63.3,58.3 70.0,81.5 50.0,68.0 30.0,81.5 36.7,58.3 17.7,43.5 41.8,42.7"/>`,
    koru: () => `<path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M28 92 C26 52 46 22 72 24 C90 26 92 52 76 58 C64 62 56 52 62 44"/><circle cx="64" cy="45" r="7" fill="#fff"/>`,
    rex: () => `<path fill="#f7a823" d="M10 80 C30 58 56 44 92 38 C70 50 56 60 46 74 C58 68 70 66 82 68 C62 72 46 80 34 92 Z"/><circle cx="84" cy="30" r="6" fill="#f7a823"/>`,
    alliance: () => `<path fill="#e31837" d="M8 86 L60 20 L74 20 L22 86 Z"/><path fill="#fff" d="M30 86 L82 20 L94 20 L42 86 Z"/>`,
    wau: () => `<path fill="#cc0000" d="M50 10 L74 36 L50 50 Z"/><path fill="#002e6d" d="M50 10 L26 36 L50 50 Z"/><path fill="#002e6d" d="M50 50 L72 62 L50 94 Z"/><path fill="#cc0000" d="M50 50 L28 62 L50 94 Z"/>`,
    orchid: () => `<g transform="translate(50 52)">${[0,72,144,216,288].map((a,i)=>`<ellipse rx="10" ry="24" transform="rotate(${a}) translate(0 -18)" fill="${i%2?'#d4a21b':'#c4268c'}"/>`).join('')}<circle r="7" fill="#d4a21b"/></g>`,
    globe: () => `<circle cx="50" cy="52" r="32" fill="none" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#fff" stroke-width="3"><path d="M22 40 C40 34 60 34 78 40 M18 52 C40 46 60 46 82 52 M22 64 C40 58 60 58 78 64"/><path d="M50 20 C38 36 38 68 50 84 M50 20 C62 36 62 68 50 84"/></g>`,
    widget: () => `<path fill="#e01933" d="M50 18 L86 86 L50 70 Z"/><path fill="#98002e" d="M50 18 L14 86 L50 70 Z"/>`,
    maple: () => `<path fill="#d22630" d="M50 12 L57 28 L66 24 L63 44 L78 34 L82 42 L92 40 L86 56 L94 60 L72 74 L74 82 L53 79 L53 94 L47 94 L47 79 L26 82 L28 74 L6 60 L14 56 L8 40 L18 42 L22 34 L37 44 L34 24 L43 28 Z"/>`,
    swallow: () => `<circle cx="50" cy="52" r="32" fill="none" stroke="#1a3f8f" stroke-width="5"/><path fill="#d0021b" d="M24 64 C38 48 56 40 80 40 C66 44 56 50 50 58 C60 54 70 54 78 58 C64 60 54 66 46 76 Z"/>`,
    kapok: () => `<g transform="translate(50 52)">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" fill="#e3242b" d="M0 0 C-12 -10 -10 -30 0 -36 C10 -30 12 -10 0 0 Z"/>`).join('')}<circle r="5" fill="#fff"/></g>`,
    lotus: () => `<g fill="#d8a033"><path d="M50 22 C60 36 60 56 50 70 C40 56 40 36 50 22 Z"/><path d="M50 70 C40 56 26 46 14 46 C18 62 32 72 50 70 Z"/><path d="M50 70 C60 56 74 46 86 46 C82 62 68 72 50 70 Z"/><path d="M22 78 H78 L74 84 H26 Z"/></g>`,
    blossom: () => `<g transform="translate(50 52)">${[0,72,144,216,288].map(a=>`<circle transform="rotate(${a}) translate(0 -17)" r="15" fill="#e888a8"/>`).join('')}<circle r="8" fill="#fff"/></g>`,
    bop: () => `<path fill="#fbc02d" d="M78 22 C70 22 64 28 64 36 L40 54 C28 62 20 74 14 92 C26 80 36 76 46 74 C40 84 38 90 40 96 C48 84 56 74 62 62 C72 56 80 46 82 34 L92 30 Z"/>`,
    latam: () => `<path fill="#ed1650" d="M12 84 C34 50 64 32 96 28 C70 40 50 58 38 84 Z"/>`,
  };

  /* Tail designs that fill the whole fin instead of a logo (absolute coordinates, clipped to the fin). */
  const FINS = {
    emirates: () => `<rect x="690" y="0" width="240" height="44" fill="#00732f"/><rect x="690" y="44" width="240" height="40" fill="#fff"/><rect x="690" y="84" width="240" height="56" fill="#000"/><path d="M690 140 L690 0 L800 0 L740 140 Z" fill="#d71921"/>`,
    airfrance: () => `<path fill="#002157" d="M826 140 L874 6 L890 6 L842 140 Z"/><path fill="#e4002b" d="M848 140 L896 6 L912 6 L864 140 Z"/>`,
    ba: () => `<rect x="690" y="0" width="240" height="140" fill="#1b2a5a"/><path fill="#fff" d="M690 96 C770 66 838 54 930 38 L930 64 C842 76 772 92 690 124 Z"/><path fill="#eb2226" d="M690 106 C770 76 838 64 930 48 L930 56 C840 70 770 86 690 114 Z"/>`,
    tapa: () => { let t = `<rect x="690" y="0" width="240" height="140" fill="#2b1d16"/>`; for (let r = 0; r < 7; r++) for (let c = 0; c < 12; c++) { const x = 690 + c * 20 + (r % 2) * 10, y = r * 20; t += `<path d="M${x} ${y + 18} L${x + 10} ${y + 2} L${x + 20} ${y + 18} Z" fill="${(r + c) % 3 ? '#c9a37a' : '#f4ede4'}"/>`; } return t; },
    usflag: () => `<rect x="690" y="0" width="240" height="140" fill="#d0d4d9"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="690" y="${i * 20}" width="240" height="10" fill="${i % 2 ? '#fff' : '#c30019'}"/>`).join('')}<path d="M800 0 L930 0 L930 58 L780 58 Z" fill="#0b2d64"/>`,
    pal: () => `<rect x="690" y="0" width="240" height="140" fill="#fff"/><path fill="#0038a8" d="M760 140 L860 0 L900 0 L800 140 Z"/><path fill="#ce1126" d="M800 140 L900 0 L930 0 L840 140 Z"/><circle cx="846" cy="60" r="14" fill="#fcd116"/>`,
    airindia: () => `<rect x="690" y="0" width="240" height="140" fill="#c8102e"/><path fill="none" stroke="#d4a03a" stroke-width="5" d="M826 120 L826 64 C826 40 840 26 858 22 C872 26 882 40 880 64 L876 120"/>`,
  };

  /* ---------- Detailed liveries (by ICAO airline code) ---------- */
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
    /* Airlines common in Australia and New Zealand */
    VOZ: { name: 'Virgin Australia', fin: '#c8102e', logo: 'virgin', title: 'virgin australia', titleColor: '#4a1c3c', wrap: true },
    JST: { name: 'Jetstar', fin: '#1f1f1f', logo: 'jetstar', title: 'Jetstar', titleColor: '#ff5115', titleStyle: 'italic' },
    ANZ: { name: 'Air New Zealand', fin: '#111111', logo: 'koru', title: 'AIR NEW ZEALAND', titleColor: '#111111', wrap: true },
    QLK: { name: 'QantasLink', fin: '#e40000', logo: 'kangaroo', title: 'QantasLink', titleColor: '#1b1b1b' },
    RXA: { name: 'Rex', fin: '#13294b', logo: 'rex', title: 'REX', titleColor: '#13294b', cheat: ['#13294b', '#f7a823'] },
    UTY: { name: 'Alliance Airlines', fin: '#0c2c5a', logo: 'alliance', title: 'ALLIANCE', titleColor: '#0c2c5a' },
    FJI: { name: 'Fiji Airways', finArt: 'tapa', title: 'FIJI AIRWAYS', titleColor: '#2b1d16' },
    ANG: { name: 'Air Niugini', fin: '#c8102e', logo: 'bop', title: 'AIR NIUGINI', titleColor: '#1b1b1b' },
    MAS: { name: 'Malaysia Airlines', fin: '#ffffff', logo: 'wau', title: 'MALAYSIA', titleColor: '#002e6d', cheat: ['#002e6d', '#cc0000'] },
    THA: { name: 'Thai Airways', fin: '#4f1e6e', logo: 'orchid', title: 'THAI', titleColor: '#4f1e6e' },
    PAL: { name: 'Philippine Airlines', finArt: 'pal', title: 'PHILIPPINE AIRLINES', titleColor: '#0038a8' },
    HVN: { name: 'Vietnam Airlines', fin: '#00566b', logo: 'lotus', title: 'VIETNAM AIRLINES', titleColor: '#00566b' },
    CAL: { name: 'China Airlines', fin: '#ffffff', logo: 'blossom', title: 'CHINA AIRLINES', titleColor: '#1b3f8c' },
    CES: { name: 'China Eastern', fin: '#ffffff', logo: 'swallow', title: 'CHINA EASTERN', titleColor: '#1a3f8f' },
    CSN: { name: 'China Southern', fin: '#1d63b5', logo: 'kapok', title: 'CHINA SOUTHERN', titleColor: '#1d63b5' },
    AIC: { name: 'Air India', finArt: 'airindia', title: 'AIR INDIA', titleColor: '#c8102e' },
    UAL: { name: 'United', fin: '#002244', logo: 'globe', title: 'UNITED', titleColor: '#002244', belly: '#0033a0' },
    DAL: { name: 'Delta', fin: '#0b1f4b', logo: 'widget', title: 'DELTA', titleColor: '#0b1f4b' },
    AAL: { name: 'American Airlines', finArt: 'usflag', title: 'American', titleColor: '#0b2d64' },
    ACA: { name: 'Air Canada', fin: '#111111', logo: 'maple', title: 'AIR CANADA', titleColor: '#111111' },
    LAN: { name: 'LATAM', fin: '#1b0088', logo: 'latam', title: 'LATAM', titleColor: '#1b0088' },
  };

  // Sister airlines that fly the same livery.
  Object.assign(TOP, { JSA: TOP.JST, JJP: TOP.JST, NWK: TOP.QLK, QJE: TOP.QLK, VAH: TOP.VOZ, LNE: TOP.LAN, LPE: TOP.LAN, LAN: TOP.LAN });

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
