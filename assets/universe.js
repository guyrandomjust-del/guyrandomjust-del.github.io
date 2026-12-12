export default function initUniverse(universe) {
  const stage = universe.querySelector(".universe-stage");
  const panels = [...stage.querySelectorAll(".universe-panel")];
  const controls = universe.querySelector(".universe-controls");
  const choices = [...controls.querySelectorAll("[data-select]")];
  const liveDemo = controls.querySelector(".universe-live");
  const demos = panels.map((panel) => document.querySelector(panel.querySelector("a").hash).querySelector(".button-primary"));
  const status = controls.querySelector('[role="status"]');
  let selected = 0;

  function select(index, announce = true) {
    const wrap = (position) => (position + panels.length) % panels.length;
    const next = wrap(index);
    if (next !== selected && panels[selected].contains(document.activeElement)) {
      choices[next].focus({ preventScroll: true });
    }
    selected = next;
    const slots = new Map([
      [wrap(selected - 1), "left"],
      [wrap(selected + 1), "right"],
      [selected, "current"],
    ]);
    for (const [position, panel] of panels.entries()) {
      const isCurrent = position === selected;
      panel.dataset.slot = slots.get(position) ?? "away";
      panel.setAttribute("aria-hidden", String(!isCurrent));
      panel.querySelector("a").tabIndex = isCurrent ? 0 : -1;
      choices[position].setAttribute("aria-pressed", String(isCurrent));
    }
    liveDemo.href = demos[selected].href;
    liveDemo.setAttribute("aria-label", "Open live demo for " + choices[selected].textContent);
    if (announce) status.textContent = `${choices[selected].textContent} selected, project ${selected + 1} of ${panels.length}`;
  }

  universe.classList.add("is-interactive");
  controls.hidden = false;
  document.querySelector(".universe-guide").hidden = false;
  select(0, false);

  controls.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if ("select" in button.dataset) select(Number(button.dataset.select));
    else select(selected + Number(button.dataset.step));
  });

  universe.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    select(selected + (event.key === "ArrowLeft" ? -1 : 1));
    choices[selected].focus();
  });

  let start;
  let suppressClick = false;
  stage.addEventListener("pointerdown", (event) => {
    suppressClick = false;
    if (event.isPrimary && event.button === 0) {
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
    }
  });
  stage.addEventListener("pointercancel", () => { start = undefined; });
  stage.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse") start = undefined;
  });
  stage.addEventListener("pointerup", (event) => {
    if (!start || event.pointerId !== start.id) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    start = undefined;
    if (Math.abs(x) < 40 || Math.abs(x) < Math.abs(y) * 1.3) return;
    suppressClick = true;
    select(selected + (x < 0 ? 1 : -1));
  });
  stage.addEventListener("dragstart", (event) => event.preventDefault());
  stage.addEventListener("click", (event) => {
    const panel = event.target.closest("[data-project]");
    if (suppressClick && event.detail > 0) {
      event.preventDefault();
      suppressClick = false;
    } else if (panel && Number(panel.dataset.project) !== selected) {
      event.preventDefault();
      select(Number(panel.dataset.project));
      choices[selected].focus({ preventScroll: true });
    }
  });
}
