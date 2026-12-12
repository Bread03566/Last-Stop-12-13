import { drawFigure, drawSpirit } from './character.js';
import { drawAtmosphere } from './atmosphere.js';

const ink = '#111e28';
const deep = '#182e38';
const teal = '#31555c';
const trim = '#507479';
const brass = '#d29758';
const light = '#ffd991';
const pavement = '#263f48';
const platformY = 177;

const glyphs = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011',
  D: '110101101101110', E: '111100110100111', F: '111100110100100',
  G: '011100101101011', H: '101101111101101', I: '111010010010111',
  J: '001001001101010', K: '101101110101101', L: '100100100100111',
  M: '101111111101101', N: '101111111111101', O: '010101101101010',
  P: '110101110100100', Q: '010101101111011', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111',
  V: '101101101101010', W: '101101111111101', X: '101101010101101',
  Y: '101101010010010', Z: '111001010100111', 0: '111101101101111',
  1: '010110010010111', 2: '110001010100111', 3: '110001010001110',
  4: '101101111001001', 5: '111100110001110', 6: '011100111101111',
  7: '111001010010010', 8: '111101111101111', 9: '111101111001110',
  '>': '100010001010100', '<': '001010100010001', '-': '000000111000000',
  ':': '000010000010000', '.': '000000000000010', '/': '001001010100100',
};

function art(context) {
  return {
    c: context,
    box(color, x, y, w, h) {
      if (w <= 0 || h <= 0) return;
      context.fillStyle = color;
      context.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    },
    text(label, x, y, color, scale = 1) {
      context.fillStyle = color;
      for (const character of label) {
        const glyph = glyphs[character];
        if (glyph) {
          for (let index = 0; index < glyph.length; index++) {
            if (glyph[index] === '1') context.fillRect(Math.round(x) + index % 3 * scale, y + Math.floor(index / 3) * scale, scale, scale);
          }
        }
        x += scale * 4;
      }
    },
  };
}

function seed(index) {
  return ((Math.imul(index + 739, 2654435761) >>> 13) % 997) / 997;
}

function sign(a, label, x, y, color = light, back = ink, scale = 1) {
  const width = label.length * scale * 4 + 9;
  const height = 5 * scale + 8;
  a.box(ink, x - width / 2 + 2, y + 2, width, height + 1);
  a.box(back, x - width / 2, y, width, height);
  a.box(trim, x - width / 2 + 1, y + 1, width - 2, 1);
  a.text(label, x - width / 2 + 5, y + 4, color, scale);
}

function glow(a, x, y, radius, rgb) {
  const { c } = a;
  const gradient = c.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, 'rgba(' + rgb + ',0.25)');
  gradient.addColorStop(0.42, 'rgba(' + rgb + ',0.11)');
  gradient.addColorStop(1, 'rgba(' + rgb + ',0)');
  a.box(gradient, x - radius, y - radius, radius * 2, radius * 2);
}

function sky(a, width, dawn = false) {
  const horizon = a.c.createLinearGradient(0, 0, 0, 145);
  horizon.addColorStop(0, dawn ? '#696687' : '#1b213c');
  horizon.addColorStop(0.48, dawn ? '#ce9094' : '#44455e');
  horizon.addColorStop(1, dawn ? '#ffce95' : '#997265');
  a.box(horizon, 0, 0, width, 146);
  const moonX = Math.round(width * 0.38);
  glow(a, moonX, 37, 43, dawn ? '255,194,135' : '194,197,214');
  a.c.fillStyle = dawn ? '#ffe1ad' : '#ccc6bd';
  a.c.beginPath();
  a.c.arc(moonX, 37, dawn ? 12 : 7, 0, Math.PI * 2);
  a.c.fill();
  for (let index = 0; index < width / 15; index++) {
    const x = Math.floor(seed(index + 125) * width);
    const y = 8 + Math.floor(seed(index + 51) * 79);
    a.box(dawn ? '#d7a68c' : '#466673', x, y, 3 + Math.floor(seed(index) * 28), 1);
  }
}

function city(a, width, dawn = false) {
  for (let layer = 0; layer < 2; layer++) {
    for (let x = -20, index = 0; x < width; index++) {
      const w = 18 + Math.floor(seed(index + layer * 19) * 50);
      const top = 25 + layer * 17 + Math.floor(seed(index * 7 + layer) * 59);
      const wall = (dawn ? ['#676574', '#535363'] : ['#254450', '#1c3742'])[layer];
      const shade = dawn ? '#746a74' : '#294752';
      a.box(wall, x, top, w, 141 - top);
      a.box(shade, x, top, w, 2);
      a.box(wall, x + w - 13, top - 7, 9, 7);
      if (index % 3 === 0) {
        a.box(wall, x + 7, top - 14, 1, 14);
        a.box(shade, x + 3, top - 11, 9, 1);
        a.box(shade, x + 4, top - 8, 7, 1);
      }
      for (let yy = top + 9; yy < 133; yy += 11) {
        for (let xx = 5; xx < w - 5; xx += 10) {
          const lit = seed(index * 31 + xx + yy + layer);
          if (lit < 0.38) a.box(lit < 0.10 ? (dawn ? '#b89b8b' : '#b38c58') : shade, x + xx, yy, 3, 5);
        }
      }
      x += w + 5;
    }
  }
}

function floor(a, width, color = pavement, wet = true, top = platformY) {
  a.box(ink, 0, top - 3, width, 3);
  a.box(trim, 0, top, width, 1);
  a.box(color, 0, top + 1, width, 220 - top);
  for (let row = 0; row < 4; row++) {
    const y = top + [7, 16, 28, 42][row];
    a.box(deep, 0, y, width, 1);
    for (let x = -12 + row * 17; x < width; x += 44 + row * 12) {
      a.box(deep, x, y + 1, 1 + row % 2, 10);
    }
  }
  for (let index = 0; index < width / 1.9; index++) {
    const x = Math.floor(seed(index + 46) * width);
    const y = top + 2 + Math.floor(seed(index * 11) * (218 - top));
    const shine = seed(index + 201);
    a.box(shine < 0.28 && wet ? '#46656c' : '#2d464c', x, y, 2 + Math.floor(shine * (wet ? 14 : 3)), 1);
  }
}

function puddle(a, x, y, size, lamp = false) {
  const { c } = a;
  c.globalAlpha = 0.65;
  for (let row = 0; row < 7; row++) {
    const stretch = 0.35 + seed(row * 47 + x) * 0.65;
    const w = size * stretch;
    a.box(row % 2 === 0 ? '#54717a' : '#19323c', x - w / 2 + (row % 3) * 4, y + row * 2, w, row % 2 === 0 ? 1 : 2);
    if (lamp && row % 2 === 0) a.box(row > 2 ? '#8b7462' : brass, x - w / 5, y + row * 2, w / 2, 1);
  }
  c.globalAlpha = 1;
}

function beam(a, x, y, height, width = 12) {
  a.box(ink, x - 3, y, width + 6, height);
  a.box(teal, x, y, width, height);
  a.box(trim, x + 1, y, 2, height);
  a.box(deep, x + width - 3, y, 3, height);
  a.box(brass, x, y + height - 12, width, 3);
  a.box(ink, x - 3, y + height - 3, width + 6, 4);
}

function roof(a, width, top = 28) {
  a.box('#142631', 0, 0, width, top);
  for (let x = 1; x < width; x += 19) {
    a.box(deep, x, 0, 2, top - 3);
    a.box('#284450', x + 2, top - 5, 14, 1);
  }
  a.box(trim, 0, top - 2, width, 2);
  a.box(ink, 0, top, width, 5);
  a.box(teal, 0, top + 5, width, 2);
  for (let x = -22; x < width; x += 86) {
    girder(a, x, 0, x + 43, top - 4, 4);
    girder(a, x + 43, top - 4, x + 86, 0, 4);
    a.box('#746c69', x + 42, top - 4, 2, 1);
  }
}

