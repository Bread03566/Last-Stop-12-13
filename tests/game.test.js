import test from 'node:test';
import assert from 'node:assert/strict';
import { story } from '../src/story.js';
import { createInitialState, applyChoice, getViewModel } from '../src/engine.js';

const sceneIds = ['arrival', 'office', 'platform', 'staff_exit', 'carriage', 'ending_escape', 'ending_unknown', 'ending_rescue'];
const key = state => JSON.stringify([state.sceneId, [...state.inventory].sort()]);
const allowed = (choice, state) => choice.requires.every(item => state.inventory.includes(item));
const expectedNext = (choice, state) => ({ sceneId: choice.target, inventory: [...new Set([...state.inventory, ...choice.grants])] });

// Enumerate from authored requirements independently of the engine under test.
function explore(initial = { sceneId: 'arrival', inventory: [] }) {
  const states = new Map();
  const edges = new Map();
  const queue = [initial];
  while (queue.length) {
    const state = queue.shift();
    const id = key(state);
    if (states.has(id)) continue;
    states.set(id, state);
    const next = story.scenes[state.sceneId].choices.filter(choice => allowed(choice, state)).map(choice => expectedNext(choice, state));
    edges.set(id, next.map(key));
    queue.push(...next);
  }
  return { states, edges };
}

