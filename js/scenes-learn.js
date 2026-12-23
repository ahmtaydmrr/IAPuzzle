/* Harfler ve Matematik yapbozları. Çizim yardımcıları scenes.js'ten (Art) gelir. */
{
const { R, C, E, P, L, G, T, times, star, eyes, cheeks, wheel, miniCar, cloud, sun, pine, sky } = Art;

/* Küçük nesneler: merkez 0,0, yaklaşık 75 birim yarıçap */
const THINGS = {
  apple: () => P('M0 -40 Q-30 -62 -56 -36 Q-74 4 -44 48 Q-20 70 0 58 Q20 70 44 48 Q74 4 56 -36 Q30 -62 0 -40Z', '#e5313f') + P('M0 58 Q20 70 44 48 Q74 4 56 -36 Q48 -46 38 -48 Q54 26 0 58Z', '#b01c30') + L('M0 -40 Q2 -60 10 -72', '#6b4326', 7) + P('M8 -56 Q24 -82 52 -72 Q40 -48 8 -56Z', '#5fbf4a') + E(-34, -14, 9, 17, '#ff8a90', 'transform="rotate(20 -34 -14)"'),
  ball: () => C(0, 0, 66, '#fff') + P('M0 -66 A66 66 0 0 1 57 -33 L0 0Z', '#e5313f') + P('M57 33 A66 66 0 0 1 0 66 L0 0Z', '#ffc21f') + P('M-57 33 A66 66 0 0 1 -57 -33 L0 0Z', '#2f7df0') + C(0, 0, 13, '#fff') + P('M20 63 A66 66 0 0 0 52 -40 Q60 30 20 63Z', '#000', 'opacity=".18"') + E(-26, -36, 14, 8, '#fff', 'opacity=".7" transform="rotate(-36 -26 -36)"'),
  cat: () => P('M-58 -10 L-54 -70 L-20 -46 L20 -46 L54 -70 L58 -10 Q62 58 0 60 Q-62 58 -58 -10Z', '#8c93a8') + P('M0 60 Q62 58 58 -10 L54 -70 L42 -62 Q52 40 0 60Z', '#6d7489') + P('M-46 -54 L-28 -42 L-46 -28Z M46 -54 L28 -42 L46 -28Z', '#ff9d8a') + eyes(0, 0, 25, 11) + P('M-9 18 L9 18 L0 28Z', '#ff6f8b') + L('M0 28 Q-8 42 -20 36 M0 28 Q8 42 20 36', '#3b3f50', 4) + L('M-34 22 L-72 16 M-34 32 L-70 38 M34 22 L72 16 M34 32 L70 38', '#fff', 4) + L('M0 -44 L0 -26 M-14 -42 L-12 -30 M14 -42 L12 -30', '#6d7489', 5),
  dog: () => P('M-50 -34 Q-50 -62 0 -62 Q50 -62 50 -34 L54 14 Q46 62 0 62 Q-46 62 -54 14Z', '#d99a5b') + P('M-46 -50 Q-86 -50 -76 26 Q-52 34 -46 -10Z M46 -50 Q86 -50 76 26 Q52 34 46 -10Z', '#8a4f2a') + E(0, 26, 34, 27, '#fff0d8') + eyes(0, -10, 22, 10) + E(0, 12, 15, 11, '#23202e') + L('M0 22 L0 32 Q-10 42 -20 34 M0 32 Q10 42 20 34', '#23202e', 4) + P('M-9 39 L9 39 L8 54 Q0 62 -8 54Z', '#ff6f8b'),
  egg: () => E(0, 58, 60, 9, '#000', 'opacity=".12"') + P('M0 -66 Q50 -40 50 12 Q48 58 0 58 Q-48 58 -50 12 Q-50 -40 0 -66Z', '#fff4dc') + P('M0 58 Q48 58 50 12 Q50 -20 30 -46 Q46 40 0 58Z', '#ecd3a4') + times(6, i => C([-22, 14, -30, 6, 28, -6][i], [-22, -30, 14, 10, 18, 40][i], 5, '#d9a86a')),
  fish: () => P('M-40 0 L-76 -36 L-68 0 L-76 36Z', '#ff6a13') + E(4, 0, 58, 40, '#ffb31a') + P('M-8 -38 Q2 0 -8 38 L16 38 Q26 0 16 -38Z', '#fff') + P('M-14 -34 Q6 -66 32 -30Z', '#ff6a13') + C(38, -8, 8, '#23202e') + C(35, -11, 3, '#fff') + L('M46 12 Q38 18 32 14', '#a63c08', 4),
  guitar: () => G('rotate(34)', R(-7, -88, 14, 84, '#7a4d2b', 3), R(-12, -100, 24, 24, '#5f3719', 5), P('M0 -22 Q34 -22 28 6 Q26 16 40 30 Q52 72 0 72 Q-52 72 -40 30 Q-26 16 -28 6 Q-34 -22 0 -22Z', '#e98a2b'), P('M0 -22 Q34 -22 28 6 Q26 16 40 30 Q52 72 0 72 Q40 60 22 26 Q14 0 0 -22Z', '#bf6414'), C(0, 14, 14, '#4a2a10'), R(-14, 44, 28, 7, '#4a2a10', 3), L('M-3 -76 L-3 46 M3 -76 L3 46', '#fff4dc', 1.6)),
  hat: () => E(0, 44, 78, 18, '#23202e') + P('M-46 44 L-50 -50 Q0 -64 50 -50 L46 44 Q0 58 -46 44Z', '#3b3f66') + P('M18 -56 L50 -50 L46 44 L20 50Z', '#23263a') + P('M-47 20 L-46 44 Q0 58 46 44 L47 20 Q0 34 -47 20Z', '#e5313f') + star(-20, 33, 0, '#fff') + E(0, -53, 50, 8, '#565b85'),
  'ice cream': () => P('M-34 0 L34 0 L0 82Z', '#e0a256') + L('M-24 10 L8 60 M-6 4 L18 40 M24 10 L-8 60 M6 4 L-18 40', '#b87a34', 3) + C(-22, -14, 28, '#ff8fb0') + C(22, -14, 28, '#8fe0c0') + C(0, -42, 30, '#fff0c9') + R(-38, -6, 76, 13, '#c98d4e', 6) + C(0, -76, 9, '#e5313f') + times(6, i => R([-10, 6, -28, 24, 14, -14][i], [-54, -38, -22, -24, -56, -34][i], 4, 10, ['#2f7df0', '#e5313f', '#fff'][i % 3], 2)),
  jelly: () => E(0, 54, 74, 11, '#c9d3e2') + P('M-54 50 L-42 -20 Q-40 -44 -20 -40 Q0 -58 20 -40 Q40 -44 42 -20 L54 50Z', '#e5313f') + P('M20 -40 Q40 -44 42 -20 L54 50 L28 50 L20 -20Z', '#b01c30') + L('M-26 -20 L-34 34', '#ff9aa5', 8) + eyes(0, 4, 15, 7) + L('M-8 20 Q0 28 8 20', '#7a0f22', 4) + C(0, -56, 9, '#ffc21f'),
  kite: () => P('M0 -70 L46 -10 L0 58 L-46 -10Z', '#e5313f') + P('M0 -70 L46 -10 L0 -10Z', '#ffc21f') + P('M0 58 L46 -10 L0 -10Z', '#2f7df0') + P('M0 58 L-46 -10 L0 -10Z', '#3dae4c') + L('M0 58 Q24 70 8 84 Q-10 94 14 102', '#fff', 4) + P('M8 74 L26 66 L24 86Z M8 74 L-8 64 L-10 82Z', '#ffc21f'),
  lemon: () => G('rotate(-16)', P('M-74 0 Q-58 -8 -50 -22 Q-26 -46 6 -44 Q42 -42 54 -14 Q60 -4 72 0 Q60 6 54 16 Q38 46 0 46 Q-34 44 -50 22 Q-58 8 -74 0Z', '#ffdc2e'), P('M72 0 Q60 6 54 16 Q38 46 0 46 Q-34 44 -50 22 Q10 40 54 -14 Q60 -4 72 0Z', '#eab400'), E(-18, -24, 18, 8, '#fff6b8')) + P('M52 -34 Q58 -66 86 -64 Q80 -34 52 -34Z', '#5fbf4a'),
  mouse: () => C(-42, -38, 28, '#a9b1c4') + C(42, -38, 28, '#8c94aa') + C(-42, -38, 16, '#ffb3bf') + C(42, -38, 16, '#ffb3bf') + P('M-52 0 Q-50 -44 0 -44 Q50 -44 52 0 Q44 46 0 62 Q-44 46 -52 0Z', '#b9c1d2') + eyes(0, 0, 20, 9) + C(0, 54, 10, '#ff6f8b') + L('M-16 42 L-56 34 M-16 48 L-54 54 M16 42 L56 34 M16 48 L54 54', '#6d7489', 3) + cheeks(0, 24, 30),
  note: () => L('M-30 40 L-30 -48 L44 -64 L44 24', '#23202e', 11) + P('M-30 -54 L44 -70 L44 -44 L-30 -28Z', '#23202e') + E(-46, 42, 24, 18, '#7d3fc0', 'transform="rotate(-18 -46 42)"') + E(28, 28, 24, 18, '#7d3fc0', 'transform="rotate(-18 28 28)"') + E(-52, 36, 7, 5, '#c49af0') + E(22, 22, 7, 5, '#c49af0'),
  octopus: () => times(5, i => L(`M${-40 + i * 20} 16 Q${-62 + i * 31} 44 ${-46 + i * 23} 64 Q${-40 + i * 20} 76 ${-54 + i * 27} 74`, i % 2 ? '#c23d8f' : '#e05aac', 15)) + P('M-52 20 Q-60 -62 0 -62 Q60 -62 52 20 Q0 40 -52 20Z', '#e05aac') + P('M52 20 Q60 -62 0 -62 Q42 -40 26 28 Q42 26 52 20Z', '#c23d8f') + eyes(0, -12, 20, 11) + L('M-10 8 Q0 18 10 8', '#6b1450', 4) + cheeks(0, 6, 34, '#ff9fd2'),
  pizza: () => P('M-62 -40 Q0 -78 62 -40 L4 74Z', '#ffcf4a') + P('M62 -40 L4 74 L20 -54 Q44 -52 62 -40Z', '#eaa81f') + P('M-70 -36 Q0 -84 70 -36 L60 -22 Q0 -62 -60 -22Z', '#c97a2b') + C(-22, -22, 13, '#e5313f') + C(20, -14, 13, '#e5313f') + C(2, 22, 11, '#e5313f') + E(0, -36, 9, 5, '#3f9b3f') + E(-12, 4, 8, 5, '#3f9b3f') + E(18, 10, 7, 4, '#23202e'),
  queen: () => P('M-60 76 Q-56 38 0 38 Q56 38 60 76Z', '#7d3fc0') + P('M-46 -14 Q-60 50 -30 52 L30 52 Q60 50 46 -14Z', '#8a4f2a') + C(0, 0, 40, '#f2b98c') + P('M-42 0 Q-40 -34 0 -28 Q40 -34 42 0 Q30 -20 0 -18 Q-30 -20 -42 0Z', '#8a4f2a') + P('M-40 -28 L-46 -72 L-20 -48 L0 -80 L20 -48 L46 -72 L40 -28Z', '#ffc21f') + C(-20, -38, 5, '#e5313f') + C(0, -42, 6, '#2f7df0') + C(20, -38, 5, '#e5313f') + eyes(0, 2, 15, 6) + L('M-9 18 Q0 27 9 18', '#8a2f2a', 4) + cheeks(0, 14, 25),
  robot: () => L('M0 -56 L0 -74', '#5a6480', 6) + C(0, -78, 8, '#e5313f') + R(-42, -56, 84, 60, '#6fb6e8', 12) + R(18, -56, 24, 60, '#4a92c9', 10) + R(-30, -42, 60, 28, '#1b2a4a', 8) + C(-14, -28, 8, '#8ef0c0') + C(14, -28, 8, '#8ef0c0') + R(-16, -8, 32, 6, '#1b2a4a', 3) + L('M-44 20 L-66 40 M44 20 L66 4', '#5a6480', 12) + R(-34, 10, 68, 50, '#ffb81f', 10) + C(-12, 30, 7, '#e5313f') + C(12, 30, 7, '#3dae4c') + R(-26, 60, 18, 16, '#5a6480', 4) + R(8, 60, 18, 16, '#5a6480', 4),
  snail: () => P('M-72 52 Q-60 30 -20 34 L36 34 Q48 10 44 -24 Q66 -30 72 -8 Q74 56 40 58 L-70 58Z', '#f2c879') + L('M50 -22 L44 -48 M64 -20 L72 -44', '#dba75a', 6) + C(44, -50, 7, '#23202e') + C(73, -46, 7, '#23202e') + C(-10, 0, 46, '#c9563a') + C(-10, 0, 33, '#e5805c') + C(-10, 0, 20, '#c9563a') + C(-10, 0, 8, '#ffd0b0') + L('M56 12 Q64 16 70 8', '#8a4f2a', 4),
  train: () => R(-70, 34, 144, 10, '#5a5f73', 4) + R(-68, -48, 56, 84, '#e5313f', 6) + R(-74, -58, 68, 14, '#23263a', 5) + R(-58, -34, 34, 30, '#bfe8fb', 4) + R(-14, -8, 80, 44, '#2f7df0', 14) + R(30, -44, 18, 38, '#23263a', 4) + R(24, -52, 30, 11, '#e5313f', 4) + C(66, 14, 9, '#ffc21f') + C(56, -66, 11, '#fff') + C(36, -76, 8, '#fff') + times(3, i => C(-46 + i * 44, 46, 18, '#23202e') + C(-46 + i * 44, 46, 8, '#ffc21f')),
  umbrella: () => L('M0 -50 L0 52 Q0 70 16 70 Q30 70 30 56', '#7a4d2b', 7) + P('M-74 4 Q-66 -62 0 -64 Q66 -62 74 4 Q56 -12 38 4 Q18 -12 0 4 Q-18 -12 -38 4 Q-56 -12 -74 4Z', '#2f7df0') + P('M-38 4 Q-32 -50 0 -64 Q32 -50 38 4 Q18 -12 0 4 Q-18 -12 -38 4Z', '#ffc21f') + C(0, -66, 6, '#7a4d2b'),
  van: () => E(0, 50, 76, 7, '#000', 'opacity=".15"') + P('M-72 38 L-72 -30 Q-72 -42 -60 -42 L26 -42 Q38 -42 46 -30 L66 0 Q72 6 72 14 L72 38Z', '#3dae4c') + P('M-72 38 L-72 18 L72 18 L72 38Z', '#247a35') + R(-60, -30, 34, 28, '#bfe8fb', 5) + R(-18, -30, 34, 28, '#bfe8fb', 5) + P('M24 -30 L34 -30 L52 -2 L24 -2Z', '#bfe8fb') + wheel(-38, 38, 17) + wheel(42, 38, 17),
  whale: () => P('M-64 0 Q-60 -44 0 -42 Q44 -40 54 6 Q66 0 62 -28 Q76 -22 80 -40 Q92 -10 74 14 Q58 52 0 52 Q-62 52 -64 0Z', '#4a92d9') + P('M-62 14 Q-20 30 40 32 Q24 52 0 52 Q-54 52 -62 14Z', '#d9ecf8') + C(-34, -4, 8, '#23202e') + C(-37, -7, 3, '#fff') + L('M-56 14 Q-44 22 -34 16', '#235a94', 4) + L('M-6 -46 Q-8 -66 -26 -68 M-6 -46 Q-4 -68 16 -70', '#7fd0f5', 7),
  'x-ray': () => R(-58, -72, 116, 144, '#c9d3e2', 10) + R(-48, -62, 96, 124, '#14264a', 6) + E(0, 30, 24, 20, '#dff1ff') + times(4, i => L(`M${-17 + i * 11} 16 L${-28 + i * 17} ${[-24, -40, -40, -26][i]}`, '#dff1ff', 9) + C(-22 + i * 13.5, [-3, -12, -12, -3][i], 6, '#14264a')) + L('M22 32 L40 10', '#dff1ff', 9),
  'yo-yo': () => L('M0 -14 Q-10 -60 30 -76', '#fff', 4) + `<circle cx="34" cy="-76" r="9" fill="none" stroke="#fff" stroke-width="4"/>` + C(0, 20, 50, '#e5313f') + C(0, 20, 37, '#ffc21f') + C(0, 20, 25, '#e5313f') + star(0, 20, 17, '#fff') + P('M20 66 A50 50 0 0 0 38 -13 Q50 36 20 66Z', '#000', 'opacity=".18"'),
  zebra: () => P('M-40 -62 L-30 -34 L-14 -44Z M40 -62 L30 -34 L14 -44Z', '#fff') + P('M-34 -44 Q0 -60 34 -44 L36 8 Q34 66 0 68 Q-34 66 -36 8Z', '#fff') + E(0, 48, 30, 21, '#4a4d60') + C(-11, 46, 4, '#23202e') + C(11, 46, 4, '#23202e') + L('M-9 58 Q0 64 9 58', '#23202e', 3) + eyes(0, -8, 20, 8) + P('M-8 -52 L8 -52 L0 -26Z M-35 -30 L-14 -34 L-35 -20Z M35 -30 L14 -34 L35 -20Z M-36 4 L-16 10 L-36 16Z M36 4 L16 10 L36 16Z M-10 8 L10 8 L0 24Z', '#23202e') + times(3, i => R(-9 + i * 7, -78 + (i % 2 ? -4 : 0), 5, 28, '#23202e', 2)),
  star: () => star(0, 4, 70, '#ffc21f') + star(0, 4, 40, '#ffe07a'),
  car: () => miniCar(0, 6, .66, '#ea2f38', '#a9172a', '#ffd23f'),
  balloon: () => L('M0 40 Q14 58 0 78', '#fff', 3) + E(0, -14, 42, 52, '#ff5d8f') + P('M0 38 Q42 34 42 -14 Q42 -44 24 -60 Q34 10 0 38Z', '#d1386b') + P('M-8 36 L8 36 L0 46Z M-9 48 L9 48 L0 38Z', '#d1386b') + E(-16, -34, 8, 14, '#ffc7da', 'transform="rotate(20 -16 -34)"'),
};
const thing = (k, x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, THINGS[k]());

/* İngilizce alfabe: harf -> kelime */
const ABC = { A: 'apple', B: 'ball', C: 'cat', D: 'dog', E: 'egg', F: 'fish', G: 'guitar', H: 'hat', I: 'ice cream', J: 'jelly', K: 'kite', L: 'lemon', M: 'mouse', N: 'note', O: 'octopus', P: 'pizza', Q: 'queen', R: 'robot', S: 'snail', T: 'train', U: 'umbrella', V: 'van', W: 'whale', X: 'x-ray', Y: 'yo-yo', Z: 'zebra' };
const TINT = [['#ff9f43', '#ffb163'], ['#38a9e8', '#5bbcf0'], ['#58b85a', '#74c876'], ['#f26d92', '#f78aa8'], ['#8a63d6', '#a07ee2'], ['#1fa79a', '#43bbb0']];
const letterScene = (str, fact) => {
  const ls = [...str], cols = ls.length === 6 ? 3 : 2, w = 800 / cols, spots = [], letters = {};
  ls.forEach((l, i) => { const x = (i % cols) * w, y = Math.floor(i / cols) * 300; letters[ABC[l]] = l; spots.push([ABC[l], x + w * (cols === 3 ? .5 : .7), y + (cols === 3 ? 208 : 150), cols === 3 ? 76 : 88]); });
  const off = str.charCodeAt(0) % 6;
  return { id: 'letters-' + str[0].toLowerCase(), cat: 'letters', word: ls.join(' '), letters,
    en: `${ls[0]} is for ${ABC[ls[0]]}. ${ls[1]} is for ${ABC[ls[1]]}.`, tr: `${ABC[ls[0]]} “${WORDS[ABC[ls[0]]][0]}”, ${ABC[ls[1]]} “${WORDS[ABC[ls[1]]][0]}” demek.`, fact, spots,
    art: () => ls.map((l, i) => {
      const x = (i % cols) * w, y = Math.floor(i / cols) * 300, [a, b] = TINT[(i + off) % 6], c = cols === 3;
      return R(x, y, w, 300, a) + times(6, k => C(x + 30 + (k * 97) % (w - 40), y + 24 + (k * 71) % 256, 9 + k % 3 * 7, b))
        + (c ? glyphs(l, x + w * .32, y + 28, 84, '#fff', 17, '#241a45') + glyphs(l.toLowerCase(), x + w * .72, y + 28, 84, '#ffe27a', 17, '#241a45') : glyphs(l, x + w * .24, y + 28, 108, '#fff', 17, '#241a45') + glyphs(l.toLowerCase(), x + w * .24, y + 176, 72, '#ffe27a', 17, '#241a45'))
        + E(spots[i][1], spots[i][2] + (c ? 76 : 92), c ? 66 : 84, 9, '#000', 'opacity=".14"') + thing(ABC[l], spots[i][1], spots[i][2], c ? .92 : 1.18);
    }).join('') + (cols === 3 ? R(262, 0, 9, 600, '#fff') + R(529, 0, 9, 600, '#fff') : R(395, 0, 10, 600, '#fff')) + R(0, 295, 800, 10, '#fff') };
};

const COUNT = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const tile = (x, y, w, h, a, b) => R(x, y, w, h, a, 26) + times(5, i => C(x + 30 + (i * 83) % (w - 60), y + 30 + (i * 61) % (h - 60), 9 + i % 3 * 6, b));
const place = [[], [[0, 0]], [[-52, 0], [52, 0]], [[-52, 34], [52, 34], [0, -38]], [[-50, -38], [50, -38], [-50, 40], [50, 40]], [[-66, -38], [0, -38], [66, -38], [-34, 42], [34, 42]]];

addScenes([
  letterScene('ABCD', 'İngilizce alfabede 26 harf vardır. Türkçe alfabede 29 harf vardır.'),
  letterScene('EFGH', 'Fish “balık” demek. Balıklar suyun içinde solungaçlarıyla nefes alır.'),
  letterScene('IJKL', 'Limon hem Türkçede hem İngilizcede L harfiyle başlar: limon, lemon.'),
  letterScene('MNOP', 'Ahtapotun sekiz kolu ve üç kalbi vardır.'),
  letterScene('QRST', 'Q harfi Türkçe alfabede yoktur. W ve X de yalnızca İngilizcede bulunur.'),
  letterScene('UVWXYZ', 'Her zebranın çizgileri farklıdır, tıpkı parmak izi gibi.'),

  { id: 'one-to-five', cat: 'math', word: 'one to five', en: 'One, two, three, four, five.', tr: 'Bir, iki, üç, dört, beş.',
    fact: 'Bir elinde beş parmak vardır. Parmaklarını tek tek açarak İngilizce say!',
    spots: [['one', 60, 80, 56], ['two', 330, 80, 56], ['three', 600, 80, 56], ['four', 66, 382, 56], ['five', 468, 382, 56]],
    art: () => R(0, 0, 800, 600, '#fff6d6') + [[16, 16, 248, 272, 0, 'train'], [276, 16, 248, 272, 1, 'ball'], [536, 16, 248, 272, 2, 'fish'], [16, 312, 390, 272, 3, 'star'], [418, 312, 366, 272, 4, 'balloon']].map(([x, y, w, h, t, k], i) => {
      const n = i + 1, wide = i > 2, cx = x + w * (wide ? .64 : .56), cy = y + h * (wide ? .5 : .62);
      return tile(x, y, w, h, ...TINT[t]) + place[n].map(([a, b]) => thing(k, cx + a * (n === 3 ? .98 : 1.02), cy + (n === 1 ? 14 : 0) + b * (n === 3 ? 1.05 : 1.22), [0, 1.02, .66, .6, .64, .58][n])).join('') + glyphs(String(n), x + 48, y + 22, 88, '#fff', 18, '#241a45');
    }).join('') },
  { id: 'six-to-ten', cat: 'math', word: 'six to ten', en: 'Six, seven, eight, nine, ten.', tr: 'Altı, yedi, sekiz, dokuz, on.',
    fact: 'İki elinde toplam on parmak vardır: beş ile beş, on eder.',
    spots: [['six', 58, 60, 52], ['seven', 58, 180, 52], ['eight', 58, 300, 52], ['nine', 58, 420, 52], ['ten', 58, 540, 52]],
    art: () => times(5, i => { const n = i + 6, [a, b] = TINT[[1, 3, 2, 4, 0][i]]; return R(0, i * 120, 800, 120, a) + times(10, k => C(20 + k * 84, i * 120 + 20 + (k * 47) % 80, 8 + k % 3 * 5, b)) + R(0, i * 120, 116, 120, '#fff') + glyphs(String(n), 58, i * 120 + (n > 9 ? 34 : 25), n > 9 ? 52 : 70, TINT[[1, 3, 2, 4, 0][i]][0], 19, '#241a45') + times(n, k => thing(['car', 'apple', 'fish', 'star', 'ball'][i], 152 + k * 67, i * 120 + (i ? 58 : 62), i ? .42 : .4)); }) },
  { id: 'shapes', cat: 'math', word: 'shapes', en: 'I can see a circle and a square.', tr: 'Bir daire ve bir kare görüyorum.',
    fact: 'Üçgenin üç, karenin dört köşesi vardır. Dairenin hiç köşesi yoktur. Evde daire arayalım!',
    spots: [['circle', 118, 112, 72], ['square', 300, 400, 86], ['triangle', 300, 232, 70], ['rectangle', 600, 420, 90], ['star', 420, 84, 48], ['heart', 660, 150, 70]],
    art: () => sky('#4dbbe8', '#d9f4fb') + P('M0 480 Q400 430 800 480 L800 600 L0 600Z', '#6fbf4d') + P('M0 540 Q400 500 800 548 L800 600 L0 600Z', '#4c9a3a') + C(118, 112, 70, '#ffc928') + C(108, 102, 52, '#ffdc57') + eyes(118, 104, 20, 8) + L('M100 128 Q118 146 136 128', '#a86a00', 6)
      + star(420, 84, 44, '#fff') + star(420, 84, 24, '#ffe58a') + star(520, 190, 20, '#fff')
      + G('translate(660 150)', L('M0 66 Q22 120 -6 190', '#fff', 5), P('M0 64 Q-84 6 -66 -40 Q-40 -76 0 -34 Q40 -76 66 -40 Q84 6 0 64Z', '#e5313f'), P('M0 64 Q84 6 66 -40 Q58 -54 44 -58 Q64 0 0 64Z', '#b01c30'), E(-34, -32, 12, 17, '#ff9aa5', 'transform="rotate(30 -34 -32)"'))
      + R(204, 304, 192, 192, '#ff8a3d') + R(340, 304, 56, 192, '#e06c1e') + P('M300 160 L426 304 L174 304Z', '#7d3fc0') + P('M300 160 L426 304 L346 304Z', '#5f2a9c') + R(228, 332, 54, 54, '#d9f3ff') + R(318, 332, 54, 54, '#d9f3ff') + L('M255 332 L255 386 M228 359 L282 359 M345 332 L345 386 M318 359 L372 359', '#fff', 5) + R(272, 412, 56, 84, '#5f3719') + C(316, 456, 5, '#ffd23f') + C(300, 256, 22, '#ffe58a')
      + R(462, 352, 252, 124, '#1fa79a') + R(462, 430, 252, 46, '#14786e') + R(714, 392, 62, 84, '#e5313f') + R(728, 404, 48, 34, '#bfe8fb') + R(486, 374, 204, 40, '#8fe5dc') + wheel(520, 484, 32) + wheel(650, 484, 32) + wheel(740, 484, 30)
      + pine(70, 510, 1) },
  { id: 'adding', cat: 'math', word: 'adding', en: 'Two plus one equals three.', tr: 'İki artı bir, eşittir üç.',
    fact: 'Toplamak bir araya getirmek demektir. İki arabana bir araba daha eklersen üç araban olur.',
    spots: [['plus', 268, 108, 46], ['equals', 544, 108, 46], ['two', 664, 108, 60], ['three', 664, 300, 60], ['four', 664, 492, 60]],
    art: () => R(0, 0, 800, 600, '#8a5a34') + R(18, 18, 764, 564, '#1f6b52', 16) + times(12, i => E((i * 191) % 620 + 90, (i * 107) % 500 + 50, 50, 6, '#2b7a60')) + L('M40 204 L760 204 M40 396 L760 396', '#ffffff55', 4, 'stroke-dasharray="4 16"')
      + [[108, 'car', 1, 1], [300, 'apple', 2, 1], [492, 'star', 2, 2]].map(([y, k, a, b]) => {
        const grp = (cx, n) => n === 1 ? thing(k, cx, y, k === 'car' ? 1 : .8) : thing(k, cx - 47, y, .62) + thing(k, cx + 47, y, .62);
        return grp(140, a) + glyphs('+', 268, y - 34, 68, '#ffe27a', 18) + grp(400, b) + glyphs('=', 544, y - 34, 68, '#ffe27a', 18) + R(604, y - 74, 128, 148, '#fff', 20) + glyphs(String(a + b), 668, y - 48, 96, '#e0263c', 19);
      }).join('') },
  { id: 'taking-away', cat: 'math', word: 'taking away', en: 'Five minus two equals three.', tr: 'Beş eksi iki, eşittir üç.',
    fact: 'Çıkarmak eksiltmek demektir. Telde beş kuş vardı, ikisi uçtu, üç kuş kaldı.',
    spots: [['bird', 130, 252, 52], ['five', 160, 500, 56], ['minus', 276, 500, 48], ['two', 392, 500, 56], ['equals', 512, 500, 48], ['three', 640, 500, 60]],
    art: () => { const bird = (x, y, a, b, fly) => G(`translate(${x} ${y})`, P('M-34 6 L-62 22 L-36 24Z', b), E(-4, 4, 38, 30, a), C(22, -20, 21, a), P('M40 -22 L60 -15 L40 -8Z', '#ffb31a'), C(28, -24, 5, '#23202e'), E(6, 16, 20, 14, '#fff', 'opacity=".55"'), fly ? P('M-14 0 Q-18 -58 -56 -60 Q-50 -16 -8 10Z M6 -4 Q24 -56 -4 -72 Q-22 -40 -10 0Z', b) : P('M-22 -4 Q-2 -14 12 6 Q-6 24 -30 14Z', b) + L('M-8 32 L-8 42 M6 32 L6 42', '#b86a00', 5));
      return sky('#5fc4ee', '#fdf0cf') + sun(720, 70, 40) + cloud(120, 76, .8) + cloud(400, 60, .6) + R(20, 190, 20, 240, '#7a4d2b') + R(760, 190, 20, 240, '#7a4d2b') + R(4, 206, 52, 12, '#5f3719', 4) + R(744, 206, 52, 12, '#5f3719', 4) + L('M30 292 Q400 322 770 292', '#3b3f50', 6)
        + P('M0 400 Q200 370 420 396 Q640 420 800 390 L800 600 L0 600Z', '#7cc653') + [[130, '#e5483f', '#b92f35'], [262, '#ffb31a', '#d98a00'], [394, '#2f7df0', '#1a55b8']].map(([x, a, b], i) => bird(x, 252 + i * 5 + 2, a, b)).join('')
        + times(2, i => C(520 + i * 116, 280 - i * 4, 20, '#fff', 'opacity=".5"') + L(`M${520 + i * 116} ${244 - i * 8} Q${536 + i * 104} ${212 - i * 10} ${552 + i * 92} ${200 - i * 12}`, '#fff', 5, 'stroke-dasharray="2 12"')) + bird(560, 160, '#7d3fc0', '#5f2a9c', 1) + bird(652, 132, '#3dae4c', '#247a35', 1)
        + R(80, 428, 640, 144, '#fff', 30) + glyphs('5', 160, 456, 88, '#2779ee', 19) + glyphs('-', 276, 456, 88, '#241a45', 18) + glyphs('2', 392, 456, 88, '#8a50c9', 19) + glyphs('=', 512, 456, 88, '#241a45', 18) + glyphs('3', 640, 456, 88, '#e0263c', 19); } },
  { id: 'big-and-small', cat: 'math', word: 'big and small', en: 'The red car is big. The blue car is small.', tr: 'Kırmızı araba büyük. Mavi araba küçük.',
    fact: 'Karşılaştırmak için yan yana koyarız. Ayakkabınla annenin ayakkabısını yan yana koy: hangisi büyük?',
    spots: [['big', 218, 186, 100], ['small', 218, 480, 62], ['tall', 504, 330, 100], ['short', 636, 500, 56], ['many', 700, 120, 66], ['few', 700, 340, 60]],
    art: () => { const bowl = (x, y, l) => l.map(([a, b]) => thing('apple', x + a, y + b, .42)).join('') + P(`M${x - 78} ${y} L${x + 78} ${y} Q${x + 66} ${y + 66} ${x} ${y + 68} Q${x - 66} ${y + 66} ${x - 78} ${y}Z`, '#2f7df0') + P(`M${x + 40} ${y} L${x + 78} ${y} Q${x + 66} ${y + 66} ${x} ${y + 68} Q${x + 40} ${y + 56} ${x + 40} ${y}Z`, '#1a55b8') + R(x - 84, y - 8, 168, 15, '#7fb4ff', 7);
      return R(0, 0, 800, 600, '#ffe9a8') + R(0, 0, 420, 600, '#bfe6f7') + R(420, 0, 172, 600, '#d9f2c4') + R(420, 0, 380, 600, '#d9f2c4') + R(596, 0, 204, 430, '#ffd3c2') + R(0, 300, 420, 22, '#c98a4e') + R(0, 318, 420, 8, '#a36a34') + R(0, 540, 800, 60, '#7cc653') + R(0, 540, 800, 12, '#9bd86f') + cloud(330, 60, .5) + cloud(90, 390, .5)
        + miniCar(210, 230, 1.75, '#ea2f38', '#a9172a', '#ffd23f') + miniCar(218, 502, .82, '#2779ee', '#1a4ea8', '#e9edf2')
        + pine(504, 560, 2.5) + pine(636, 560, .78) + eyes(504, 372, 20, 8) + L('M488 392 Q504 408 520 392', '#143a24', 6) + eyes(636, 502, 9, 5) + L('M628 514 Q636 521 644 514', '#143a24', 4)
        + R(596, 0, 8, 430, '#fff') + R(596, 422, 204, 8, '#fff') + R(604, 208, 196, 8, '#fff') + bowl(702, 128, [[-44, -14], [0, -18], [44, -14], [-24, -52], [22, -54], [0, -86]]) + bowl(702, 344, [[-8, -18]]); } },
]);
Object.assign(globalThis, { ABC, THINGS });
}