function wall(a, width, top = 36, base = '#34575b') {
  a.box(base, 0, top, width, platformY - top);
  a.box(deep, 0, top, width, 7);
  a.box('#243d43', 0, 105, width, 72);
  a.box('#6a786d', 0, 103, width, 2);
  a.box(ink, 0, 106, width, 1);
  for (let x = 23; x < width; x += 35) {
    a.box('#2c494c', x, 109, 1, 66);
    if (x % 3 === 0) a.box('#476062', x - 5, 90, 19, 1);
  }
  for (let y = 124; y < platformY; y += 17) a.box('#2c494c', 0, y, width, 1);
  for (let index = 0; index < width / 4; index++) {
    a.box(seed(index) > 0.5 ? '#3b585b' : '#2c4a4e', seed(index + 3) * width, 47 + seed(index * 5) * 52, 2 + (index % 5), 1);
  }
  const shadow = a.c.createLinearGradient(0, top, 0, platformY);
  shadow.addColorStop(0, 'rgba(23,17,37,.48)');
  shadow.addColorStop(.44, 'rgba(122,94,101,.05)');
  shadow.addColorStop(1, 'rgba(13,23,40,.38)');
  a.box(shadow, 0, top, width, platformY - top);
  a.box('#243740', 0, top + 8, width, 2);
  a.box('#697774', 0, top + 10, width, 1);
  for (let x = 15; x < width; x += 43) a.box('#485354', x, top + 7, 2, 5);
  a.box('#182c35', 0, platformY - 7, width, 6);
}

function bench(a, x, y = 155, width = 78) {
  a.box(ink, x - width / 2, y - 15, width, 16);
  a.box('#815c46', x - width / 2 + 1, y - 14, width - 2, 11);
  a.box('#bd8c5a', x - width / 2 + 1, y - 14, width - 2, 2);
  a.box('#ac7650', x - width / 2 + 2, y - 8, width - 4, 2);
  a.box('#634c3b', x - width / 2 + 2, y - 4, width - 4, 2);
  a.box(ink, x - width / 2 - 2, y, width + 4, 5);
  a.box(brass, x - width / 2 - 1, y, width + 2, 2);
  for (const dx of [-width / 2 + 8, width / 2 - 12]) {
    a.box(ink, x + dx, y + 5, 5, 17);
    a.box(trim, x + dx, y + 5, 2, 15);
  }
}

function wallLamp(a, x, y, width = 27) {
  const c = a.c;
  const falloff = c.createLinearGradient(0, y, 0, 178);
  falloff.addColorStop(0, 'rgba(255,204,144,.23)');
  falloff.addColorStop(1, 'rgba(255,186,128,.018)');
  c.fillStyle = falloff;
  c.beginPath();
  c.moveTo(x - width / 2, y + 4);
  c.lineTo(x + width / 2, y + 4);
  c.lineTo(x + width / 2 + 46, 177);
  c.lineTo(x - width / 2 - 36, 177);
  c.fill();
  glow(a, x, y + 11, 68, '255,185,98');
  a.box(ink, x - width / 2 - 3, y - 4, width + 6, 8);
  a.box(brass, x - width / 2, y + 1, width, 5);
  a.box(light, x - width / 2 + 2, y + 2, width - 4, 2);
}

function window(a, x, y, w, h, sceneWidth) {
  const { c } = a;
  a.box(ink, x - 4, y - 4, w + 8, h + 8);
  a.box(trim, x - 2, y - 2, w + 4, h + 4);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.translate(x - 28, y - 22);
  sky(a, sceneWidth);
  city(a, sceneWidth);
  for (let index = 0; index < 40; index++) {
    const dx = Math.floor(seed(index + 37) * w * 1.3);
    const dy = 20 + seed(index * 27) * h;
    a.box('#50838b', dx, dy, 1, 5 + index % 7);
  }
  c.restore();
  a.box(ink, x + w / 2 - 2, y, 4, h);
  a.box(ink, x, y + h / 2, w, 3);
  a.box(trim, x - 7, y + h + 2, w + 14, 3);
}

// Light from a divided window falls at an angle across the walking surface.
function reflectedWindow(a, x, width, warm = false) {
  const c = a.c;
  c.save();
  c.transform(1, 0, -.85, .31, x, platformY + 2);
  const wash = c.createLinearGradient(0, 0, 0, 110);
  const rgb = warm ? '251,182,123' : '153,190,200';
  wash.addColorStop(0, 'rgba(' + rgb + ',.2)');
  wash.addColorStop(1, 'rgba(' + rgb + ',0)');
  const pane = width / 2 - 2;
  for (const column of [0, pane + 4]) {
    a.box(wash, column, 0, pane, 43);
    a.box(wash, column, 48, pane, 62);
  }
  c.restore();
}

function door(a, x, label, sublabel, color = teal, lit = false) {
  a.box(ink, x - 26, 85, 52, 92);
  a.box(trim, x - 24, 88, 48, 89);
  a.box(ink, x - 20, 91, 40, 86);
  a.box(color, x - 17, 94, 35, 80);
  a.box(ink, x - 13, 100, 27, 28);
  a.box(lit ? '#bf9866' : deep, x - 11, 102, 23, 24);
  a.box(lit ? '#ddad72' : '#2e535e', x - 10, 103, 9, 20);
  a.box(lit ? '#80634f' : '#223d48', x + 2, 103, 1, 22);
  a.box(ink, x + 7, 139, 6, 4);
  a.box(brass, x + 8, 139, 5, 2);
  a.box(ink, x - 27, 174, 54, 3);
  if (lit) wallLamp(a, x, 65);
  sign(a, label, x, 76);
  if (sublabel) sign(a, sublabel, x, 115, '#c0c9ad', deep);
}

function clockFace(a, x, y) {
  a.box(ink, x - 25, y, 50, 19);
  a.box(trim, x - 23, y + 2, 46, 15);
  a.box('#192c34', x - 22, y + 3, 44, 13);
  a.text('12:13', x - 19, y + 5, '#eeb676', 2);
}

function poster(a, x, y, heading, back) {
  a.box(ink, x - 1, y - 1, 29, 36);
  a.box(back, x, y, 27, 34);
  a.box('#a3815e', x + 3, y + 8, 21, 1);
  a.text(heading, x + 3, y + 3, deep);
  // Two-colour railway lithograph, with hills falling away behind the track.
  a.box('#627d7c', x + 3, y + 11, 21, 14);
  a.box('#edbf8b', x + 16, y + 13, 4, 4);
  for (let col = 0; col < 21; col++) {
    const ridge = Math.round(3 + Math.abs(col - 7) * 0.55);
    a.box('#375660', x + 3 + col, y + 11 + ridge, 1, 14 - ridge);
    a.box('#c6a476', x + 3 + col, y + 21 + Math.floor(col / 6), 1, 1);
  }
  a.box('#776f5a', x + 3, y + 27, 18, 1);
  a.box('#865d4c', x + 3, y + 30, 4, 2);
}

function tiledGrille(a, x) {
  a.box(ink, x - 39, 85, 78, 92);
  a.box('#294653', x - 35, 89, 70, 85);
  a.box('#394f5b', x - 32, 131, 64, 21);
  for (let dx = -32; dx < 38; dx += 8) a.box(trim, x + dx, 90, 2, 83);
  for (const y of [90, 121, 155, 172]) a.box(teal, x - 36, y, 72, 3);
  a.box(brass, x - 10, 140, 20, 2);
  a.box(ink, x - 4, 138, 8, 10);
  a.box('#ba8a55', x - 3, 141, 6, 6);
  a.box(ink, x, 143, 1, 2);
  sign(a, 'STREET EXIT', x, 74);
}

function loudspeaker(a, x) {
  a.box(ink, x - 14, 42, 18, 10);
  a.box('#677d7b', x - 14, 43, 14, 7);
  a.box('#91a19a', x - 14, 41, 3, 11);
  a.box(ink, x - 13, 43, 1, 7);
  a.box(trim, x + 4, 35, 2, 13);
}

function ticketWindow(a, x) {
  a.box(ink, x - 44, 96, 88, 74);
  a.box('#2d4850', x - 41, 98, 82, 71);
  a.box('#384344', x - 37, 103, 74, 33);
  a.box('#72807b', x - 35, 104, 70, 3);
  for (let y = 109; y < 133; y += 4) a.box('#50625f', x - 35, y, 70, 1);
  a.box(ink, x - 46, 137, 92, 6);
  a.box('#aa8770', x - 45, 137, 90, 2);
  a.box('#455756', x - 25, 149, 50, 16);
  a.text('CLOSED', x - 13, 155, '#b2b6a1');
  sign(a, 'TICKETS', x, 83, '#cfc496', deep);
}

