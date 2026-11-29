import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { activate } from "../backend/index.mjs";
import { orderedTemplates, templateList, userTemplates } from "../shared/library.mjs";

function host(initial = {}) {
  let settings = structuredClone(initial);
  let invoke;
  let failWrite = false;
  const start = () => activate({
    handle(name, handler) { assert.equal(name, "changeLibrary"); invoke = handler; },
    async readSettings() { return structuredClone(settings); },
    async writeSettings(value) {
      if (failWrite) { failWrite = false; throw new Error("disk failure"); }
      settings = structuredClone(value);
    },
  });
  start();
  return {
    call: (request) => invoke({ locale: "zh-CN", ...request }),
    get: () => structuredClone(settings),
    find: (id, locale = "zh-CN") => orderedTemplates(settings, locale).find((item) => item.id === id),
    restart: start,
    failNextWrite: () => { failWrite = true; },
  };
}
const fields = ({ id, title, tags, body }) => ({ id, title, tags, body });
const custom = (digit = "a") => ({ id: `custom:${digit.repeat(32)}`, title: "Custom", tags: "tag", body: "text" });

test("old settings retain custom templates, order, and malformed optional data is tolerated", () => {
  const c = custom();
  const old = { templates: [c], templateOrder: ["preset:review", c.id], presetChanges: [null, {}, { id: "preset:review", title: 3 }] };
  assert.deepEqual(orderedTemplates(old, "zh-CN").slice(0, 2).map((item) => item.id), ["preset:review", c.id]);
  assert.equal(orderedTemplates(old, "en").find((item) => item.id === "preset:review").title, "Review changes");
  assert.doesNotThrow(() => orderedTemplates({ presetChanges: "invalid" }, "zh-CN"));
});

test("editing a preset keeps its ID, adds no copy, persists across restart and locales", async () => {
  const h = host(); const previous = h.find("preset:review");
  const template = { ...fields(previous), title: "My review", tags: "个人", body: "My text\n\nkept" };
  assert.equal(await h.call({ action: "save", previous, template }), true);
  assert.deepEqual(fields(h.find(previous.id)), template);
  assert.equal(h.find(previous.id).modified, true);
  assert.equal(h.get().templates, undefined);
  h.restart();
  assert.deepEqual(fields(h.find(previous.id, "en")), template);
  assert.equal(orderedTemplates(h.get(), "zh-CN").filter((item) => item.id === previous.id).length, 1);
  assert.equal(templateList({ ...h.get(), showPresets: false }, "zh-CN").length, 0);
  assert.deepEqual(userTemplates(h.get(), "en").map(fields), [template]);
});

test("saving an untouched preset does not freeze the shipped default", async () => {
  const h = host(); const previous = h.find("preset:review");
  assert.equal(await h.call({ action: "save", previous, template: fields(previous) }), true);
  assert.equal(h.get().presetChanges, undefined);
});

test("deletion survives restart, stale saves cannot resurrect it, undo restores content and position", async () => {
  const h = host({ templates: [custom()], templateOrder: [custom().id, "preset:review", "preset:clarify"] });
  const original = h.find("preset:review");
  const edited = { ...fields(original), title: "Edited review", body: "Keep edited body" };
  await h.call({ action: "save", previous: original, template: edited });
  const previous = h.find(original.id);
  assert.equal(await h.call({ action: "remove", previous }), true);
  h.restart();
  assert.equal(h.find(original.id), undefined);
  assert.equal(await h.call({ action: "save", previous, template: { ...edited, body: "stale" } }), false);
  assert.equal(await h.call({ action: "restore", template: { ...edited, body: "wrong" }, index: 1 }), false);
  assert.equal(await h.call({ action: "restore", template: edited, index: 1 }), true);
  assert.deepEqual(fields(h.find(original.id)), edited);
  assert.equal(orderedTemplates(h.get(), "zh-CN")[1].id, original.id);
  assert.equal(await h.call({ action: "restore", template: edited, index: 1 }), false);
});

test("undoing deletion of an untouched preset returns it to shipped defaults", async () => {
  const h = host(); const original = h.find("preset:review");
  assert.equal(await h.call({ action: "remove", previous: original }), true);
  assert.equal(h.get().presetChanges[0].wasModified, false);
  assert.equal(await h.call({ action: "restore", template: fields(original), index: 0 }), true);
  assert.equal(h.find(original.id).modified, undefined);
  assert.deepEqual(h.get().presetChanges, []);
});

