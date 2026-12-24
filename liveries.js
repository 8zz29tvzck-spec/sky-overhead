/* Side-view airliner drawings in airline liveries.
   The airframe is drawn per aircraft family (A380 double deck, 747 hump, four or two engines,
   wingtip style, rear engines and T-tail for the 717 and Fokker 100, and so on).
   The top 15 airlines (Skytrax World Airline Awards 2025) and airlines common in Australia and
   New Zealand get a detailed livery with a simplified, hand-drawn version of their tail logo.
   Every other airline gets a basic livery in its colour.
   Logos are rough redraws for a personal display, not official artwork. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const star = (cx, cy, R, r) => Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, d = i % 2 ? r : R; return `${(cx + d * Math.sin(a)).toFixed(1)},${(cy - d * Math.cos(a)).toFixed(1)}`; }).join(' ');

  /* ---------- Simplified logos, drawn in a 100 x 100 box ---------- */
  const LOGOS = {
    kangaroo: () => `<path fill="#fff" d="M6 22 C8 18 11 15 15 14 L20 2 L23 13 C26 14 28 15 30 16 C44 20 58 30 68 44 C72 50 74 52 76 54 C86 64 93 74 99 84 C90 78 82 70 74 64 C78 74 86 86 93 94 L84 98 C76 90 68 84 60 78 C52 72 46 64 42 56 C38 48 34 42 30 38 L21 46 L18 43 L26 34 C22 30 18 28 15 27 C11 26 8 25 6 22 Z"/>`,
    sqbird: () => `<path fill="#f0ab00" d="M6 74 C28 50 52 36 80 30 C90 28 96 30 99 32 C82 34 66 42 52 54 C66 48 80 48 91 52 C72 54 56 62 44 74 C52 72 60 72 67 74 C50 78 36 85 24 95 Z"/>`,
    oryx: () => `<path fill="#fff" d="M32 56 C32 50 38 46 48 46 L74 46 C82 46 87 51 87 58 L85 84 L81 84 L80 66 L73 66 L71 84 L67 84 L66 67 L45 67 L43 84 L39 84 L38 66 L35 84 L31 84 L32 64 Z"/><path fill="#fff" d="M33 57 L22 38 L13 41 L11 36 L21 28 L29 29 L41 48 Z"/><path d="M24 29 L66 6 M27 30 L70 11" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><path fill="#fff" d="M86 50 L94 60 L90 62 Z"/>`,
    brushwing: () => `<path fill="#fff" d="M4 76 C30 55 58 44 97 42 C72 50 48 60 30 77 C44 71 60 69 75 71 C52 75 34 83 20 95 Z"/>`,
    ana: () => `<text x="50" y="62" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="800" font-size="34" fill="#fff" letter-spacing="1">ANA</text>`,
    turkish: () => `<circle cx="50" cy="52" r="34" fill="#fff"/><path fill="#c8102e" d="M28 62 C38 42 58 32 76 35 C65 40 57 48 53 58 C61 52 69 52 74 56 C63 58 53 64 45 75 Z"/>`,
    taegeuk: () => `<circle cx="50" cy="50" r="31" fill="#fff"/><path fill="#cd2e3a" d="M20 50 A30 30 0 0 1 80 50 A15 15 0 0 1 50 50 A15 15 0 0 0 20 50 Z"/><path fill="#0047a0" d="M20 50 A15 15 0 0 0 50 50 A15 15 0 0 1 80 50 A30 30 0 0 1 20 50 Z"/>`,
    tsuru: () => `<circle cx="50" cy="52" r="34" fill="#e60012"/><path fill="#fff" d="M26 60 C38 40 58 30 80 33 C67 37 58 45 54 55 C62 50 71 50 77 54 C64 56 54 62 45 73 Z"/><circle cx="74" cy="38" r="3" fill="#fff"/>`,
    hainan: () => `<circle cx="50" cy="52" r="30" fill="none" stroke="#f2c14e" stroke-width="6"/><path fill="#f2c14e" d="M34 64 C38 40 62 32 72 46 C62 42 52 48 55 60 C50 56 42 58 34 64 Z"/>`,
    cross: () => `<path fill="#fff" d="M41 22 H59 V41 H78 V59 H59 V78 H41 V59 H22 V41 H41 Z"/>`,
    evaglobe: () => `<circle cx="50" cy="52" r="28" fill="#f39800"/><g fill="none" stroke="#fff" stroke-width="3"><ellipse cx="50" cy="52" rx="12" ry="28"/><path d="M22 52 H78 M27 38 H73 M27 66 H73"/></g>`,
    fern: () => { let t = '<path d="M14 92 Q40 60 92 10" fill="none" stroke="#fff" stroke-width="3"/>'; for (let i = 1; i < 12; i++) { const u = i / 12, x = 14 + 78 * u + 6 * Math.sin(u * 3), y = 92 - 82 * u + 4 * Math.sin(u * 3), w = 15 * (1 - u * .75), a = -45; t += `<ellipse cx="${(x - w * .55).toFixed(1)}" cy="${(y - w * .55).toFixed(1)}" rx="${(w * .7).toFixed(1)}" ry="${(w * .22).toFixed(1)}" transform="rotate(${a + 90} ${(x - w * .55).toFixed(1)} ${(y - w * .55).toFixed(1)})" fill="#fff"/><ellipse cx="${(x + w * .55).toFixed(1)}" cy="${(y + w * .55).toFixed(1)}" rx="${(w * .7).toFixed(1)}" ry="${(w * .22).toFixed(1)}" transform="rotate(${a + 90} ${(x + w * .55).toFixed(1)} ${(y + w * .55).toFixed(1)})" fill="#fff"/>`; } return t; },
    phoenix: () => `<g fill="#d7141a"><path d="M30 80 C26 60 34 40 52 30 C48 40 48 48 52 54 C58 42 70 34 86 32 C74 40 66 50 62 62 C68 58 76 58 82 60 C70 64 60 72 54 84 C48 80 40 78 30 80 Z"/><circle cx="56" cy="22" r="5"/></g>`,
    pualani: () => `<path fill="#fff" d="M70 16 C50 14 34 26 30 44 L22 52 L30 56 L28 62 L32 64 L30 70 C34 76 42 76 48 74 L50 92 L92 92 L92 30 C86 22 80 18 70 16 Z"/><g fill="#f3a5c4"><circle cx="70" cy="36" r="6"/><circle cx="78" cy="30" r="6"/><circle cx="80" cy="40" r="6"/><circle cx="72" cy="46" r="6"/><circle cx="64" cy="42" r="6"/></g><circle cx="72" cy="39" r="3" fill="#ffd200"/>`,
    garuda: () => `<path fill="#fff" d="M50 70 C42 58 30 50 12 46 C24 42 36 44 46 50 C40 38 30 30 18 24 C34 24 46 32 52 44 C56 30 66 20 82 16 C72 26 64 38 62 50 C70 44 80 42 92 44 C76 50 62 58 56 70 Z"/><path fill="#fff" d="M46 74 L56 74 L52 90 Z"/>`,
    peacock: () => `<path fill="#ff6a13" d="M20 80 C30 50 54 30 86 22 C70 34 58 48 52 64 Z"/><path fill="#ffc72c" d="M30 84 C42 62 62 48 92 42 C74 52 62 64 56 76 Z"/><path fill="#00a651" d="M40 88 C54 74 72 66 96 64 C80 70 68 78 62 88 Z"/><circle cx="24" cy="80" r="6" fill="#fff"/>`,
    tiare: () => `<g transform="translate(50 52)">${[0, 72, 144, 216, 288].map(a => `<ellipse transform="rotate(${a}) translate(0 -18)" rx="10" ry="19" fill="#fff"/>`).join('')}<circle r="6" fill="#ffd200"/></g>`,
    scoot: () => `<text x="50" y="60" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-weight="900" font-size="28" fill="#1b1b1b">scoot</text>`,
    airasia: () => `<text x="50" y="60" text-anchor="middle" font-family="Helvetica Neue, Arial, sans-serif" font-style="italic" font-weight="800" font-size="24" fill="#fff">airasia</text>`,
    brushwingGreen: () => `<g transform="translate(0 0)"><path fill="#00645a" d="M4 76 C30 55 58 44 97 42 C72 50 48 60 30 77 C44 71 60 69 75 71 C52 75 34 83 20 95 Z"/></g>`,
    crane: () => `<circle cx="50" cy="52" r="32" fill="none" stroke="#fff" stroke-width="5"/><path fill="#fff" d="M26 64 C38 52 52 46 68 46 L79 33 L83 37 L73 50 C65 60 52 65 38 65 Z"/>`,
    /* Australia, New Zealand and Pacific regulars */
    virgin: () => `<circle cx="24" cy="40" r="6.5" fill="#fff"/><path fill="#fff" d="M28 47 C40 45 56 51 70 61 C80 67 88 71 97 71 L95 77 C84 77 74 73 64 69 C54 65 40 61 30 59 C24 57 22 51 28 47 Z"/><path fill="#fff" d="M30 45 L46 20 L50 22 L36 47 Z"/><path fill="#fff" d="M47 20 C58 14 70 23 86 14 L86 31 C70 38 58 29 49 35 Z"/>`,
    jetstarWhite: () => `<polygon fill="#fff" points="${star(50, 54, 34, 14)}"/>`,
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

  /* Tail designs that fill the whole fin instead of a logo. Drawn in a 0-100 box stretched over the
     fin's bounding box (leading edge runs from bottom left to top middle, trailing edge on the right). */
  const FINS = {
    emirates: () => `<rect width="100" height="31" fill="#00732f"/><rect y="31" width="100" height="29" fill="#fff"/><rect y="60" width="100" height="40" fill="#111"/><path d="M0 100 L0 0 L52 0 L27 100 Z" fill="#d71921"/>`,
    airfrance: () => `<rect width="100" height="100" fill="#fff"/><path fill="#002157" d="M54 100 L76 0 L83 0 L61 100 Z"/><path fill="#e4002b" d="M65 100 L87 0 L94 0 L72 100 Z"/>`,
    ba: () => `<rect width="100" height="100" fill="#1b2a5a"/><path fill="#fff" d="M0 69 C33 47 62 39 100 27 L100 46 C65 54 36 66 0 89 Z"/><path fill="#eb2226" d="M0 76 C33 54 62 46 100 34 L100 40 C62 50 33 61 0 81 Z"/>`,
    tapa: () => { let t = `<rect width="100" height="100" fill="#2b1d16"/>`; for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) { const x = c * 10 + (r % 2) * 5 - 5, y = r * 14.3; t += `<path d="M${x} ${y + 13} L${x + 5} ${y + 1.5} L${x + 10} ${y + 13} Z" fill="${(r + c) % 3 ? '#c9a37a' : '#f4ede4'}"/>`; } return t; },
    usflag: () => `<rect width="100" height="100" fill="#fff"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect y="${41 + i * 8.4}" width="100" height="4.2" fill="#c30019"/>`).join('')}<path d="M0 0 L100 0 L100 41 L0 41 Z" fill="#0b2d64"/>`,
    pal: () => `<rect width="100" height="100" fill="#fff"/><path fill="#0038a8" d="M22 100 L66 0 L83 0 L39 100 Z"/><path fill="#ce1126" d="M39 100 L83 0 L100 0 L58 100 Z"/><ellipse cx="62" cy="44" rx="9" ry="10" fill="#fcd116"/>`,
    airindia: () => `<rect width="100" height="100" fill="#c8102e"/><path fill="none" stroke="#d4a03a" stroke-width="4" d="M58 92 L58 50 C58 32 64 22 71 18 C78 22 84 32 83 50 L81 92"/>`,
    facets: () => { const cols = ['#bd8b13', '#d6b46a', '#8c6a2f', '#e8d3a2', '#a67c2e', '#6e5124']; let t = `<rect width="100" height="100" fill="#d6b46a"/>`; let k = 0; for (let y = 0; y < 100; y += 20) for (let x = 0; x < 110; x += 20) { t += `<path d="M${x} ${y} L${x + 20} ${y} L${x + 10} ${y + 20} Z" fill="${cols[k++ % 6]}"/><path d="M${x + 10} ${y + 20} L${x + 30} ${y + 20} L${x + 20} ${y} Z" fill="${cols[(k + 2) % 6]}"/>`; } return t; },
    jetstarNew: () => `<rect width="100" height="100" fill="#ff5115"/><polygon fill="#fff" points="${star(62, 40, 26, 10.5)}"/>`,
    anzBlack: () => `<rect width="100" height="100" fill="#111"/>`,
  };

  /* ---------- Detailed liveries (by ICAO airline code) ---------- */
  const TOP = {
    QTR: { name: 'Qatar Airways', fin: '#5c0632', logo: 'oryx', title: 'QATAR AIRWAYS', titleColor: '#5c0632', wrap: 'top', rear: '\u0627\u0644\u0642\u0637\u0631\u064a\u0629' },
    SIA: { name: 'Singapore Airlines', fin: '#1b2a5a', logo: 'sqbird', title: 'SINGAPORE AIRLINES', titleColor: '#1b2a5a', engine: '#1b2a5a', cheat: ['#1b2a5a', '#f0ab00'] },
    CPA: { name: 'Cathay Pacific', fin: '#00645a', logo: 'brushwing', title: 'CATHAY PACIFIC', titleColor: '#00645a', belly: '#c9cfd3', noseLogo: 'brushwingGreen' },
    UAE: { name: 'Emirates', finArt: 'emirates', title: 'Emirates', titleColor: '#b08d48', titleFont: 'Georgia, serif', titleStyle: 'italic', rear: '\u0637\u064a\u0631\u0627\u0646 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a', belly: '#e6e9ed', tip: '#d71921' },
    ANA: { name: 'ANA', fin: '#13448f', logo: 'ana', title: 'ANA', titleColor: '#13448f', cheat: ['#13448f', '#00a0e9'] },
    THY: { name: 'Turkish Airlines', fin: '#c8102e', logo: 'turkish', title: 'TURKISH AIRLINES', titleColor: '#1b2a5a' },
    KAL: { name: 'Korean Air', fin: '#ffffff', logo: 'taegeuk', title: 'KOREAN AIR', titleColor: '#1b3f8c', top: '#a9cbe8', rear: '\ub300\ud55c\ud56d\uacf5' },
    AFR: { name: 'Air France', fin: '#ffffff', finArt: 'airfrance', title: 'AIRFRANCE', titleColor: '#002157' },
    JAL: { name: 'Japan Airlines', fin: '#ffffff', logo: 'tsuru', title: 'JAPAN AIRLINES', titleColor: '#1b1b1b' },
    CHH: { name: 'Hainan Airlines', fin: '#c8102e', logo: 'hainan', title: 'HAINAN AIRLINES', titleColor: '#c8102e' },
    SWR: { name: 'Swiss', fin: '#e2001a', logo: 'cross', title: 'SWISS', titleColor: '#1b1b1b' },
    EVA: { name: 'EVA Air', fin: '#00704a', logo: 'evaglobe', title: 'EVA AIR', titleColor: '#00704a', cheat: ['#00704a', '#f39800'] },
    BAW: { name: 'British Airways', finArt: 'ba', title: 'BRITISH AIRWAYS', titleColor: '#1b2a5a', belly: '#1b2a5a' },
    QFA: { name: 'Qantas', fin: '#e40000', logo: 'kangaroo', title: 'QANTAS', titleColor: '#1b1b1b', sub: 'Spirit of Australia', wrap: true },
    DLH: { name: 'Lufthansa', fin: '#05164d', logo: 'crane', title: 'Lufthansa', titleColor: '#05164d', engine: '#05164d', titleStyle: 'normal' },
    /* Airlines common in Australia and New Zealand */
    VOZ: { name: 'Virgin Australia', fin: '#cc0a2f', logo: 'virgin', title: 'virgin', titleColor: '#cc0a2f', title2: ' australia', title2Color: '#5b6470', titleWeight: 700, wrap: 'small' },
    JST: { name: 'Jetstar', fin: '#1f1f1f', logo: 'jetstar', title: 'Jetstar', titleColor: '#ff5115', titleStyle: 'italic', wrap: 'small',
      alt: { when: /^VH-OF/, fin: '#ff5115', logo: 'jetstarWhite', belly: '#ff5115', titleColor: '#1f1f1f' } },
    ANZ: { name: 'Air New Zealand', fin: '#111111', logo: 'koru', title: 'AIR NEW ZEALAND', titleColor: '#111111', wrap: true, bodyLogo: 'fern' },
    QLK: { name: 'QantasLink', fin: '#e40000', logo: 'kangaroo', title: 'QantasLink', titleColor: '#1b1b1b' },
    RXA: { name: 'Rex', fin: '#13294b', logo: 'rex', title: 'REX', titleColor: '#13294b', cheat: ['#13294b', '#f7a823'] },
    UTY: { name: 'Alliance Airlines', fin: '#0c2c5a', logo: 'alliance', title: 'ALLIANCE', titleColor: '#0c2c5a' },
    FJI: { name: 'Fiji Airways', finArt: 'tapa', title: 'FIJI AIRWAYS', titleColor: '#2b1d16' },
    ANG: { name: 'Air Niugini', fin: '#c8102e', logo: 'bop', title: 'AIR NIUGINI', titleColor: '#1b1b1b' },
    MAS: { name: 'Malaysia Airlines', fin: '#ffffff', logo: 'wau', title: 'MALAYSIA', titleColor: '#002e6d', cheat: ['#002e6d', '#cc0000'] },
    THA: { name: 'Thai Airways', fin: '#4f1e6e', logo: 'orchid', title: 'THAI', titleColor: '#4f1e6e', rear: '\u0e01\u0e32\u0e23\u0e1a\u0e34\u0e19\u0e44\u0e17\u0e22', wrap: 'small' },
    PAL: { name: 'Philippine Airlines', finArt: 'pal', title: 'PHILIPPINE AIRLINES', titleColor: '#0038a8' },
    HVN: { name: 'Vietnam Airlines', fin: '#00566b', logo: 'lotus', title: 'VIETNAM AIRLINES', titleColor: '#00566b' },
    CAL: { name: 'China Airlines', fin: '#ffffff', logo: 'blossom', title: 'CHINA AIRLINES', titleColor: '#1b3f8c', rear: '\u4e2d\u83ef\u822a\u7a7a' },
    CES: { name: 'China Eastern', fin: '#ffffff', logo: 'swallow', title: 'CHINA EASTERN', titleColor: '#1a3f8f', rear: '\u4e2d\u56fd\u4e1c\u65b9\u822a\u7a7a' },
    CSN: { name: 'China Southern', fin: '#1d63b5', logo: 'kapok', title: 'CHINA SOUTHERN', titleColor: '#1d63b5', rear: '\u4e2d\u56fd\u5357\u65b9\u822a\u7a7a' },
    AIC: { name: 'Air India', finArt: 'airindia', title: 'AIR INDIA', titleColor: '#c8102e' },
    UAL: { name: 'United', fin: '#002244', logo: 'globe', title: 'UNITED', titleColor: '#002244', belly: '#0033a0', engine: '#002244' },
    DAL: { name: 'Delta', fin: '#0b1f4b', logo: 'widget', title: 'DELTA', titleColor: '#0b1f4b' },
    AAL: { name: 'American Airlines', finArt: 'usflag', title: 'American', titleColor: '#0b2d64' },
    ACA: { name: 'Air Canada', fin: '#111111', logo: 'maple', title: 'AIR CANADA', titleColor: '#111111' },
    LAN: { name: 'LATAM', fin: '#1b0088', logo: 'latam', title: 'LATAM', titleColor: '#1b0088' },
    CCA: { name: 'Air China', fin: '#ffffff', logo: 'phoenix', title: 'AIR CHINA', titleColor: '#1b1b1b', rear: '\u4e2d\u56fd\u56fd\u9645\u822a\u7a7a\u516c\u53f8', rearColor: '#1b1b1b' },
    TGW: { name: 'Scoot', fin: '#ffd200', logo: 'scoot', title: 'scoot', titleColor: '#1b1b1b', titleWeight: 900, engine: '#ffd200' },
    XAX: { name: 'AirAsia X', fin: '#e31d1a', logo: 'airasia', title: 'airasia', titleColor: '#e31d1a', titleStyle: 'italic', engine: '#e31d1a', belly: '#e31d1a' },
    ETD: { name: 'Etihad', finArt: 'facets', title: 'ETIHAD', titleColor: '#8c6a2f', rear: '\u0627\u0644\u0627\u062a\u062d\u0627\u062f', engine: '#e8e1d2' },
    HAL: { name: 'Hawaiian Airlines', fin: '#5a2c86', logo: 'pualani', title: 'Hawaiian', titleColor: '#5a2c86', titleFont: 'Georgia, serif', titleStyle: 'italic', wrap: 'small' },
    GIA: { name: 'Garuda Indonesia', fin: '#0a6e8a', logo: 'garuda', title: 'Garuda Indonesia', titleColor: '#0a6e8a', titleStyle: 'italic' },
    ALK: { name: 'SriLankan Airlines', fin: '#0b2d87', logo: 'peacock', title: 'SriLankan', titleColor: '#0b2d87', engine: '#0b2d87' },
    THT: { name: 'Air Tahiti Nui', fin: '#00a0b0', logo: 'tiare', title: 'AIR TAHITI NUI', titleColor: '#00a0b0', wrap: 'small' },
  };

  // Sister airlines that fly the same livery.
  Object.assign(TOP, { JSA: TOP.JST, JJP: TOP.JST, NWK: TOP.QLK, QJE: TOP.QLK, VAH: TOP.VOZ, LNE: TOP.LAN, LPE: TOP.LAN });

  /* ---------- Airframes ----------
     One drawing per aircraft family, all in a 1000 x 270 box with the nose to the left.
     L length and D fuselage depth in px; ed engine diameter as a share of D; wp where the wing root
     starts along the body; fin fin height as a multiple of D/2; tip wingtip style. */
  const AF = {
    a380: { L: 900, D: 116, eng: 4, ed: .33, nose: 'airbus', decks: 2, tip: 'fence', fin: 1.35, wp: .37, doors: [.31, .5, .68] },
    b747: { L: 930, D: 84, eng: 4, ed: .42, nose: 'boeing', hump: true, tip: 'up', fin: 1.95, wp: .36, doors: [.27, .45, .62, .75] },
    b777: { L: 940, D: 78, eng: 2, ed: .64, nose: 'boeing', tip: 'raked', fin: 1.9, wp: .37, doors: [.29, .52, .72] },
    b787: { L: 900, D: 82, eng: 2, ed: .58, nose: 'pointed', tip: 'raked', fin: 2.0, wp: .38, chevron: true, doors: [.3, .53, .72] },
    b767: { L: 880, D: 82, eng: 2, ed: .52, nose: 'boeing', tip: 'up', fin: 2.0, wp: .38, doors: [.3, .74] },
    b757: { L: 880, D: 74, eng: 2, ed: .56, nose: 'pointed', tip: 'up', fin: 2.0, wp: .4, doors: [.27, .5, .75] },
    a330: { L: 910, D: 80, eng: 2, ed: .54, nose: 'airbus', tip: 'up', fin: 2.0, wp: .37, doors: [.31, .56, .74] },
    a350: { L: 920, D: 82, eng: 2, ed: .6, nose: 'a350', tip: 'curve', fin: 2.0, wp: .37, doors: [.31, .56, .73] },
    a320: { L: 790, D: 88, eng: 2, ed: .5, nose: 'airbus', tip: 'sharklet', fin: 1.95, wp: .38, doors: [.47, .84], narrow: true },
    a321: { L: 860, D: 84, eng: 2, ed: .5, nose: 'airbus', tip: 'sharklet', fin: 1.9, wp: .4, doors: [.3, .5, .72, .86], narrow: true },
    a220: { L: 760, D: 86, eng: 2, ed: .56, nose: 'pointed', tip: 'up', fin: 2.0, wp: .4, doors: [.86], narrow: true },
    b737: { L: 820, D: 86, eng: 2, ed: .48, nose: 'b737', tip: 'up', flat: true, fin: 2.1, wp: .39, doors: [.47, .51, .86], narrow: true },
    b38m: { L: 820, D: 86, eng: 2, ed: .52, nose: 'b737', tip: 'split', flat: true, chevron: true, fin: 2.1, wp: .39, doors: [.47, .51, .86], narrow: true },
    b717: { L: 760, D: 84, eng: 'rear', ed: .46, nose: 'pointed', tip: 'none', ttail: true, fin: 1.9, wp: .42, doors: [.86], narrow: true },
    biz: { L: 680, D: 76, eng: 'rear', ed: .4, nose: 'pointed', tip: 'up', ttail: true, fin: 2.0, wp: .42, doors: [], narrow: true, small: true },
    dh8: { L: 820, D: 78, eng: 'prop', wing: 'high', nose: 'pointed', tip: 'none', ttail: true, fin: 2.5, wp: .4, doors: [.84], narrow: true },
    atr: { L: 780, D: 80, eng: 'prop', wing: 'high', nose: 'airbus', tip: 'none', ttail: true, fin: 2.3, wp: .4, doors: [.84], narrow: true },
    saab: { L: 700, D: 80, eng: 'prop', wing: 'low', nose: 'pointed', tip: 'none', fin: 2.3, wp: .36, doors: [.8], narrow: true },
    e190: { L: 760, D: 86, eng: 2, ed: .5, nose: 'pointed', tip: 'up', fin: 2.0, wp: .4, doors: [.86], narrow: true },
  };
  const TYPE = {
    A388: 'a380', A380: 'a380',
    B741: 'b747', B742: 'b747', B743: 'b747', B744: 'b747', B748: 'b747', B74S: 'b747',
    B772: 'b777', B773: 'b777', B77L: 'b777', B77W: 'b777', B778: 'b777', B779: 'b777',
    B788: 'b787', B789: 'b787', B78X: 'b787',
    B762: 'b767', B763: 'b767', B764: 'b767', B752: 'b757', B753: 'b757',
    A332: 'a330', A333: 'a330', A338: 'a330', A339: 'a330', A359: 'a350', A35K: 'a350',
    A318: 'a320', A319: 'a320', A320: 'a320', A19N: 'a320', A20N: 'a320', A321: 'a321', A21N: 'a321',
    BCS1: 'a220', BCS3: 'a220',
    B735: 'b737', B736: 'b737', B737: 'b737', B738: 'b737', B739: 'b737', B37M: 'b38m', B38M: 'b38m', B39M: 'b38m', B3XM: 'b38m',
    B712: 'b717', MD82: 'b717', MD83: 'b717', MD88: 'b717', F100: 'b717', F70: 'b717',
    DH8A: 'dh8', DH8B: 'dh8', DH8C: 'dh8', DH8D: 'dh8', AT43: 'atr', AT45: 'atr', AT46: 'atr', AT72: 'atr', AT75: 'atr', AT76: 'atr',
    SF34: 'saab', SB20: 'saab', JS41: 'saab', JS32: 'saab', E120: 'saab', SW4: 'saab', B190: 'saab', C130: 'atr', C30J: 'atr', C27J: 'atr',
    C25A: 'biz', C25B: 'biz', C25C: 'biz', C525: 'biz', C550: 'biz', C560: 'biz', C56X: 'biz', C650: 'biz', C680: 'biz', C68A: 'biz', C700: 'biz', C750: 'biz',
    CL30: 'biz', CL35: 'biz', CL60: 'biz', GLEX: 'biz', GL5T: 'biz', GL7T: 'biz', GLF4: 'biz', GLF5: 'biz', GLF6: 'biz', G280: 'biz', GA6C: 'biz', GA7C: 'biz', GA8C: 'biz',
    E50P: 'biz', E55P: 'biz', E545: 'biz', E550: 'biz', PC24: 'biz', LJ35: 'biz', LJ45: 'biz', LJ60: 'biz', LJ75: 'biz', F2TH: 'biz', F900: 'biz', FA7X: 'biz', FA8X: 'biz', FA50: 'biz', H25B: 'biz', HDJT: 'biz', BE40: 'biz', PRM1: 'biz',
    E135: 'biz', E145: 'biz', CRJ2: 'biz', CRJ7: 'biz', CRJ9: 'biz',
    E170: 'e190', E175: 'e190', E75L: 'e190', E75S: 'e190', E190: 'e190', E195: 'e190', E290: 'e190', E295: 'e190',
  };

  const f1 = n => Math.round(n * 10) / 10;
  const P = pts => pts.map((p, i) => (typeof p === 'string' ? p : (i === 0 ? 'M' : typeof pts[i - 1] !== 'string' ? 'L' : '') + f1(p[0]) + ' ' + f1(p[1]))).join(' ');

  function frame(a) {
    const L = a.L, r = a.D / 2, xN = 500 - L / 2 - 8, xE = xN + L, c = 166, top = c - r, bot = c + r;
    const X = f => xN + L * f;
    const nl = r * ({ airbus: 2.2, boeing: 2.5, pointed: 2.8, a350: 2.6, b737: 2.4 }[a.nose] || 2.4);

    // Fuselage
    let d = a.nose === 'pointed' || a.nose === 'a350'
      ? `M${f1(xN)} ${f1(c + r * .12)} C${f1(xN + nl * .06)} ${f1(c - r * .3)} ${f1(xN + nl * .38)} ${f1(top)} ${f1(xN + nl)} ${f1(top)}`
      : `M${f1(xN)} ${f1(c + r * .2)} C${f1(xN)} ${f1(c - r * (a.nose === 'airbus' ? .62 : .5))} ${f1(xN + nl * .32)} ${f1(top)} ${f1(xN + nl)} ${f1(top)}`;
    if (a.hump) {
      const h = top - r * .62;
      d = `M${f1(xN)} ${f1(c + r * .2)} C${f1(xN)} ${f1(c - r * .5)} ${f1(xN + nl * .3)} ${f1(h + r * .05)} ${f1(xN + nl * 1.05)} ${f1(h)} L${f1(X(.27))} ${f1(h)} C${f1(X(.33))} ${f1(h)} ${f1(X(.35))} ${f1(top)} ${f1(X(.42))} ${f1(top)}`;
    }
    d += ` L${f1(X(.74))} ${f1(top)} C${f1(X(.88))} ${f1(top)} ${f1(xE - L * .035)} ${f1(c - r * .64)} ${f1(xE)} ${f1(c - r * .56)}`
      + ` L${f1(xE + 2)} ${f1(c - r * .3)} C${f1(xE - L * .07)} ${f1(c + r * .08)} ${f1(X(.83))} ${f1(bot)} ${f1(X(.69))} ${f1(bot)}`
      + ` L${f1(xN + nl * .9)} ${f1(bot)} C${f1(xN + nl * .3)} ${f1(bot)} ${f1(xN)} ${f1(c + r * .72)} ${f1(xN)} ${f1(c + (a.nose === 'pointed' || a.nose === 'a350' ? r * .12 : r * .2))} Z`;

    // Flight deck windows
    const cx0 = xN + nl * .36, cy0 = c - r * .38;
    const cockpit = a.nose === 'a350'
      ? P([[xN + nl * .26, c - r * .26], [xN + nl * .44, c - r * .6], [xN + nl * .86, c - r * .72], [xN + nl * .9, c - r * .44], [xN + nl * .5, c - r * .26], 'Z'])
      : P([[cx0, cy0], [xN + nl * .5, c - r * .62], [xN + nl * .8, c - r * .7], [xN + nl * .8, c - r * .5], [xN + nl * .5, c - r * .38], 'Z']);
    const paneX = [xN + nl * .5, xN + nl * .66];

    // Doors and windows
    const doorW = r * .22, doorH = r * .9;
    const doors = [xN + nl + r * .1, ...a.doors.map(X)];
    const winW = r * .13, winH = r * .19, step = r * (a.narrow ? .26 : .25);
    const rows = [];
    const row = (y, x0, x1) => { for (let x = x0; x <= x1; x += step) if (doors.every(dx => x + winW < dx - r * .08 || x > dx + doorW + r * .08)) rows.push([x, y]); };
    if (a.decks === 2) { row(c - r * .64, xN + nl * 1.1, X(.72)); row(c + r * .1, xN + nl + r * .4, X(.76)); }
    else { row(c - r * .32, xN + nl + r * .4, X(a.eng === 'rear' ? .66 : .76)); if (a.hump) row(top - r * .38, xN + nl * 1.25, X(.29)); }
    const doorY = a.decks === 2 ? c - r * .12 : c - r * .6;

    // Wing (near side, seen a touch from below) and its tip
    const xw = X(a.wp), cw = L * (a.eng === 'prop' ? .12 : a.narrow ? .15 : .17), span = L * (a.eng === 'prop' ? .06 : a.narrow ? .17 : .2);
    const yR = bot - r * .22, yT = bot + r * (a.narrow ? .42 : .5);
    const tipLE = [xw + span, yT], tipTE = [xw + span + cw * (a.tip === 'raked' ? .16 : .3), yT - r * .03];
    const wing = P([[xw, yR], [xw + cw, yR + r * .1], tipTE, tipLE, 'Z']);
    const t = tipTE[0], ty = tipTE[1];
    const tips = {
      sharklet: P([[t - r * .14, ty], [t - r * .02, ty - r * .62], [t + r * .1, ty - r * .64], [t + r * .02, ty], 'Z']),
      up: P([[t - r * .16, ty], [t - r * .04, ty - r * .42], [t + r * .06, ty - r * .43], [t + r * .01, ty], 'Z']),
      fence: P([[t - r * .1, ty + r * .12], [t - r * .06, ty - r * .22], [t + r * .03, ty - r * .22], [t + r * .02, ty + r * .12], 'Z']),
      curve: `M${f1(t - r * .22)} ${f1(ty)} C${f1(t - r * .02)} ${f1(ty - r * .05)} ${f1(t)} ${f1(ty - r * .35)} ${f1(t + r * .08)} ${f1(ty - r * .62)} L${f1(t + r * .16)} ${f1(ty - r * .6)} C${f1(t + r * .08)} ${f1(ty - r * .3)} ${f1(t + r * .08)} ${f1(ty)} ${f1(t + r * .02)} ${f1(ty + r * .02)} Z`,
      split: P([[t - r * .16, ty], [t - r * .02, ty - r * .56], [t + r * .1, ty - r * .57], [t + r * .02, ty], [t + r * .08, ty + r * .28], [t - r * .02, ty + r * .26], 'Z']),
    };
    const tip = tips[a.tip] || '';
    const fairing = P([[xw - r * .5, bot - 2], `Q${f1(xw - r * .2)} ${f1(bot + r * .12)}`, [xw + cw * .2, bot + r * .14], [xw + cw * .9, bot + r * .12], `Q${f1(xw + cw + r * .3)} ${f1(bot + r * .1)}`, [xw + cw + r * .6, bot], [xw + cw + r * .6, bot - 2], 'Z']);

    // Engines: {x front, y centre, r radius, len, pylon}
    const er = a.D * a.ed / 2, len = er * (a.ed > .55 ? 3.5 : 3.7);
    const wingAt = s => [xw + span * s, yR + (yT - yR) * s];
    const engines = [];
    const podUnder = (s, k) => { const [lx, ly] = wingAt(s); const R = er * k; engines.push({ x: lx - len * k * .42, y: ly + R * .86, r: R, len: len * k, wy: ly, wx: lx }); };
    if (a.eng === 4) { podUnder(.26, .9); podUnder(.6, 1); }
    else if (a.eng === 2) podUnder(.34, 1);
    let props = [], wingHigh = '';
    if (a.eng === 'prop') {
      const pw = L * .12, pR = r * .4;
      if (a.wing === 'high') {
        wingHigh = P([[xw, top + r * .02], [xw + pw, top + r * .06], [xw + pw + L * .025, top + r * .4], [xw + L * .035, top + r * .42], 'Z']);
        props.push({ x: xw - r * .9, y: top + r * .52, r: pR, len: pw + r * 1.7 });
      } else {
        props.push({ x: xw - r * .9, y: yR - r * .16, r: pR * .9, len: pw + r * 1.2 });
      }
    }
    const rear = a.eng === 'rear' ? { x: X(.7), y: c - r * .72, r: er * .9, len: len * .82 } : null;

    // Fin and tailplane
    const finH = r * a.fin, fx0 = X(.785), tTE = xE - L * .018, tLE = tTE - L * (a.narrow ? .085 : .075), fy = top - finH;
    const fin = P([[fx0 - L * .018, top + 1], `Q${f1(fx0)} ${f1(top - r * .03)}`, [tLE, fy], [tTE, fy], [xE - L * .004, c - r * .52], 'Z']);
    const s0 = X(.84);
    const stab = a.ttail
      ? P([[tLE - L * .01, fy + r * .06], [tTE + L * .04, fy - r * .06], [tTE + L * .055, fy + r * .1], [tLE + L * .03, fy + r * .26], 'Z'])
      : P([[s0, c - r * .1], [s0 + L * .085, c - r * .18], [s0 + L * .118, c + r * .42], [s0 + L * .09, c + r * .46], 'Z']);
    const finBox = { x: fx0 - L * .02, y: fy, w: xE - fx0 + L * .02, h: finH + r * .5 };
    const logoC = [(fx0 + tLE) / 2 * .5 + (tTE + xE) / 2 * .5 + L * .004, top - finH * .5];
    const logoS = Math.min(finH * .9, ((tTE + xE) / 2 - (fx0 + tLE) / 2) * .8) / 100;
    const wrap = P([[fx0 - L * .085, bot + 6], [xE + 12, c + r * .35], [xE + 12, top - 10], [fx0 - L * .01, top - 10], 'Z']);
    const wrapTop = `M${f1(X(.58))} ${f1(top - 10)} Q${f1(X(.72))} ${f1(top + r * .1)} ${f1(X(.82))} ${f1(c + r * .15)} L${f1(xE + 12)} ${f1(c + r * .3)} L${f1(xE + 12)} ${f1(top - 10)} Z`;
    const wrapSmall = P([[fx0 + L * .02, top - 10], [fx0 - L * .03, top + 2], `Q${f1(fx0 + L * .06)} ${f1(c - r * .15)}`, [xE + 12, c + r * .1], [xE + 12, top - 10], 'Z']);

    return { L, r, xN, xE, c, top, bot, nl, d, cockpit, paneX, doors, doorW, doorH, doorY, rows, winW, winH, wing, tip, fairing, engines, rear, props, wingHigh, highWing: a.wing === 'high', fin, stab, finBox, logoC, logoS, wrap, wrapSmall, wrapTop, ttail: a.ttail, chevron: a.chevron, flat: a.flat, decks: a.decks };
  }

  function propNacelle(e, col, outline, gid) {
    const { x, y, r: R, len } = e;
    const pod = `M${f1(x + R * .45)} ${f1(y - R)} L${f1(x + len)} ${f1(y - R * .55)} L${f1(x + len)} ${f1(y + R * .85)} L${f1(x + R * .45)} ${f1(y + R)} Q${f1(x)} ${f1(y)} ${f1(x + R * .45)} ${f1(y - R)} Z`;
    return `<ellipse cx="${f1(x - R * .1)}" cy="${f1(y)}" rx="${f1(R * .16)}" ry="${f1(R * 3.1)}" fill="#8a94a2" fill-opacity=".22"/>`
      + `<path d="M${f1(x - R * .1)} ${f1(y - R * 2.9)} L${f1(x - R * .02)} ${f1(y - R * .2)} M${f1(x - R * .1)} ${f1(y + R * 2.9)} L${f1(x - R * .02)} ${f1(y + R * .2)}" stroke="#5d6774" stroke-opacity=".35" stroke-width="${f1(R * .18)}" stroke-linecap="round"/>`
      + `<path d="${pod}" fill="${col}" stroke="${outline}" stroke-width="1.2"/><path d="${pod}" fill="url(#${gid})"/>`
      + `<path d="M${f1(x + R * .5)} ${f1(y - R * .6)} Q${f1(x - R * .55)} ${f1(y)} ${f1(x + R * .5)} ${f1(y + R * .6)} Z" fill="#59626e"/>`;
  }

  function nacelle(e, col, outline, chevron, flat) {
    const { x, y, r: R, len } = e, b = flat ? .8 : 1;
    const body = `M${f1(x)} ${f1(y - R)} L${f1(x + len * .7)} ${f1(y - R * .84)} C${f1(x + len * .9)} ${f1(y - R * .8)} ${f1(x + len)} ${f1(y - R * .45)} ${f1(x + len)} ${f1(y - R * .3)} L${f1(x + len)} ${f1(y + R * .3 * b)} C${f1(x + len)} ${f1(y + R * .45 * b)} ${f1(x + len * .9)} ${f1(y + R * .8 * b)} ${f1(x + len * .7)} ${f1(y + R * .84 * b)} L${f1(x)} ${f1(y + R * b)} Z`;
    const chev = chevron ? Array.from({ length: 5 }, (_, i) => { const yy = y - R * .3 + i * R * .15; return `<path d="M${f1(x + len)} ${f1(yy)} l${f1(R * .12)} ${f1(R * .075)} l${f1(-R * .12)} ${f1(R * .075)}" fill="none" stroke="${outline}" stroke-width="1"/>`; }).join('') : '';
    return `<path d="${body}" fill="${col}" stroke="${outline}" stroke-width="1.2"/>`
      + `<path d="M${f1(x + len * .62)} ${f1(y - R * .86)} L${f1(x + len * .62)} ${f1(y + R * .86 * b)}" stroke="${outline}" stroke-width="1"/>`
      + `<ellipse cx="${f1(x)}" cy="${f1(y + (b - 1) * R / 2)}" rx="${f1(R * .24)}" ry="${f1(R * (1 + b) / 2)}" fill="#2b333e" stroke="${outline}" stroke-width="1.5"/>`
      + `<path d="M${f1(x + len)} ${f1(y - R * .3)} L${f1(x + len + R * .75)} ${f1(y)} L${f1(x + len)} ${f1(y + R * .3)} Z" fill="#9aa3ad"/>${chev}`;
  }

  let uid = 0;
  function svg({ icao, wide = true, type = '', reg = '', name = '', color = '#7b8494' }) {
    let L = TOP[icao] || { fin: color, title: (name || '').toUpperCase(), titleColor: color, basic: true };
    if (L.alt && L.alt.when.test(reg || '')) L = { ...L, ...L.alt };
    const a = AF[TYPE[(type || '').toUpperCase()]] || (wide ? AF.b787 : AF.a320);
    const F = frame(a), r = F.r;
    const id = 'lv' + (++uid);
    const fin = L.fin || '#ffffff';
    const outline = '#c3c9d1';
    const bodyCol = L.body || '#fbfcfd';
    const winCol = L.body && L.body !== '#fbfcfd' ? 'rgba(255,255,255,.55)' : '#3a4350';

    const clip = inner => `<g clip-path="url(#${id}b)">${inner}</g>`;
    const cheat = L.cheat ? clip(`<rect x="0" y="${f1(F.c + r * .06)}" width="1000" height="${f1(r * .16)}" fill="${L.cheat[0]}"/><rect x="0" y="${f1(F.c + r * .22)}" width="1000" height="${f1(r * .07)}" fill="${L.cheat[1]}"/>`) : '';
    const windows = F.rows.map(([x, y]) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(F.winW)}" height="${f1(F.winH)}" rx="${f1(F.winW / 2)}"/>`).join('');
    const doors = F.doors.map(x => `<rect x="${f1(x)}" y="${f1(F.doorY)}" width="${f1(F.doorW)}" height="${f1(F.doorH)}" rx="${f1(r * .07)}"/>`).join('');

    // Titles sit above the window line, after the first door.
    const t = L.title || '';
    const tx = F.xN + F.nl + r * .55;
    const room = F.L * .4;
    let fs = r * (t.length > 14 ? .32 : t.length > 9 ? .37 : .44) * (L.titleFont ? 1.15 : 1);
    fs = Math.min(fs, room / Math.max(1, t.length * .66));
    const ty = F.decks === 2 ? F.c - r * .1 : F.c - r * .5;
    if (F.decks === 2) fs = Math.min(fs, r * .3);
    const title = t ? `<text x="${f1(tx)}" y="${f1(ty)}" font-family="${L.titleFont || 'Helvetica Neue, Arial, sans-serif'}" font-style="${L.titleStyle || 'normal'}" font-weight="${L.titleWeight || 800}" font-size="${f1(fs)}" letter-spacing="${L.titleFont ? 0 : f1(fs * .07)}" fill="${L.titleColor}">${esc(t)}${L.title2 ? `<tspan fill="${L.title2Color || L.titleColor}" font-weight="${L.title2Weight || 400}">${esc(L.title2)}</tspan>` : ''}</text>` : '';
    const sub = L.sub ? `<text x="${f1(tx + t.length * fs * .74 + r * .25)}" y="${f1(ty)}" font-family="Helvetica Neue, Arial, sans-serif" font-size="${f1(r * .17)}" font-style="italic" fill="#39424f">${esc(L.sub)}</text>` : '';

    const rearT = L.rear ? `<text x="${f1(F.xN + F.L * .62)}" y="${f1(ty)}" text-anchor="end" font-family="Geeza Pro, Noto Naskh Arabic, PingFang SC, Hiragino Sans, Apple SD Gothic Neo, Thonburi, Arial, sans-serif" font-weight="700" font-size="${f1(fs * 1.1)}" fill="${L.rearColor || L.titleColor}">${esc(L.rear)}</text>` : '';
    const noseLogo = L.noseLogo ? `<g transform="translate(${f1(tx + t.length * fs * .78 + r * .15)} ${f1(ty - fs * 1.05)}) scale(${(fs * 1.25 / 100).toFixed(3)})">${LOGOS[L.noseLogo]()}</g>` : '';
    const B = F.finBox;
    const finInner = L.finArt
      ? `<g transform="translate(${f1(B.x)} ${f1(B.y)}) scale(${f1(B.w / 100)} ${f1(B.h / 100)})">${FINS[L.finArt]()}</g>`
      : (L.logo ? `<g transform="translate(${f1(F.logoC[0] - 50 * F.logoS)} ${f1(F.logoC[1] - 50 * F.logoS)}) scale(${(F.logoS).toFixed(3)})">${LOGOS[L.logo]()}</g>` : '');
    const engCol = L.engine || '#eef1f4';
    const pylon = e => `<path d="${P([[e.x + e.len * .28, e.y - e.r * .8], [e.x + e.len * .92, e.y - e.r * .7], [e.wx + e.len * .55, e.wy + 2], [e.wx - e.len * .05, e.wy], 'Z'])}" fill="#d9dee4" stroke="${outline}" stroke-width="1"/>`;
    const shade = e => `<path d="M${f1(e.x)} ${f1(e.y - e.r)} L${f1(e.x + e.len * .7)} ${f1(e.y - e.r * .84)} C${f1(e.x + e.len * .9)} ${f1(e.y - e.r * .8)} ${f1(e.x + e.len)} ${f1(e.y - e.r * .45)} ${f1(e.x + e.len)} ${f1(e.y)} L${f1(e.x + e.len)} ${f1(e.y + e.r * .3)} C${f1(e.x + e.len)} ${f1(e.y + e.r * .45)} ${f1(e.x + e.len * .9)} ${f1(e.y + e.r * .8)} ${f1(e.x + e.len * .7)} ${f1(e.y + e.r * .84)} L${f1(e.x + e.r * .2)} ${f1(e.y + e.r)} Z" fill="url(#${id}s)"/>`;
    const engines = F.engines.map(e => pylon(e) + nacelle(e, engCol, outline, F.chevron, F.flat) + shade(e)).join('');
    const rear = F.rear ? `<path d="${P([[F.rear.x + F.rear.len * .3, F.rear.y], [F.rear.x + F.rear.len * .8, F.rear.y], [F.rear.x + F.rear.len * .85, F.c - r * .15], [F.rear.x + F.rear.len * .25, F.c - r * .15], 'Z'])}" fill="#d9dee4"/>` + nacelle(F.rear, engCol, outline, false, false) : '';

    const art = `
      <defs>
        <clipPath id="${id}b"><path d="${F.d}"/></clipPath>
        <clipPath id="${id}f"><path d="${F.fin}"/></clipPath>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#0b1420" stop-opacity=".02"/><stop offset="1" stop-color="#0b1420" stop-opacity=".16"/></linearGradient>
      </defs>
      <path d="${F.d}" fill="${bodyCol}" stroke="${outline}" stroke-width="1.5"/>
      ${clip(`${L.top ? `<rect x="0" y="0" width="1000" height="${f1(F.c - r * .05)}" fill="${L.top}"/>` : ''}
        <rect x="0" y="${f1(F.c + r * .56)}" width="1000" height="${f1(r)}" fill="${L.belly || '#e6e9ed'}"/>
        ${L.wrap ? `<path d="${L.wrap === 'small' ? F.wrapSmall : L.wrap === 'top' ? F.wrapTop : F.wrap}" fill="${L.wrapColor || fin}"/>` : ''}
        ${L.bodyLogo ? `<g transform="translate(${f1(F.xN + F.L * .79)} ${f1(F.c - r * 1.05)}) scale(${(r * 1.5 / 100).toFixed(3)})">${LOGOS[L.bodyLogo]()}</g>` : ''}
        <rect x="0" y="${f1(F.top - 2)}" width="1000" height="${f1(r * 2 + 4)}" fill="url(#${id}s)"/>`)}
      ${cheat}
      <g fill="${winCol}">${windows}</g>
      <path d="${F.cockpit}" fill="#252c36"/>
      <path d="M${f1(F.paneX[0])} ${f1(F.c - r * .72)} V${f1(F.c - r * .3)} M${f1(F.paneX[1])} ${f1(F.c - r * .74)} V${f1(F.c - r * .4)}" stroke="${bodyCol}" stroke-width="1.6"/>
      <g fill="none" stroke="${outline}" stroke-width="1.2">${doors}</g>
      ${title}${sub}${rearT}${noseLogo}
      ${F.ttail ? '' : `<path d="${F.stab}" fill="${L.stab || '#e4e8ec'}" stroke="${outline}" stroke-width="1.2"/>`}
      <path d="${F.fin}" fill="${fin}" stroke="${fin === '#ffffff' ? outline : fin}" stroke-width="1.2"/>
      <g clip-path="url(#${id}f)">${finInner}</g>
      ${F.ttail ? `<path d="${F.stab}" fill="${L.stab || fin}" stroke="${outline}" stroke-width="1"/>` : ''}
      ${rear}
      ${reg ? `<text x="${f1(F.xN + F.L * .655)}" y="${f1(F.c + r * (F.decks === 2 ? .5 : .14))}" font-family="Helvetica Neue, Arial, sans-serif" font-size="${f1(r * .16)}" fill="#39424f">${esc(reg)}</text>` : ''}
      ${F.highWing ? '' : `<path d="${F.fairing}" fill="${L.belly || '#e6e9ed'}"/>
      <path d="${F.wing}" fill="#d7dce2" stroke="${outline}" stroke-width="1.2"/>`}
      ${F.tip ? `<path d="${F.tip}" fill="${L.tip || '#d7dce2'}" stroke="${outline}" stroke-width="1"/>` : ''}
      ${engines}
      ${F.highWing ? `<path d="${F.wingHigh}" fill="#d7dce2" stroke="${outline}" stroke-width="1.2"/>` : ''}
      ${F.props.map(e => propNacelle(e, engCol, outline, id + 's')).join('')}`;
    return `<svg class="liv" viewBox="0 0 1000 270" aria-label="${esc(L.name || name || 'Aircraft')} livery">${art}</svg>`;
  }


  /* ---------- Small aircraft: turboprops reuse the airliner drawing; light planes and helicopters get their own ---------- */
  const SINGLE = new Set(['PC12', 'PC21', 'C208', 'TBM9', 'TBM8', 'TBM7', 'DH2T', 'DHC2', 'GA8']);
  function lightPlane({ reg, color, lowWing }) {
    const id = 'lv' + (++uid), o = '#c3c9d1';
    const body = 'M150 150 C150 130 168 120 196 118 L320 108 L470 100 C520 100 560 112 610 122 C700 132 790 138 872 138 L878 152 C790 158 690 166 560 172 L470 178 L250 180 C196 180 150 172 150 150 Z';
    const wing = lowWing ? 'M300 168 L540 164 L548 176 L306 184 Z' : 'M296 98 L566 94 L572 106 L298 112 Z';
    return `<svg class="liv" viewBox="0 0 1000 270" aria-label="Light aircraft">
      <defs><clipPath id="${id}b"><path d="${body}"/></clipPath>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1420" stop-opacity=".16"/></linearGradient></defs>
      <g stroke="#7c8592" stroke-width="5" stroke-linecap="round"><path d="M262 180 L282 222"/><path d="M186 170 L178 216"/></g>
      <circle cx="284" cy="226" r="17" fill="#2b333e"/><circle cx="178" cy="220" r="13" fill="#2b333e"/>
      <path d="${body}" fill="#fbfcfd" stroke="${o}" stroke-width="1.5"/>
      <g clip-path="url(#${id}b)"><rect x="0" y="150" width="1000" height="9" fill="${color}"/><rect x="0" y="162" width="1000" height="4" fill="${color}" opacity=".6"/><rect x="0" y="80" width="1000" height="110" fill="url(#${id}s)"/></g>
      <path d="M326 110 L292 146 L372 146 L380 108 Z M392 107 L386 146 L466 146 L466 102 Z" fill="#33404e"/>
      <path d="M780 140 L840 64 L884 62 L878 140 Z" fill="${color}" stroke="${color}"/>
      <path d="M800 146 L906 140 L912 150 L812 156 Z" fill="#e4e8ec" stroke="${o}"/>
      <path d="${wing}" fill="#e4e8ec" stroke="${o}"/>
      ${lowWing ? '' : '<path d="M330 168 L452 108" stroke="#9aa3ad" stroke-width="4"/>'}
      <ellipse cx="146" cy="150" rx="9" ry="74" fill="#8a94a2" fill-opacity=".22"/>
      <path d="M156 138 Q128 150 156 162 Z" fill="#59626e"/>
      ${reg ? `<text x="640" y="134" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="17" fill="#39424f">${esc(reg)}</text>` : ''}
    </svg>`;
  }
  function helicopter({ reg, color }) {
    const id = 'lv' + (++uid), o = '#c3c9d1';
    const body = 'M210 168 C210 124 254 100 330 98 L430 100 C476 102 506 124 512 150 L770 148 L770 162 L512 176 C496 198 452 204 330 204 C252 204 210 196 210 168 Z';
    return `<svg class="liv" viewBox="0 0 1000 270" aria-label="Helicopter">
      <defs><clipPath id="${id}b"><path d="${body}"/></clipPath>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0b1420" stop-opacity=".18"/></linearGradient></defs>
      <path d="M150 64 L640 64" stroke="#5d6774" stroke-width="5" stroke-linecap="round" stroke-opacity=".55"/>
      <ellipse cx="395" cy="64" rx="260" ry="9" fill="#8a94a2" fill-opacity=".16"/>
      <path d="M380 98 L384 68 L406 68 L410 98 Z" fill="#7c8592"/>
      <path d="M340 98 C350 84 440 84 452 100 Z" fill="#dfe3e8" stroke="${o}"/>
      <g stroke="#7c8592" stroke-width="5" stroke-linecap="round" fill="none"><path d="M268 200 L254 232 M452 202 L466 232"/><path d="M210 234 L500 234 Q512 234 516 226"/></g>
      <path d="${body}" fill="#fbfcfd" stroke="${o}" stroke-width="1.5"/>
      <g clip-path="url(#${id}b)"><rect x="0" y="160" width="1000" height="50" fill="${color}"/><rect x="0" y="90" width="1000" height="120" fill="url(#${id}s)"/></g>
      <path d="M222 160 C226 128 256 110 300 106 L310 160 Z" fill="#33404e"/>
      <path d="M326 108 L400 108 L400 150 L330 150 Z" fill="#33404e"/>
      <path d="M752 162 L806 96 L840 96 L812 166 Z" fill="${color}"/>
      <path d="M724 160 L780 154 L784 164 L728 168 Z" fill="#e4e8ec" stroke="${o}"/>
      <circle cx="830" cy="104" r="34" fill="#8a94a2" fill-opacity=".18"/><path d="M830 72 L830 136" stroke="#5d6774" stroke-width="4" stroke-opacity=".5"/>
      ${reg ? `<text x="560" y="144" font-family="Helvetica Neue, Arial, sans-serif" font-weight="700" font-size="17" fill="#39424f">${esc(reg)}</text>` : ''}
    </svg>`;
  }
  function small({ family, type = '', reg = '', name = '', color = '#7b8494', icao = '' }) {
    const T = (type || '').toUpperCase();
    if (family === 'heli') return helicopter({ reg, color });
    if (family === 'light' || SINGLE.has(T)) return lightPlane({ reg, color, lowWing: /^(P28|PA28|PA32|PA34|PA44|PA46|BE|SR2|S22|DA4|DA6|PC12|PC21|TBM|RV)/.test(T) });
    if (family === 'prop') return svg({ icao, type: AF[TYPE[T]] ? T : 'SF34', reg, name, color, wide: false });
    return '';
  }

  window.Livery = { svg, small, TOP, AF, TYPE };
  window.LV_LOGOS = LOGOS;
})();