function concourse(a, w) {
  wall(a, w);
  window(a, 30, 72, 155, 53, w);
  ticketWindow(a, 508);
  window(a, 655, 74, 69, 54, w);
  roof(a, w, 34);
  a.box(teal, 12, 60, 182, 18);
  sign(a, 'STA. BRIGIDA', 102, 50, light, '#24414b', 2);
  a.text('STATION / MANILA', 71, 71, '#bcc7af');
  loudspeaker(a, 174);
  loudspeaker(a, 580);
  tiledGrille(a, 244);
  clockFace(a, 244, 44);
  door(a, 397, 'OFFICE', 'STATION OFFICE', '#94614a', true);
  door(a, 620, 'PLATFORM >', 'TRAINS');
  door(a, 785, 'STAFF EXIT', 'STAFF ONLY');
  poster(a, 292, 91, 'ALERT', '#c6ab77');
  poster(a, 324, 86, 'NOTICE', '#a7ac8f');
  bench(a, 111);
  a.box(ink, 121, 151, 9, 5);
  a.box('#78adad', 122, 151, 7, 2);
  wallLamp(a, 111, 87, 65);
  for (const x of [11, 196, 440, 571, 738, 833]) beam(a, x, 32, 145);
  floor(a, w);
  puddle(a, 109, 186, 73, true);
  puddle(a, 402, 194, 68, true);
  puddle(a, 625, 186, 83);
  reflectedWindow(a, 32, 148);
  reflectedWindow(a, 655, 65);
}

function office(a, w, hasKey) {
  wall(a, w, 32, '#465d59');
  roof(a, w, 24);
  door(a, 55, '< CONCOURSE', 'MAIN HALL');
  door(a, 525, 'PLATFORM >', 'TRAINS');
  door(a, 610, 'STAFF EXIT >', 'CORRIDOR', '#5c6357', true);
  window(a, 390, 67, 88, 51, w);
  for (let y = 68; y < 115; y += 6) a.box('#98a298', 390, y, 88, 1);
  a.box(ink, 114, 77, 56, 95);
  a.box('#697971', 117, 80, 49, 90);
  for (let y = 84; y < 155; y += 24) {
    a.box(ink, 119, y, 45, 21);
    a.box('#435954', 120, y, 42, 19);
    a.box('#a0a58d', 138, y + 4, 9, 2);
    a.box(brass, 140, y + 6, 5, 2);
  }
  a.box(ink, 206, 47, 130, 51);
  a.box('#ad9c75', 209, 50, 124, 45);
  a.box('#d1bb84', 211, 52, 120, 41);
  a.text('MGA HIMPILAN / PNR', 232, 55, deep);
  for (let i = 0; i < 12; i++) {
    const x = 216 + i * 10;
    a.box(i < 6 ? '#8a5d52' : '#476b68', x, 70 + Math.floor(i / 4) * 6, 13, 2);
    a.box(deep, x + 3, 69 + Math.floor(i / 4) * 6, 2, 4);
  }
  poster(a, 340, 67, 'ISKO', '#a9aea0');
  wallLamp(a, 265, 36, 69);
  a.box(ink, 188, 125, 175, 7);
  a.box('#b08461', 190, 125, 170, 3);
  a.box('#634c43', 196, 132, 160, 39);
  a.box('#89654b', 198, 133, 156, 8);
  a.box(ink, 200, 142, 156, 2);
  for (const x of [198, 350]) a.box(ink, x, 165, 6, 12);
  a.box('#523d38', 205, 141, 84, 31);
  a.box(ink, 300, 141, 49, 31);
  a.box(hasKey ? '#725846' : '#a8805e', 303, hasKey ? 152 : 144, 43, 16);
  a.box('#ca9e6c', 303, hasKey ? 152 : 144, 42, 2);
  a.box(brass, 323, hasKey ? 157 : 151, 8, 2);
  sign(a, 'STAFF KEY', 325, 126, '#fff0ad', '#494b43');
  a.box(ink, 212, 118, 32, 7);
  a.box('#e2cc99', 214, 117, 28, 6);
  a.box('#826950', 228, 117, 1, 6);
  a.box('#aa8b6e', 216, 119, 9, 1);
  a.box('#aa8b6e', 231, 120, 9, 1);
  // Enamel desk fan and stacked shift ledgers.
  a.box('#453e41', 342, 121, 13, 4);
  a.box('#76847a', 347, 111, 3, 10);
  for (const radius of [10, 7, 3]) {
    a.c.strokeStyle = radius === 7 ? '#626d68' : '#b1a88d';
    a.c.lineWidth = 1;
    a.c.beginPath();
    a.c.arc(348, 105, radius, 0, Math.PI * 2);
    a.c.stroke();
  }
  a.box('#879486', 338, 105, 20, 1);
  a.box('#879486', 348, 95, 1, 20);
  a.box('#a17055', 303, 121, 19, 4);
  a.box('#d1bc90', 304, 122, 17, 1);
  a.box('#5c756e', 306, 118, 18, 3);
  a.box('#9e7956', 269, 122, 19, 3);
  a.box(ink, 278, 99, 3, 22);
  a.box('#b18b5f', 269, 98, 21, 5);
  glow(a, 279, 112, 30, '255,183,87');
  floor(a, w, '#344b4d', false);
  reflectedWindow(a, 390, 86);
}

function tricycle(a, x, y) {
  a.box(ink, x - 34, y - 5, 81, 8);
  a.box(ink, x - 27, y - 12, 16, 15);
  a.box(ink, x + 27, y - 12, 16, 15);
  a.box(trim, x - 23, y - 9, 8, 8);
  a.box(trim, x + 31, y - 9, 8, 8);
  a.box('#556c64', x - 28, y - 23, 39, 16);
  a.box('#7d8b68', x - 31, y - 25, 44, 4);
  a.box(deep, x - 26, y - 20, 31, 10);
  a.box('#807960', x + 16, y - 16, 16, 6);
  a.box(ink, x + 27, y - 25, 2, 17);
  a.box(brass, x + 37, y - 16, 4, 5);
}

function bakery(a, x, y, width = 144) {
  a.box(ink, x - 6, y, width + 12, 83);
  a.box('#815f52', x, y + 4, width, 79);
  a.box('#bc8c68', x + 3, y + 9, width - 6, 58);
  a.box('#654f49', x + 3, y + 64, width - 6, 17);
  a.box('#352d36', x - 7, y + 18, width + 14, 14);
  for (let dx = -4, panel = 0; dx < width + 3; dx += 10, panel++) {
    const edge = Math.min(10, width + 3 - dx);
    a.c.fillStyle = panel % 2 ? '#b56754' : '#dfaf80';
    a.c.beginPath();
    a.c.moveTo(x + dx + 2, y + 18);
    a.c.lineTo(x + dx + edge + 2, y + 18);
    a.c.lineTo(x + dx + edge, y + 26);
    a.c.lineTo(x + dx, y + 26);
    a.c.fill();
    a.box(panel % 2 ? '#924e48' : '#bc8a69', x + dx, y + 26, edge, 3);
    a.box(panel % 2 ? '#924e48' : '#bc8a69', x + dx + 1, y + 29, edge - 2, 1);
  }
  sign(a, 'PANADERYA', x + width / 2, y + 4, '#ffdd95', '#6d4840', 2);
  a.box(deep, x + 12, y + 33, width - 25, 33);
  a.box('#e9ae68', x + 15, y + 35, width - 31, 28);
  a.box('#f9d18e', x + 15, y + 39, width - 31, 12);
  for (let dx = 17; dx < width - 26; dx += 11) {
    for (const shelf of [45, 54]) {
      a.box('#ab714f', x + dx, y + shelf + 1, 8, 3);
      a.box('#d1985c', x + dx + 1, y + shelf, 6, 3);
      a.box('#f4c57d', x + dx + 2, y + shelf, 1, 2);
      a.box('#f4c57d', x + dx + 5, y + shelf, 1, 2);
    }
  }
  a.box('#775447', x + width / 2, y + 34, 3, 30);
  a.box('#624b42', x + 10, y + 61, width - 21, 5);
  glow(a, x + width / 2, y + 56, 60, '250,147,70');
}

