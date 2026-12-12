const ink = '#182530';
export const STEP_LENGTH = 36;
const palettes = {
  traveler: { coat: '#407b7b', lit: '#80b8a4', seam: '#294953', trousers: '#494459', skin: '#e6a77d' },
  baker: { coat: '#ecd9b2', lit: '#fff0cc', seam: '#ab947d', trousers: '#59505b', skin: '#c58b65' },
  worker: { coat: '#475881', lit: '#8394b3', seam: '#333b59', trousers: '#3a4059', skin: '#ba7958' },
  rider: { coat: '#bc6046', lit: '#ec9d66', seam: '#793e39', trousers: '#364355', skin: '#ce9066' },
};

// These stepped profiles are painted at the canvas resolution. Each row uses
// transparent space, hair, hair shine, skin shadow, skin, light and facial ink.
const profilePixels = {
  traveler: [
    '    hh  h      ', '   hhHhhhhhh   ', ' hhhHHHhhhhhh  ',
    '  hhhhhHHhhhhh ', ' hhhhhhhhhhh hh', 'hhhhhhhsShSS   ',
    ' hhhshsSSSii   ', ' hhhSSsSSSLS   ', '  hhssSSSSSLL  ',
    '   hhssSSSSS   ', '   hhsSSSSis   ', '    ssSSSSS    ',
    '     sSSSs     ', '     ssS       ',
  ],
  baker: [
    '               ', '   hhhhhhh     ', '  hhHHHHhhh    ',
    ' hhhHHHhhSSs   ', 'hhhhhHhsSSSS   ', 'hhhhhhsSSiiS   ',
    ' hhhhsSSSShSS  ', '  hhssSSSSSLL  ', '   hsSSSSSSSS  ',
    '    sSsSSiSS   ', '    sssSSSS    ', '     ssSSs     ',
    '     ssSS      ', '     ssSS      ',
  ],
  worker: [
    '               ', '    hhhhh      ', '   hhhhhhhh    ',
    '  hhhHHhhSSS   ', '  hhhhhsSSSss  ', '  hhhhsSSSiiS  ',
    '  hhsSHSSSShS  ', '   hsSHSSSSSLL ', '   hhssSSSSSS  ',
    '   hhshhSSiis  ', '    shhhhSSS   ', '     shhhss    ',
    '     ssss      ', '     sSSS      ',
  ],
};
const profileColors = {
  traveler: ['#272336','#695268','#ae715f','#e6a77d','#ffd2a0','#45323c'],
  baker: ['#483239','#967574','#966149','#cf946d','#f1c295','#53373a'],
  worker: ['#343444','#9d9190','#895740','#c28865','#e6b189','#413539'],
};
const profiles = {};
for (const [role, rows] of Object.entries(profilePixels)) {
  const colors = profileColors[role];
  profiles[role] = rows.flatMap((row, y) => Array.from(row.matchAll(/([^ ])\1*/g), match => ({
    x: match.index - 6, y: y - 15, width: match[0].length,
    color: colors['hHsSLi'.indexOf(match[1])],
  })));
}

// Sample the polygon at pixel centers. Canvas path antialiasing would leave
// translucent edge pixels on the coat, boots and sleeves at each new angle.
function pixelShape(c, color, points) {
  const m = c.getTransform();
  const vertices = [];
  let top = Infinity, bottom = -Infinity;
  for (let i = 0; i < points.length; i += 2) {
    const x = points[i], y = points[i + 1];
    const px = m.a * x + m.c * y + m.e;
    const py = m.b * x + m.d * y + m.f;
    vertices.push([px, py]);
    top = Math.min(top, py);
    bottom = Math.max(bottom, py);
  }
  c.save();
  c.resetTransform();
  c.fillStyle = color;
  const cuts = [];
  for (let row = Math.ceil(top - .5); row < bottom - .5; row++) {
    const y = row + .5;
    cuts.length = 0;
    for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
      const [x1, y1] = vertices[j], [x2, y2] = vertices[i];
      if ((y1 > y) !== (y2 > y)) cuts.push(x1 + (x2 - x1) * (y - y1) / (y2 - y1));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length; i += 2) {
      const left = Math.ceil(cuts[i] - .5);
      c.fillRect(left, row, Math.ceil(cuts[i + 1] - .5) - left, 1);
    }
  }
  c.restore();
}

