// All sounds and melodies in this module are original, generated locally with Web Audio.
const AIR = {
  arrival: { rain: 0.075, roof: 1240, traffic: 0.035, hum: 0.012 },
  office: { rain: 0.048, roof: 410, traffic: 0.009, hum: 0.024 },
  platform: { rain: 0.088, roof: 2160, traffic: 0.031, hum: 0.006 },
  staff_exit: { rain: 0.060, roof: 670, traffic: 0.049, hum: 0.014 },
  carriage: { rain: 0.046, roof: 930, traffic: 0.008, hum: 0.018 },
  ending_escape: { rain: 0.045, roof: 1580, traffic: 0.055, hum: 0 },
  ending_unknown: { rain: 0.067, roof: 390, traffic: 0.085, hum: 0.018 },
  ending_rescue: { rain: 0.013, roof: 1720, traffic: 0.022, hum: 0 },
};

const MOTIFS = {
  arrival: [[0.06, 69, 0.52], [0.64, 72, 0.59], [1.44, 64, 1.25], [1.49, 52, 1.48]],
  ending_escape: [[0.6, 64, 0.7], [1.12, 69, 0.7], [1.66, 72, 1.2], [1.71, 53, 1.4], [2.82, 76, 1.7], [2.88, 57, 1.75]],
  ending_unknown: [[0.78, 52, 1.55], [0.84, 64, 1.28], [1.45, 70, 1.5], [2.37, 69, 1.7], [2.43, 46, 1.8]],
  ending_rescue: [[1.02, 60, 0.7], [1.66, 64, 0.78], [2.15, 67, 1.25], [2.22, 55, 1.55], [3.1, 74, 1.8], [3.16, 60, 1.9]],
};

const scorePitch = note => 440 * 2 ** ((note - 69) / 12);

// A seeded buffer keeps the roof texture and timing consistent on every restart.
function makeWeather(context) {
  const sampleRate = context.sampleRate;
  const buffer = context.createBuffer(2, sampleRate * 6, sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    let seed = 81213 + channel * 1321;
    let drop = 0;
    let phase = 0;
    let speed = 0;
    const decay = Math.exp(-38 / sampleRate);
    for (let i = 0; i < samples.length; i++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      const draw = seed / 4294967296;
      if (draw < 9 / sampleRate) {
        drop = 0.26;
        phase = 0;
        speed = (850 + (seed % 1600)) * 2 * Math.PI / sampleRate;
      }
      phase += speed;
      samples[i] = (draw * 2 - 1) * (0.4 + drop) + Math.sin(phase) * drop;
      drop *= decay;
    }
  }
  return buffer;
}

function makeTraffic(context) {
  const sampleRate = context.sampleRate;
  const buffer = context.createBuffer(1, 12 * sampleRate, sampleRate);
  const samples = buffer.getChannelData(0);
  let phase = 0;
  for (let i = 0; i < samples.length; i++) {
    const time = i / sampleRate;
    const distance = time - 4.8;
    const swell = Math.exp(-(distance ** 2) / 4.5) * Math.min(1, time, 12 - time);
    const pitch = 61 - 12 * Math.tanh(distance * 0.7);
    phase += pitch * 2 * Math.PI / sampleRate;
    samples[i] = swell * (Math.sin(phase) * 0.5 + Math.sin(2 * phase) * 0.22 + Math.sin(3 * phase) * 0.07);
  }
  return buffer;
}

