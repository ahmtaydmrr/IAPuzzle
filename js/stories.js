/* Masallar: resimli, sesli kısa hikâyeler. Kahraman çocuğun adını alır; ad hep yalın kullanılır ki ek hatası olmasın. */
{
const { R, C, E, P, L, G, times, star, eyes, cheeks, cloud, sun, pine, face } = Art;
const $ = s => document.querySelector(s), D = Store.data, { ic, shuffle, begin, thingSvg } = Lessons.tools;

/* ---------- Sahne parçaları (800x600) ---------- */
/* Nesne: dokununca İngilizcesi okunur */
const o = (k, x, y, s = 1, r = 0, flip = 1) => `<g ${WORDS[k] ? `data-w="${k}"` : ''} transform="translate(${x} ${y}) rotate(${r}) scale(${s * flip} ${s})">${THINGS[k]()}</g>`;
const pet = (k, x, y, s, a, b) => `<g data-w="${k}" transform="translate(${x} ${y}) scale(${s})">` + E(0, 142, 62, 9, '#000', 'opacity=".14"') + E(0, 92, 44, 50, a) + E(0, 100, 26, 36, b) + E(-22, 138, 19, 10, a) + E(22, 138, 19, 10, a) + THINGS[k]() + '</g>';
const cat = (x, y, s = 1) => pet('cat', x, y, s, '#7d849a', '#c3c8d6'), dog = (x, y, s = 1) => pet('dog', x, y, s, '#c98a4c', '#fff0d8'), mouse = (x, y, s = 1) => pet('mouse', x, y, s, '#9aa0b4', '#e6e8f0');
const MOUTH = { smile: L('M-14 32 Q0 44 14 32', '#a63c2a', 5), open: P('M-18 28 Q0 24 18 28 Q16 50 0 50 Q-16 50 -18 28Z', '#a8283a'), sad: L('M-14 42 Q0 30 14 42', '#a63c2a', 5) };
const kid = (x, y, s = 1, mood = 'smile', up = 0) => G(`translate(${x} ${y}) scale(${s})`, E(0, 92, 46, 7, '#000', 'opacity=".14"'), L('M-13 40 L-16 80 M13 40 L16 80', '#2f5fc9', 17), E(-20, 87, 15, 8, '#e5313f'), E(20, 87, 15, 8, '#e5313f'), L(up ? 'M-26 6 L-58 -26 M26 6 L58 -26' : 'M-26 6 L-46 34 M26 6 L46 34', '#f2b98c', 13), R(-33, -10, 66, 62, '#ffb81f', 20), G('translate(0 -56) scale(.86)', face('', MOUTH[mood])));
const heart = (x, y, s = 1, f = '#ff5d7a') => G(`translate(${x} ${y}) scale(${s})`, P('M0 22 Q-28 2 -24 -12 Q-18 -26 0 -12 Q18 -26 24 -12 Q28 2 0 22Z', f));
const spark = (x, y, r = 14) => star(x, y, r, '#ffe27a');
const tear = (x, y, s = 1) => G(`translate(${x} ${y}) scale(${s})`, P('M0 -14 Q12 2 10 8 Q6 16 0 16 Q-6 16 -10 8 Q-12 2 0 -14Z', '#4bb4ea'));
const bang = (x, y, f = '#e5313f') => L(`M${x} ${y} L${x} ${y + 34} M${x} ${y + 56} L${x} ${y + 57}`, f, 13);
const think = (x, y, k) => C(x, y, 62, '#fff') + C(x - 56, y + 62, 13, '#fff') + C(x - 78, y + 86, 8, '#fff') + G(`translate(${x} ${y}) scale(.55)`, THINGS[k]());
const starry = (x, y, s, mood = 1) => `<g data-w="star" transform="translate(${x} ${y}) scale(${s})">` + star(0, 0, 80, '#ffd23f') + eyes(0, -6, 20, 8) + cheeks(0, 12, 30, '#ff9a4a') + (mood ? L('M-12 14 Q0 28 12 14', '#a65c00', 6) : L('M-12 26 Q0 14 12 26', '#a65c00', 6)) + '</g>';

const day = (g = '#86cc62', h = '#a9dd84') => R(0, 0, 800, 600, '#a5e0f8') + cloud(140, 100, .8) + cloud(640, 80, .9) + P('M0 400 Q200 320 420 380 Q620 430 800 350 L800 600 L0 600Z', h) + P('M0 460 Q300 420 800 450 L800 600 L0 600Z', g);
const night = () => R(0, 0, 800, 600, '#1d2b66') + E(400, 620, 640, 330, '#2c3d85') + times(34, i => C((i * 173) % 800, (i * 97) % 380, 1.8 + i % 3, '#fff6cf')) + spark(120, 90) + spark(560, 60, 10) + spark(690, 210, 12) + P('M0 470 Q220 410 460 450 Q640 480 800 430 L800 600 L0 600Z', '#2f7a57') + pine(80, 480, .9, '#245f49', '#1b4a39') + pine(735, 470, 1.1, '#245f49', '#1b4a39');
const moon = (x, y, r) => C(x, y, r, '#fff1b8') + C(x - r * .4, y - r * .5, r * .16, '#ecd98f') + C(x + r * .5, y - r * .3, r * .12, '#ecd98f') + eyes(x, y - r * .05, r * .3, r * .11) + L(`M${x - r * .22} ${y + r * .3} Q${x} ${y + r * .52} ${x + r * .22} ${y + r * .3}`, '#a6802a', 5);
const road = () => day() + P('M0 440 L800 440 L800 600 L0 600Z', '#6b7086') + R(0, 434, 800, 12, '#d8d2c4') + times(5, i => R(20 + i * 170, 522, 96, 13, '#ffe27a', 4));
const sea = () => R(0, 0, 800, 600, '#3db7dc') + times(4, i => P(`M${80 + i * 200} 0 L${160 + i * 200} 0 L${90 + i * 190} 500 L${-30 + i * 190} 500Z`, '#fff', 'opacity=".12"')) + P('M0 500 Q220 460 430 500 Q640 530 800 490 L800 600 L0 600Z', '#f2d38a') + L('M70 540 Q40 480 74 430 Q104 380 70 320', '#2f9a62', 16) + L('M740 530 Q770 470 738 420 Q712 372 744 310', '#2f9a62', 16) + E(180, 544, 34, 15, '#d9b061') + E(620, 552, 44, 17, '#d9b061') + times(6, i => C(130 + (i * 131) % 580, 60 + (i * 83) % 260, 7 + i % 3 * 4, '#d9f5ff', 'opacity=".6"'));
const room = (w = '#ffe0b0', f = '#c98a4e') => R(0, 0, 800, 600, w) + times(8, i => R(i * 104, 0, 52, 440, '#fff', 0, 'opacity=".22"')) + R(0, 440, 800, 160, f) + R(0, 432, 800, 14, '#fff') + E(400, 540, 300, 42, '#fff', 'opacity=".35"');
const mud = E(430, 520, 210, 40, '#7a4f2c') + E(400, 512, 130, 20, '#935f36');

/* [id, başlık, konu, ders, sayfalar(ad): [Türkçe, İngilizce, resim], sorular: [soru, [resim, yazı] x3 (ilki doğru)]] */
const STORIES = [
  { id: 'yildiz', t: 'Küçük Yıldız', about: 'Yardım etmek', lesson: 'Zorda kalana yardım etmek herkesi mutlu eder.', c: 0,
    pages: n => [
      [`Bir gece ${n} gökyüzüne baktı. Yıldızlar ışıl ışıldı.`, 'The stars are bright.', night() + moon(620, 120, 62) + starry(300, 150, .6) + spark(420, 90, 18) + spark(200, 230, 15) + kid(400, 420, 1.15, 'smile', 1)],
      ['Tam o sırada küçük bir yıldız çimlere düştü. “Evimin yolunu kaybettim,” dedi.', 'The little star is lost.', night() + moon(650, 110, 50) + L('M250 60 Q360 200 420 340', '#ffe27a', 9, 'stroke-dasharray="4 24"') + starry(430, 430, 1.15, 0) + tear(494, 456, 1.1) + kid(190, 430, 1, 'sad')],
      [`${n} yıldızın yanına gitti. “Korkma, ben sana yardım ederim,” dedi.`, 'I can help you.', night() + moon(650, 110, 50) + kid(290, 400, 1.35, 'open') + starry(490, 410, 1.15) + heart(400, 230, 1.4)],
      ['Yıldızı uçurtmasına bindirdi. Rüzgâr esti, uçurtma yükseldi.', 'The kite goes up.', night() + L('M236 402 Q330 380 470 230', '#fff', 4) + o('kite', 510, 190, 1.5, 12) + starry(520, 80, .72) + kid(190, 430, 1.1, 'open', 1) + L('M610 300 Q680 280 740 300 M600 340 Q660 324 710 340', '#fff', 6, 'opacity=".6"')],
      ['Yıldız ailesine kavuştu. Sevinçten ışıl ışıl parladı.', 'The star is home.', R(0, 0, 800, 600, '#1d2b66') + times(40, i => C((i * 173) % 800, (i * 97) % 600, 1.8 + i % 3, '#fff6cf')) + C(400, 300, 230, '#2f4190') + starry(270, 320, 1.4) + starry(400, 400, .95) + starry(530, 310, 1.5) + heart(400, 170, 1.8) + moon(690, 100, 56) + cloud(150, 540, 1, '#5a6cb8', '#4a5ba6') + cloud(660, 550, 1.2, '#5a6cb8', '#4a5ba6')],
      [`O günden sonra yıldız her gece ${n} için göz kırptı. İyi geceler ${n}!`, 'Good night!', room('#3a3f86', '#5b4a8a') + R(470, 60, 240, 210, '#fff', 12) + R(484, 74, 212, 182, '#1d2b66', 6) + starry(590, 160, .8) + spark(520, 110) + spark(660, 210, 10) + R(586, 74, 8, 182, '#fff') + starry(590, 160, .8) + o('sleep', 290, 370, 2.3)],
    ],
    qs: [['Gökyüzünden ne düştü?', ['star', 'Yıldız'], ['ball', 'Top'], ['banana', 'Muz']], ['Yıldız eve neyle döndü?', ['kite', 'Uçurtma'], ['bus', 'Otobüs'], ['train', 'Tren']]] },
  { id: 'araba', t: 'Acele Eden Araba', about: 'Sabır ve kurallar', lesson: 'Acele etme, kurallara uy. Zorlanınca yardım iste.', c: 0,
    pages: () => [
      ['Kırmızı araba çok hızlıydı. “Ben hiç durmam!” derdi.', 'The red car is fast.', road() + sun(400, 100, 44) + o('car', 470, 440, 2.2) + L('M150 380 L290 380 M110 430 L270 430 M160 480 L280 480', '#fff', 10)],
      ['Bir gün kırmızı ışık yandı ama araba durmadı. Az kalsın otobüse çarpıyordu!', 'Stop! Red light!', road() + o('red light', 110, 300, 1.7) + o('car', 310, 450, 1.8, -5) + o('bus', 600, 400, 1.9) + bang(440, 210) + bang(480, 200)],
      ['Sonra yolda çamura saplandı. Tekerlekleri döndü ama ilerleyemedi.', 'The car is stuck.', road() + mud + o('car', 420, 450, 2.1, 9) + E(330, 524, 90, 20, '#7a4f2c') + E(520, 540, 90, 20, '#7a4f2c') + [[230, 400, 13], [200, 450, 9], [260, 350, 8], [630, 430, 12], [660, 480, 8]].map(a => C(...a, '#7a4f2c')).join('') + tear(560, 330, 1.3)],
      ['Yavaş salyangoz yanına geldi. “Sakin ol, arkadaşlarımı çağırayım,” dedi.', 'The snail can help.', road() + mud + o('car', 520, 450, 1.9, 9) + E(560, 536, 130, 20, '#7a4f2c') + o('snail', 210, 460, 1.5) + heart(300, 310, 1.3)],
      ['Kamyonet çekti, köpek itti. Hop! Araba çamurdan çıktı.', 'Push! Pull!', road() + mud + L('M470 450 L560 450', '#8a5a34', 9) + o('van', 660, 420, 1.5) + o('car', 390, 430, 1.7, -6) + dog(170, 380, 1.05) + spark(320, 280, 20) + spark(460, 290, 16)],
      ['Araba artık kırmızıda duruyor, yeşilde geçiyor. Yollar şimdi çok güvenli.', 'Green means go.', road() + o('green light', 120, 300, 1.7) + o('car', 400, 450, 2) + o('snail', 660, 450, 1.1) + heart(560, 320, 1.5)],
    ],
    qs: [['Kırmızı ışık yanınca ne yaparız?', ['red light', 'Dururuz'], ['car', 'Hızla geçeriz'], ['ball', 'Top oynarız']], ['Arabanın yanına ilk kim geldi?', ['snail', 'Salyangoz'], ['cat', 'Kedi'], ['whale', 'Balina']]] },
  { id: 'pizza', t: 'Kocaman Pizza', about: 'Paylaşmak', lesson: 'Paylaşınca hem yemek hem oyun daha güzel olur.', c: 0,
    pages: () => [
      ['Köpeğin kocaman bir pizzası vardı. “Hepsi benim!” dedi.', 'The dog has a big pizza.', day() + dog(270, 330, 1.5) + o('pizza', 530, 420, 1.9)],
      ['Kedi ile fare de çok acıkmıştı. Uzaktan sessizce baktılar.', 'They are hungry.', day() + pine(700, 470, 1.5) + cat(240, 330, 1.35) + mouse(450, 380, 1.05) + think(560, 170, 'pizza')],
      ['Köpek pizzayı tek başına yemeye başladı. Topunu attı ama tutacak kimse yoktu.', 'The dog is alone.', day() + dog(230, 330, 1.45) + tear(320, 370, 1.2) + o('ball', 590, 480, .9) + L('M390 420 Q470 320 550 420', '#fff', 6, 'stroke-dasharray="4 18"')],
      ['Köpek düşündü ve seslendi: “Gelin, pizzayı birlikte yiyelim!”', 'Let’s share.', day() + dog(190, 330, 1.35) + o('pizza', 390, 440, 1.4) + cat(570, 330, 1.2) + mouse(710, 390, .85) + heart(390, 230, 1.8)],
      ['Kedi dondurma getirdi, fare de limon. Sofraları şenlendi.', 'We eat together.', day() + dog(160, 290, 1.1) + cat(400, 270, 1.1) + mouse(640, 300, 1.05) + E(400, 510, 330, 64, '#fff') + E(400, 504, 330, 60, '#ff8a80') + o('ice cream', 230, 470, .95) + o('pizza', 400, 490, 1.05) + o('lemon', 570, 490, .75)],
      ['Sonra üçü birlikte top oynadı. En güzel gün buydu.', 'Sharing is fun.', day() + sun(400, 90, 42) + dog(160, 340, 1.2) + cat(640, 340, 1.2) + mouse(400, 410, .95) + o('ball', 400, 270, .85) + heart(270, 210, 1.3) + heart(540, 200, 1.5)],
    ],
    qs: [['Köpek neyi paylaştı?', ['pizza', 'Pizza'], ['sock', 'Çorap'], ['guitar', 'Gitar']], ['Kedi sofraya ne getirdi?', ['ice cream', 'Dondurma'], ['egg', 'Yumurta'], ['banana', 'Muz']]] },
  { id: 'balik', t: 'Cesur Balık', about: 'İlk gün heyecanı', lesson: 'Korkmak normaldir. Derin nefes al, sonra bir merhaba de.', c: 0,
    pages: () => [
      ['Bugün küçük balığın okuldaki ilk günüydü. Çok heyecanlıydı.', 'First day of school.', sea() + o('fish', 390, 300, 2.3) + spark(560, 190, 18) + spark(240, 180, 14)],
      ['“Ya hiç arkadaş bulamazsam?” dedi. Biraz korkuyordu.', 'I am scared.', sea() + o('fish', 300, 360, 1.7) + C(540, 170, 78, '#fff') + C(456, 250, 15, '#fff') + C(420, 286, 9, '#fff') + L('M516 150 Q516 124 542 124 Q568 126 566 150 Q562 168 542 178 L542 192 M542 214 L542 215', '#2f5fc9', 13)],
      ['Annesi ona sarıldı. “Korkmak normal. Haydi, üç derin nefes al,” dedi.', 'Take a deep breath.', sea() + o('fish', 280, 300, 2.6) + o('fish', 520, 380, 1.3, 0, -1) + C(620, 260, 18, '#d9f5ff') + C(640, 190, 26, '#d9f5ff') + C(610, 100, 36, '#d9f5ff') + heart(430, 200, 1.5)],
      ['Okulda bir ahtapot tek başına oturuyordu. O da utanıyordu.', 'The octopus is shy.', sea() + o('octopus', 540, 400, 1.7) + o('fish', 180, 270, 1.3) + E(540, 520, 130, 20, '#d9b061')],
      ['Balık cesaretini topladı: “Merhaba! Benimle oynar mısın?”', 'Hello! Let’s play.', sea() + o('fish', 250, 340, 1.8) + o('octopus', 560, 370, 1.8) + heart(410, 200, 1.7) + spark(330, 170, 16)],
      ['Öğretmen balina gülümsedi. Küçük balığın artık yeni bir arkadaşı vardı.', 'I have a friend.', sea() + o('whale', 400, 210, 2.5) + o('fish', 250, 440, 1.3) + o('octopus', 530, 440, 1.2) + heart(392, 420, 1.4)],
    ],
    qs: [['Balığın yeni arkadaşı kim oldu?', ['octopus', 'Ahtapot'], ['cat', 'Kedi'], ['robot', 'Robot']], ['Öğretmen kimdi?', ['whale', 'Balina'], ['zebra', 'Zebra'], ['dog', 'Köpek']]] },
  { id: 'robot', t: 'Robot Özür Diliyor', about: 'Doğruyu söylemek', lesson: 'Hata yapabiliriz. Doğruyu söylemek ve özür dilemek cesurcadır.', c: 0,
    pages: () => [
      ['Kedinin rengârenk bir uçurtması vardı. Robot onu çok beğendi.', 'The cat has a kite.', day() + cat(220, 330, 1.35) + L('M280 440 Q360 380 420 240', '#fff', 4) + o('kite', 430, 200, 1.4, 14) + o('robot', 630, 400, 1.6)],
      ['Robot uçurtmayı izinsiz aldı. Çat! Uçurtma yırtıldı.', 'Oh no! It is broken.', day() + o('robot', 270, 380, 1.9) + `<g data-w="kite" transform="translate(560 420) rotate(50) scale(1.5)">${THINGS.kite()}</g>` + L('M500 380 L540 400 L530 430 L580 440 L575 475 L620 480', '#a5e0f8', 13) + L('M500 380 L540 400 L530 430 L580 440 L575 475 L620 480', '#fff', 5) + bang(420, 170) + bang(460, 160)],
      ['Robot uçurtmayı bir kutuya sakladı. Ama içi hiç rahat değildi.', 'The robot hides it.', room() + o('robot', 250, 350, 1.9) + G('translate(560 340) rotate(-14) scale(1.1)', THINGS.kite()) + o('box', 560, 440, 1.7) + tear(330, 270, 1.2)],
      ['Sonunda kedinin yanına gitti. “Ben yırttım, özür dilerim,” dedi.', 'I am sorry.', room() + o('robot', 270, 360, 1.8) + cat(560, 310, 1.45) + heart(412, 190, 1.7)],
      ['Kedi önce üzüldü, sonra doğruyu duyduğuna sevindi. Uçurtmayı birlikte bantladılar.', 'We fix it together.', room() + o('robot', 160, 340, 1.4) + cat(640, 300, 1.2) + E(400, 500, 190, 54, '#fff') + o('kite', 400, 420, 1.5, 40) + G('translate(400 410) scale(.7)', THINGS.bandage())],
      ['Uçurtma yeniden havalandı. Robot artık önce izin istiyor.', 'The kite can fly.', day() + sun(120, 100, 40) + L('M330 420 Q420 320 510 210', '#fff', 4) + o('kite', 530, 160, 1.5, 14) + G('translate(520 160) scale(.4)', THINGS.bandage()) + o('robot', 260, 400, 1.5) + cat(500, 370, 1.05) + heart(380, 300, 1.2)],
    ],
    qs: [['Ne yırtıldı?', ['kite', 'Uçurtma'], ['book', 'Kitap'], ['sock', 'Çorap']], ['Robot uçurtmayı nereye sakladı?', ['box', 'Kutuya'], ['bath', 'Küvete'], ['bus', 'Otobüse']]] },
  { id: 'tohum', t: 'Minik Tohum', about: 'Beklemeyi öğrenmek', lesson: 'Güzel şeyler zaman ister. Sabırla bakarsan büyür.', c: 5,
    pages: n => [
      [`${n} toprağa minik bir tohum ekti. “Hemen çiçek aç!” dedi.`, 'I plant a seed.', day() + sun(660, 210, 36) + kid(260, 390, 1.45, 'open', 1) + o('seed', 520, 430, 1.4)],
      [`Ertesi gün baktı, hiçbir şey yoktu. ${n} biraz üzüldü.`, 'Nothing yet.', day() + kid(270, 390, 1.45, 'sad') + G('translate(520 380) scale(1.4)', P('M-40 26 L40 26 L30 80 L-30 80Z', '#d9693a'), R(-46, 16, 92, 16, '#ec8350', 5), E(0, 18, 38, 6, '#5b3a22')) + tear(350, 320, 1.1)],
      [`“Çiçekler zaman ister,” dedi bilge salyangoz. ${n} tohuma her gün su verdi.`, 'Water it every day.', day() + kid(190, 390, 1.35) + o('watering can', 420, 400, 1.7) + o('snail', 650, 480, 1)],
      ['Bir sabah topraktan yeşil bir filiz başını çıkardı!', 'Look! A sprout!', day() + sun(650, 120, 40) + o('sprout', 500, 400, 1.9) + kid(230, 390, 1.45, 'open', 1) + spark(420, 290, 16) + spark(600, 300, 18)],
      ['Güneş ısıttı, yağmur suladı. Filiz günden güne büyüdü.', 'Sun and rain help.', day() + o('sunny', 170, 150, 1.2) + o('rain', 620, 160, 1.4) + o('sprout', 400, 400, 2.1)],
      [`Ve bir gün pembe bir çiçek açtı. ${n} sabırla beklediğine çok sevindi.`, 'A beautiful flower!', day() + sun(660, 110, 40) + o('flower', 500, 370, 2.1) + kid(240, 390, 1.45, 'open', 1) + heart(370, 210, 1.7) + o('snail', 690, 500, .85)],
    ],
    qs: [['Tohum büyümek için ne ister?', ['water', 'Su'], ['sock', 'Çorap'], ['ball', 'Top']], ['Sonunda ne açtı?', ['flower', 'Çiçek'], ['umbrella', 'Şemsiye'], ['book', 'Kitap']]] },
];
const hero = () => Kid.name || 'Deniz', pic = body => `<svg viewBox="0 0 800 600" role="img" aria-hidden="true">${body}</svg>`;

function shelf() {
  const n = hero();
  $('#shelf').innerHTML = STORIES.map(s => `<button data-s="${s.id}">${pic(s.pages(n)[s.c][2])}<b>${s.t}</b><span>${s.about}</span>${D.tales.includes(s.id) ? `<em aria-label="Okundu">${ic('star')}</em>` : ''}</button>`).join('');
  $('#shelf').onclick = e => { const b = e.target.closest('[data-s]'); if (b) App.go('masal-' + b.dataset.s, [STORIES.find(s => s.id === b.dataset.s).t, 'tr']); };
}

function open(id) {
  const s = STORIES.find(q => q.id === id), pages = s.pages(hero()), all = pages.length + s.qs.length, alive = begin(), root = $('#tale'); let i = 0, auto = false, turn = 0;
  $('#tale-title').textContent = s.t;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const show = async k => {
    i = k; const me = ++turn; scrollTo(0, 0);
    if (i >= all) return end();
    if (i >= pages.length) return quiz(s.qs[i - pages.length]);
    const [tr, en, art] = pages[i];
    root.innerHTML = `<div class="leaf"><div class="pic">${pic(art)}</div><div class="text"><p class="tr">${App.esc(tr)}</p><button class="en" lang="en">${ic('say')}<span>${App.esc(en)}</span></button><div class="turn"><button class="round" id="t-back" aria-label="Önceki sayfa" ${i ? '' : 'disabled'}>${ic('back')}</button><button class="big alt" id="t-auto" aria-pressed="${auto}">${auto ? 'Durdur' : 'Kendi okusun'}</button><button class="round go" id="t-fwd" aria-label="Sonraki sayfa">${ic('fwd')}</button></div><p class="dots" aria-label="Sayfa ${i + 1} / ${pages.length}">${pages.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</p></div></div>`;
    $('#t-back').onclick = () => show(i - 1); $('#t-fwd').onclick = () => show(i + 1);
    $('#t-auto').onclick = () => { auto = !auto; if (auto) show(i); else { turn++; Sound.hush(); $('#t-auto').textContent = 'Kendi okusun'; $('#t-auto').setAttribute('aria-pressed', false); } };
    const quit = () => { turn++; auto = false; $('#t-auto').textContent = 'Kendi okusun'; $('#t-auto').setAttribute('aria-pressed', false); };
    root.querySelector('.tr').onclick = () => { quit(); Sound.say([tr, 'tr']); }; root.querySelector('.en').onclick = () => { quit(); Sound.say(en); };
    root.querySelector('.pic').onclick = e => { const g = e.target.closest('[data-w]'); if (!g) return; quit(); const w = g.dataset.w; Sound.say(w, [WORDS[w][0], 'tr']); App.toast(`${w}: ${WORDS[w][0]}`); };
    const t0 = performance.now(); await Sound.say([tr, 'tr'], en);
    if (!auto || me !== turn || !alive()) return;
    /* Ses kapalıysa sayfa, okumaya yetecek kadar açık kalır */
    const least = D.sound && Sound.canSpeak ? 2500 : 1500 + tr.length * 80; await wait(Math.max(900, least - (performance.now() - t0)));
    if (auto && me === turn && alive()) show(i + 1);
  };
  const quiz = ([q, ...opts]) => {
    auto = false; let over = false; const mix = shuffle(opts), ask = () => Sound.say([q, 'tr']);
    root.innerHTML = `<div class="quizbox"><div class="now"><button class="say" id="say-now" aria-label="Soruyu dinle">${ic('say')}</button><div><b>${q}</b></div></div><div class="answers three">${mix.map((x, j) => `<button data-i="${j}">${thingSvg(x[0])}<b>${x[1]}</b></button>`).join('')}</div><p id="msg" role="status"></p></div>`;
    $('#say-now').onclick = ask; ask();
    root.querySelector('.answers').onclick = e => {
      const b = e.target.closest('button'); if (!b || over) return; const x = mix[b.dataset.i];
      if (x !== opts[0]) { b.classList.add('no'); b.disabled = true; Sound.tone('no'); $('#msg').textContent = 'Bir daha düşün. Masalda ne olmuştu?'; Sound.say([x[1], 'tr']); return; }
      over = true; b.classList.add('yes'); $('#msg').textContent = `Evet! ${x[1]}.`; Sound.tone('place'); Sound.say([`Evet! ${x[1]}.`, 'tr'], ...(WORDS[x[0]] ? [x[0]] : [])); const me = turn; setTimeout(() => { if (me === turn && alive()) show(i + 1); }, 2200);
    };
  };
  const end = () => {
    if (!D.tales.includes(id)) Store.save({ tales: [...D.tales, id] });
    const next = STORIES[(STORIES.indexOf(s) + 1) % STORIES.length];
    root.innerHTML = `<div class="quizbox won"><h2>${App.esc(Kid.call('Aferin'))} <span>Masal bitti</span></h2><p class="moral">${s.lesson}</p><div class="row"><button class="big" id="t-next">Sıradaki: ${next.t}</button><button class="big alt" id="t-again">Bir daha oku</button></div></div>`;
    $('#t-next').onclick = () => App.go('masal-' + next.id, [next.t, 'tr']); $('#t-again').onclick = () => show(0);
    Sound.tone('win'); App.confetti(); Sound.say([Kid.call('Aferin'), 'tr'], [s.lesson, 'tr']); Quest.hit('masal');
  };
  show(0);
}
globalThis.Stories = { STORIES, shelf, open };
}
