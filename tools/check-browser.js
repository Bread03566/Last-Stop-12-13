// Optional development check. Pass the path to an existing playwright-core package.
// This is not imported by the game and requires no runtime dependencies.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { story } from '../src/story.js';
import { createInitialState, applyChoice } from '../src/engine.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.argv[2] || 'playwright-core');
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const base = process.env.GAME_URL || 'http://127.0.0.1:4173';

function findRoute(target, initial = createInitialState(story)) {
  const queue = [{ state: initial, route: [] }];
  const visited = new Set();
  while (queue.length) {
    const { state, route } = queue.shift();
    const key = `${state.sceneId}:${[...state.inventory].sort().join(',')}`;
    if (visited.has(key)) continue;
    visited.add(key);
    if (target(state)) return route;
    for (const choice of story.scenes[state.sceneId].choices) {
      const next = applyChoice(story, state, choice.id);
      if (next !== state) queue.push({ state: next, route: [...route, choice] });
    }
  }
  throw new Error('No route to requested state');
}

async function expectScene(sceneId) {
  const heading = page.getByRole('heading', { name: story.scenes[sceneId].title, exact: true });
  await heading.waitFor();
  assert.equal(await heading.evaluate(element => document.activeElement === element), true, 'Scene heading receives focus');
}

async function restart() {
  await page.getByRole('button', { name: /restart/i }).click();
  await expectScene('arrival');
  assert.equal(await page.getByText('Staff key', { exact: true }).count(), 0, 'Restart clears visible key');
}

async function play(route) {
  for (const choice of route) {
    await page.getByRole('button', { name: choice.label, exact: true }).click();
    await expectScene(choice.target);
  }
}

try {
  const response = await page.goto(base);
  assert.equal(response.status(), 200);
  await expectScene('arrival');
  console.log('PASS opening scene over HTTP, module load, heading focus');

  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const ending of ['escape', 'unknown', 'rescue']) {
      await restart();
      await play(findRoute(state => story.scenes[state.sceneId].ending === ending));
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `No overflow at ${width}px`);
      await restart();
    }
    console.log(`PASS all ending routes and restarts, no overflow at ${width}px`);
  }

  await play(findRoute(state => state.sceneId === 'staff_exit' && !state.inventory.length));
  const escape = story.scenes.staff_exit.choices.find(choice => choice.target === 'ending_escape');
  const locked = page.getByRole('button', { name: escape.label, exact: true });
  assert.equal(await locked.isDisabled(), true);
  assert.equal(await page.getByText(escape.blockedReason, { exact: true }).isVisible(), true);
  await play(findRoute(state => state.sceneId === 'ending_escape', { sceneId: 'staff_exit', inventory: [] }));
  console.log('PASS locked exit explanation, recovery, key collection and escape');

  await restart();
  await play(findRoute(state => state.inventory.includes('staff_key')));
  assert.equal(await page.getByText('Staff key', { exact: true }).isVisible(), true);
  await restart();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'BUTTON');
  const keyboardLabel = await page.evaluate(() => document.activeElement.textContent);
  const keyboardChoice = story.scenes.arrival.choices.find(choice => keyboardLabel.startsWith(choice.label));
  assert.ok(keyboardChoice, 'First Tab reaches a story choice');
  await page.keyboard.press('Enter');
  await expectScene(keyboardChoice.target);
  await restart();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  await expectScene(keyboardChoice.target);
  console.log('PASS key reset, Tab, Enter and Space navigation');

  await restart();
  const firstChoice = story.scenes.arrival.choices[0];
  await page.getByRole('button', { name: firstChoice.label, exact: true }).evaluate(button => {
    button.click();
    button.click(); // A queued event on the obsolete render must be ignored.
  });
  await expectScene(firstChoice.target);
  for (let index = 0; index < 5; index++) await restart();
  await play(findRoute(state => state.inventory.includes('staff_key')));
  await page.reload();
  await expectScene('arrival');
  assert.equal(await page.getByText('Staff key', { exact: true }).count(), 0);
  assert.deepEqual(errors, [], 'No uncaught browser errors');
  const screenshot = join(tmpdir(), 'the-last-train-desktop.png');
  await page.screenshot({ path: screenshot, fullPage: true });
  console.log('PASS obsolete repeated click, repeated restarts, refresh reset, no uncaught errors');
  console.log(`Screenshot: ${screenshot}`);
} finally {
  await browser.close();
}