function corridor(a, w) {
  wall(a, w, 32, '#3b5550');
  roof(a, w, 32);
  door(a, 58, '< OFFICE', 'STATION OFFICE');
  door(a, 212, '< PLATFORM', 'TRAINS');
  for (let x = 277; x < 480; x += 33) {
    a.box(ink, x, 90, 32, 82);
    a.box('#596d65', x + 1, 91, 29, 78);
    a.box('#748276', x + 2, 94, 1, 72);
    for (let y = 99; y < 110; y += 3) a.box(deep, x + 8, y, 14, 1);
    a.box('#a8a285', x + 22, 136, 3, 5);
  }
  a.c.save();
  a.c.beginPath();
  a.c.rect(618, 90, 51, 73);
  a.c.clip();
  a.box('#2b4c54', 618, 90, 51, 73);
  bakery(a, 613, 98, 54);
  tricycle(a, 658, 160);
  a.c.restore();
  a.box(ink, 615, 87, 57, 3);
  a.box(ink, 615, 87, 3, 80);
  a.box(trim, 640, 90, 2, 73);
  a.box(ink, 669, 88, 3, 79);
  a.box(trim, 612, 162, 63, 4);
  door(a, 580, 'STAFF EXIT', 'KEY NEEDED', '#5c6357', true);
  a.box('#ad8157', 569, 103, 21, 23);
  a.box('#442f31', 570, 114, 20, 3);
  a.text('BAKERY', 569, 107, light);
  a.box(ink, 586, 141, 10, 13);
  a.box('#cc9a59', 587, 144, 7, 8);
  a.box(ink, 590, 147, 1, 3);
  poster(a, 515, 99, 'KEY', '#c4b488');
  wallLamp(a, 155, 46, 58);
  wallLamp(a, 393, 44, 64);
  for (const x of [113, 253, 488, 673]) beam(a, x, 36, 141);
  floor(a, w, '#2c4244', false);
  puddle(a, 585, 190, 56, true);
  reflectedWindow(a, 617, 52, true);
}

function canopy(a, w, dawn) {
  a.box(ink, 0, 0, w, 19);
  a.box(dawn ? '#665b64' : '#2b4d54', 0, 19, w, 5);
  a.box(ink, 0, 24, w, 7);
  for (let x = 0; x < w; x += 29) {
    a.box(teal, x, 8, 2, 9);
    a.box('#3c5760', x + 2, 15, 23, 1);
  }
  for (let x = -30; x < w; x += 88) {
    girder(a, x, 30, x + 27, 46, 3);
    girder(a, x + 27, 46, x + 54, 30, 3);
  }
  a.box(ink, 0, 45, w, 2);
}

function girder(a, x1, y1, x2, y2, thickness) {
  const c = a.c;
  c.fillStyle = '#22313c';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.lineTo(x2, y2 + thickness);
  c.lineTo(x1, y1 + thickness);
  c.fill();
}

function platformBehind(a, w, dawn) {
  sky(a, w, dawn);
  city(a, w, dawn);
  a.box(ink, 0, 145, w, 32);
  for (let x = 0; x < w; x += 17) a.box(teal, x, 149, 2, 19);
  a.box(trim, 0, 153, w, 1);
  a.box('#324b50', 0, 161, w, 2);
  a.box('#151c28', 0, 166, w, 8);
  for (let x = 0; x < w; x += 18) a.box('#3b5059', x, 167, 7, 4);
}

function platformFront(a, w, dawn = false) {
  canopy(a, w, dawn);
  for (const x of [102, 257, 552, 876]) beam(a, x, 29, 145, 9);
  door(a, 55, '< STAFF EXIT', 'CORRIDOR');
  sign(a, 'STA. BRIGIDA', 144, 48, light, '#284a50');
  sign(a, 'PLATFORM 1', 144, 61, '#adc1aa', deep);
  a.box(ink, 688, 104, 120, 64);
  a.box(dawn ? '#8c7977' : '#465a58', 690, 107, 116, 58);
  a.box(dawn ? '#9f837a' : '#575e58', 693, 109, 110, 14);
  a.box(ink, 679, 101, 134, 7);
  a.box(brass, 682, 103, 128, 1);
  for (const x of [682, 805]) beam(a, x, 107, 70, 5);
  bench(a, 752, 154, 67);
  sign(a, 'WAIT UNTIL DAWN', 751, 115, light, deep);
  wallLamp(a, 750, 88, 37);
  wallLamp(a, 270, 42, 29);
  floor(a, w, dawn ? '#4d555a' : pavement);
  a.box(ink, 0, 167, w, 8);
  for (let x = 0; x < w; x += 12) {
    a.box('#ad8859', x, 169, 9, 3);
    a.box(brass, x, 168, 8, 1);
  }
  puddle(a, 751, 190, 100, true);
  puddle(a, 273, 188, 91, true);
  puddle(a, 424, 198, 71);
}

function train(a, w, age, reduced) {
  if (age < 0) return;
  const travel = reduced ? 0 : (1 - Math.min(age / 2.25, 1)) ** 2;
  const opened = Math.max(0, Math.min(1, (age - 2.25) / 0.55));
  const dx = Math.round(travel * (w + 130));
  const { c } = a;
  c.save();
  c.translate(dx, 0);
  a.box(ink, -25, 74, w + 36, 91);
  a.box('#6d8484', -20, 75, w + 25, 82);
  a.box('#b2bdb0', -19, 78, w + 17, 3);
  a.box('#3d6467', -19, 86, w + 17, 4);
  a.box('#b1ae93', -19, 124, w + 17, 3);
  a.box('#9e7556', -19, 131, w + 17, 4);
  a.box('#364a50', -19, 151, w + 17, 7);
  a.box('#a9bab0', -12, 79, 20, 6);
  a.box(ink, -10, 93, 17, 36);
  a.box('#eee0aa', -7, 143, 8, 4);
  const glass = c.createLinearGradient(0, 98, 0, 121);
  glass.addColorStop(0, 'rgba(238,190,139,.27)');
  glass.addColorStop(.55, 'rgba(185,181,171,.08)');
  glass.addColorStop(1, 'rgba(121,151,165,.2)');
  for (let x = 17; x < w; x += 57) {
    if (x < 451 && x + 42 > 388) continue;
    a.box(ink, x, 94, 43, 32);
    a.box('#416268', x + 2, 97, 39, 24);
    a.box('#5d7b79', x + 3, 99, 17, 2);
    a.box('#28454b', x + 4, 111, 36, 9);
    a.box('#344d51', x + 21, 97, 2, 28);
    a.box('#829c92', x, 126, 43, 1);
    a.box(glass, x + 3, 98, 37, 22);
    for (let y = 138; y < 150; y += 3) {
      a.box('#637779', x - 4, y, 54, 1);
      a.box('#859291', x - 4, y + 1, 54, 1);
    }
  }
  for (const x of [171, 676, 895]) a.box('#37484c', x, 76, 4, 82);
  a.box(ink, 389, 90, 62, 75);
  a.box('#67634f', 392, 94, 56, 68);
  a.box('#2a3037', 396, 97, 48, 65);
  a.box('#a9976d', 405, 97, 29, 3);
  a.box('#595449', 401, 143, 36, 17);
  a.box('#ccaa6b', 398, 160, 44, 2);
  const leafWidth = 28 - Math.round(opened * 20);
  for (const x of [392, 448 - leafWidth]) {
    a.box('#789499', x, 95, leafWidth, 65);
    a.box('#a7b2aa', x, 95, 2, 65);
    a.box(ink, x + 4, 101, leafWidth - 7, 29);
    a.box('#557679', x + 6, 103, leafWidth - 10, 24);
    a.box('#5b6665', x, 150, leafWidth, 6);
  }
  sign(a, 'SA DULO', 420, 77, '#f5bb73', ink);
  c.restore();
}

function lampSignal(a, x, y, clock, reduced) {
  const lit = reduced || (clock >= 0 && clock % 0.37 < 0.18);
  a.box(ink, x - 2, y, 8, 58);
  a.box(trim, x, y, 2, 57);
  a.box(ink, x - 12, y - 9, 28, 13);
  if (lit) glow(a, x, y, 18, '255,109,81');
  for (const dx of [-8, 7]) {
    a.box(lit ? '#e47959' : '#67473e', x + dx, y - 6, 6, 6);
    if (lit) a.box('#ffbb8d', x + dx + 1, y - 5, 4, 2);
  }
  a.box(brass, x - 4, y + 20, 14, 4);
}

