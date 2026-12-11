/** The DOM handles accessible controls and captions; gameplay owns their meaning. */
export function createInterface(root) {
  root.innerHTML = `
    <div class="game-shell">
      <header class="masthead">
        <div class="identity">
          <p class="anthology">UNWRITTEN PATHS</p>
          <h1>The Last Train</h1>
        </div>
        <div class="settings">
          <button type="button" id="mute-button" aria-pressed="false">Mute audio</button>
          <button type="button" id="restart-button">Restart</button>
        </div>
      </header>
      <section class="station" aria-labelledby="scene-heading">
        <div class="station-bar">
          <div class="station-location">
            <span class="signal" aria-hidden="true"></span>
            <div>
              <p>STA. BRIGIDA · MANILA</p>
              <h2 id="scene-heading" tabindex="-1"></h2>
            </div>
          </div>
          <time id="station-time">12:13 AM</time>
        </div>
        <div id="stage">
          <canvas id="world" width="512" height="220" aria-hidden="true"></canvas>
          <button type="button" id="prompt" hidden><kbd aria-hidden="true">E</kbd><span></span></button>
        </div>
        <div class="information">
          <p id="caption" role="status" aria-live="polite"></p>
          <p class="inventory"><span>POCKETS</span> <strong id="inventory"></strong></p>
        </div>
        <section id="dialogue" aria-labelledby="speaker" hidden>
          <div id="dialogue-line" aria-live="polite" aria-atomic="true">
            <h3 id="speaker"></h3>
            <p id="line"></p>
          </div>
          <div id="dialogue-actions"></div>
        </section>
        <div class="controls" aria-label="Player controls">
          <div class="directions">
            <button type="button" data-move="left" aria-label="Walk left">←</button>
            <button type="button" data-move="right" aria-label="Walk right">→</button>
            <span class="control-hint"><kbd>A</kbd> <kbd>D</kbd> / <kbd>←</kbd> <kbd>→</kbd> Walk</span>
          </div>
          <button type="button" id="interact-button"><kbd aria-hidden="true">E</kbd> Interact</button>
        </div>
      </section>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const heading = find('#scene-heading');
  const prompt = find('#prompt');
  const caption = find('#caption');
  const dialogue = find('#dialogue');
  const actions = find('#dialogue-actions');
  const time = find('#station-time');
  const controls = find('.controls');
  const mute = find('#mute-button');
  const stage = find('#stage');
  const canvas = find('#world');
  let promptInset = 0;
  let promptPosition;

  return {
    heading, prompt, stage, canvas, mute,
    restart: find('#restart-button'),
    interact: find('#interact-button'),
    directions: root.querySelectorAll('[data-move]'),
    showScene(view, name) {
      stage.dataset.scene = view.sceneId;
      stage.setAttribute('role', 'group');
      stage.setAttribute('aria-label', name);
      heading.textContent = view.ending ? view.sceneTitle : name;
      find('#inventory').textContent = view.inventoryLabels.join(', ') || 'Empty';
      time.textContent = view.ending === 'escape' ? '12:14 AM'
        : view.ending === 'rescue' ? 'DAWN' : view.ending === 'unknown' ? '—:—' : '12:13 AM';
      controls.hidden = Boolean(view.ending);
      heading.focus({ preventScroll: true });
    },
    setCaption(text) {
      if (caption.textContent !== text) caption.textContent = text;
    },
    setMute(muted) {
      mute.textContent = muted ? 'Unmute audio' : 'Mute audio';
      mute.setAttribute('aria-pressed', String(muted));
    },
    showPrompt(target, label, position) {
      const text = prompt.lastElementChild;
      if (!target) {
        prompt.hidden = true;
        if (document.activeElement === prompt) heading.focus({ preventScroll: true });
        return;
      }
      const changed = prompt.hidden || text.textContent !== label;
      prompt.hidden = false;
      if (changed) {
        text.textContent = label;
        promptInset = Math.ceil(prompt.offsetWidth / 2) + 6;
      }
      const rounded = Math.round(position * 100) / 100;
      if (changed || rounded !== promptPosition) {
        prompt.style.left = `clamp(${promptInset}px, ${rounded}%, 100% - ${promptInset}px)`;
        promptPosition = rounded;
      }
    },
    showDialogue(page, buttons, focus = true) {
      find('#speaker').textContent = page[0];
      find('#line').textContent = page[1];
      actions.replaceChildren(...buttons.map(({ label, run, primary }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        if (primary) button.className = 'primary';
        button.addEventListener('click', run);
        return button;
      }));
      dialogue.hidden = false;
      if (focus) actions.firstElementChild.focus({ preventScroll: false });
    },
    hideDialogue() {
      dialogue.hidden = true;
      actions.replaceChildren();
    },
  };
}
