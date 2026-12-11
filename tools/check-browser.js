// Optional browser acceptance check. Pass an existing playwright-core package path.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { moments, story } from '../src/story.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright-core');
const base = process.env.GAME_URL || 'http://127.0.0.1:4173';
const browser = await chromium.launch({
  headless: true,
  env: { ...process.env, CHROME_LOG_FILE: join(tmpdir(), 'the-last-train-chromium.log') },
});
const errors = [];

function observeAudio() {
  const NativeContext = window.AudioContext || window.webkitAudioContext;
  if (!NativeContext) return;
  const contexts = [];
  const outputGains = [];
  const activeSources = new Set();
  let sequence = 0;
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (destination, ...args) {
    if (destination instanceof AudioDestinationNode && this instanceof GainNode) {
      outputGains.push(this);
    }
    return connect.call(this, destination, ...args);
  };
  for (const sourceType of [AudioBufferSourceNode, OscillatorNode]) {
    const start = sourceType.prototype.start;
    sourceType.prototype.start = function (...args) {
      const id = ++sequence;
      const result = start.apply(this, args);
      activeSources.add(id);
      this.addEventListener('ended', () => activeSources.delete(id), { once: true });
      return result;
    };
  }
  window.AudioContext = class extends NativeContext {
    constructor(...args) {
      super(...args);
      contexts.push(this);
    }
  };
  window.stationAudioProbe = () => ({
    running: contexts.filter(context => context.state === 'running').length,
    output: outputGains.map(gain => gain.gain.value),
    sources: [...activeSources],
  });
}

