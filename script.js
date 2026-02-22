const roundsEl = document.getElementById("rounds");
const scoreEl = document.getElementById("score");
const trustEl = document.getElementById("trust");
const corruptionEl = document.getElementById("corruption");
const title = document.getElementById("title");
const subtitle = document.getElementById("subtitle");
const goal = document.getElementById("goal");
const message = document.getElementById("message");
const log = document.getElementById("catLog");
const restartBtn = document.getElementById("restartBtn");

const buttons = {
  pet: document.getElementById("petBtn"),
  feed: document.getElementById("feedBtn"),
  rest: document.getElementById("restBtn")
};

const lines = {
  pet: [
    "Mochi bonks your hand and purrs.",
    "A kitten chases your shoelace in circles.",
    "Three cats pile into your lap at once."
  ],
  feed: [
    "The bowls empty instantly. Tiny meows thank you.",
    "A cat leaves half a fish at your feet like a gift.",
    "You hear crunching from somewhere behind the shed."
  ],
  rest: [
    "You sleep lightly while paws patrol the room.",
    "You wake to pawprints around your pillow.",
    "You dream of a cat with a human smile."
  ],
  cursed: [
    "One kitten has no shadow. Another has two.",
    "A collar tag reads your name in scratched metal.",
    "The purring continues even when every cat is staring silently.",
    "The moon appears in the water basin at noon.",
    "The cats knead symbols into the dirt around your bed."
  ]
};

let state;

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function addLog(text) {
  const li = document.createElement("li");
  li.textContent = text;
  log.prepend(li);
  if (log.children.length > 18) log.removeChild(log.lastChild);
}

function clamp(num, min, max) {
  return Math.max(min, Math.min(max, num));
}

function updateTheme() {
  const cursed = state.corruption >= 35;
  const glitchy = state.corruption >= 70;
  document.body.classList.toggle("cursed", cursed);
  document.body.classList.toggle("glitch", glitchy && Math.random() > 0.5);

  if (state.corruption < 35) {
    title.textContent = "Purradise Garden";
    subtitle.textContent = "Raise your rescued cats through 20 nights.";
  } else if (state.corruption < 70) {
    title.textContent = "Purradise Garden?";
    subtitle.textContent = "They still purr... but now they wait for answers.";
  } else {
    title.textContent = "THE GARDEN REMEMBERS";
    subtitle.textContent = "Every choice is being counted.";
  }
}

function render() {
  roundsEl.textContent = String(state.night);
  scoreEl.textContent = String(state.cats);
  trustEl.textContent = `${state.trust}%`;
  corruptionEl.textContent = `${state.corruption}%`;
  updateTheme();
}

function disableActions(disabled) {
  Object.values(buttons).forEach((btn) => {
    btn.disabled = disabled;
  });
}

function endGame(win) {
  disableActions(true);
  restartBtn.hidden = false;

  if (win) {
    goal.textContent = "Ending: Dawn breaks. The cats finally sleep, and so can you.";
    message.textContent = "You survived 20 nights. Something still watches from the garden gate.";
  } else {
    goal.textContent = "Ending: The loop closes. Your name is now on every collar.";
    message.textContent = "Trust collapsed. The cats lead you back to Night 1.";
  }
}

function applyAction(action) {
  if (state.ended) return;

  let trustDelta = 0;
  let corruptionDelta = 0;
  let catsDelta = 0;

  if (action === "pet") {
    trustDelta = 10;
    corruptionDelta = 3;
  } else if (action === "feed") {
    trustDelta = 7;
    corruptionDelta = 2;
    catsDelta = state.night % 4 === 0 ? 1 : 0;
  } else if (action === "rest") {
    trustDelta = -6;
    corruptionDelta = 8;
  }

  if (state.corruption >= 60) {
    trustDelta -= 4;
    corruptionDelta += 3;
  }

  state.trust = clamp(state.trust + trustDelta, 0, 100);
  state.corruption = clamp(state.corruption + corruptionDelta, 0, 100);
  state.cats = clamp(state.cats + catsDelta, 1, 9);

  const uncanny = state.corruption > 35 && Math.random() < state.corruption / 120;
  const line = uncanny ? randomItem(lines.cursed) : randomItem(lines[action]);

  message.textContent = line;
  addLog(`Night ${state.night} — ${action.toUpperCase()}: ${line}`);

  if (state.trust <= 0) {
    state.ended = true;
    render();
    endGame(false);
    return;
  }

  state.night += 1;
  if (state.night > 20) {
    state.night = 20;
    state.ended = true;
    render();
    endGame(true);
    return;
  }

  if (state.night > 14) {
    goal.textContent = "Goal: Final stretch. Keep trust above 25% before Night 20.";
  } else if (state.night > 8) {
    goal.textContent = "Goal: The cats are changing. Balance kindness with caution.";
  }

  render();
}

function resetGame() {
  state = {
    night: 1,
    cats: 1,
    trust: 60,
    corruption: 0,
    ended: false
  };
  log.innerHTML = "";
  goal.textContent = "Goal: Keep trust high and survive all 20 nights.";
  message.textContent = "Mochi rubs against your hand and purrs.";
  restartBtn.hidden = true;
  disableActions(false);
  render();
}

buttons.pet.addEventListener("click", () => applyAction("pet"));
buttons.feed.addEventListener("click", () => applyAction("feed"));
buttons.rest.addEventListener("click", () => applyAction("rest"));
restartBtn.addEventListener("click", resetGame);

resetGame();