function rain(a, x, y, width, height, clock, reduced) {
  if (reduced) return;
  const step = Math.floor(clock * 28);
  for (let i = 0; i < width / 5; i++) {
    const drift = Math.floor((step + i * 8) / 6);
    const dx = ((Math.floor(seed(i + 49) * width) - drift - x) % width + width) % width;
    const dy = (Math.floor(seed(i * 17) * height) + step * (1 + i % 2)) % height;
    a.box(i % 4 ? 'rgba(135,190,190,0.24)' : 'rgba(165,205,197,0.37)', x + dx, y + dy, 1, 3 + i % 5);
  }
  // Staggered impacts break up the strips of reflected sky on the platform.
  for (let i = 0; i < Math.ceil(width / 46); i++) {
    const phase = (clock * 0.8 + seed(i + 16)) % 1;
    if (phase > 0.4) continue;
    const cx = x + seed(i + 97) * width;
    const cy = 186 + seed(i + 32) * 24;
    const radius = 1 + phase * 13;
    a.box('rgba(181,195,192,.4)', cx - radius, cy, 2, 1);
    a.box('rgba(181,195,192,.4)', cx + radius, cy, 2, 1);
  }
}

function escapeStreet(a, w) {
  sky(a, w);
  city(a, w);
  for (const [x, size] of [[93, 1.3], [149, .78], [412, 1.4], [560, 1]]) palm(a, x, 155, size);
  for (let i = 0; i < 3; i++) {
    a.c.strokeStyle = '#283540';
    a.c.lineWidth = 1;
    a.c.beginPath();
    a.c.moveTo(0, 23 + i * 3);
    a.c.quadraticCurveTo(170, 73 + i * 2, 325, 36 + i * 3);
    a.c.quadraticCurveTo(505, 68 + i * 2, w, 16 + i * 3);
    a.c.stroke();
  }
  bakery(a, 251, 72, 138);
  for (const x of [58, 480, 620]) {
    a.box(ink, x, 80, 5, 96);
    a.box(trim, x + 1, 80, 1, 93);
    a.box(ink, x - 23, 79, 27, 3);
    wallLamp(a, x - 23, 80, 12);
  }
  a.box('#1a3440', 0, 153, w, 24);
  a.box('#547078', 0, 176, w, 1);
  floor(a, w);
  puddle(a, 324, 189, 127, true);
  puddle(a, 164, 199, 78);
  reflectedWindow(a, 266, 107, true);
  sign(a, 'MAIN ROAD >', 518, 111, light);
}

function palm(a, x, y, scale) {
  const c = a.c;
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = '#283f41';
  c.beginPath();
  c.moveTo(-3, 0);
  c.quadraticCurveTo(5, -22, 2, -51);
  c.lineTo(4, -51);
  c.quadraticCurveTo(8, -25, 2, 0);
  c.fill();
  for (let i = 0; i < 8; i++) {
    const tip = (i % 2 ? 1 : -1) * (11 + (i % 4) * 5);
    const end = -57 + (i % 3) * 9;
    c.fillStyle = i % 3 ? '#304d4c' : '#415a55';
    c.beginPath();
    c.moveTo(3, -50);
    c.quadraticCurveTo(tip * .72, end - 18, tip, end);
    c.quadraticCurveTo(tip * .58, end - 8, 3, -49);
    c.fill();
  }
  c.restore();
}

function angkasBike(a, x, y, { moving = false, withPassenger = false, clock = 0, reduced = false } = {}) {
  const bx = Math.round(x);
  const bounce = moving && !reduced ? Math.round(Math.sin(clock * 24) * 0.8) : 0;
  const by = y + bounce;
  // Ground shadow
  a.box('rgba(10, 20, 25, 0.65)', bx - 28, y - 1, 58, 4);
  // Headlight beam shining right down the wet road
  glow(a, bx + 44, by - 16, 36, '255,228,162');
  a.box('rgba(255, 232, 172, 0.14)', bx + 24, by - 25, 42, 18);
  // Wheels
  for (const wx of [bx - 18, bx + 18]) {
    a.box(ink, wx - 7, y - 14, 14, 14);
    a.box('#354852', wx - 5, y - 12, 10, 10);
    a.box('#92a5ab', wx - 2, y - 9, 4, 4);
    if (moving && !reduced) {
      const spin = Math.floor(clock * 18) % 2;
      a.box('#c7d6d9', wx - 4 + spin * 6, y - 8, 2, 2);
    }
  }
  // Scooter frame & Angkas cyan body panels
  a.box(ink, bx - 22, by - 25, 44, 14);
  a.box('#20333c', bx - 20, by - 23, 38, 10);
  a.box('#26b4d4', bx - 16, by - 22, 18, 6);
  a.box('#26b4d4', bx + 8, by - 24, 12, 9);
  a.box('#7ee3f7', bx + 10, by - 23, 7, 2);
  // Seat & handlebars
  a.box('#18242b', bx - 18, by - 28, 24, 5);
  a.box(ink, bx + 11, by - 35, 6, 12);
  a.box('#6d838a', bx + 13, by - 36, 6, 3);
  // Headlight & red taillight
  a.box('#fff2c4', bx + 21, by - 24, 4, 5);
  a.box('#e3594b', bx - 23, by - 23, 3, 4);
  if (moving && !reduced) {
    a.box('rgba(227, 89, 75, 0.35)', bx - 36, by - 22, 12, 2);
  }
  const riding = { pose: 'seated', reach: 1, helmet: true, reduced };
  drawFigure(a, bx + 3, by - 12, 'rider', riding);
  if (withPassenger) drawFigure(a, bx - 11, by - 12, 'traveler', riding);
}
function unknownInterior(a, w, clock, reduced) {
  a.box('#526b67', 0, 0, w, 177);
  a.box('#2c444b', 0, 0, w, 46);
  a.box('#69857e', 0, 46, w, 4);
  a.box('#3d5055', 0, 129, w, 43);
  a.box('#aca482', 0, 132, w, 3);
  for (let x = 60; x < w; x += 180) {
    wallLamp(a, x, 26, 62);
    a.box('#33434b', x - 72, 47, 146, 3);
    a.box('#bac3ad', x - 70, 47, 142, 1);
    for (const dx of [-49, -17, 18, 51]) {
      a.box('#948977', x + dx, 50, 2, 7);
      a.c.strokeStyle = '#c2bba5';
      a.c.lineWidth = 1.5;
      a.c.beginPath();
      a.c.moveTo(x + dx + 1, 56);
      a.c.lineTo(x + dx - 3, 62);
      a.c.lineTo(x + dx + 5, 62);
      a.c.closePath();
      a.c.stroke();
    }
    a.box(ink, x - 58, 64, 119, 65);
    a.box('#5c7778', x - 55, 67, 113, 59);
    const { c } = a;
    c.save();
    c.beginPath();
    c.rect(x - 54, 69, 112, 55);
    c.clip();
    a.box('#2b3e4e', x - 55, 66, 115, 60);
    const offset = reduced ? 0 : Math.round(Math.max(0, Math.min(clock - 0.45, 3)) * 15);
    const house = x + 29 - offset;
    if (x === 240) {
      a.box('#324b51', house - 35, 95, 72, 32);
      a.box('#a18668', house - 24, 87, 48, 35);
      a.box('#765950', house - 31, 83, 60, 5);
      a.box('#d3a76e', house + 3, 93, 13, 16);
      a.box('#e5bf81', house + 5, 94, 9, 14);
      a.box('#2e665e', house - 27, 113, 57, 13);
      for (let gate = -27; gate < 29; gate += 5) a.box('#7e9175', house + gate, 113, 1, 12);
      if (clock > 1.15 || reduced) {
        a.box('#573b37', house - 9, 105, 6, 5);
        a.box('#c19171', house - 8, 109, 5, 4);
        a.box('#b7794e', house - 9, 113, 7, 5);
        a.box('#533c3e', house - 8, 118, 2, 5);
        a.box('#533c3e', house - 4, 118, 2, 5);
      }
    } else {
      a.box('#263d47', house - 45, 93, 68, 35);
      a.box('#344b51', house + 27, 84, 48, 43);
      a.box('#8d8267', house - 20, 101, 6, 9);
    }
    c.restore();
    a.box(ink, x + 3, 68, 3, 57);
    a.box('#657f80', x - 52, 70, 46, 1);
  }
  const x = w / 2 + 28;
  a.box(ink, x - 30, 56, 60, 121);
  a.box('#314448', x - 27, 61, 54, 113);
  a.box('#a1a89b', x - 18, 67, 36, 80);
  a.box('#b28359', x - 13, 74, 26, 66);
  const closure = reduced ? 1 : Math.min(clock / 0.46, 1);
  for (const leaf of [-1, 1]) {
    const doorX = x + leaf * Math.round(28 - closure * 13) - 15;
    a.box('#778d83', doorX, 64, 30, 110);
    a.box('#a3aaa0', doorX + 1, 65, 2, 109);
    a.box(ink, doorX + 4, 73, 23, 51);
    a.box('#456970', doorX + 6, 75, 19, 46);
    a.box('#6b8d87', doorX + 6, 76, 7, 44);
  }
  sign(a, 'UUWI KA NA', x, 44, '#e8b876');
  floor(a, w, '#3d5155', false);
}

