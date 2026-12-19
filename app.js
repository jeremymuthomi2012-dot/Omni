"use strict";

const STORAGE_KEY = "team-earth-actions-v1";
const form = document.querySelector("#action-form");
const formTitle = document.querySelector("#form-title");
const actionIdInput = document.querySelector("#action-id");
const titleInput = document.querySelector("#action-title");
const categoryInput = document.querySelector("#action-category");
const locationInput = document.querySelector("#action-location");
const dueDateInput = document.querySelector("#action-due-date");
const goalInput = document.querySelector("#action-goal");
const outcomeInput = document.querySelector("#action-outcome");
const submitButton = document.querySelector("#submit-action");
const cancelEditButton = document.querySelector("#cancel-edit");
const list = document.querySelector("#action-list");
const message = document.querySelector("#app-message");
const totalCount = document.querySelector("#total-count");
const completedCount = document.querySelector("#completed-count");
const filterButtons = document.querySelectorAll("[data-filter]");
const categoryFilter = document.querySelector("#category-filter");
const searchInput = document.querySelector("#action-search");
const exportButton = document.querySelector("#export-actions");
const importButton = document.querySelector("#import-actions");
const backupFileInput = document.querySelector("#backup-file");

let statusFilter = "all";
let actions = [];
let loadFailed = false;

function loadActions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    return TeamEarthData.parseActionList(saved);
  } catch {
    loadFailed = true;
    setMessage("Saved actions could not be read. Restore a backup before making changes.", true);
    return [];
  }
}

function setMessage(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("is-error", isError);
}

function persist(nextActions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextActions));
    actions = nextActions;
    loadFailed = false;
    form.querySelector('[type="submit"]').disabled = false;
    setMessage("Saved on this device.");
    return true;
  } catch {
    setMessage("Could not save changes in this browser. Check storage availability and try again.", true);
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

  let heading;
  let description;
  if (actions.length === 0) {
    heading = "Your action list is ready";
    description = "Add one action to give your team a place to start.";
  } else {
    heading = "No matching actions";
    description = "Try a different search or filter.";
  }
  empty.append(makeElement("strong", "", heading));
  empty.append(makeElement("span", "", description));
  list.append(empty);
}

function formatDueDate(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(year, month - 1, day));
}

function renderAction(action) {
  const card = makeElement("article", `action-card${action.status === "completed" ? " is-completed" : ""}`);
  const top = makeElement("div", "card-top");
  const titleGroup = makeElement("div", "card-title-group");
  titleGroup.append(makeElement("h3", "card-title", action.title));
  const tags = makeElement("div", "card-tags");
  tags.append(makeElement("span", "category-pill", action.category));
  tags.append(makeElement("span", "status-pill", action.status === "completed" ? "Completed" : "In progress"));
  top.append(titleGroup, tags);
  card.append(top);

  if (action.location) card.append(makeElement("p", "card-meta", `⌖  ${action.location}`));
  if (action.dueDate) {
    const today = new Date();
    const todayKey = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0")
    ].join("-");
    const overdue = action.status === "open" && action.dueDate < todayKey;
    card.append(makeElement("p", `card-meta${overdue ? " overdue" : ""}`, `${overdue ? "Overdue · " : "Target · "}${formatDueDate(action.dueDate)}`));
  }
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
  const edit = makeElement("button", "card-action", "Edit");
  edit.type = "button";
  edit.addEventListener("click", () => beginEdit(action));

  const toggle = makeElement("button", "card-action", action.status === "completed" ? "Reopen" : "Mark complete");
  toggle.type = "button";
  toggle.addEventListener("click", () => {
    const next = actions.map((item) => item.id === action.id
      ? { ...item, status: item.status === "open" ? "completed" : "open" }
      : item);
    if (persist(next)) render();
  });

  const remove = makeElement("button", "card-action delete", "Delete");
  remove.type = "button";
  remove.addEventListener("click", () => {
    if (!window.confirm(`Delete “${action.title}”? This cannot be undone.`)) return;
    const next = actions.filter((item) => item.id !== action.id);
    if (persist(next)) {
      if (actionIdInput.value === action.id) resetForm();
      render();
    }
  });

  controls.append(edit, toggle, remove);
  card.append(controls);
  return card;
}

