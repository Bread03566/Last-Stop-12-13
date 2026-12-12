/** The DOM handles accessible controls and captions; gameplay owns their meaning. */
export function createInterface(root) {
  root.innerHTML = `
    <div class="game-shell">
      <header class="masthead">
        <div class="identity">
          <p class="anthology">UNWRITTEN PATHS</p>
          <div class="title-row">
            <h1 id="masthead-title">Unwritten Paths</h1>
            <span class="demo-tag" id="demo-tag" hidden>Demo</span>
          </div>
        </div>
        <div class="settings" id="game-settings" hidden>
          <button type="button" id="settings-button" aria-haspopup="true" aria-expanded="false" aria-controls="settings-menu">Settings</button>
          <div id="settings-menu" class="settings-menu" role="group" aria-label="Game settings" hidden>
            <button type="button" id="fullscreen-button" aria-pressed="false">Full screen</button>
            <button type="button" id="mute-button" aria-pressed="false">Mute audio</button>
            <button type="button" id="restart-button">Restart</button>
            <button type="button" id="dashboard-button">Dashboard</button>
          </div>
        </div>
      </header>
      <section id="dashboard" class="dashboard" aria-labelledby="dashboard-heading">
        <div class="dashboard-intro">
          <div>
            <p class="dashboard-eyebrow">STORY DASHBOARD · STANDALONE STORIES</p>
            <h2 id="dashboard-heading" tabindex="-1">Play the standalone demo</h2>
            <p class="dashboard-copy">Each title here is its own separate, unconnected story. Right now only The Last Train demo is playable—Story 1, Story 2, and Story 3 are completely different stories coming soon.</p>
          </div>
        </div>
        <article class="story-card story-card-demo" aria-labelledby="demo-story-title">
          <canvas class="story-still" width="440" height="220" aria-hidden="true"></canvas>
          <div class="story-card-top">
            <span class="story-badge story-badge-live"><span class="signal" aria-hidden="true"></span>Playable demo</span>
            <span class="story-meta">Standalone story · Sta. Brigida · 3 endings</span>
          </div>
          <div class="story-card-body">
            <h3 id="demo-story-title">The Last Train</h3>
            <p>You wake at an empty Manila railway station at 12:13 AM. Check your phone, explore the concourse and night office, and choose how to leave before the unlisted train departs.</p>
          </div>
          <div class="story-card-footer">
            <p class="story-note" id="demo-endings-note">Standalone demo · 0 / 3 endings discovered</p>
            <button type="button" class="primary" id="play-demo-button">Play demo</button>
          </div>
        </article>
        <div class="upcoming-header">
          <p class="upcoming-label">OTHER STORIES · NOT CONNECTED</p>
          <p class="upcoming-note">Coming soon</p>
        </div>
        <div class="story-grid" role="list">
          <article class="story-card story-card-upcoming" role="listitem" aria-labelledby="story-1-title">
            <div class="story-card-top">
              <span class="story-index">01</span>
              <span class="story-badge story-badge-soon">Coming soon</span>
            </div>
            <div class="story-card-body">
              <h3 id="story-1-title">Story 1</h3>
              <p>A separate, standalone story with its own setting, characters, and endings—not connected to the demo.</p>
            </div>
            <div class="story-card-footer">
              <button type="button" class="soon-button" disabled>Coming soon</button>
            </div>
          </article>
          <article class="story-card story-card-upcoming" role="listitem" aria-labelledby="story-2-title">
            <div class="story-card-top">
              <span class="story-index">02</span>
              <span class="story-badge story-badge-soon">Coming soon</span>
            </div>
            <div class="story-card-body">
              <h3 id="story-2-title">Story 2</h3>
              <p>Another independent story with a completely different world, plot, and choices—not connected to the other titles.</p>
            </div>
            <div class="story-card-footer">
              <button type="button" class="soon-button" disabled>Coming soon</button>
            </div>
          </article>
          <article class="story-card story-card-upcoming" role="listitem" aria-labelledby="story-3-title">
            <div class="story-card-top">
              <span class="story-index">03</span>
              <span class="story-badge story-badge-soon">Coming soon</span>
            </div>
            <div class="story-card-body">
              <h3 id="story-3-title">Story 3</h3>
              <p>Its own standalone mystery and branching paths—completely separate from the demo, Story 1, and Story 2.</p>
            </div>
            <div class="story-card-footer">
              <button type="button" class="soon-button" disabled>Coming soon</button>
            </div>
          </article>
        </div>
      </section>
      <section class="station" aria-labelledby="scene-heading" hidden>
        <div class="station-bar">
          <div class="station-location">
            <span class="signal" aria-hidden="true"></span>
            <div>
              <p>STA. BRIGIDA · MANILA · DEMO</p>
              <h2 id="scene-heading" tabindex="-1"></h2>
            </div>
          </div>
          <time id="station-time">12:13 AM</time>
        </div>
        <div id="stage">
          <canvas id="world" width="512" height="220" aria-hidden="true"></canvas>
          <p id="caption" class="scene-subtitle" role="status" aria-live="polite"></p>
          <div id="dialogue-line" class="scene-subtitle" aria-hidden="true" hidden>
            <p id="line"></p>
          </div>
          <button type="button" id="prompt" hidden><kbd aria-hidden="true">E</kbd><span></span></button>
          <div id="phone-view" aria-hidden="true" hidden>
            <div class="phone-screen">
              <div class="phone-status"><span id="phone-time"></span><span id="phone-signal"></span></div>
              <p class="phone-recipient">Ma</p>
              <p id="phone-message" class="phone-message"></p>
              <p id="phone-status-note" class="phone-unsent">Not sent</p>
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
          <div id="lock-game" role="dialog" aria-labelledby="lock-title" aria-describedby="lock-hint" hidden>
            <div class="lock-header">
              <p class="lock-eyebrow" id="lock-eyebrow">JAMMED STAFF LOCK</p>
              <div class="lock-pins" aria-label="Challenge progress">
                <span class="lock-pin"></span>
                <span class="lock-pin"></span>
                <span class="lock-pin"></span>
              </div>
            </div>
            <h3 id="lock-title">Turn the Staff key</h3>
            <p id="lock-hint">Press <kbd>E</kbd>, <kbd>Space</kbd>, or <strong>Turn key</strong> inside the glowing brass zone.</p>
            <div class="lock-track" id="lock-track">
              <div class="lock-zone" id="lock-zone"></div>
              <div class="lock-needle" id="lock-needle"></div>
            </div>
            <p id="lock-feedback" class="lock-feedback" role="status" aria-live="polite"></p>
            <div class="lock-actions">
              <button type="button" class="primary" id="lock-turn-button">Turn key</button>
              <button type="button" id="lock-cancel-button">Step back</button>
            </div>
          </div>
          <div id="radio-game" role="dialog" aria-labelledby="radio-title" aria-describedby="radio-hint" hidden>
            <div class="lock-header">
              <p class="lock-eyebrow">STATION RADIO · CHANNEL SCAN</p>
              <span class="radio-freq" id="radio-freq">118.5 MHz</span>
            </div>
            <h3 id="radio-title">Find the guard’s frequency</h3>
            <p id="radio-hint">Use <kbd>←</kbd> <kbd>→</kbd> or the buttons to clear the static, then press <strong>Tune in</strong>.</p>
            <div class="radio-meter-wrap">
              <span class="radio-meter-label">SIGNAL</span>
              <div class="radio-meter"><div class="radio-meter-fill" id="radio-signal"></div></div>
            </div>
            <div class="radio-tune-row">
              <button type="button" id="radio-down-button" aria-label="Decrease frequency">− 0.4</button>
              <button type="button" class="primary" id="radio-lock-button">Tune in</button>
              <button type="button" id="radio-up-button" aria-label="Increase frequency">+ 0.4</button>
            </div>
            <p id="radio-feedback" class="lock-feedback" role="status" aria-live="polite"></p>
            <div class="lock-actions">
              <button type="button" id="radio-cancel-button">Step back</button>
            </div>
          </div>
        </div>
        <p class="visually-hidden" id="pickup-status" role="status"></p>
        <div class="information">
          <div class="controls" aria-label="Player controls">
            <div class="directions">
              <button type="button" data-move="left" aria-label="Walk left">←</button>
              <button type="button" data-move="right" aria-label="Walk right">→</button>
              <span class="control-hint"><kbd>A</kbd> <kbd>D</kbd> / <kbd>←</kbd> <kbd>→</kbd> Walk</span>
            </div>
            <button type="button" id="interact-button"><kbd aria-hidden="true">E</kbd> Interact</button>
          </div>
          <section id="dialogue" aria-labelledby="speaker" hidden>
            <h3 id="speaker" class="visually-hidden"></h3>
            <div id="dialogue-actions"></div>
          </section>
          <p id="dialogue-announce" class="visually-hidden" aria-live="polite" aria-atomic="true"></p>
          <p class="inventory"><span>POCKETS</span> <strong id="inventory"></strong></p>
        </div>
        <section id="ending-summary" aria-labelledby="ending-heading" hidden>
          <div class="ending-copy">
            <h3 id="ending-heading" tabindex="-1">The End</h3>
            <p id="ending-outcome"></p>
            <p id="ending-progress" class="ending-progress"></p>
            <ul id="ending-list" class="ending-list" aria-label="Endings discovered"></ul>
          </div>
          <div class="ending-actions">
            <button type="button" class="primary" id="play-again">Play again</button>
            <button type="button" id="ending-dashboard">Back to dashboard</button>
          </div>
        </section>
      </section>
    </div>`;

  const find = (selector) => root.querySelector(selector);
  const shell = find('.game-shell');
  const mastheadTitle = find('#masthead-title');
  const demoTag = find('#demo-tag');
  const settings = find('#game-settings');
  const settingsButton = find('#settings-button');
  const settingsMenu = find('#settings-menu');
  const dashboard = find('#dashboard');
  const dashboardHeading = find('#dashboard-heading');
  const demoEndingsNote = find('#demo-endings-note');
  const playDemo = find('#play-demo-button');
  const dashboardButton = find('#dashboard-button');
  const endingDashboard = find('#ending-dashboard');
  const station = find('.station');
  const heading = find('#scene-heading');
  const prompt = find('#prompt');
  const caption = find('#caption');
  const dialogue = find('#dialogue');
  const dialogueLine = find('#dialogue-line');
  const line = find('#line');
  const dialogueAnnounce = find('#dialogue-announce');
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
  const lockGame = find('#lock-game');
  const lockEyebrow = find('#lock-eyebrow');
  const lockTitle = find('#lock-title');
  const lockHint = find('#lock-hint');
  const lockTrack = find('#lock-track');
  const lockZone = find('#lock-zone');
  const lockNeedle = find('#lock-needle');
  const lockFeedback = find('#lock-feedback');
  const lockTurn = find('#lock-turn-button');
  const lockCancel = find('#lock-cancel-button');
  const lockPins = root.querySelectorAll('.lock-pin');
  const radioGame = find('#radio-game');
  const radioFreq = find('#radio-freq');
  const radioSignal = find('#radio-signal');
  const radioFeedback = find('#radio-feedback');
  const radioDown = find('#radio-down-button');
  const radioUp = find('#radio-up-button');
  const radioLock = find('#radio-lock-button');
  const radioCancel = find('#radio-cancel-button');
  const restart = find('#restart-button');
  const ending = find('#ending-summary');
  const endingProgress = find('#ending-progress');
  const endingList = find('#ending-list');

  function setSettingsOpen(open, restoreFocus = false) {
    settingsMenu.hidden = !open;
    settingsButton.setAttribute('aria-expanded', String(open));
    if (!open && restoreFocus) settingsButton.focus({ preventScroll: true });
  }

  settingsButton.addEventListener('click', () => {
    setSettingsOpen(settingsMenu.hidden);
  });
  for (const item of [fullscreen, restart, dashboardButton]) {
    item.addEventListener('click', () => setSettingsOpen(false));
  }
  document.addEventListener('pointerdown', event => {
    if (!settingsMenu.hidden && !settings.contains(event.target)) setSettingsOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !settingsMenu.hidden) {
      event.preventDefault();
      event.stopImmediatePropagation();
      setSettingsOpen(false, true);
    }
  }, true);
  let promptInset = 0;
  let promptPosition;
  let anchor = null;
  let stageWidth = 0;
  let stageHeight = 0;
  let bubbleWidth = 0;
  let bubbleHeight = 0;
  let lastBubbleLeft = null;
  let lastBubbleTop = null;
  let lastTailX = null;

  function clearBubblePosition() {
    lastBubbleLeft = null;
    lastBubbleTop = null;
    lastTailX = null;
    dialogueLine.style.removeProperty('left');
    dialogueLine.style.removeProperty('top');
    dialogueLine.style.removeProperty('--tail-x');
  }

  function positionBubble() {
    if (!anchor || dialogueLine.hidden) return;
    const sw = stageWidth || stage.clientWidth;
    const sh = stageHeight || stage.clientHeight;
    const bw = bubbleWidth || dialogueLine.offsetWidth;
    const bh = bubbleHeight || dialogueLine.offsetHeight;
    if (!sw || !sh || !bw || !bh) return;
    let drawW = sw;
    let drawH = sh;
    let offsetX = 0;
    let offsetY = 0;
    if (stage.dataset.scene === 'intro' && canvas.width && canvas.height) {
      const scale = Math.min(sw / canvas.width, sh / canvas.height);
      drawW = canvas.width * scale;
      drawH = canvas.height * scale;
      offsetX = (sw - drawW) / 2;
      offsetY = (sh - drawH) / 2;
    }
    const x = Math.round(offsetX + drawW * anchor.x);
    const y = Math.round(offsetY + drawH * anchor.y);
    const left = Math.round(Math.max(6, Math.min(x - Math.round(bw / 2), sw - bw - 6)));
    const top = Math.round(Math.max(4, y - bh - 12));
    const tail = Math.round(Math.max(10, Math.min(x - left, bw - 10)));
    if (left !== lastBubbleLeft) {
      dialogueLine.style.left = left + 'px';
      lastBubbleLeft = left;
    }
    if (top !== lastBubbleTop) {
      dialogueLine.style.top = top + 'px';
      lastBubbleTop = top;
    }
    if (tail !== lastTailX) {
      dialogueLine.style.setProperty('--tail-x', tail + 'px');
      lastTailX = tail;
    }
  }

  // Only measure on resize or when a new line changes the bubble dimensions.
  const overlaySize = new ResizeObserver(entries => {
    for (const entry of entries) {
      if (entry.target === stage) {
        stageWidth = entry.contentRect.width;
        stageHeight = entry.contentRect.height;
      } else {
        bubbleWidth = dialogueLine.offsetWidth;
        bubbleHeight = dialogueLine.offsetHeight;
      }
    }
    positionBubble();
  });
  overlaySize.observe(stage);
  overlaySize.observe(dialogueLine);

  return {
    shell, heading, prompt, stage, canvas, fullscreen, mute, storyStill: find('.story-still'),
    playDemo, dashboardButton, endingDashboard, dialogueLine,
    lockTurn, lockCancel, radioDown, radioUp, radioLock, radioCancel,
    restart,
    playAgain: find('#play-again'),
    interact: find('#interact-button'),
    directions: root.querySelectorAll('[data-move]'),
    showDashboard(started, discoveredCount = 0) {
      setSettingsOpen(false);
      dashboard.hidden = false;
      station.hidden = true;
      settings.hidden = true;
      demoTag.hidden = true;
      mastheadTitle.textContent = 'Unwritten Paths';
      playDemo.textContent = started ? 'Resume demo' : 'Play demo';
      demoEndingsNote.textContent = discoveredCount > 0
        ? `Standalone demo · ${discoveredCount} / 3 endings discovered`
        : 'Standalone demo · 3 endings to discover';
      dashboardHeading.focus({ preventScroll: true });
    },
    showGame() {
      dashboard.hidden = true;
      station.hidden = false;
      settings.hidden = false;
      demoTag.hidden = false;
      mastheadTitle.textContent = 'The Last Train';
    },
    showIntroBeat(index) {
      const beats = [
        ['Overtime', '11:48 PM', 'Late shift at the office'],
        ['Running Late', '11:57 PM', 'Noticing the time at the office'],
        ['Catching the Last Train', '12:09 AM', 'Rushing through the rain to Sta. Brigida'],
      ];
      const [title, labelTime, ariaLabel] = beats[index] ?? beats[0];
      stage.dataset.scene = 'intro';
      stage.setAttribute('role', 'group');
      stage.setAttribute('aria-label', ariaLabel);
      heading.textContent = title;
      find('#inventory').textContent = 'Empty';
      time.textContent = labelTime;
      controls.hidden = true;
      ending.hidden = true;
      pickup.hidden = true;
      lockGame.hidden = true;
      radioGame.hidden = true;
      pickupStatus.textContent = '';
    },
    showScene(view, name) {
      caption.hidden = false;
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
      lockGame.hidden = true;
      radioGame.hidden = true;
      pickupStatus.textContent = '';
      heading.focus({ preventScroll: true });
    },
    setCaption(text) {
      if (caption.textContent !== text) caption.textContent = text;
    },
    setInventory(labels) {
      find('#inventory').textContent = labels.join(', ') || 'Empty';
    },
    setDialogueLine(text) {
      if (line.textContent !== text) line.textContent = text;
    },
    setSpeakerAnchor(point) {
      if (!point && !anchor) return;
      const wasAnchored = Boolean(anchor);
      anchor = point;
      dialogueLine.classList.toggle('speech-bubble', Boolean(point));
      if (point) {
        if (!wasAnchored && !dialogueLine.hidden) {
          bubbleWidth = dialogueLine.offsetWidth;
          bubbleHeight = dialogueLine.offsetHeight;
        }
        positionBubble();
      } else {
        clearBubblePosition();
      }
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
    showDialogue(page, buttons, { inspection, index, total, visibleText }) {
      find('#speaker').textContent = page[0];
      const text = visibleText ?? page[1];
      line.textContent = text;
      dialogueLine.dataset.fullText = page[1];
      caption.hidden = true;
      dialogueLine.hidden = false;
      if (anchor) {
        bubbleWidth = dialogueLine.offsetWidth;
        bubbleHeight = dialogueLine.offsetHeight;
        positionBubble();
      }
      dialogueAnnounce.textContent = `${page[0]}. ${page[1]}`;
      phone.hidden = inspection?.kind !== 'phone';
      log.hidden = inspection?.kind !== 'log';
      if (!phone.hidden) {
        find('#phone-time').textContent = inspection.time;
        find('#phone-signal').textContent = inspection.signal;
        find('#phone-message').textContent = inspection.message;
        const statusNote = find('#phone-status-note');
        statusNote.textContent = inspection.status ?? 'Not sent';
        statusNote.classList.toggle('is-sent', Boolean(inspection.sent));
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
      dialogueLine.hidden = true;
      anchor = null;
      dialogueLine.classList.remove('speech-bubble');
      clearBubblePosition();
      dialogueAnnounce.textContent = '';
      caption.hidden = false;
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
    showEnding(outcome, currentEnding, discovered = new Set()) {
      const catalog = [
        { id: 'escape', title: 'Escape · Angkas Ride', clue: 'Search the Night Office for a key to the staff exit.' },
        { id: 'unknown', title: 'Unknown · The 12:13 Train', clue: 'Step up to the open carriage doors on Platform 1.' },
        { id: 'rescue', title: 'Rescue · Wait Until Dawn', clue: 'Check the lit shelter bench at the far end of Platform 1.' },
      ];
      find('#ending-outcome').textContent = outcome;
      const count = discovered.size;
      const remaining = 3 - count;
      endingProgress.textContent = remaining > 0
        ? `Ending ${count} of 3 discovered — ${remaining} more ${remaining === 1 ? 'ending' : 'endings'} to find! Play again and try another path.`
        : 'All 3 endings discovered! Thanks for playing The Last Train demo.';
      endingList.replaceChildren(...catalog.map(item => {
        const li = document.createElement('li');
        const unlocked = discovered.has(item.id);
        li.className = `ending-chip${unlocked ? ' is-unlocked' : ''}${item.id === currentEnding ? ' is-current' : ''}`;
        const label = document.createElement('strong');
        label.textContent = unlocked ? `✓ ${item.title}` : '??? Undiscovered ending';
        const note = document.createElement('span');
        note.textContent = unlocked
          ? (item.id === currentEnding ? 'Just unlocked' : 'Unlocked')
          : `Hint: ${item.clue}`;
        li.append(label, note);
        return li;
      }));
      ending.hidden = false;
      caption.hidden = true;
      find('#ending-heading').focus();
    },
    showLockGame({ eyebrow, title, hint, actionLabel, pin, zoneStart, zoneWidth, feedback }) {
      lockGame.hidden = false;
      if (eyebrow) lockEyebrow.textContent = eyebrow;
      if (title) lockTitle.textContent = title;
      if (hint) lockHint.textContent = hint;
      if (actionLabel) lockTurn.textContent = actionLabel;
      lockZone.style.left = `${zoneStart}%`;
      lockZone.style.width = `${zoneWidth}%`;
      lockFeedback.textContent = feedback || `Step ${pin + 1} of 3`;
      lockPins.forEach((el, index) => el.classList.toggle('is-set', index < pin));
      lockTrack.classList.remove('is-hit', 'is-miss');
      lockTurn.focus({ preventScroll: true });
    },
    updateLockNeedle(position) {
      lockNeedle.style.left = `${position}%`;
    },
    setLockFeedback(text, kind = '') {
      lockFeedback.textContent = text;
      lockTrack.classList.remove('is-hit', 'is-miss');
      if (kind) {
        void lockTrack.offsetWidth;
        lockTrack.classList.add(kind === 'hit' ? 'is-hit' : 'is-miss');
      }
    },
    hideLockGame() {
      lockGame.hidden = true;
      lockTrack.classList.remove('is-hit', 'is-miss');
    },
    showRadioGame(freq, strength, feedback) {
      radioGame.hidden = false;
      radioFreq.textContent = `${freq.toFixed(1)} MHz`;
      radioSignal.style.width = `${Math.round(strength * 100)}%`;
      radioSignal.classList.toggle('is-clear', strength >= 0.92);
      radioFeedback.textContent = feedback;
      radioLock.focus({ preventScroll: true });
    },
    updateRadioGame(freq, strength, feedback) {
      radioFreq.textContent = `${freq.toFixed(1)} MHz`;
      radioSignal.style.width = `${Math.round(strength * 100)}%`;
      radioSignal.classList.toggle('is-clear', strength >= 0.92);
      if (feedback !== undefined) radioFeedback.textContent = feedback;
    },
    hideRadioGame() {
      radioGame.hidden = true;
    },
  };
}