// A tapered limb segment keeps the sleeve and trouser contours joined as joints flex.
function segment(c, color, x, y, endX, endY, width, endWidth) {
  const length = Math.hypot(endX - x, endY - y) || 1;
  const nx = (y - endY) / length;
  const ny = (endX - x) / length;
  pixelShape(c, color, [x + nx*width,y + ny*width, endX + nx*endWidth,endY + ny*endWidth,
    endX - nx*endWidth,endY - ny*endWidth, x - nx*width,y - ny*width]);
}

function leg(c, hip, foot, ankle, near, colors, roll) {
  // Rock the shoe around the grounded end of the sole and attach the shin
  // to the rotated ankle so neither heel nor toe sinks through the floor.
  const pivot = roll > 0 ? 6 : -3;
  const cos = Math.cos(roll), sin = Math.sin(roll);
  foot += pivot * (1 - cos) + 3 * sin;
  ankle += 3 * (1 - cos) - pivot * sin;
  const hipX = near ? 1 : -2;
  const dx = foot - hipX, dy = ankle - hip;
  const span = Math.max(1, Math.hypot(dx, dy));
  const bend = Math.sqrt(Math.max(0, 13 * 13 - span * span / 4));
  const kneeX = (hipX + foot) / 2 + dy / span * bend;
  const kneeY = (hip + ankle) / 2 - dx / span * bend;
  const cloth = near ? colors.trousers : '#263741';
  segment(c, cloth, hipX, hip - 1, kneeX, kneeY + 1, 3.5, 2.7);
  segment(c, cloth, kneeX, kneeY, foot, ankle, 2.7, 1.9);
  segment(c, near ? '#64727a' : '#34444e', kneeX + 1, kneeY, foot + 1, ankle - 1, .65, .45);
  c.save();
  c.translate(foot, ankle);
  c.rotate(roll);
  pixelShape(c, ink, [-2,-1,2,-1,3,0,6,1,6,3,-3,3]);
  pixelShape(c, near ? '#be9e81' : '#82786e', [-3,2,6,1,6,3,-3,3]);
  c.restore();
}

