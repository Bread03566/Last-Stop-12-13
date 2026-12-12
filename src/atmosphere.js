// Light positions follow the fixtures painted into the station and street backgrounds.
const platformLamps = [[270, 42], [750, 88]];
const lamps = {
  arrival: [[111, 87], [397, 65]],
  office: [[265, 36], [610, 65]],
  staff_exit: [[155, 46], [393, 44]],
  platform: platformLamps,
  carriage: platformLamps,
  ending_escape: [[35, 80], [457, 80], [597, 80]],
  ending_rescue: [[330, 87]],
  ending_unknown: [[60, 26], [240, 26], [420, 26], [600, 26]],
};
const deskLamp = [[248, 34]];
const streetLamps = [[104, 62], [266, 62]];

function lightAndDust(c, x, y, phase, time) {
  const radius = 62;
  const spill = c.createRadialGradient(x, y + 4, 1, x, y + 4, radius);
  spill.addColorStop(0, 'rgba(255,222,170,.22)');
  spill.addColorStop(.45, 'rgba(255,205,137,.09)');
  spill.addColorStop(1, 'rgba(255,196,128,0)');
  c.fillStyle = spill;
  c.globalAlpha = .51 + .19 * Math.sin(time * 1.9 + phase) + .10 * Math.sin(time * 3.2 + phase);
  c.fillRect(x - radius, y + 4 - radius, radius * 2, radius * 2);

  c.fillStyle = '#ffe9bc';
  for (let i = 0; i < 7; i++) {
    // Fade each mote at both ends of its descent so recycling is invisible.
    const descent = (time * (.026 + i * .0017) + i * .37 + phase) % 1;
    const sway = Math.sin(time * .29 + i * 2.3 + phase);
    const dx = Math.cos(i * 3.83 + phase) * (12 + descent * 23) + sway * 3;
    c.globalAlpha = Math.sin(descent * Math.PI) ** 2 * (.19 + (i % 3) * .075);
    c.fillRect(x + dx, y + 8 + descent * 65, i % 3 === 0 ? 1.1 : .8, .9);
  }
}

// A post close to the lens has soft shoulders and a glint on its lit side.
// Its screen travel exceeds that of the architecture as the player walks.
function nearPost(c, camera, width, height, time, age) {
  const spacing = 510;
  const drift = 2.8 * Math.sin(time * .32);
  const start = 6 - (camera * 1.28) % spacing + drift;
  const softness = 5 + 5 * (1 - Math.exp(-age * .4));
  for (let x = start; x < width + 30; x += spacing) {
    if (x < -30) continue;
    c.save();
    c.transform(1, 0, -.045, 1, x, 0);
    const edge = c.createLinearGradient(-12 - softness, 0, 9 + softness, 0);
    edge.addColorStop(0, 'rgba(9,19,27,0)');
    edge.addColorStop(.29, 'rgba(9,19,27,.38)');
    edge.addColorStop(.55, 'rgba(12,25,32,.54)');
    edge.addColorStop(.71, 'rgba(37,51,54,.39)');
    edge.addColorStop(.8, 'rgba(113,104,82,.19)');
    edge.addColorStop(1, 'rgba(40,54,58,0)');
    c.fillStyle = edge;
    c.fillRect(-12 - softness, 0, 21 + 2 * softness, height);
    c.restore();
  }
}

export function drawAtmosphere(context, frame, width, height) {
  // The cut away from the carriage has its own lighting and silhouette.
  if (frame.reduced || (frame.sceneId === 'ending_unknown' &&
      (frame.dialogueIndex >= 4 || frame.endingDone))) return;
  const fixtures = frame.sceneId === 'intro'
    ? (frame.introPage < 2 ? deskLamp : streetLamps)
    : lamps[frame.sceneId];
  if (!fixtures) return;
  const camera = frame.camera ?? 0;
  context.save();
  for (const [worldX, y] of fixtures) {
    const x = worldX - camera;
    if (x > -62 && x < width + 62) lightAndDust(context, x, y, worldX * .013, frame.clock);
  }
  context.globalAlpha = 1;
  nearPost(context, camera, width, height, frame.clock, frame.time);
  context.restore();
}