test("a fresh package changes untouched defaults and adds presets without overriding user edits or deletions", async () => {
  const h = host(); const original = h.find("preset:review"); const deleted = h.find("preset:clarify");
  await h.call({ action: "save", previous: original, template: { ...fields(original), title: "User title", body: "User body" } });
  await h.call({ action: "remove", previous: deleted });
  let source = await readFile(new URL("../shared/library.mjs", import.meta.url), "utf8");
  source = source.replace('const presets = [', 'const presets = [{id:"new-release-template",zh:["新增模板","新标签","新正文"],en:["New template","New","New body"]},')
    .replace('"审查改动"', '"新版审查改动"').replace('"梳理需求"', '"新版梳理需求"').replace('"整理交接"', '"新版整理交接"');
  const upgraded = await import(`data:text/javascript;base64,${Buffer.from(source).toString("base64")}`);
  const saved = JSON.parse(JSON.stringify(h.get()));
  const templates = upgraded.orderedTemplates(saved, "zh-CN");
  assert.equal(templates.find((item) => item.id === original.id).body, "User body");
  assert.equal(templates.find((item) => item.id === original.id).title, "User title");
  assert.equal(templates.some((item) => item.id === deleted.id), false);
  assert.equal(templates.find((item) => item.id === "preset:handoff").title, "新版整理交接");
  assert.equal(templates.some((item) => item.id === "preset:new-release-template"), true);
  assert.deepEqual(saved, h.get());
  const retired = await import(`data:text/javascript;base64,${Buffer.from(source.replace('id: "review"', 'id: "replacement-review"')).toString("base64")}`);
  assert.equal(retired.orderedTemplates(saved, "zh-CN").find((item) => item.id === original.id).body, "User body");
});

test("simultaneous writers reject stale edits and stale deletes", async () => {
  const h = host(); const previous = h.find("preset:review");
  const a = { ...fields(previous), body: "A" }; const b = { ...fields(previous), body: "B" };
  assert.deepEqual(await Promise.all([
    h.call({ action: "save", previous, template: a }),
    h.call({ action: "save", previous, template: b }),
  ]), [true, false]);
  assert.equal(await h.call({ action: "remove", previous }), false);
  assert.equal(h.find(previous.id).body, "A");
});

test("preset edits validate locale, IDs and lengths; a failure does not poison the write queue", async () => {
  const h = host(); const previous = h.find("preset:review");
  await assert.rejects(h.call({ action: "save", locale: undefined, previous, template: { ...fields(previous), body: "edit" } }), /locale/);
  assert.equal(await h.call({ action: "save", template: { ...fields(previous), body: "edit" } }), false);
  assert.equal(await h.call({ action: "save", previous: { ...previous, id: "preset:unknown" }, template: { ...fields(previous), id: "preset:unknown" } }), false);
  await assert.rejects(h.call({ action: "save", previous, template: { ...fields(previous), tags: "x".repeat(181) } }), /Invalid template/);
  h.failNextWrite();
  await assert.rejects(h.call({ action: "save", previous, template: { ...fields(previous), body: "write fails" } }), /disk failure/);
  assert.equal(await h.call({ action: "save", previous, template: { ...fields(previous), body: "works" } }), true);
});

test("custom template actions still work and imports deduplicate edited presets", async () => {
  const h = host(); const c = custom();
  assert.equal(await h.call({ action: "save", template: c }), true);
  const previous = h.find("preset:review"); const edited = { ...fields(previous), body: "My review body" };
  await h.call({ action: "save", previous, template: edited });
  assert.deepEqual(await h.call({ action: "import", templates: [{ ...edited, id: custom("b").id }] }), { added: 0, skipped: 1 });
  await assert.rejects(h.call({ action: "import", templates: [edited] }), /Invalid templates/);
  assert.equal(await h.call({ action: "remove", previous: c }), true);
  assert.equal(await h.call({ action: "restore", template: c, index: 0 }), true);
  assert.deepEqual(fields(h.find(c.id)), c);
  assert.deepEqual(userTemplates(h.get(), "en").map((item) => item.id), [c.id, edited.id]);
});