function paintFigure(a, x, y, style, frame, tick) {
  const { c } = a;
  const colors = palettes[style];
  const traveler = style === 'traveler';
  const fallen = frame.pose === 'fallen';
  const collapse = fallen ? Math.min(1, Math.max(0, frame.collapse ?? 1)) : 0;
  const distance = frame.walk || 0;
  const phase = distance * Math.PI / STEP_LENGTH;
  const seated = fallen ? collapse : frame.pose === 'seated' ? 1 : frame.pose === 'rise' && !frame.reduced
    ? 1 - Math.min(1, (frame.poseAge || 0) / .42) : 0;
  const gait = fallen ? 0 : (1 - seated) * (frame.gaitWeight ?? Number(Boolean(frame.moving)));
  const sway = Math.cos(phase) * gait;
  const stepDip = frame.reduced ? 0 : gait * (1.1 + 1.2 * Math.cos(2 * phase - .7));
  const hip = -28 + seated * (fallen ? 10 : 12) + stepDip;
  // Long holds leave room to read a glance before the fingers settle.
  // Offset the actors so two people in a scene breathe independently.
  const beat = tick + (style === 'worker' ? 29 : style === 'baker' ? 53 : 0);
  const idle = !frame.reduced && !fallen && !gait && !frame.helmet;
  const breath = idle && beat % 46 >= 16 && beat % 46 < 31 ? -1 : 0;
  const weightShift = idle && beat % 107 >= 49 && beat % 107 < 77 ? 1 : 0;
  const glance = idle && beat % 107 >= 45 && beat % 107 < 61 ? 1 : 0;
  const fingers = idle && beat % 83 >= 57 && beat % 83 < 65 ? 1 : 0;
  const lean = seated * 3 + gait + weightShift;
  const shoulder = hip - 15 + breath + (frame.relieved ? 1 : 0);
  const reach = frame.reach || (frame.pose === 'interact' ? 1 : 0);
  c.save();
  c.translate(Math.round(x), Math.round(y));
  const widthScale = style === 'baker' ? 1.2 : style === 'worker' ? 1.1 : 1;
  const heightScale = style === 'baker' ? .92 : style === 'worker' ? 1.04 : 1;
  c.scale((frame.facing ?? 1) * widthScale, heightScale);
  if (!frame.helmet) {
    c.fillStyle = 'rgba(9,18,26,.5)';
    c.beginPath();
    c.ellipse(0, 1, 13, 2, 0, 0, Math.PI * 2);
    c.fill();
  }
  for (const side of [-1, 1]) {
    const travel = (distance + (side < 0 ? STEP_LENGTH : 0)) % (2 * STEP_LENGTH);
    // One shoe stays on the same tile throughout the loaded half-stride.
    // The other clears the floor early and reaches forward for heel strike.
    const swing = Math.max(0, travel / STEP_LENGTH - 1);
    const placement = swing === 0 ? STEP_LENGTH / 2 - travel : -STEP_LENGTH / 2 * Math.cos(swing * Math.PI);
    const idleFoot = side * 2 + seated * 9;
    const foot = idleFoot + gait * (placement / widthScale - idleFoot);
    const lift = Math.sin(swing * Math.PI) * (frame.reduced ? 5 : 8) * gait;
    const toeOff = Math.max(0, (travel - 24) / 12);
    const heelStrike = Math.max(0, 1 - travel / 8);
    const roll = swing === 0 ? .48 * toeOff - .25 * heelStrike : .48 - .73 * swing;
    leg(c, hip, foot, -3 - lift, side > 0, colors, roll * gait);
  }
  // Fold from the pelvis so the coat follows the weight onto the bench.
  c.translate(lean, hip);
  c.rotate(collapse * .78);
  c.translate(0, shoulder - hip);
  // Far sleeve shows through on the opposing half of each stride.
  segment(c, colors.seam, 2, 2, 4 + sway * 3, 10, 2.5, 2);
  segment(c, colors.seam, 4 + sway * 3, 10, 6 + sway * 5, 15, 2, 1.5);
  a.box('#c48e70', 5 + sway * 5, 14, 3, 4);
  if (traveler) {
    // Slouchy canvas rucksack, rolled opening and its small brass clasp.
    pixelShape(c, '#443440', [-5,2,-9,3,-12,8,-13,17,-10,21,-4,20,-2,10]);
    pixelShape(c, '#aa734f', [-8,4,-10,6,-11,15,-8,18,-4,17,-3,8]);
    pixelShape(c, '#d9a36e', [-10,4,-6,3,-3,5,-4,8,-10,8,-12,6]);
    a.box('#e6be78', -8, 8, 2, 3);
  }
  pixelShape(c, colors.seam, [-4,-1,1,-2,5,1,6,7,4,12,5,17,-6,17,-7,14,-5,6]);
  pixelShape(c, colors.coat, [-4,0,1,-1,4,1,5,7,3,12,4,15,-5,16,-4,8]);
  pixelShape(c, colors.lit, [-4,1,0,-1,4,1,4,3,1,2,-3,3]);
  if (traveler) {
    // Open sea-green jacket over an ecru tee, with a persimmon neckerchief.
    pixelShape(c, '#f5deac', [2,1,5,2,6,8,5,17,1,17,3,9]);
    pixelShape(c, '#538e89', [-5,1,1,0,3,4,1,8,2,18,-6,19,-8,17]);
    pixelShape(c, '#86c2ae', [0,1,3,2,2,6,-1,9,0,5,-2,4]);
    pixelShape(c, '#bd5844', [-5,-1,1,-2,5,0,4,3,-2,2,-8,7,-6,2]);
    pixelShape(c, '#ffad79', [-4,-1,1,-2,4,-1,2,1,-3,1]);
  } else if (style === 'baker') {
    pixelShape(c, '#a95048', [-3,0,0,0,2,4,5,4,6,11,8,22,5,24,-6,23,-6,10,-2,8]);
    pixelShape(c, '#e89e73', [-6,10,6,10,6,12,-6,12]);
    pixelShape(c, '#793e42', [0,15,6,14,6,18,3,20,0,18]);
    pixelShape(c, '#dabf9b', [-7,10,-4,11,-5,12,-8,16,-8,13,-11,14]);
  } else if (style === 'worker') {
    // Two panels of a station marshal's vest over a blue work shirt.
    pixelShape(c, '#d59a4a', [-5,-1,-2,-1,0,7,-1,15,-7,16,-6,7]);
    pixelShape(c, '#edbf64', [3,0,5,2,6,8,5,16,2,16,4,7]);
    a.box('#f7e4ad', -6, 9, 5, 2);
    a.box('#cedcec', 2, 5, 3, 3);
    a.box('#29313c', -6, 16, 11, 2);
  } else {
    pixelShape(c, '#ffe5a7', [-5,1,0,0,5,3,5,6,0,3,-5,5]);
  }
  const elbowX = -4 - sway * 4 + reach * 6 + collapse * 6;
  const armUp = fallen ? 0 : Math.max(reach, seated * .65, frame.shocked ? 1 : 0);
  const handX = -1 - sway * 7 + armUp * 12 + collapse * 10 - fingers;
  const handY = 17 - armUp * (frame.shocked ? 18 : 10) - collapse * 2 - fingers;
  segment(c, colors.coat, -3, 2, elbowX, 10, 3, 2.2);
  segment(c, colors.lit, -4, 2, elbowX - 1, 9, 1, .55);
  segment(c, style === 'baker' ? colors.skin : colors.seam, elbowX, 10, handX, handY, 2.3, 1.6);
  segment(c, colors.skin, handX, handY, handX + 1, handY + 2.5, 1.6, 1.1);
  if (fingers) a.box(colors.skin, handX + 2, handY, 1, 2);
  if (frame.pose === 'interact' && frame.sceneId === 'arrival') {
    a.box(ink, handX + 1, handY - 4, 4, 7);
    a.box('#addaCF', handX + 2, handY - 3, 2, 4);
  }
  c.translate(seated * 1.7 - (frame.pose === 'turn' ? 1 : 0) + glance, seated * 1.6);
  c.rotate(seated * .17 + collapse * .38 - (frame.shocked ? .11 : 0));
  pixelShape(c, colors.skin, [-2,-5,2,-5,2,-1,0,1,-3,0]);
  for (const run of profiles[style] ?? profiles.traveler) {
    a.box(run.color, run.x, run.y, run.width, 1);
  }
  if (collapse >= .5 || (!fallen && !frame.reduced && beat % 43 === 41)) {
    const eyeY = traveler ? -9 : -10;
    const eyeX = style === 'baker' ? 3 : 4;
    a.box(colors.skin, eyeX, eyeY, 2, 1);
    a.box('#976358', eyeX, eyeY + 1, 2, 1);
  }
  if (frame.helmet) {
    pixelShape(c, '#21424e', [-7,-7,-7,-13,-4,-17,2,-18,6,-16,8,-11,7,-5,3,-3,-1,-6,-4,-4]);
    pixelShape(c, '#4b9da4', [-6,-11,-4,-15,1,-17,6,-14,7,-12,0,-12,-4,-8]);
    pixelShape(c, '#a2d9c7', [0,-11,7,-11,7,-8,4,-7,0,-8]);
  } else if (style === 'worker') {
    pixelShape(c, '#2b384c', [-7,-11,-8,-14,-5,-17,2,-18,6,-16,6,-13,10,-12,7,-10,2,-11,-4,-10]);
    pixelShape(c, '#5c7293', [-7,-14,-5,-16,2,-17,5,-16,5,-14,-4,-13]);
    a.box('#e9bb71', 2, -15, 2, 2);
  } else if (style === 'baker') {
    pixelShape(c, '#c0ad9a', [-7,-9,-8,-13,-7,-16,-4,-18,0,-17,4,-18,7,-16,7,-13,4,-10,-2,-10]);
    pixelShape(c, '#fff0c9', [-7,-14,-6,-16,-3,-17,-1,-16,3,-17,6,-16,6,-14,2,-13,-5,-12]);
    a.box('#dfcda7', -6, -12, 10, 2);
  }
  const crown = c.getTransform().transformPoint({ x: 0, y: traveler && !frame.helmet ? -15 : -18 });
  c.restore();
  return crown;
}

