"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  filterActions,
  normalizeAction,
  parseActionList
} = require("../storage.js");

const validAction = {
  id: "action-1",
  title: "Restore riverbank",
  location: "North trail",
  goal: "Plant 25 seedlings",
  outcome: "",
  status: "open",
  category: "Restoration",
  dueDate: "2026-06-15"
};

test("migrates older saved actions with no category or due date", () => {
  const { category, dueDate, ...legacyAction } = validAction;
  assert.deepEqual(normalizeAction(legacyAction), {
    ...legacyAction,
    category: "Other",
    dueDate: ""
  });
});

test("parses a valid backup and rejects malformed action data", () => {
  assert.deepEqual(parseActionList(JSON.stringify([validAction])), [validAction]);
  assert.throws(() => parseActionList("{"), /valid JSON/);
  assert.throws(() => parseActionList(JSON.stringify([{ ...validAction, dueDate: "2026-02-30" }])), /calendar dates/);
  assert.throws(() => parseActionList(JSON.stringify([validAction, validAction])), /unique id/);
});

test("searches action text and applies status and category filters", () => {
  const completed = { ...validAction, id: "action-2", status: "completed", outcome: "Planted 25 trees" };
  const actions = [validAction, completed];
  assert.deepEqual(filterActions(actions, { query: "north" }), actions);
  assert.deepEqual(filterActions(actions, { status: "completed", category: "Restoration" }), [completed]);
  assert.deepEqual(filterActions(actions, { query: "unmatched" }), []);
});