function render() {
  list.replaceChildren();
  totalCount.textContent = String(actions.length);
  completedCount.textContent = String(actions.filter((action) => action.status === "completed").length);

  const visible = TeamEarthData.filterActions(actions, {
    status: statusFilter,
    category: categoryFilter.value,
    query: searchInput.value
  });
  if (visible.length === 0) {
    renderEmptyState();
    return;
  }

  visible.forEach((action) => list.append(renderAction(action)));
}

function resetForm() {
  form.reset();
  actionIdInput.value = "";
  formTitle.textContent = "Add an action";
  submitButton.textContent = "Add to action list";
  cancelEditButton.hidden = true;
}

function beginEdit(action) {
  actionIdInput.value = action.id;
  titleInput.value = action.title;
  categoryInput.value = action.category;
  locationInput.value = action.location;
  dueDateInput.value = action.dueDate;
  goalInput.value = action.goal;
  outcomeInput.value = action.outcome;
  formTitle.textContent = "Edit action";
  submitButton.textContent = "Save changes";
  cancelEditButton.hidden = false;
  form.scrollIntoView({ behavior: "smooth", block: "center" });
  titleInput.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (loadFailed) {
    setMessage("Restore a valid backup before making changes to unreadable saved data.", true);
    return;
  }

  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }
  if (!actionIdInput.value && actions.length >= TeamEarthData.MAX_ACTIONS) {
    setMessage(`This list is limited to ${TeamEarthData.MAX_ACTIONS} actions.`, true);
    return;
  }

  const id = actionIdInput.value || (
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`
  );
  const updated = TeamEarthData.normalizeAction({
    id,
    title: title.slice(0, 100),
    category: categoryInput.value,
    location: locationInput.value.trim().slice(0, 100),
    dueDate: dueDateInput.value,
    goal: goalInput.value.trim().slice(0, 240),
    outcome: outcomeInput.value.trim().slice(0, 240),
    status: actions.find((action) => action.id === id)?.status || "open"
  });
  const next = actionIdInput.value
    ? actions.map((action) => action.id === id ? updated : action)
    : [updated, ...actions];

  if (persist(next)) {
    resetForm();
    render();
  }
});

cancelEditButton.addEventListener("click", resetForm);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    statusFilter = button.dataset.filter;
    filterButtons.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    render();
  });
});

categoryFilter.addEventListener("change", render);
searchInput.addEventListener("input", render);

exportButton.addEventListener("click", () => {
  const backup = new Blob([JSON.stringify(actions, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(backup);
  const link = makeElement("a");
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `team-earth-backup-${date}.json`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
  setMessage("Backup downloaded.");
});

importButton.addEventListener("click", () => backupFileInput.click());

backupFileInput.addEventListener("change", async () => {
  const [file] = backupFileInput.files;
  if (!file) return;

  try {
    if (file.size > TeamEarthData.MAX_BACKUP_SIZE) {
      throw new RangeError("Choose a backup file smaller than 1 MB.");
    }
    const imported = TeamEarthData.parseActionList(await file.text());
    if (!window.confirm(`Replace your current ${actions.length} action(s) with ${imported.length} from this backup?`)) {
      return;
    }
    if (persist(imported)) {
      resetForm();
      render();
      message.textContent = `Restored ${imported.length} action(s).`;
    }
  } catch (error) {
    setMessage(error instanceof Error ? error.message : "The backup could not be restored.", true);
  } finally {
    backupFileInput.value = "";
  }
});

actions = loadActions();
if (loadFailed) {
  form.querySelector('[type="submit"]').disabled = true;
  exportButton.disabled = true;
}
render();