const figureSheets = new WeakMap();

function createCel(canvas) {
  const sheet = canvas.ownerDocument.createElement('canvas');
  sheet.width = 80;
  sheet.height = 80;
  const c = sheet.getContext('2d');
  return {
    sheet, c,
    box(color, x, y, w, h) {
      pixelShape(c, color, [x,y, x+w,y, x+w,y+h, x,y+h]);
    },
  };
}

export function drawFigure(a, x, y, style, frame = {}) {
  const canvas = a.c.canvas;
  let actors = figureSheets.get(canvas);
  if (!actors) {
    actors = new Map();
    figureSheets.set(canvas, actors);
  }
  let cel = actors.get(style);
  if (!cel) {
    cel = createCel(canvas);
    actors.set(style, cel);
  }

  const still = frame.reduced && !frame.moving && !frame.gaitWeight;
  const tick = still ? 0 : Math.floor((frame.clock || 0) * 10);
  // Story beats, turns and input can select a new cel immediately. Within a
  // beat, all joints share one exposure while the world continues to move.
  const key = [tick, frame.sceneId, frame.pose, frame.facing, frame.moving,
    frame.reduced, frame.helmet, frame.shocked, frame.relieved, Boolean(frame.reach)].join('|');
  if (cel.key !== key) {
    cel.c.clearRect(0, 0, 80, 80);
    cel.crown = paintFigure(cel, 40, 70, style, frame, tick);
    cel.key = key;
  }
  a.c.imageSmoothingEnabled = false;
  const left = Math.round(x) - 40;
  const top = Math.round(y) - 70;
  a.c.drawImage(cel.sheet, left, top);
  a.heads?.set(style, { x: left + cel.crown.x, y: top + cel.crown.y });
}

export function drawSpirit(c, x, y, hem) {
  c.save();
  c.translate(x, y);
  pixelShape(c, '#a4ccc6', [-4,-36,-5,-41,-3,-46,1,-48,5,-45,5,-40,3,-36,6,-31,9,-19,11+hem,1,6,0,4,6,-1,2,-5,10,-5,-1,-10,3,-7,-18,-8,-25,-14,-18,-15,-21,-10,-31]);
  pixelShape(c, '#e4f1dd', [-4,-41,-3,-45,1,-46,3,-44,0,-42,-2,-36,-4,-37]);
  pixelShape(c, '#527b7e', [0,-38,4,-43,3,-37,1,-34,-3,-33]);
  pixelShape(c, '#77aca7', [2,-32,5,-29,9+hem,-1,4,-5,2,-17,-1,-4]);
  pixelShape(c, '#d6e8d8', [-6,-30,-9,-22,-14,-18,-12,-22]);
  pixelShape(c, '#537e80', [-4,-25,-3,-15,-5,4,-5,-5,-8,0]);
  c.restore();
}