function unknownAuraAndSpirit(a, camera, viewWidth, frame) {
  const { c } = a;
  const beat = frame.dialogueIndex ?? -1;
  const reduced = frame.reduced;
  const intensity = beat >= 2 ? 1 : beat === 1 ? 0.82 : 0.62;
  // Slow voltage sag in the empty carriage.
  const dimming = reduced ? .08 : .08 + Math.sin(frame.clock * 1.8) * .055;
  a.box(`rgba(8,16,32,${dimming})`, camera, 0, viewWidth, 220);
  // Rising heavy aura wisps from the carriage floor
  for (let i = 0; i < 14; i++) {
    const phase = reduced ? (i * 0.19) % 1 : ((frame.clock * (0.28 + (i % 3) * 0.08) + i * 0.23) % 1);
    const wx = camera + Math.round(((i * 53 + 29) % Math.max(viewWidth, 1)));
    const wy = Math.round(182 - phase * 115);
    const alpha = Math.sin(phase * Math.PI) * 0.34 * intensity;
    const h = 8 + (i % 4) * 5;
    a.box(`rgba(130, 196, 188, ${alpha.toFixed(3)})`, wx, wy, 2 + (i % 2), h);
    a.box(`rgba(10, 22, 28, ${(alpha * 1.15).toFixed(3)})`, wx + 3, wy + 4, 4, h + 4);
  }
  // Luring spirit silhouette hovering down the empty aisle (beats 1 & 2)
  if (beat >= 1) {
    const heldTime = Math.floor(frame.clock * 10) / 10;
    const drift = reduced ? 0 : Math.round(Math.sin(heldTime * 2.2) * 4);
    const closer = beat >= 2 ? (reduced ? 18 : Math.round(Math.min(1, (frame.dialogueAge ?? 0) / 1.4) * 20)) : 0;
    const sx = Math.round(frame.x + 84 - closer);
    const sy = 152 + drift;
    const pulse = reduced ? 0.42 : 0.3 + 0.18 * Math.sin(frame.clock * 3.1);
    glow(a, sx, sy - 24, 44, '142,216,204');
    c.save();
    c.globalAlpha = pulse;
    drawSpirit(c, sx, sy, reduced ? 0 : Math.round(Math.sin(heldTime * 1.8) * 2));
    // Whisper waves reaching toward the player on beat 2
    if (beat >= 2 && !reduced) {
      for (let wIdx = 0; wIdx < 3; wIdx++) {
        const wave = ((frame.clock * 1.4 + wIdx * 0.33) % 1);
        const wx = Math.round(sx - 14 - wave * 48);
        const wy = sy - 36 + Math.round(Math.sin(wave * 6 + wIdx) * 4);
        a.box('rgba(206, 242, 234, 0.55)', wx, wy, 10, 1);
      }
    }
    c.restore();
  }
  // Heavy pressing vignette around the carriage edges
  const cx = camera + viewWidth / 2;
  const vig = c.createRadialGradient(cx, 122, viewWidth * 0.18, cx, 122, viewWidth * 0.58);
  vig.addColorStop(0, 'rgba(6, 12, 16, 0)');
  vig.addColorStop(1, `rgba(5, 11, 15, ${(0.58 * intensity).toFixed(2)})`);
  a.box(vig, camera, 0, viewWidth, 220);
}

function unknownStationFlash(a, camera, viewWidth, frame) {
  const { c } = a;
  const center = Math.round(frame.x);
  // Pale morning concourse at Sta. Brigida
  roof(a, frame.width, 32);
  wall(a, frame.width, 34, '#4c5e63');
  // Morning window with pale dawn light
  const winX = center - 120;
  a.box(ink, winX - 4, 62, 136, 58);
  a.box('#78878a', winX - 2, 64, 132, 54);
  a.box('#8d99a3', winX, 66, 128, 22);
  a.box('#c7b0a1', winX, 88, 128, 28);
  a.box(ink, winX + 62, 66, 4, 50);
  a.box(ink, winX, 90, 128, 3);
  sign(a, 'STA. BRIGIDA', center + 48, 56, light, '#2d444b');
  sign(a, '05:42 AM', center + 48, 74, '#f5c382', '#1d2d33');
  // Bench where the player is found motionless
  bench(a, center - 12, 155, 86);
  wallLamp(a, center - 12, 86, 54);
  floor(a, frame.width, '#3a4c52', false);
  // Slumped, motionless player on the bench
  player(a, { facing: 1, pose: 'fallen', collapse: 1 }, center - 24, platformY - 4);
  // Glowing phone on the bench beside their hand (undelivered message to Ma)
  const phoneX = center + 8;
  const phoneY = 149;
  glow(a, phoneX + 4, phoneY + 2, 22, '163,218,198');
  a.box(ink, phoneX, phoneY, 10, 6);
  a.box('#a8dec9', phoneX + 1, phoneY + 1, 8, 4);
  a.box('#ffffff', phoneX + 2, phoneY + 2, 4, 1);
  // Morning station staff standing back in quiet shock
  const staffX = center + 68;
  person(a, staffX, platformY, 'worker', {
    facing: -1,
    moving: false,
    walk: 0,
    clock: frame.clock,
    reduced: frame.reduced,
    shocked: true,
  });
  a.box(ink, staffX - 4, 108, 9, 15);
  a.box('#243330', staffX - 3, 109, 7, 13);
  a.box('#f5c382', staffX, 111, 2, 6);
  a.box('#f5c382', staffX, 119, 2, 2);
  // Brief flash-cut white fade on entry
  if (!frame.reduced && frame.dialogueIndex === 4 && (frame.dialogueAge ?? 1) < 0.32) {
    const flashAlpha = (1 - (frame.dialogueAge ?? 0) / 0.32) * 0.85;
    c.save();
    c.fillStyle = `rgba(232, 242, 236, ${flashAlpha.toFixed(3)})`;
    c.fillRect(camera, 0, viewWidth, 220);
    c.restore();
  }
}

function person(a, x, y, style, options = {}) {
  drawFigure(a, x, y, style, typeof options === 'number' ? { reach: Number(options < 0) } : options);
}

function player(a, frame, x, y = platformY) {
  drawFigure(a, x, y, 'traveler', frame);
}
function rescuePlatform(a, w, dawn) {
  platformBehind(a, w, dawn);
  platformFront(a, w, dawn);
  a.box(ink, 274, 101, 116, 6);
  a.box(dawn ? '#97786e' : '#52605b', 279, 107, 106, 60);
  a.box(dawn ? '#7a6569' : '#3e5253', 282, 110, 100, 33);
  a.box(dawn ? '#a78776' : trim, 282, 111, 100, 1);
  for (const x of [274, 387]) beam(a, x, 106, 71, 6);
  bench(a, 331, 153, 78);
  sign(a, 'FIRST TRAIN', 332, 116, light);
  wallLamp(a, 330, 87, 38);
  puddle(a, 334, 189, 107, true);
}

const cacheByCanvas = new WeakMap();

function makeLayer(canvas, width, paint) {
  const layer = canvas.ownerDocument.createElement('canvas');
  layer.width = width;
  layer.height = 220;
  paint(art(layer.getContext('2d')));
  return layer;
}

