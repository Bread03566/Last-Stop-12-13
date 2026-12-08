/** Render supplied plain text and replace the old DOM and its event handlers. */
export function renderGame(rootElement, viewModel, { onChoose, onRestart }) {
  const document = rootElement.ownerDocument;
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const shell = element('div', 'game-shell');
  const header = element('header', 'masthead');
  const identity = element('div', 'identity');
  identity.append(
    element('p', 'eyebrow', 'Night service · An interactive mystery'),
    element('h1', 'game-title', viewModel.gameTitle),
  );
  const restart = element('button', 'restart-button', 'Restart story');
  restart.type = 'button';
  restart.addEventListener('click', () => onRestart());
  header.append(identity, restart);

  const layout = element('div', 'story-layout');
  const article = element('article', 'story-card');
  article.dataset.scene = viewModel.sceneId;
  article.setAttribute('aria-labelledby', 'scene-heading');
  article.append(element('p', 'scene-marker', viewModel.ending ? 'Journey complete' : 'The journey'));
  const heading = element('h2', 'scene-heading', viewModel.sceneTitle);
  heading.id = 'scene-heading';
  heading.tabIndex = -1;
  article.append(heading);
  const prose = element('div', 'story-prose');
  for (const paragraph of viewModel.paragraphs) prose.append(element('p', '', paragraph));
  article.append(prose);

  if (viewModel.ending) {
    const ending = element('div', 'ending-note');
    const symbol = element('span', 'ending-symbol', '◆');
    symbol.setAttribute('aria-hidden', 'true');
    ending.append(symbol, element('p', '', 'Your journey ends here. Restart to take another path.'));
    article.append(ending);
  } else {
    const choices = element('section', 'choices');
    choices.setAttribute('aria-labelledby', 'choices-heading');
    const choicesHeading = element('h3', 'section-label', 'Your next move');
    choicesHeading.id = 'choices-heading';
    choices.append(choicesHeading);
    const list = element('ul', 'choice-list');
    viewModel.choices.forEach((choice, index) => {
      const item = element('li', 'choice-item');
      const button = element('button', 'choice-button');
      button.type = 'button';
      button.disabled = !choice.enabled;
      button.append(element('span', 'choice-label', choice.label));
      const arrow = element('span', 'choice-arrow', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      button.append(arrow);
      button.addEventListener('click', () => onChoose(choice.id));
      item.append(button);
      if (!choice.enabled && choice.blockedReason) {
        const reason = element('p', 'blocked-reason', choice.blockedReason);
        reason.id = `choice-reason-${index}`;
        button.setAttribute('aria-describedby', reason.id);
        item.append(reason);
      }
      list.append(item);
    });
    choices.append(list);
    article.append(choices);
  }

  const inventory = element('aside', 'inventory');
  inventory.setAttribute('aria-labelledby', 'inventory-heading');
  const inventoryHeading = element('h2', 'section-label', 'Inventory');
  inventoryHeading.id = 'inventory-heading';
  inventory.append(inventoryHeading);
  if (viewModel.inventoryLabels.length) {
    const items = element('ul', 'inventory-list');
    for (const label of viewModel.inventoryLabels) items.append(element('li', 'inventory-item', label));
    inventory.append(items);
  } else {
    inventory.append(element('p', 'inventory-empty', 'Your pockets are empty.'));
  }
  inventory.append(element('p', 'inventory-hint', 'What you carry may open a way forward.'));
  layout.append(article, inventory);
  shell.append(header, layout, element('footer', 'game-footer', 'Choose carefully. There is more than one way home.'));
  rootElement.replaceChildren(shell);
  heading.focus();
}
