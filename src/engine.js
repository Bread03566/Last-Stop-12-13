/** Create a fresh session with an independent inventory. */
export function createInitialState(story) {
  return { sceneId: story.startSceneId, inventory: [] };
}

function hasRequirements(choice, inventory) {
  return choice.requires.every((itemId) => inventory.includes(itemId));
}

/** Resolve current-scene actions, checking requirements before any effects. */
export function applyChoice(story, state, choiceId) {
  const scene = story.scenes[state.sceneId];
  if (!scene || scene.ending !== null) return state;

  const choice = scene.choices.find((candidate) => candidate.id === choiceId);
  if (!choice || !hasRequirements(choice, state.inventory)) return state;
  if (!Object.hasOwn(story.scenes, choice.target)) return state;

  return {
    sceneId: choice.target,
    inventory: [...new Set([...state.inventory, ...choice.grants])],
  };
}

/** Project authored content and availability into a DOM-independent view. */
export function getViewModel(story, state) {
  const scene = story.scenes[state.sceneId];

  return {
    gameTitle: story.title,
    sceneId: state.sceneId,
    sceneTitle: scene.title,
    paragraphs: [...scene.paragraphs],
    inventoryLabels: state.inventory.map((itemId) => story.items[itemId]),
    ending: scene.ending,
    choices: scene.choices.map((choice) => {
      const enabled = hasRequirements(choice, state.inventory);
      return {
        id: choice.id,
        label: choice.label,
        enabled,
        blockedReason: enabled ? '' : choice.blockedReason,
      };
    }),
  };
}