function freeze(value) {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

function route(ids) {
  return ids.reduce((state, id) => {
    const next = applyChoice(story, state, id);
    assert.notStrictEqual(next, state, `Route action ${state.sceneId}.${id} must be available`);
    return next;
  }, createInitialState(story));
}

test('exact story schema, eight scene IDs, known items, and valid unique choices', () => {
  assert.deepEqual(Object.keys(story).sort(), ['items', 'scenes', 'startSceneId', 'title']);
  assert.equal(typeof story.title, 'string');
  assert.equal(story.startSceneId, 'arrival');
  assert.deepEqual(story.items, { staff_key: 'Staff key' });
  assert.deepEqual(Object.keys(story.scenes).sort(), [...sceneIds].sort());
  for (const [id, scene] of Object.entries(story.scenes)) {
    assert.deepEqual(Object.keys(scene).sort(), ['choices', 'ending', 'paragraphs', 'title']);
    assert.ok(typeof scene.title === 'string' && scene.title.length);
    assert.ok(Array.isArray(scene.paragraphs) && scene.paragraphs.length);
    assert.ok(scene.paragraphs.every(text => typeof text === 'string' && text.length));
    assert.ok(Array.isArray(scene.choices));
    assert.equal(new Set(scene.choices.map(choice => choice.id)).size, scene.choices.length, id);
    if (scene.ending === null) assert.ok(scene.choices.length >= 2 && scene.choices.length <= 3);
    for (const choice of scene.choices) {
      assert.deepEqual(Object.keys(choice).sort(), ['blockedReason', 'grants', 'id', 'label', 'requires', 'target']);
      assert.ok(typeof choice.id === 'string' && choice.id.length);
      assert.ok(typeof choice.label === 'string' && choice.label.length);
      assert.ok(Object.hasOwn(story.scenes, choice.target));
      for (const list of [choice.requires, choice.grants]) {
        assert.ok(Array.isArray(list));
        assert.ok(list.every(item => Object.hasOwn(story.items, item)));
      }
      assert.equal(typeof choice.blockedReason, 'string');
      if (choice.requires.length) assert.ok(choice.blockedReason.length);
      else assert.equal(choice.blockedReason, '');
    }
  }
});

test('exactly three correctly labeled terminal endings', () => {
  const endings = Object.entries(story.scenes).filter(([, scene]) => scene.ending !== null);
  assert.equal(endings.length, 3);
  for (const [id, scene] of endings) {
    assert.equal(id, `ending_${scene.ending}`);
    assert.ok(['escape', 'unknown', 'rescue'].includes(scene.ending));
    assert.deepEqual(scene.choices, []);
  }
});

test('initialization and restart return independent empty session states', () => {
  const first = createInitialState(story);
  const second = createInitialState(story);
  assert.deepEqual(first, { sceneId: 'arrival', inventory: [] });
  assert.deepEqual(second, first);
  assert.notStrictEqual(second, first);
  assert.notStrictEqual(second.inventory, first.inventory);
  first.inventory.push('staff_key');
  assert.deepEqual(createInitialState(story), { sceneId: 'arrival', inventory: [] });
});

test('inventory-aware exploration reaches every ending with no trapped non-ending states', () => {
  const { states, edges } = explore();
  assert.equal(states.size, 15);
  const endings = new Set([...states.values()].map(state => story.scenes[state.sceneId].ending).filter(Boolean));
  assert.deepEqual([...endings].sort(), ['escape', 'rescue', 'unknown']);
  const canFinish = new Set([...states].filter(([, state]) => story.scenes[state.sceneId].ending !== null).map(([id]) => id));
  let changed;
  do {
    changed = false;
    for (const [id, destinations] of edges) {
      if (!canFinish.has(id) && destinations.some(destination => canFinish.has(destination))) {
        canFinish.add(id);
        changed = true;
      }
    }
  } while (changed);
  assert.equal(canFinish.size, states.size, 'Every reachable state can finish');
  for (const [id, state] of states) {
    if (story.scenes[state.sceneId].ending === null) assert.ok(edges.get(id).length > 0);
    if (state.sceneId === 'ending_escape') assert.ok(state.inventory.includes('staff_key'));
  }
});

test('engine transitions match authored requirements and effects in every reachable state', () => {
  for (const state of explore().states.values()) {
    for (const choice of story.scenes[state.sceneId].choices) {
      const actual = applyChoice(story, state, choice.id);
      if (allowed(choice, state)) {
        assert.notStrictEqual(actual, state);
        assert.deepEqual(actual, expectedNext(choice, state));
        assert.notStrictEqual(actual.inventory, state.inventory);
      } else assert.strictEqual(actual, state);
    }
  }
});

test('direct calls cannot bypass staff key requirement or resolve another scene choice', () => {
  const locked = { sceneId: 'staff_exit', inventory: [] };
  assert.strictEqual(applyChoice(story, locked, 'unlock_exit'), locked);
  assert.equal(getViewModel(story, locked).choices.find(choice => choice.id === 'unlock_exit').enabled, false);
  const unlocked = applyChoice(story, { sceneId: 'staff_exit', inventory: ['staff_key'] }, 'unlock_exit');
  assert.equal(unlocked.sceneId, 'ending_escape');
  const initial = createInitialState(story);
  assert.strictEqual(applyChoice(story, initial, 'board_train'), initial);
});

test('the sole grant is the intentional office action; entering office alone grants nothing', () => {
  const grants = Object.entries(story.scenes).flatMap(([id, scene]) => scene.choices.filter(choice => choice.grants.length).map(choice => [id, choice.id, choice.grants]));
  assert.deepEqual(grants, [['office', 'secure_staff_key', ['staff_key']]]);
  assert.deepEqual(route(['inspect_office']).inventory, []);
  assert.deepEqual(route(['inspect_office', 'secure_staff_key']).inventory, ['staff_key']);
});

test('repeat key grants are idempotent and movement preserves inventory', () => {
  const state = route(['inspect_office', 'secure_staff_key', 'return_office', 'secure_staff_key', 'return_platform', 'inspect_carriage', 'step_back', 'find_staff_exit']);
  assert.deepEqual(state, { sceneId: 'staff_exit', inventory: ['staff_key'] });
});

test('documented ending and locked-exit recovery routes work from a fresh game', () => {
  assert.equal(route(['inspect_office', 'secure_staff_key', 'unlock_exit']).sceneId, 'ending_escape');
  assert.equal(route(['visit_platform', 'inspect_carriage', 'board_train']).sceneId, 'ending_unknown');
  assert.equal(route(['visit_platform', 'wait_until_dawn']).sceneId, 'ending_rescue');
  assert.equal(route(['find_staff_exit', 'return_office', 'secure_staff_key', 'unlock_exit']).sceneId, 'ending_escape');
});

test('unknown and terminal choices preserve the identical state', () => {
  for (const state of explore().states.values()) {
    for (const invalid of ['missing', '', null, undefined]) assert.strictEqual(applyChoice(story, state, invalid), state);
    if (story.scenes[state.sceneId].ending !== null) {
      assert.deepEqual(getViewModel(story, state).choices, []);
      for (const choiceId of ['unlock_exit', 'board_train', 'wait_until_dawn']) assert.strictEqual(applyChoice(story, state, choiceId), state);
    }
  }
});

test('transitions and view models preserve frozen story and previous states', () => {
  const frozenStory = freeze(structuredClone(story));
  const snapshot = JSON.stringify(frozenStory);
  for (const original of explore().states.values()) {
    const state = freeze(structuredClone(original));
    for (const choice of frozenStory.scenes[state.sceneId].choices) applyChoice(frozenStory, state, choice.id);
    getViewModel(frozenStory, state);
    assert.deepEqual(state, original);
  }
  assert.equal(JSON.stringify(frozenStory), snapshot);
});

test('view models have exact fields, labels, enabled flags, and blocked explanations', () => {
  for (const state of explore().states.values()) {
    const scene = story.scenes[state.sceneId];
    const vm = getViewModel(story, state);
    assert.deepEqual(Object.keys(vm).sort(), ['choices', 'ending', 'gameTitle', 'inventoryLabels', 'paragraphs', 'sceneId', 'sceneTitle']);
    assert.equal(vm.gameTitle, story.title);
    assert.equal(vm.sceneId, state.sceneId);
    assert.equal(vm.sceneTitle, scene.title);
    assert.deepEqual(vm.paragraphs, scene.paragraphs);
    assert.deepEqual(vm.inventoryLabels, state.inventory.map(id => story.items[id]));
    assert.equal(vm.ending, scene.ending);
    assert.deepEqual(vm.choices, scene.choices.map(choice => ({ id: choice.id, label: choice.label, enabled: allowed(choice, state), blockedReason: allowed(choice, state) ? '' : choice.blockedReason })));
  }
});

test('requirements are all-of and checked before a choice can grant its own missing item', () => {
  const fixture = structuredClone(story);
  fixture.scenes.staff_exit.choices[0].requires = ['staff_key', 'permit'];
  fixture.scenes.staff_exit.choices[0].grants = ['permit'];
  const partial = { sceneId: 'staff_exit', inventory: ['staff_key'] };
  assert.strictEqual(applyChoice(fixture, partial, 'unlock_exit'), partial);
  assert.equal(getViewModel(fixture, partial).choices[0].enabled, false);
  assert.equal(applyChoice(fixture, { sceneId: 'staff_exit', inventory: ['staff_key', 'permit'] }, 'unlock_exit').sceneId, 'ending_escape');
});
