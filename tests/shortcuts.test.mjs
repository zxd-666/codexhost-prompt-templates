import test from "node:test";
import assert from "node:assert/strict";
import { activate } from "../backend/index.mjs";
import { orderedTemplates } from "../shared/library.mjs";
import { appendNumber, defaultPickerShortcut, matchesShortcut, pickerShortcut, shortcutFromEvent, templateNumbers, validPickerShortcut } from "../shared/shortcuts.mjs";

const event = (key, code = key, modifiers = {}) => ({ key, code, metaKey: false, ctrlKey: false, altKey: false, shiftKey: false, ...modifiers });

test("recorded shortcuts use physical letters and digits, support modifiers, and reject lone modifiers", () => {
  assert.equal(shortcutFromEvent(event("p", "KeyP", { altKey: true })), defaultPickerShortcut);
  assert.equal(shortcutFromEvent(event("P", "KeyP", { metaKey: true, shiftKey: true })), "Meta+Shift+KeyP");
  assert.equal(shortcutFromEvent(event("1", "Digit1", { ctrlKey: true })), "Control+Digit1");
  assert.equal(shortcutFromEvent(event("!", "Digit1", { shiftKey: true })), "Shift+Digit1");
  assert.equal(shortcutFromEvent(event("Shift")), "");
  assert.equal(shortcutFromEvent(event("拼", "KeyP")), "");
  assert.equal(validPickerShortcut("<script>"), false);
  assert.equal(validPickerShortcut("KeyP"), false);
  assert.equal(validPickerShortcut("Digit1"), false);
  assert.equal(validPickerShortcut("Shift+KeyP"), false);
  assert.equal(validPickerShortcut("Control+Shift+KeyK"), true);
  assert.equal(pickerShortcut({ pickerShortcut: "bad" }), defaultPickerShortcut);
  assert.equal(pickerShortcut({ pickerShortcut: "Control+KeyK" }), "Control+KeyK");
  assert.equal(matchesShortcut(event("p", "KeyP", { altKey: true }), defaultPickerShortcut), true);
  assert.equal(matchesShortcut(event("p", "KeyP"), defaultPickerShortcut), false);
});

test("digits combine within five seconds and restart after five seconds", () => {
  const first = appendNumber("", "1", 1000);
  assert.deepEqual(first, { buffer: "1", lastDigitAt: 1000 });
  assert.deepEqual(appendNumber(first.buffer, "2", 2000, first.lastDigitAt), { buffer: "12", lastDigitAt: 2000 });
  assert.deepEqual(appendNumber("2", "1", 11000, 1000), { buffer: "1", lastDigitAt: 11000 });
  assert.deepEqual(appendNumber("2", "1", 6000, 1000), { buffer: "1", lastDigitAt: 6000 });
  assert.equal(appendNumber("123456", "7", 2000, 1000).buffer, "123456");
});

test("template ranks remain stable across both surfaces", () => {
  const custom = Array.from({ length: 12 }, (_, index) => ({
    id: `custom:0000000000000000000000000000000${index.toString(16)}`,
    title: `Template ${index + 1}`, tags: "", body: "Body",
  }));
  const templates = orderedTemplates({ showPresets: false, templates: custom }, "zh-CN");
  const numbers = templateNumbers({ showPresets: false, templates: custom }, "zh-CN", orderedTemplates);
  assert.equal(numbers.get(templates[0].id), 1);
  assert.equal(numbers.get(templates[11].id), 12);
});

test("shortcut settings persist without replacing unrelated data and reject malformed values", async () => {
  let settings = { templates: [{ id: "custom:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa", title: "Keep", tags: "", body: "Keep" }] };
  let invoke;
  activate({
    handle(name, handler) { assert.equal(name, "changeLibrary"); invoke = handler; },
    async readSettings() { return structuredClone(settings); },
    async writeSettings(value) { settings = structuredClone(value); },
  });
  assert.equal(await invoke({ action: "shortcut", pickerShortcut: "Control+Shift+KeyK" }), true);
  assert.equal(settings.pickerShortcut, "Control+Shift+KeyK");
  assert.equal(settings.templates[0].title, "Keep");
  await assert.rejects(invoke({ action: "shortcut", pickerShortcut: "Alt" }), /Invalid shortcut/);
  assert.equal(await invoke({ action: "shortcut", pickerShortcut: "Control+Shift+KeyK" }), true);
});
