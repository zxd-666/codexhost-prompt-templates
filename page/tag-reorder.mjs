// A short click filters. Holding a tag starts a drag without changing the filter.
// Capture starts after the hold so quick touch swipes can still scroll the page.
export function bindTagReorder(list, signal, move, canMove) {
  const doc = list.ownerDocument;
  const win = doc.defaultView;
  const buttons = () => [...list.querySelectorAll('button[data-template-tag]:not([data-template-tag=""])')];
  const listen = (node, type, handler, options = {}) => node.addEventListener(type, handler, { ...options, signal });
  let drag;
  let drop;
  let hold = 0;
  let reset = 0;
  let skipClick = false;

  function mark(next) {
    if (drop?.button === next?.button && drop?.position === next?.position) return;
    drop?.button.removeAttribute("data-tag-drop");
    drop = next;
    if (drop) drop.button.dataset.tagDrop = drop.position;
  }

  function cancel() {
    win.clearTimeout(hold);
    hold = 0;
    mark(undefined);
    if (!drag) return;
    const { button, pointerId } = drag;
    drag = undefined;
    button.removeAttribute("data-dragging");
    if (button.hasPointerCapture(pointerId)) button.releasePointerCapture(pointerId);
  }

  function locate(x, y) {
    const bounds = list.getBoundingClientRect();
    if (x < bounds.left || x > bounds.right || y < bounds.top || y > bounds.bottom) { mark(undefined); return; }
    let target;
    let distance = Infinity;
    for (const button of drag.buttons) {
      const box = button.getBoundingClientRect();
      const dx = Math.max(box.left - x, 0, x - box.right);
      const dy = Math.max(box.top - y, 0, y - box.bottom);
      if (dx * dx + dy * dy < distance) { target = button; distance = dx * dx + dy * dy; }
    }
    if (!target || target === drag.button) { mark(undefined); return; }
    const box = target.getBoundingClientRect();
    const position = x < box.left + box.width / 2 ? "before" : "after";
    const from = drag.buttons.indexOf(drag.button);
    const to = drag.buttons.indexOf(target);
    mark(from === to + (position === "before" ? -1 : 1) ? undefined : { button: target, position });
  }

  listen(list, "pointerdown", (event) => {
    const button = event.target.closest('button[data-template-tag]:not([data-template-tag=""])');
    if (drag || !button || !canMove() || !event.isPrimary || event.button !== 0 || buttons().length < 2) return;
    win.clearTimeout(reset);
    skipClick = false;
    drag = { button, pointerId: event.pointerId, x: event.clientX, y: event.clientY, started: false,
      buttons: buttons(), previous: buttons().map((item) => item.dataset.templateTag) };
    hold = win.setTimeout(() => {
      hold = 0;
      if (!drag || !button.isConnected || !canMove()) { cancel(); return; }
      drag.started = true;
      skipClick = true;
      button.dataset.dragging = "";
      button.focus({ preventScroll: true });
      button.setPointerCapture(drag.pointerId);
    }, 350);
  });
  listen(doc, "pointermove", (event) => {
    if (drag?.pointerId !== event.pointerId) return;
    if (!drag.started) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) cancel();
      return;
    }
    if (event.cancelable) event.preventDefault();
    locate(event.clientX, event.clientY);
  }, { passive: false });
  listen(doc, "touchmove", (event) => {
    if (drag?.started && event.cancelable) event.preventDefault();
  }, { passive: false });
  listen(doc, "pointerup", (event) => {
    if (drag?.pointerId === event.pointerId) {
      if (drag.started) locate(event.clientX, event.clientY);
      const current = drag;
      const target = drop;
      cancel();
      if (current.started && target) void move({ fromKey: current.button.dataset.templateTag,
        toKey: target.button.dataset.templateTag, position: target.position, previous: current.previous }, false);
    }
    if (skipClick) reset = win.setTimeout(() => { skipClick = false; }, 0);
  });
  for (const type of ["pointercancel", "lostpointercapture"]) {
    listen(doc, type, (event) => {
      if (drag?.pointerId === event.pointerId) { cancel(); skipClick = false; }
    });
  }
  listen(list, "click", (event) => {
    if (!skipClick) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    skipClick = false;
  }, { capture: true });
  listen(list, "contextmenu", (event) => {
    if (event.target.closest('button[data-template-tag]:not([data-template-tag=""])')) event.preventDefault();
  });
  listen(doc, "keydown", (event) => {
    if (drag && event.key === "Escape") { event.preventDefault(); cancel(); }
  });
  listen(list, "keydown", (event) => {
    const button = event.target.closest('button[data-template-tag]:not([data-template-tag=""])');
    if (!button || !canMove() || event.isComposing || !event.altKey || event.ctrlKey || event.metaKey ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const all = buttons();
    const index = all.indexOf(button);
    const before = event.key === "ArrowLeft";
    const target = all[index + (before ? -1 : 1)];
    if (target) void move({ fromKey: button.dataset.templateTag, toKey: target.dataset.templateTag,
      position: before ? "before" : "after", previous: all.map((item) => item.dataset.templateTag) }, true);
  });
  signal.addEventListener("abort", () => { cancel(); win.clearTimeout(reset); skipClick = false; }, { once: true });
  return cancel;
}