function getLayers(canvas, frame) {
  let cache = cacheByCanvas.get(canvas);
  if (!cache) {
    cache = new Map();
    cacheByCanvas.set(canvas, cache);
  }
  const scene = frame.sceneId === 'carriage' ? 'platform' : frame.sceneId;
  const key = scene === 'office' ? scene + ':' + frame.hasKey : scene;
  if (cache.has(key)) return cache.get(key);
  const w = frame.width;
  const layer = paint => makeLayer(canvas, w, paint);
  let layers;
  switch (scene) {
    case 'arrival':
      layers = [layer(a => concourse(a, w))];
      break;
    case 'office':
      layers = [layer(a => office(a, w, frame.hasKey))];
      break;
    case 'staff_exit':
      layers = [layer(a => corridor(a, w))];
      break;
    case 'platform':
      layers = [
        layer(a => {
          sky(a, w);
          city(a, w);
        }),
        layer(a => platformFront(a, w)),
      ];
      // Defocus only the distant skyline. Generate this plate once per scene.
      layers.push(layer(a => {
        a.c.filter = 'blur(1.4px)';
        a.c.drawImage(layers[0], 0, 0);
      }));
      break;
    case 'ending_escape':
      layers = [layer(a => escapeStreet(a, w))];
      break;
    case 'ending_rescue':
      layers = [layer(a => rescuePlatform(a, w, false)), layer(a => rescuePlatform(a, w, true))];
      break;
    default:
      return [];
  }
  cache.set(key, layers);
  return layers;
}

// Blend the last contact pose into standing after a scripted approach ends.
function approachWeight(age, duration, reduced) {
  return reduced ? 0 : Math.max(0, Math.min(1, age / .09, 1 - (age - duration) / .14));
}

function drawIntro(a, w, frame) {
  const page = frame.introPage ?? 0;
  const age = frame.reduced ? 2.2 : frame.time;
  if (page < 2) {
    roof(a, w, 24);
    wall(a, w, 29, '#263e44');
    floor(a, w, '#24363c', false);
    window(a, 46, 48, 128, 72, w);
    reflectedWindow(a, 47, 125);
    // Dim unoccupied cubicle desks in the background
    for (const dx of [24, 108]) {
      a.box(ink, dx, 146, 62, 31);
      a.box('#293c42', dx + 2, 148, 58, 4);
      a.box('#1c2c32', dx + 4, 152, 54, 24);
      a.box(ink, dx + 18, 129, 22, 17);
      a.box('#1a2a31', dx + 20, 131, 18, 12);
    }
    // Overhead lamp over the player's overtime desk
    wallLamp(a, 248, 34, 42);
    // Wall clock showing how late it has gotten
    sign(a, page === 0 ? '11:48 PM' : '11:57 PM', 352, 52, page === 0 ? light : '#ff9f6e');
    door(a, 444, 'EXIT', '', teal, false);
    // Player's desk, stacked papers, cold mug, and glowing monitor
    const deskX = 216;
    a.box(ink, deskX, 145, 76, 32);
    a.box('#6b533e', deskX + 2, 147, 72, 5);
    a.box('#3e3229', deskX + 4, 152, 68, 24);
    // Paper stack & mug
    a.box('#d8cfb8', deskX + 6, 139, 13, 6);
    a.box('#a39b86', deskX + 6, 141, 13, 1);
    a.box('#b78655', deskX + 22, 140, 5, 5);
    // Monitor
    a.box(ink, deskX + 44, 123, 26, 20);
    a.box(page === 0 ? '#79b8a8' : '#2a4146', deskX + 46, 125, 22, 14);
    if (page === 0) {
      glow(a, deskX + 56, 132, 42, '135,214,195');
      const blinkLine = frame.reduced || Math.floor(frame.clock * 4) % 2 === 0;
      a.box('#d9f5ea', deskX + 49, 128, 13, 1);
      a.box('#b2e0d2', deskX + 49, 131, 16, 1);
      if (blinkLine) a.box('#fff2c9', deskX + 49, 134, 9, 1);
    }
    a.box(ink, deskX + 54, 143, 6, 3);
    // Office chair
    a.box(ink, 205, 148, 22, 29);
    a.box('#35484f', 207, 150, 18, 12);
    if (page === 0) {
      player(a, {
        ...frame,
        sceneId: 'intro',
        facing: 1,
        pose: 'seated',
        poseAge: 1,
        moving: false,
        walk: 0,
        time: 1,
      }, 220, platformY);
    } else {
      const rushX = frame.reduced ? 336 : Math.min(392, 238 + age * 78);
      const moving = !frame.reduced && rushX < 392;
      player(a, {
        ...frame,
        sceneId: 'intro',
        facing: 1,
        pose: 'idle',
        poseAge: 1,
        moving,
        walk: rushX - 238,
        gaitWeight: approachWeight(age, (392 - 238) / 78, frame.reduced),
        time: 1,
      }, rushX, platformY);
    }
    return;
  }

  // Beat 2: Hurrying through the rain to Sta. Brigida station
  sky(a, w, false);
  city(a, w, false);
  floor(a, w, pavement, true);
  puddle(a, 142, 190, 88, true);
  puddle(a, 326, 194, 98, true);
  for (const lx of [104, 266]) {
    a.box(ink, lx - 2, 66, 5, 111);
    a.box(trim, lx - 1, 66, 2, 108);
    wallLamp(a, lx, 62, 20);
  }
  // Sta. Brigida station entrance ahead on the right
  a.box(ink, 368, 52, 144, 125);
  a.box('#284349', 372, 56, 136, 121);
  a.box('#182a31', 392, 92, 96, 85);
  glow(a, 440, 130, 68, '255,192,108');
  a.box('#d8a66a', 402, 100, 76, 77);
  a.box('#4e645e', 406, 104, 68, 73);
  a.box('#1e3136', 414, 112, 52, 65);
  sign(a, 'STA. BRIGIDA', 440, 64, light);
  sign(a, '12:09', 440, 84, '#f5c382');
  const runX = frame.reduced ? 314 : Math.min(378, 74 + age * 98);
  const running = !frame.reduced && runX < 378;
  player(a, {
    ...frame,
    sceneId: 'intro',
    facing: 1,
    pose: 'idle',
    poseAge: 1,
    moving: running,
    walk: runX - 74,
    gaitWeight: approachWeight(age, (378 - 74) / 98, frame.reduced),
    time: 1,
  }, runX, platformY);
  rain(a, 0, 0, w, 175, frame.clock, frame.reduced);
}