// Breath and slowly changing pitch give the humming a body without using a voice recording.
function makeHumming(context) {
  const phrase = [
    [0.38, 57, 0.46], [1.03, 60, 0.38], [1.54, 62, 0.65],
    [2.31, 60, 0.37], [2.7, 57, 0.82], [3.62, 55, 0.48], [4.22, 57, 0.8],
  ];
  const sampleRate = context.sampleRate;
  const buffer = context.createBuffer(1, sampleRate * 6, sampleRate);
  const samples = buffer.getChannelData(0);
  for (const [start, note, length] of phrase) {
    const first = Math.round(start * sampleRate);
    const count = Math.round(length * sampleRate);
    let phase = 0;
    for (let i = 0; i < count; i++) {
      const time = i / sampleRate;
      const envelope = Math.min(1, time / 0.09, (length - time) / 0.13);
      const pitch = scorePitch(note) * (1 + 0.009 * Math.sin(time * 32) - 0.012 * Math.exp(-time * 22));
      phase += pitch * 2 * Math.PI / sampleRate;
      samples[first + i] = envelope * (Math.sin(phase) * 0.63 + Math.sin(2 * phase) * 0.17 + Math.sin(3 * phase) * 0.045);
    }
  }
  return buffer;
}

export function createAudio() {
  const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
  let context;
  let master;
  let weather;
  let traffic;
  let humming;
  let scene;
  let sceneId = null;
  let muted = false;
  let nearness = 0;
  let foot = 0;

  function gain(value) {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  }

  function stopScene() {
    if (!scene) return;
    const at = context.currentTime;
    scene.retiring = true;
    scene.output.gain.cancelScheduledValues(at);
    scene.output.gain.setTargetAtTime(0, at, 0.006);
    for (const source of scene.sources) {
      source.stop(at + 0.032);
    }
    scene = undefined;
  }

  function play(source, { destination = scene.output, volume, at, duration, attack = 0.014, release = duration, filter }) {
    const owner = scene;
    const level = gain(duration ? 0 : volume);
    let eq;
    if (filter) {
      eq = context.createBiquadFilter();
      eq.type = filter[0];
      eq.frequency.value = filter[1];
      eq.Q.value = filter[2] || 0.55;
      source.connect(eq);
      eq.connect(level);
    } else {
      source.connect(level);
    }
    level.connect(destination);
    owner.sources.add(source);
    if (destination === owner.radio) owner.radioSources.add(source);
    source.onended = () => {
      source.disconnect();
      eq?.disconnect();
      level.disconnect();
      owner.sources.delete(source);
      owner.radioSources.delete(source);
      if (owner.retiring && owner.sources.size === 0) {
        owner.output.disconnect();
        owner.humLevel?.disconnect();
        owner.radio?.disconnect();
      }
    };
    if (duration) {
      const end = at + duration;
      level.gain.setValueAtTime(0, at);
      level.gain.linearRampToValueAtTime(volume, at + attack);
      level.gain.setValueAtTime(volume, Math.max(at + attack, end - release));
      level.gain.linearRampToValueAtTime(0, end);
      source.start(at);
      source.stop(end);
    } else {
      source.start(at);
    }
  }

  function tone(from, to, at, duration, volume, options = {}) {
    const source = context.createOscillator();
    source.type = options.type || 'sine';
    source.frequency.setValueAtTime(from, at);
    if (to !== from) source.frequency.exponentialRampToValueAtTime(to, at + (duration || 1));
    play(source, { ...options, volume, at, duration });
  }

  function noise(at, duration, volume, filter, options = {}) {
    const source = context.createBufferSource();
    source.buffer = weather;
    source.loop = true;
    source.playbackRate.value = options.rate || 1;
    play(source, { ...options, volume, at, duration, filter });
  }

  function startScene() {
    if (!context || !sceneId || scene) return;
    const at = context.currentTime;
    scene = { output: gain(0), sources: new Set(), humLevel: null, radioSources: new Set() };
    scene.output.connect(master);
    scene.output.gain.setTargetAtTime(1, at, 0.042);
    const air = AIR[sceneId];
    noise(at, 0, air.rain, ['lowpass', air.roof]);
    const road = context.createBufferSource();
    traffic ||= makeTraffic(context);
    road.buffer = traffic;
    road.loop = true;
    play(road, { volume: air.traffic, at, filter: ['lowpass', 226] });
    if (air.hum) {
      tone(120, 120, at, 0, air.hum, { type: 'triangle' });
      tone(121.5, 121.5, at, 0, air.hum * 0.32);
    }
    if (sceneId === 'platform') {
      scene.humLevel = gain(nearness * 0.18);
      scene.humLevel.connect(scene.output);
      const voice = context.createBufferSource();
      humming ||= makeHumming(context);
      voice.buffer = humming;
      voice.loop = true;
      play(voice, { destination: scene.humLevel, volume: 1, at, filter: ['lowpass', 930] });
    }
    for (const [delay, note, length] of MOTIFS[sceneId] || []) {
      const pitch = scorePitch(note);
      tone(pitch, pitch, at + delay, length, note < 60 ? 0.037 : 0.054, { attack: 0.065, release: length * 0.83, type: 'triangle' });
      tone(pitch * 2.003, pitch * 2, at + delay, length * 0.67, 0.009, { attack: 0.03 });
    }
  }

  function unlock() {
    if (!Audio) return;
    if (!context) {
      try {
        context = new Audio();
      } catch {
        return;
      }
      master = gain(muted ? 0 : 0.82);
      master.connect(context.destination);
      weather = makeWeather(context);
    }
    if (context.state !== 'running' && context.state !== 'closed') {
      void context.resume().catch(() => {});
    }
    startScene();
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (!master) return;
    const at = context.currentTime;
    master.gain.cancelScheduledValues(at);
    master.gain.setTargetAtTime(muted ? 0 : 0.82, at, 0.012);
  }

  function enter(nextSceneId) {
    if (sceneId === nextSceneId) return;
    stopScene();
    sceneId = nextSceneId;
    nearness = 0;
    foot = 0;
    startScene();
  }

  function proximity(amount) {
    const next = Math.max(0, Math.min(1, amount));
    if (Math.abs(next - nearness) < 0.013 && next !== 0) return;
    if (nearness === next) return;
    nearness = next;
    if (scene?.humLevel) {
      const at = context.currentTime;
      scene.humLevel.gain.cancelScheduledValues(at);
      scene.humLevel.gain.setTargetAtTime(next * 0.18, at, 0.095);
    }
  }

  function step() {
    if (!scene || muted) return;
    const at = context.currentTime;
    foot = 1 - foot;
    const indoor = sceneId === 'office' || sceneId === 'staff_exit';
    const metal = sceneId === 'carriage' || sceneId === 'ending_unknown';
    const impact = (metal ? 188 : indoor ? 148 : 121) + foot * 11;
    tone(impact, 54, at, 0.086, 0.067, { attack: 0.004 });
    // The heel lands first. The sole settles into wood, steel or wet paving.
    noise(at + 0.006, 0.052, 0.088, ['bandpass', indoor ? 730 : 1460], { attack: 0.004 });
    noise(at + 0.048 + foot * 0.009, indoor ? 0.07 : 0.12, indoor ? 0.048 : 0.078,
      ['bandpass', metal ? 800 : indoor ? 415 : 1950], { rate: foot ? 1.09 : 0.91 });
    if (metal) tone(286, 278, at + 0.004, 0.18, 0.022, { attack: 0.004 });
  }

  function changeBroadcast(at) {
    for (const source of scene.radioSources) source.stop(at);
    if (!scene.radio) {
      scene.radio = gain(0.9);
      scene.radio.connect(scene.output);
    }
    return { destination: scene.radio };
  }

  function cue(name) {
    if (!scene) return;
    const at = context.currentTime;
    switch (name) {
      case 'phone':
        tone(143, 115, at, 0.12, 0.125, { type: 'sawtooth', filter: ['lowpass', 300], attack: 0.012 });
        tone(144, 115, at + 0.18, 0.11, 0.115, { type: 'sawtooth', filter: ['lowpass', 300] });
        break;
      case 'pa': {
        const radio = changeBroadcast(at);
        noise(at, 0.96, 0.13, ['bandpass', 1510, 1.1], { ...radio, release: 0.28 });
        for (const [index, pitch] of [261, 234, 248, 220, 195].entries()) {
          tone(pitch, pitch * 0.87, at + 0.055 + index * 0.105, 0.11, 0.10, { ...radio, type: 'sawtooth', filter: ['bandpass', 1040, 1.15] });
        }
        noise(at + 0.73, 0.09, 0.18, ['bandpass', 1820, 1.5], radio);
        break;
      }
      case 'warning': {
        const radio = changeBroadcast(at);
        tone(612, 611, at, 0.21, 0.082, { ...radio, type: 'triangle' });
        tone(467, 462, at + 0.24, 0.33, 0.091, { ...radio, type: 'triangle' });
        noise(at + 0.11, 0.66, 0.08, ['bandpass', 760, 0.8], { ...radio, rate: 0.82 });
        break;
      }
      case 'rail':
        noise(at, 1.95, 0.24, ['lowpass', 340], { attack: 0.85, release: 0.48, rate: 0.71 });
        tone(43, 78, at, 1.78, 0.09, { type: 'triangle', attack: 0.74, release: 0.41 });
        // Paired wheelsets pass the same track joint as the train approaches.
        for (const delay of [0.28, 0.43, 0.99, 1.12, 1.58, 1.69]) {
          tone(177, 78, at + delay, 0.078, 0.023 + delay * 0.017, { attack: 0.003 });
          noise(at + delay, 0.064, 0.068, ['bandpass', 740 + delay * 210], { attack: 0.004 });
        }
        break;
      case 'brakes':
        noise(at, 0.76, 0.17, ['bandpass', 2030, 0.86], { attack: 0.12, release: 0.51 });
        tone(1320, 656, at, 0.56, 0.036, { type: 'triangle', attack: 0.085 });
        break;
      case 'doors':
        tone(804, 802, at, 0.15, 0.10, { type: 'triangle' });
        tone(631, 630, at + 0.135, 0.19, 0.095, { type: 'triangle' });
        noise(at + 0.18, 0.4, 0.105, ['bandpass', 510], { attack: 0.07 });
        tone(137, 63, at + 0.57, 0.11, 0.076, { attack: 0.004 });
        noise(at + 0.59, 0.06, 0.09, ['bandpass', 1840], { attack: 0.004 });
        break;
      case 'depart':
        tone(631, 630, at, 0.14, 0.09, { type: 'triangle' });
        tone(804, 802, at + 0.13, 0.17, 0.08, { type: 'triangle' });
        noise(at + 0.12, 0.34, 0.105, ['bandpass', 510], { attack: 0.06 });
        noise(at + 0.46, 1.72, 0.17, ['lowpass', 410], { attack: 0.48, release: 0.55, rate: 0.75 });
        tone(44, 83, at + 0.46, 1.68, 0.072, { type: 'triangle', attack: 0.45, release: 0.55 });
        break;
      case 'crossing':
        for (let strike = 0; strike < 4; strike++) {
          const beat = at + strike * 0.37;
          tone(738, 733, beat, 0.24, 0.059, { attack: 0.007 });
          tone(1527, 1513, beat, 0.13, 0.018, { attack: 0.005 });
        }
        break;
      case 'latch':
        tone(308, 137, at, 0.085, 0.091, { type: 'triangle', attack: 0.007 });
        noise(at + 0.015, 0.10, 0.15, ['bandpass', 1080], { attack: 0.006 });
        break;
      case 'reply':
        tone(660, 659, at, 0.2, 0.064, { type: 'triangle' });
        tone(880, 881, at + 0.15, 0.34, 0.063, { type: 'triangle' });
        break;
      case 'aura':
        tone(62, 38, at, 1.55, 0.14, { type: 'triangle', attack: 0.28, release: 0.65 });
        tone(93, 68, at + 0.08, 1.35, 0.055, { type: 'sine', attack: 0.3, release: 0.55 });
        noise(at, 1.45, 0.13, ['lowpass', 240], { attack: 0.35, release: 0.6, rate: 0.55 });
        break;
      case 'whisper':
        noise(at, 0.85, 0.11, ['bandpass', 1120, 2.4], { attack: 0.14, release: 0.32, rate: 0.78 });
        noise(at + 0.42, 0.95, 0.1, ['bandpass', 1580, 2.8], { attack: 0.18, release: 0.38, rate: 0.86 });
        tone(312, 294, at + 0.08, 1.15, 0.028, { type: 'sine', attack: 0.25, release: 0.5 });
        tone(628, 602, at + 0.18, 1.0, 0.014, { type: 'sine', attack: 0.25, release: 0.45 });
        break;
      case 'flash':
        tone(520, 240, at, 0.32, 0.09, { type: 'sine', attack: 0.012, release: 0.26 });
        noise(at, 0.24, 0.12, ['bandpass', 1420, 1.2], { attack: 0.01, release: 0.2 });
        break;
      case 'lockHit':
        tone(540, 720, at, 0.08, 0.09, { type: 'triangle', attack: 0.005 });
        tone(820, 880, at + 0.055, 0.14, 0.07, { type: 'sine', attack: 0.005 });
        break;
      case 'lockMiss':
        tone(190, 118, at, 0.11, 0.095, { type: 'sawtooth', filter: ['lowpass', 420], attack: 0.006 });
        noise(at + 0.01, 0.08, 0.09, ['bandpass', 920], { attack: 0.005 });
        break;
      case 'angkasArrive':
        tone(96, 62, at, 0.72, 0.09, { type: 'sawtooth', filter: ['lowpass', 320], attack: 0.05, release: 0.35 });
        tone(144, 92, at + 0.04, 0.65, 0.045, { type: 'triangle', filter: ['lowpass', 480], attack: 0.05 });
        tone(760, 755, at + 0.68, 0.09, 0.055, { type: 'triangle', attack: 0.006 });
        break;
      case 'angkasRide':
        tone(68, 172, at, 1.15, 0.095, { type: 'sawtooth', filter: ['lowpass', 520], attack: 0.08, release: 0.42 });
        tone(102, 248, at + 0.06, 1.05, 0.05, { type: 'triangle', filter: ['lowpass', 700], attack: 0.1, release: 0.38 });
        noise(at + 0.12, 0.95, 0.08, ['bandpass', 620], { attack: 0.12, release: 0.4, rate: 1.15 });
        break;
      case 'radioTune':
        noise(at, 0.11, 0.085, ['bandpass', 1650, 1.4], { attack: 0.008, release: 0.07 });
        tone(680, 740, at, 0.06, 0.032, { type: 'sine', attack: 0.006 });
        break;
      case 'lampPulse':
        tone(440, 442, at, 0.24, 0.06, { type: 'triangle', attack: 0.015, release: 0.18 });
        tone(660, 662, at + 0.05, 0.28, 0.045, { type: 'sine', attack: 0.015, release: 0.2 });
        break;
    }
  }

  function blip(pitch = 440) {
    if (!context || !master || muted || context.state !== 'running') return;
    const at = context.currentTime;
    const source = context.createOscillator();
    const filter = context.createBiquadFilter();
    const level = gain(0);
    source.type = 'triangle';
    source.frequency.setValueAtTime(pitch, at);
    source.frequency.exponentialRampToValueAtTime(pitch * 0.88, at + 0.032);
    filter.type = 'lowpass';
    filter.frequency.value = 1350;
    source.connect(filter);
    filter.connect(level);
    level.connect(master);
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(0.034, at + 0.004);
    level.gain.exponentialRampToValueAtTime(0.0008, at + 0.032);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      level.disconnect();
    };
    source.start(at);
    source.stop(at + 0.035);
  }

  function reset() {
    stopScene();
    sceneId = null;
    nearness = 0;
    foot = 0;
  }

  return { unlock, setMuted, enter, cue, proximity, step, blip, reset };
}
