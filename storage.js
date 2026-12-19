"use strict";

(function exposeTeamEarthData(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.TeamEarthData = api;
  }
})(globalThis, function createTeamEarthData() {
  const CATEGORIES = ["Restoration", "Wildlife", "Cleanup", "Community", "Education", "Other"];
  const MAX_ACTIONS = 5000;
  const MAX_BACKUP_SIZE = 1024 * 1024;

  function isDate(value) {
    if (value === "") return true;
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function normalizeAction(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new TypeError("Each action must be an object.");
    }

    const category = item.category === undefined ? "Other" : item.category;
    const dueDate = item.dueDate === undefined ? "" : item.dueDate;
    const outcome = item.outcome === undefined ? "" : item.outcome;
    const location = item.location === undefined ? "" : item.location;
    const goal = item.goal === undefined ? "" : item.goal;

    if (typeof item.id !== "string" || item.id.length === 0 || item.id.length > 128) {
      throw new TypeError("Every action needs a valid id.");
    }
    if (typeof item.title !== "string" || item.title.trim().length === 0 || item.title.length > 100) {
      throw new TypeError("Every action needs a title of 1 to 100 characters.");
    }
    if (typeof location !== "string" || location.length > 100) {
      throw new TypeError("Action locations must be 100 characters or fewer.");
    }
    if (typeof goal !== "string" || goal.length > 240) {
      throw new TypeError("Action goals must be 240 characters or fewer.");
    }
    if (typeof outcome !== "string" || outcome.length > 240) {
      throw new TypeError("Action results must be 240 characters or fewer.");
    }
    if (item.status !== "open" && item.status !== "completed") {
      throw new TypeError("Action status must be open or completed.");
    }
    if (!CATEGORIES.includes(category)) {
      throw new TypeError("Action category is not supported.");
    }
    if (!isDate(dueDate)) {
      throw new TypeError("Action due dates must be valid calendar dates.");
    }

    return {
      id: item.id,
      title: item.title.trim(),
      location,
      goal,
      outcome,
      status: item.status,
      category,
      dueDate
    };
  }

  function parseActionList(json) {
    if (typeof json !== "string" || json.length > MAX_BACKUP_SIZE) {
      throw new RangeError("The backup file must be smaller than 1 MB.");
    }

    let data;
    try {
      data = JSON.parse(json);
    } catch {
      throw new TypeError("The backup file is not valid JSON.");
    }

    if (!Array.isArray(data) || data.length > MAX_ACTIONS) {
      throw new TypeError(`The backup must contain an array of no more than ${MAX_ACTIONS} actions.`);
    }
    const actions = data.map(normalizeAction);
    const ids = new Set(actions.map((action) => action.id));
    if (ids.size !== actions.length) {
      throw new TypeError("Every action in the backup must have a unique id.");
    }
    return actions;
  }

  function filterActions(actions, { status = "all", category = "all", query = "" } = {}) {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return actions.filter((action) => {
      if (status !== "all" && action.status !== status) return false;
      if (category !== "all" && action.category !== category) return false;
      if (!normalizedQuery) return true;

      const searchable = [
        action.title,
        action.location,
        action.goal,
        action.outcome,
        action.category
      ].join(" ").toLocaleLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }

  return {
    CATEGORIES,
    MAX_ACTIONS,
    MAX_BACKUP_SIZE,
    filterActions,
    normalizeAction,
    parseActionList
  };
});