/** Paints the world and character without reading input, changing state, or advancing time. */
export function drawWorld(canvas, frame) {
  const context = canvas.getContext('2d');
  context.imageSmoothingEnabled = false;
  context.clearRect(0, 0, canvas.width, canvas.height);
  const a = art(context);
  if (frame.sceneId === 'intro') {
    drawIntro(a, canvas.width, frame);
    return;
  }
  const camera = Math.round(frame.camera);
  const [back, front, distantFocus] = getLayers(canvas, frame);
  const platform = frame.sceneId === 'platform' || frame.sceneId === 'carriage';
  const offset = platform && !frame.reduced ? Math.floor(camera * 0.23) : 0;
  const age = frame.reduced ? 6 : frame.time;
  context.save();
  context.translate(-camera, 0);
  if (back) context.drawImage(back, offset, 0);
  if (platform) {
    if (distantFocus && !frame.reduced) {
      context.globalAlpha = .72 * (1 - Math.exp(-age / 3));
      context.drawImage(distantFocus, offset, 0);
      context.globalAlpha = 1;
    }
    a.box(ink, 0, 145, frame.width, 31);
    for (let x = 0; x < frame.width; x += 18) a.box('#3b5059', x, 151, 7, 14);
    a.box(trim, 0, 153, frame.width, 1);
    a.box('#324b50', 0, 164, frame.width, 2);
    train(a, frame.width, frame.sceneId === 'carriage' ? Math.max(2.8, frame.train) : frame.train, frame.reduced);
    context.drawImage(front, 0, 0);
    if (frame.train >= 2.5 && frame.train < 3.5 && !frame.reduced) {
      context.globalAlpha = 1 - Math.abs(3 - frame.train) * 2;
      glow(a, 420, 157, 57, '255,184,97');
      context.globalAlpha = 1;
    }
    rain(a, camera, 31, canvas.width, 143, frame.clock, frame.reduced);
  } else if (frame.sceneId === 'staff_exit') {
    lampSignal(a, 609, 76, frame.time - 0.6, frame.reduced);
  } else if (frame.sceneId === 'ending_escape') {
    const beat = frame.dialogueIndex ?? -1;
    const ridingHome = beat >= 5 || frame.endingDone;
    const bakerTravel = Math.min(age * 28, 28);
    const bakerX = 389 - bakerTravel;
    person(a, bakerX, platformY, 'baker', {
      facing: -1,
      moving: !frame.reduced && bakerTravel < 28,
      walk: bakerTravel,
      gaitWeight: approachWeight(age, 1, frame.reduced),
      clock: frame.clock,
      reduced: frame.reduced,
      reach: beat === 2 ? 1 : 0,
    });
    if (beat === 2) a.box('#edbb7b', bakerX - 16, 142, 7, 4);
    lampSignal(a, 582, 115, frame.clock, frame.reduced);
    if (beat === 3 || beat === 4) {
      const pullIn = beat === 4 || frame.reduced ? 1 : Math.min(1, (frame.dialogueAge ?? 0) / 1.1);
      const eased = 1 - (1 - pullIn) ** 3;
      const bikeX = 152 + Math.round(eased * 238);
      angkasBike(a, bikeX, platformY, {
        moving: !frame.reduced && pullIn < 1,
        withPassenger: false,
        clock: frame.clock,
        reduced: frame.reduced,
      });
    } else if (ridingHome) {
      const rideAge = frame.endingDone ? 3 : (frame.dialogueAge ?? 0);
      const progress = frame.reduced ? 0.55 : Math.min(1, rideAge / 1.8);
      const bikeX = 390 + Math.round((progress ** 2) * 320);
      angkasBike(a, bikeX, platformY, {
        moving: !frame.reduced && progress < 1,
        withPassenger: true,
        clock: frame.clock,
        reduced: frame.reduced,
      });
    }
    if (!ridingHome) {
      player(a, beat === 2 ? { ...frame, reach: 1 } : frame, frame.x);
    }
    rain(a, camera, 6, canvas.width, 163, frame.clock, frame.reduced);
    context.restore();
    return;
  } else if (frame.sceneId === 'ending_unknown') {
    if ((frame.dialogueIndex ?? -1) >= 4 || frame.endingDone) {
      unknownStationFlash(a, camera, canvas.width, frame);
      context.restore();
      return;
    }
    unknownInterior(a, frame.width, age, frame.reduced);
    if (frame.dialogueIndex === 3) {
      const progress = frame.reduced ? 1 : Math.min(1, (frame.dialogueAge ?? 0) / 0.9);
      const collapse = progress * progress * (3 - 2 * progress);
      player(a, { ...frame, pose: 'fallen', collapse }, frame.x);
    } else {
      player(a, frame, frame.x);
    }
    unknownAuraAndSpirit(a, camera, canvas.width, frame);
    context.restore();
    return;
  } else if (frame.sceneId === 'ending_rescue') {
    const daylight = Math.max(0, Math.min(1, (age - 0.15) / 2.4));
    context.globalAlpha = daylight;
    context.drawImage(front, 0, 0);
    context.globalAlpha = 1;
    if (daylight > 0.28) {
      const approach = Math.min(age, 2.2);
      const beat = frame.dialogueIndex ?? -1;
      const shocked = beat === 3 || beat === 4;
      const relieved = beat === 5;
      const writingLog = beat === 6;
      const offeringCoffee = beat >= 7 || frame.endingDone;
      const rawHandoff = offeringCoffee ? (frame.reduced || frame.endingDone ? 1 : Math.min(1, (frame.dialogueAge ?? 0) / 0.85)) : 0;
      const handoff = 1 - (1 - rawHandoff) ** 3;
      const worker = 236 + Math.round(approach * 22) + Math.round(handoff * 10);
      const walkingIn = !frame.reduced && approach < 2.2;
      const reach = offeringCoffee ? handoff : writingLog ? 0.65 : 0;
      person(a, worker, platformY, 'worker', {
        facing: 1,
        moving: walkingIn,
        walk: worker - 236,
        gaitWeight: approachWeight(age, 2.2, frame.reduced),
        clock: frame.clock,
        reduced: frame.reduced,
        reach,
        shocked,
        relieved,
      });
      if (shocked) {
        const pop = frame.reduced ? 0 : Math.round(Math.sin(Math.min(1, (frame.dialogueAge ?? 0) * 6) * Math.PI) * 3);
        a.box(ink, worker - 4, 108 - pop, 9, 15);
        a.box('#243330', worker - 3, 109 - pop, 7, 13);
        a.box('#f5c382', worker, 111 - pop, 2, 6);
        a.box('#f5c382', worker, 119 - pop, 2, 2);
      } else if (relieved && !frame.reduced) {
        const drift = Math.round((frame.clock * 8) % 7);
        a.box('rgba(245, 224, 192, 0.58)', worker + 9 + drift, 132 - Math.round(drift / 2), 4, 2);
        a.box('rgba(245, 224, 192, 0.36)', worker + 14 + drift, 130 - Math.round(drift / 2), 3, 2);
      } else if (writingLog) {
        a.box('#493e32', worker + 13, 141, 10, 10);
        a.box('#f1d2a4', worker + 15, 142, 7, 7);
        a.box('#a38a60', worker + 16, 145, 5, 1);
        a.box('#a38a60', worker + 16, 147, 4, 1);
      } else if (offeringCoffee) {
        const cupX = worker + 10 + Math.round(handoff * 11);
        const cupY = 143 - Math.round(handoff * 3);
        glow(a, cupX + 3, cupY + 4, 18, '255,205,135');
        a.box(ink, cupX - 1, cupY - 1, 9, 11);
        a.box('#efe5d6', cupX, cupY, 7, 9);
        a.box('#9b6440', cupX, cupY + 3, 7, 3);
        a.box('#d8c7af', cupX - 1, cupY, 9, 2);
        if (!frame.reduced) {
          const wisp = Math.floor(frame.clock * 4) % 3;
          a.box('rgba(255, 240, 214, 0.7)', cupX + 2 + (wisp === 1 ? 1 : 0), cupY - 4 - wisp, 1, 3);
          a.box('rgba(255, 240, 214, 0.52)', cupX + 5 - (wisp === 2 ? 1 : 0), cupY - 6 - ((wisp + 1) % 3), 1, 3);
        }
      }
    }
  }
  const playerFrame = frame.sceneId === 'ending_rescue' && ((frame.dialogueIndex ?? -1) >= 1 || frame.endingDone)
    ? {
        ...frame,
        facing: -1,
        pose: ((frame.dialogueIndex ?? -1) >= 7 || frame.endingDone) ? 'interact' : 'idle',
      }
    : frame;
  player(a, playerFrame, frame.x);
  context.restore();
}

// Composite a native-pixel scene onto a denser screen grid. Camera travel can
// move by half a source pixel while held sprite cels retain their hard edges.
export function createSceneCamera(canvas) {
  const plate = canvas.ownerDocument.createElement('canvas');
  plate.height = 220;
  const context = canvas.getContext('2d');
  let origin = 0;
  let zoom = 1;
  let left = 0;
  return {
    draw(frame, width) {
      if (plate.width !== width) plate.width = width;
      if (canvas.width !== width * 2) canvas.width = width * 2;
      if (canvas.height !== plate.height * 2) canvas.height = plate.height * 2;
      drawWorld(plate, frame);
      drawAtmosphere(plate.getContext('2d'), frame, width, plate.height);

      const t = frame.time;
      const settle = frame.reduced ? 0 : 1 - Math.exp(-t / 3.8);
      zoom = frame.reduced ? 1 : 1.012 + .035 * settle;
      origin = Math.round(frame.camera ?? 0);
      const fraction = frame.reduced ? 0 : (frame.camera ?? 0) - origin;
      const focalX = Math.max(width * .25, Math.min(width * .75, (frame.x ?? width / 2) - origin));
      left = focalX * (1 - zoom) - fraction * zoom + settle * Math.sin(t * .42) * 1.4;
      const top = 138 * (1 - zoom) + settle * Math.sin(t * .31) * .75;
      context.imageSmoothingEnabled = false;
      context.globalCompositeOperation = 'copy';
      context.drawImage(plate, left * 2, top * 2, width * zoom * 2, plate.height * zoom * 2);
    },
    screenPercent(worldX) {
      return ((worldX - origin) * zoom + left) * 100 / plate.width;
    },
  };
}
