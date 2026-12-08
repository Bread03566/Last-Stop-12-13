import { story } from './story.js';
import { createInitialState, applyChoice, getViewModel } from './engine.js';
import { renderGame } from './ui.js';

const root = document.getElementById('app');
let state = createInitialState(story);
let generation = 0;

function render() {
  const currentGeneration = ++generation;
  renderGame(root, getViewModel(story, state), {
    onChoose(choiceId) {
      if (currentGeneration !== generation) return;
      const nextState = applyChoice(story, state, choiceId);
      if (nextState === state) return;
      state = nextState;
      render();
    },
    onRestart() {
      if (currentGeneration !== generation) return;
      state = createInitialState(story);
      render();
    },
  });
}

render();
