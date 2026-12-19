"use strict";

const STORAGE_KEY = "team-earth-actions-v1";
const form = document.querySelector("#action-form");
const titleInput = document.querySelector("#action-title");
const locationInput = document.querySelector("#action-location");
const goalInput = document.querySelector("#action-goal");
const list = document.querySelector("#action-list");
const message = document.querySelector("#app-message");
const totalCount = document.querySelector("#total-count");
const completedCount = document.querySelector("#completed-count");
const filterButtons = document.querySelectorAll("[data-filter]");

let activeFilter = "all";
let actions = loadActions();

function loadActions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || !parsed.every(isAction)) {
      throw new TypeError("Saved action list has an invalid format.");
    }
    return parsed;
  } catch {
    message.textContent = "Saved actions could not be read. Adding an action may replace unreadable data.";
    return [];
  }
}

function isAction(item) {
  return item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.location === "string" &&
    typeof item.goal === "string" &&
    typeof item.outcome === "string" &&
    (item.status === "open" || item.status === "completed");
}

function saveActions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actions));
    message.textContent = "";
    return true;
  } catch {
    message.textContent = "Could not save changes in this browser. Check storage availability and try again.";
    return false;
  }
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function renderEmptyState() {
  const empty = makeElement("div", "empty-state");
  empty.append(makeElement("span", "empty-icon", "＋"));
  const heading = makeElement("strong", "", activeFilter === "all" ? "Your action list is ready" : "No actions here yet");
  empty.append(heading);
  empty.append(makeElement(
    "span",
    "",
    activeFilter === "all" ? "Add one action to give your team a place to start." : "Try another filter or add a new action."
  ));
  list.append(empty);
}

function renderAction(action) {
  const card = makeElement("article", `action-card${action.status === "completed" ? " is-completed" : ""}`);
  const top = makeElement("div", "card-top");
  top.append(makeElement("h3", "card-title", action.title));
  top.append(makeElement("span", "status-pill", action.status === "completed" ? "Completed" : "In progress"));
  card.append(top);

  if (action.location) card.append(makeElement("p", "card-meta", `⌖  ${action.location}`));
  if (action.goal) {
    const goal = makeElement("p", "card-goal");
    goal.append(makeElement("strong", "", "Goal: "));
    goal.append(document.createTextNode(action.goal));
    card.append(goal);
  }
  if (action.outcome) {
    const outcome = makeElement("p", "card-outcome");
    outcome.append(makeElement("strong", "", "Result: "));
    outcome.append(document.createTextNode(action.outcome));
    card.append(outcome);
  }

  const controls = makeElement("div", "card-bottom");
  const toggle = makeElement("button", "card-action", action.status === "completed" ? "Reopen" : "Mark complete");
  toggle.type = "button";
  toggle.addEventListener("click", () => {
    if (action.status === "open") {
      const result = window.prompt("What did your team accomplish? (Optional)", action.outcome);
      if (result === null) return;
      action.outcome = result.trim().slice(0, 240);
      action.status = "completed";
    } else {
      action.status = "open";
    }
    saveActions();
    render();
  });

  const remove = makeElement("button", "card-action delete", "Delete");
  remove.type = "button";
  remove.addEventListener("click", () => {
    actions = actions.filter((item) => item.id !== action.id);
    saveActions();
    render();
  });

  controls.append(toggle, remove);
  card.append(controls);
  return card;
}

function render() {
  list.replaceChildren();
  totalCount.textContent = String(actions.length);
  completedCount.textContent = String(actions.filter((action) => action.status === "completed").length);

  const visible = actions.filter((action) => activeFilter === "all" || action.status === activeFilter);
  if (visible.length === 0) {
    renderEmptyState();
    return;
  }

  visible.forEach((action) => list.append(renderAction(action)));
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  actions.unshift({
    id: typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`,
    title: title.slice(0, 100),
    location: locationInput.value.trim().slice(0, 100),
    goal: goalInput.value.trim().slice(0, 240),
    outcome: "",
    status: "open"
  });
  saveActions();
  form.reset();
  titleInput.focus();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    render();
  });
});

render();