async function playthrough(options) {
  const { name, viewport, touch, reducedMotion } = options;
  const page = await browser.newPage({
    viewport,
    hasTouch: touch,
    isMobile: touch,
    reducedMotion,
    deviceScaleFactor: 1,
  });
  page.setDefaultTimeout(6500);
  page.on('pageerror', error => errors.push(name + ': ' + error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(name + ': ' + message.text());
  });
  await page.addInitScript(observeAudio);
  const session = touch ? await page.context().newCDPSession(page) : null;
  const stage = page.locator('#stage');
  const dialogue = page.locator('#dialogue');
  const prompt = page.locator('#prompt');
  const phone = page.locator('#phone-view');
  const log = page.locator('#log-view');
  const pickup = page.locator('#item-pickup');
  const endingSummary = page.locator('#ending-summary');
  const restartButton = page.locator('#restart-button');
  const mute = page.locator('#mute-button');

  async function scene(id, checkFocus = true) {
    await page.locator('#stage[data-scene="' + id + '"]').waitFor();
    assert.ok(await page.locator('canvas#world').isVisible(), 'Pixel scene canvas is visible');
    if (checkFocus) {
      assert.equal(await page.evaluate(() => document.activeElement.id), 'scene-heading', 'Scene transition focuses heading');
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, name + ' page fits viewport');
  }

  async function activate(control) {
    await (touch ? control.tap() : control.click());
  }

  async function stageTop() {
    return stage.evaluate(element => element.getBoundingClientRect().top + scrollY);
  }

  async function inside(text) {
    await dialogue.getByText(text, { exact: typeof text === 'string' }).waitFor();
  }

  async function closeDialogue() {
    for (let index = 0; index < 8 && await dialogue.isVisible(); index++) {
      const button = dialogue.getByRole('button', { name: /^(continue|close)$/i });
      await activate(button);
    }
    await dialogue.waitFor({ state: 'hidden' });
  }

  async function hold(direction, until, letters = false) {
    const key = direction === 'left'
      ? (letters ? 'a' : 'ArrowLeft')
      : (letters ? 'd' : 'ArrowRight');
    if (!touch) {
      await page.keyboard.down(key);
      try {
        await until();
      } finally {
        await page.keyboard.up(key);
      }
      return;
    }

    const button = page.locator('[data-move="' + direction + '"]');
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    assert.ok(box && box.width >= 44 && box.height >= 44, 'Touch movement has a 44px target');
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: box.x + box.width / 2, y: box.y + box.height / 2 }],
    });
    try {
      await until();
    } finally {
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
  }

  async function walkTo(direction, label, letters) {
    const target = prompt.filter({ hasText: label });
    if (!(await target.isVisible())) await hold(direction, () => target.waitFor(), letters);
    assert.ok(await target.isVisible(), 'Nearby interaction prompt for ' + label);
  }

  async function interact(label) {
    await prompt.filter({ hasText: label }).waitFor();
    if (touch) {
      await page.locator('#interact-button').tap();
    } else {
      await page.keyboard.press('e');
    }
  }

  async function openPhone() {
    await interact('Stand up');
    await interact('Check phone');
    await inside(/Pauwi na po, Ma/i);
    await phone.waitFor();
    await phone.getByText(/Pauwi na po, Ma/i).waitFor();
    await phone.getByText(/^(?:To:?\s+)?Ma$/i).waitFor();
    await phone.getByText(/Not sent/i).waitFor();
    const phoneBox = await phone.boundingBox();
    const stageBox = await stage.boundingBox();
    assert.ok(phoneBox.x >= stageBox.x && phoneBox.x + phoneBox.width / 2 < stageBox.x + stageBox.width / 2,
      'Phone appears on the left side of the stage');
    assert.ok(phoneBox.y >= stageBox.y && phoneBox.y + phoneBox.height <= stageBox.y + stageBox.height,
      'Phone fits inside the stage');
    const textSize = await dialogue.locator('#line').evaluate(element => parseFloat(getComputedStyle(element).fontSize));
    assert.ok(textSize >= (touch ? 18 : 20), 'Dialogue uses large, readable text');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  }

  async function opening(capturePhone = false) {
    await scene('arrival', false);
    await openPhone();
    if (capturePhone) await screenshot('phone');
    await activate(dialogue.getByRole('button', { name: 'Continue', exact: true }));
    await inside('Message unsent.');
    await phone.waitFor();
    await closeDialogue();
    await phone.waitFor({ state: 'hidden' });
    await hold('right', () => dialogue.waitFor(), true);
    await inside(/Pauwi na po, Ma/i);
    await dialogue.getByRole('heading', { name: /crackling voice/i }).waitFor();
    if (touch) {
      await activate(dialogue.getByRole('button', { name: 'Continue', exact: true }));
    } else {
      await page.keyboard.press('e');
    }
    await inside(/do not board|huwag sumakay/i);
    await dialogue.getByRole('heading', { name: /recorded warning/i }).waitFor();
    await closeDialogue();
  }

  async function readLog() {
    await interact('Read night log');
    await log.waitFor();
    const book = await log.boundingBox();
    const world = await stage.boundingBox();
    assert.ok(book.x >= world.x && book.x + book.width <= world.x + world.width &&
      book.y >= world.y && book.y + book.height <= world.y + world.height,
    'Logbook fits inside the stage');
    for (const [index, [, text]] of moments.log.entries()) {
      await inside(text);
      await log.getByText(text, { exact: true }).waitFor();
      assert.equal(await log.locator('#log-page-number').textContent(), `${index + 1} / ${moments.log.length}`);
      if (index === 1) await screenshot('logbook');
      if (index < moments.log.length - 1) {
        await activate(dialogue.getByRole('button', { name: 'Continue', exact: true }));
      }
    }
    await closeDialogue();
    await log.waitFor({ state: 'hidden' });
  }

  async function restart(control = restartButton) {
    await activate(control);
    await scene('arrival');
    await prompt.filter({ hasText: 'Stand up' }).waitFor();
    assert.equal(await page.getByText('Staff key', { exact: true }).count(), 0, 'Restart clears the Staff key');
    assert.equal(await phone.isVisible(), false, 'Restart closes the phone');
    assert.equal(await log.isVisible(), false, 'Restart closes the logbook');
    assert.equal(await pickup.isVisible(), false, 'Restart clears pickup feedback');
    assert.equal(await endingSummary.isVisible(), false, 'Restart clears the ending summary');
  }

  async function screenshot(label) {
    const path = join(tmpdir(), 'the-last-train-' + name + '-' + label + '.png');
    await page.screenshot({ path, fullPage: true });
    console.log('Screenshot ' + path);
  }

  async function ending(id, line) {
    await scene(id, false);
    await inside(line);
    assert.equal(await endingSummary.isVisible(), false, 'Summary waits until the ending dialogue is finished');
    if (id === 'ending_escape') {
      await activate(dialogue.getByRole('button', { name: 'Continue', exact: true }));
      await phone.getByText('12:14 AM', { exact: true }).waitFor();
      await phone.getByText('Signal restored', { exact: true }).waitFor();
      await phone.getByText(moments.phone[0][1], { exact: true }).waitFor();
      await activate(dialogue.getByRole('button', { name: 'Continue', exact: true }));
      await phone.waitFor({ state: 'hidden' });
    }
    await closeDialogue();
    await endingSummary.getByRole('heading', { name: 'The End', exact: true }).waitFor();
    const outcome = story.scenes[id].ending;
    await endingSummary.getByText(moments.outcomes[outcome], { exact: true }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.id), 'ending-heading',
      'Ending notice receives focus');
  }

  try {
    const response = await page.goto(base);
    assert.equal(response.status(), 200);
    await scene('arrival');
    assert.equal(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), reducedMotion === 'reduce');
    assert.equal(await page.evaluate(() => stationAudioProbe().running), 0, 'Audio waits for player input');
    await screenshot('opening');

    if (!touch) {
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.matches('button:focus-visible')), true);
      const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      assert.notEqual(outline, 'none', 'Keyboard focus has a visible outline');
      await page.locator('#scene-heading').focus();
    }

    await opening(true);
    await page.waitForFunction(() => stationAudioProbe().running === 1 && stationAudioProbe().sources.length > 0);
    const beforeMute = await stageTop();
    await activate(mute);
    assert.equal(await mute.getAttribute('aria-pressed'), 'true');
    assert.equal(await stageTop(), beforeMute, 'Mute label does not move the play area');
    await page.waitForFunction(() => stationAudioProbe().output.some(gain => gain < 0.001));

    await walkTo('right', 'Station office');
    const concourseSources = await page.evaluate(() => stationAudioProbe().sources);
    await interact('Station office');
    await scene('office');
    await page.waitForFunction(ids => ids.every(id => !stationAudioProbe().sources.includes(id)), concourseSources);
    await walkTo('right', 'Read night log');
    await screenshot('office');
    await readLog();
    await walkTo('left', 'Concourse');
    await interact('Concourse');
    await scene('arrival');

    await walkTo('right', 'Staff corridor');
    await interact('Staff corridor');
    await scene('staff_exit');
    await page.locator('#caption').filter({ hasText: /crossing bell/i }).waitFor();
    await walkTo('right', 'Try staff door');
    await interact('Try staff door');
    await inside(/You need the Staff key|labeled drawer/i);
    assert.equal(await stage.getAttribute('data-scene'), 'staff_exit');
    await closeDialogue();

    await walkTo('left', 'Station office', true);
    await interact('Station office');
    await scene('office');
    await walkTo('right', 'Open STAFF KEY drawer');
    await interact('Open STAFF KEY drawer');
    await closeDialogue();
    await scene('staff_exit');
    await page.getByText('Staff key', { exact: true }).waitFor();
    await pickup.getByText(/Staff key acquired/i).waitFor();
    const pickupAnimations = await pickup.evaluate(element => element.getAnimations({ subtree: true }).length);
    assert.equal(pickupAnimations > 0, reducedMotion !== 'reduce',
      'Key pickup follows the motion preference');
    await screenshot('pickup');
    await walkTo('right', 'Unlock staff door');
    await pickup.waitFor({ state: 'hidden' });
    await interact('Unlock staff door');
    await ending('ending_escape', /warm pan de sal/i);
    await screenshot('ending-summary');

    const oldSources = await page.evaluate(() => stationAudioProbe().sources);
    await restart(endingSummary.getByRole('button', { name: 'Play again', exact: true }));
    await page.waitForFunction(ids => ids.every(id => !stationAudioProbe().sources.includes(id)), oldSources);
    assert.equal(await mute.getAttribute('aria-pressed'), 'true', 'Mute survives Restart');
    await activate(mute);
    assert.equal(await mute.getAttribute('aria-pressed'), 'false');
    await page.waitForFunction(() => stationAudioProbe().running === 1 && stationAudioProbe().output.some(gain => gain > 0));

    await opening();
    await walkTo('right', 'Platform');
    await interact('Platform');
    await scene('platform');
    await walkTo('right', /Watch the train arrive|Look inside/);
    await prompt.filter({ hasText: 'Look inside' }).waitFor();
    await page.locator('#caption').filter({ hasText: /a chime sounds/i }).waitFor();
    await screenshot('platform');
    await interact('Look inside');
    await scene('carriage', false);
    await inside(/Anak, I left the light on/i);
    await closeDialogue();
    await walkTo('left', 'Step back');
    await interact('Step back');
    await scene('platform');
    await walkTo('right', 'Look inside');
    await interact('Look inside');
    await scene('carriage', false);
    await closeDialogue();
    await interact('Board the train');
    const board = dialogue.getByRole('button', { name: story.scenes.carriage.choices[0].label, exact: true });
    await board.waitFor();
    await activate(dialogue.getByRole('button', { name: 'Cancel', exact: true }));
    await dialogue.waitFor({ state: 'hidden' });
    assert.equal(await stage.getAttribute('data-scene'), 'carriage', 'Cancel keeps the player outside the carriage');
    await interact('Board the train');
    await activate(board);
    await ending('ending_unknown', /green gate is whole/i);

    await restart();
    await opening();
    await walkTo('right', 'Platform');
    await interact('Platform');
    await scene('platform');
    await walkTo('right', 'Wait at the bench');
    await interact('Wait at the bench');
    const wait = dialogue.getByRole('button', { name: story.scenes.platform.choices.find(choice => choice.id === 'wait_until_dawn').label, exact: true });
    await wait.waitFor();
    assert.equal(await stage.getAttribute('data-scene'), 'platform', 'Reaching the bench does not commit to waiting');
    await activate(wait);
    await ending('ending_rescue', /the last train leaves without you/i);
    await screenshot('dawn');
    await restart();
    assert.equal((await page.reload()).status(), 200);
    await scene('arrival');
    await prompt.filter({ hasText: 'Stand up' }).waitFor();
    if (touch) {
      await page.setViewportSize({ width: 320, height: 640 });
      await scene('arrival');
      await openPhone();
      await restart();
    }
    console.log('PASS ' + name + ' phone, pickup, ending summaries, captions, movement, locked-door recovery, audio, restart, and layout');
  } catch (error) {
    await screenshot('failure');
    throw error;
  } finally {
    await page.close();
  }
}

try {
  console.log('Chromium ' + browser.version());
  await playthrough({ name: 'desktop', viewport: { width: 1280, height: 850 }, touch: false, reducedMotion: 'no-preference' });
  await playthrough({ name: 'mobile', viewport: { width: 360, height: 800 }, touch: true, reducedMotion: 'reduce' });
  assert.deepEqual(errors, [], 'No browser console or page errors');
  console.log('PASS no browser console or page errors');
} finally {
  await browser.close();
}
