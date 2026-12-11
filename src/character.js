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

function shape(c, color, points) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.closePath();
  c.fill();
}

// A tapered limb segment keeps the sleeve and trouser contours joined as joints flex.
function segment(c, color, x, y, endX, endY, width, endWidth) {
  const length = Math.hypot(endX - x, endY - y) || 1;
  const nx = (y - endY) / length;
  const ny = (endX - x) / length;
  shape(c, color, [x + nx*width,y + ny*width, endX + nx*endWidth,endY + ny*endWidth,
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
  shape(c, ink, [-2,-1,2,-1,3,0,6,1,6,3,-3,3]);
  shape(c, near ? '#be9e81' : '#82786e', [-3,2,6,1,6,3,-3,3]);
  c.restore();
}

export function drawFigure(a, x, y, style, frame = {}) {
  const { c } = a;
  const colors = palettes[style];
  const traveler = style === 'traveler';
  const fallen = frame.pose === 'fallen';
  const collapse = fallen ? Math.min(1, Math.max(0, frame.collapse ?? 1)) : 0;
  const distance = frame.walk || 0;
  const phase = distance * Math.PI / STEP_LENGTH;
  const time = frame.clock || 0;
  const seated = fallen ? collapse : frame.pose === 'seated' ? 1 : frame.pose === 'rise' && !frame.reduced
    ? 1 - Math.min(1, (frame.poseAge || 0) / .42) : 0;
  const gait = fallen ? 0 : (1 - seated) * (frame.gaitWeight ?? Number(Boolean(frame.moving)));
  const sway = Math.cos(phase) * gait;
  const stepDip = frame.reduced ? 0 : gait * (1.1 + 1.2 * Math.cos(2 * phase - .7));
  const hip = -28 + seated * (fallen ? 10 : 12) + stepDip;
  const breath = frame.reduced || fallen ? 0 : Math.sin(time * 1.9) * .38;
  const lean = seated * 3 + gait;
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
    shape(c, '#443440', [-5,2,-9,3,-12,8,-13,17,-10,21,-4,20,-2,10]);
    shape(c, '#aa734f', [-8,4,-10,6,-11,15,-8,18,-4,17,-3,8]);
    shape(c, '#d9a36e', [-10,4,-6,3,-3,5,-4,8,-10,8,-12,6]);
    a.box('#e6be78', -8, 8, 2, 3);
  }
  shape(c, colors.seam, [-4,-1,1,-2,5,1,6,7,4,12,5,17,-6,17,-7,14,-5,6]);
  shape(c, colors.coat, [-4,0,1,-1,4,1,5,7,3,12,4,15,-5,16,-4,8]);
  shape(c, colors.lit, [-4,1,0,-1,4,1,4,3,1,2,-3,3]);
  if (traveler) {
    // Open sea-green jacket over an ecru tee, with a persimmon neckerchief.
    shape(c, '#f5deac', [2,1,5,2,6,8,5,17,1,17,3,9]);
    shape(c, '#538e89', [-5,1,1,0,3,4,1,8,2,18,-6,19,-8,17]);
    shape(c, '#86c2ae', [0,1,3,2,2,6,-1,9,0,5,-2,4]);
    shape(c, '#bd5844', [-5,-1,1,-2,5,0,4,3,-2,2,-8,7,-6,2]);
    shape(c, '#ffad79', [-4,-1,1,-2,4,-1,2,1,-3,1]);
  } else if (style === 'baker') {
    shape(c, '#a95048', [-3,0,0,0,2,4,5,4,6,11,8,22,5,24,-6,23,-6,10,-2,8]);
    shape(c, '#e89e73', [-6,10,6,10,6,12,-6,12]);
    shape(c, '#793e42', [0,15,6,14,6,18,3,20,0,18]);
    shape(c, '#dabf9b', [-7,10,-4,11,-5,12,-8,16,-8,13,-11,14]);
  } else if (style === 'worker') {
    // Two panels of a station marshal's vest over a blue work shirt.
    shape(c, '#d59a4a', [-5,-1,-2,-1,0,7,-1,15,-7,16,-6,7]);
    shape(c, '#edbf64', [3,0,5,2,6,8,5,16,2,16,4,7]);
    a.box('#f7e4ad', -6, 9, 5, 2);
    a.box('#cedcec', 2, 5, 3, 3);
    a.box('#29313c', -6, 16, 11, 2);
  } else {
    shape(c, '#ffe5a7', [-5,1,0,0,5,3,5,6,0,3,-5,5]);
  }
  const elbowX = -4 - sway * 4 + reach * 6 + collapse * 6;
  const armUp = fallen ? 0 : Math.max(reach, seated * .65, frame.shocked ? 1 : 0);
  const handX = -1 - sway * 7 + armUp * 12 + collapse * 10;
  const handY = 17 - armUp * (frame.shocked ? 18 : 10) - collapse * 2;
  segment(c, colors.coat, -3, 2, elbowX, 10, 3, 2.2);
  segment(c, colors.lit, -4, 2, elbowX - 1, 9, 1, .55);
  segment(c, style === 'baker' ? colors.skin : colors.seam, elbowX, 10, handX, handY, 2.3, 1.6);
  segment(c, colors.skin, handX, handY, handX + 1, handY + 2.5, 1.6, 1.1);
  if (frame.pose === 'interact' && frame.sceneId === 'arrival') {
    a.box(ink, handX + 1, handY - 4, 4, 7);
    a.box('#addaCF', handX + 2, handY - 3, 2, 4);
  }
  c.translate(seated * 1.7 - (frame.pose === 'turn' ? 1 : 0), seated * 1.6);
  c.rotate(seated * .17 + collapse * .38 - (frame.shocked ? .11 : 0));
  shape(c, colors.skin, [-2,-5,2,-5,2,-1,0,1,-3,0]);
  for (const run of profiles[style] ?? profiles.traveler) {
    a.box(run.color, run.x, run.y, run.width, 1);
  }
  if (collapse >= .5 || (!fallen && !frame.reduced && time % 4.3 > 4.16)) {
    a.box(colors.skin, 3, -9, 3, 2);
    a.box('#976358', 3, -8, 2, 1);
  }
  if (frame.helmet) {
    shape(c, '#21424e', [-7,-7,-7,-13,-4,-17,2,-18,6,-16,8,-11,7,-5,3,-3,-1,-6,-4,-4]);
    shape(c, '#4b9da4', [-6,-11,-4,-15,1,-17,6,-14,7,-12,0,-12,-4,-8]);
    shape(c, '#a2d9c7', [0,-11,7,-11,7,-8,4,-7,0,-8]);
  } else if (style === 'worker') {
    shape(c, '#2b384c', [-7,-11,-8,-14,-5,-17,2,-18,6,-16,6,-13,10,-12,7,-10,2,-11,-4,-10]);
    shape(c, '#5c7293', [-7,-14,-5,-16,2,-17,5,-16,5,-14,-4,-13]);
    a.box('#e9bb71', 2, -15, 2, 2);
  } else if (style === 'baker') {
    shape(c, '#c0ad9a', [-7,-9,-8,-13,-7,-16,-4,-18,0,-17,4,-18,7,-16,7,-13,4,-10,-2,-10]);
    shape(c, '#fff0c9', [-7,-14,-6,-16,-3,-17,-1,-16,3,-17,6,-16,6,-14,2,-13,-5,-12]);
    a.box('#dfcda7', -6, -12, 10, 2);
  }
  c.restore();
}

export function drawSpirit(c, x, y, hem) {
  c.save();
  c.translate(x, y);
  shape(c, '#a4ccc6', [-4,-36,-5,-41,-3,-46,1,-48,5,-45,5,-40,3,-36,6,-31,9,-19,11+hem,1,6,0,4,6,-1,2,-5,10,-5,-1,-10,3,-7,-18,-8,-25,-14,-18,-15,-21,-10,-31]);
  shape(c, '#e4f1dd', [-4,-41,-3,-45,1,-46,3,-44,0,-42,-2,-36,-4,-37]);
  shape(c, '#527b7e', [0,-38,4,-43,3,-37,1,-34,-3,-33]);
  shape(c, '#77aca7', [2,-32,5,-29,9+hem,-1,4,-5,2,-17,-1,-4]);
  shape(c, '#d6e8d8', [-6,-30,-9,-22,-14,-18,-12,-22]);
  shape(c, '#537e80', [-4,-25,-3,-15,-5,4,-5,-5,-8,0]);
  c.restore();
}
