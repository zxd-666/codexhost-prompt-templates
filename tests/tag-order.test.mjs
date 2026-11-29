import test from "node:test";
import assert from "node:assert/strict";
import { activate } from "../backend/index.mjs";
import { libraryTags, sortTags, templateTags } from "../shared/library.mjs";

const custom = (tags, digit = "a") => ({ id: `custom:${digit.repeat(32)}`, title: "Tags", tags, body: "Body" });
function host(initial) {
  let settings = structuredClone(initial);
  let invoke;
  activate({ handle(name, handler) { invoke = handler; }, async readSettings() { return structuredClone(settings); },
    async writeSettings(value) { settings = structuredClone(value); } });
  return { get: () => structuredClone(settings), call: (request) => invoke({ locale: "zh-CN", ...request }) };
}
const keys = (settings) => libraryTags(settings, "zh-CN").map(({ key }) => key);

test("saved ranks apply to subsets, new tags append alphabetically, malformed old ranks are ignored", () => {
  const tags = templateTags("Zulu, Alpha, Beta");
  assert.deepEqual(sortTags(tags, ["zulu", "alpha"], "en").map(({ key }) => key), ["zulu", "alpha", "beta"]);
  assert.deepEqual(sortTags(tags.filter(({ key }) => key !== "zulu"), ["beta", "zulu", "alpha"], "en").map(({ key }) => key), ["beta", "alpha"]);
  assert.deepEqual(sortTags(tags, [null, "Alpha", "zulu", "zulu", ""], "en").map(({ key }) => key), ["zulu", "alpha", "beta"]);
  assert.deepEqual(sortTags(tags, "invalid", "en").map(({ key }) => key), ["alpha", "beta", "zulu"]);
  assert.equal(libraryTags({ showPresets: false, templates: [custom("Café, café, ALPHA")] }, "en").length, 2);
});

test("reordering tags persists without changing templates, preset edits or deletions", async () => {
  const c = custom("Zulu, Alpha, Beta");
  const initial = { showPresets: false, templates: [c], templateOrder: [c.id], presetChanges: [
    { id: "preset:review", title: "Edited", tags: "Code", body: "Edited body", deleted: false },
    { id: "preset:clarify", title: "Deleted", tags: "Product", body: "Deleted body", deleted: true },
  ] };
  const h = host(initial);
  assert.equal(await h.call({ action: "reorderTags", fromKey: "zulu", toKey: "alpha", position: "before", previous: keys(h.get()) }), true);
  assert.deepEqual(keys(h.get()), ["zulu", "alpha", "beta"]);
  assert.deepEqual(h.get().templates, initial.templates);
  assert.deepEqual(h.get().presetChanges, initial.presetChanges);
  assert.deepEqual(h.get().templateOrder, initial.templateOrder);
  assert.deepEqual(keys(JSON.parse(JSON.stringify(h.get()))), ["zulu", "alpha", "beta"]);
});

test("hidden and temporarily unused tags keep their slots while visible tags move", async () => {
  const h = host({ showPresets: false, templates: [custom("Zulu, Alpha, Beta")], tagOrder: ["alpha", "思维方法", "beta", "gone", "zulu"] });
  assert.equal(await h.call({ action: "reorderTags", fromKey: "zulu", toKey: "alpha", position: "before", previous: keys(h.get()) }), true);
  assert.deepEqual(h.get().tagOrder.slice(0, 5), ["zulu", "思维方法", "alpha", "gone", "beta"]);
  await h.call({ action: "save", template: custom("Gone", "b") });
  assert.deepEqual(keys(h.get()), ["zulu", "alpha", "gone", "beta"]);
  await h.call({ action: "presets", showPresets: true });
  assert.equal(keys(h.get())[1], "思维方法");
});

test("stale tag order and simultaneous reorder requests cannot overwrite another client", async () => {
  const h = host({ showPresets: false, templates: [custom("Zulu, Alpha, Beta")] });
  const previous = keys(h.get());
  const request = { action: "reorderTags", fromKey: "zulu", toKey: "alpha", position: "before", previous };
  assert.deepEqual(await Promise.all([h.call(request), h.call({ ...request, fromKey: "beta" })]), [true, false]);
  assert.equal(await h.call(request), false);
  assert.deepEqual(keys(h.get()), ["zulu", "alpha", "beta"]);
});

test("invalid tag-order input is rejected and newly added tags invalidate the old snapshot", async () => {
  const h = host({ showPresets: false, templates: [custom("Zulu, Alpha, Beta")] });
  const request = { action: "reorderTags", fromKey: "zulu", toKey: "alpha", position: "before", previous: keys(h.get()) };
  for (const invalid of [{ fromKey: "" }, { previous: ["alpha", "alpha"] }, { position: "bad" }, { locale: 7 }, { previous: Array(10001).fill("x") }]) {
    await assert.rejects(h.call({ ...request, ...invalid }), /Invalid tag order/);
  }
  await h.call({ action: "save", template: custom("New", "b") });
  assert.equal(await h.call(request), false);
  assert.equal(await h.call({ ...request, previous: keys(h.get()) }), true);
});
