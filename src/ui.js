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
          <button type="button" id="fullscreen-button" aria-pressed="false">Full screen</button>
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
          <div id="phone-view" aria-hidden="true" hidden>
            <div class="phone-screen">
              <div class="phone-status"><span id="phone-time"></span><span id="phone-signal"></span></div>
              <p class="phone-recipient">Ma</p>
              <p id="phone-message" class="phone-message"></p>
              <p class="phone-unsent">Not sent</p>
            </div>
          </div>
          <div id="log-view" aria-hidden="true" hidden>
            <div class="log-cover-page">
              <p class="log-station">Sta. Brigida</p>
              <p class="log-title">Night<br>log</p>
              <p id="log-page-number" class="log-station"></p>
            </div>
            <div class="log-entry-page">
              <p id="log-heading" class="log-station"></p>
              <p id="log-entry"></p>
            </div>
          </div>
          <div id="item-pickup" aria-hidden="true" hidden>
            <span class="pickup-key"></span>
            <p></p>
          </div>
        </div>
        <p class="visually-hidden" id="pickup-status" role="status"></p>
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
        <section id="ending-summary" aria-labelledby="ending-heading" hidden>
          <div>
            <h3 id="ending-heading" tabindex="-1">The End</h3>
            <p id="ending-outcome"></p>
          </div>
          <button type="button" class="primary" id="play-again">Play again</button>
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
  const shell = find('.game-shell');
  const heading = find('#scene-heading');
  const prompt = find('#prompt');
  const caption = find('#caption');
  const dialogue = find('#dialogue');
  const actions = find('#dialogue-actions');
  const time = find('#station-time');
  const controls = find('.controls');
  const fullscreen = find('#fullscreen-button');
  const mute = find('#mute-button');
  const stage = find('#stage');
  const canvas = find('#world');
  const phone = find('#phone-view');
  const log = find('#log-view');
  const pickup = find('#item-pickup');
  const pickupStatus = find('#pickup-status');
  const ending = find('#ending-summary');
  let promptInset = 0;
  let promptPosition;

  return {
    shell, heading, prompt, stage, canvas, fullscreen, mute,
    restart: find('#restart-button'),
    playAgain: find('#play-again'),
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
      ending.hidden = true;
      pickup.hidden = true;
      pickupStatus.textContent = '';
      heading.focus({ preventScroll: true });
    },
    setCaption(text) {
      if (caption.textContent !== text) caption.textContent = text;
    },
    setMute(muted) {
      mute.textContent = muted ? 'Unmute audio' : 'Mute audio';
      mute.setAttribute('aria-pressed', String(muted));
    },
    setFullscreen(active) {
      fullscreen.textContent = active ? 'Exit full screen' : 'Full screen';
      fullscreen.setAttribute('aria-pressed', String(active));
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
    showDialogue(page, buttons, { inspection, index, total }) {
      find('#speaker').textContent = page[0];
      find('#line').textContent = page[1];
      phone.hidden = inspection?.kind !== 'phone';
      log.hidden = inspection?.kind !== 'log';
      if (!phone.hidden) {
        find('#phone-time').textContent = inspection.time;
        find('#phone-signal').textContent = inspection.signal;
        find('#phone-message').textContent = inspection.message;
      }
      if (!log.hidden) {
        const [, note] = page[0].split(' · ');
        find('#log-heading').textContent = note ?? 'Reports';
        find('#log-page-number').textContent = `${index + 1} / ${total}`;
        find('#log-entry').textContent = page[1];
      }
      actions.replaceChildren(...buttons.map(({ label, run, primary }) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        if (primary) button.className = 'primary';
        button.addEventListener('click', run);
        return button;
      }));
      dialogue.hidden = false;
      actions.firstElementChild.focus();
    },
    hideDialogue() {
      dialogue.hidden = true;
      phone.hidden = true;
      log.hidden = true;
      actions.replaceChildren();
    },
    showPickup(item) {
      const text = `${item} acquired`;
      pickup.querySelector('p').textContent = text;
      pickup.hidden = false;
      pickupStatus.textContent = text;
    },
    hidePickup() {
      pickup.hidden = true;
    },
    showEnding(outcome) {
      find('#ending-outcome').textContent = outcome;
      ending.hidden = false;
      find('#ending-heading').focus();
    },
  };
}
