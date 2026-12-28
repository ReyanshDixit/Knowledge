(() => {
  const COURSE = "programming-languages";
  const progressKey = "knowledge.programming.track-progress.v1";
  const primary = [[1, "Rust"], [2, "Go"], [0, "Python"]];
  const secondary = [[3, "TypeScript / JavaScript"], [4, "SQL"], [5, "Bash"]];
  function getTrackProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(progressKey) || "{}");
      return value && typeof value === "object" && !Array.isArray(value) ? value : {};
    } catch { return {}; }
  }
  function indexForTarget(target) {
    const match = String(target || "").match(/^programming-languages-(?:part|chapter)-(\d+)(?:-\d+)?$/);
    if (match && Number(match[1]) >= 0 && Number(match[1]) < 6) return match[1];
    if (String(target || "").startsWith(COURSE + "-") && target !== COURSE + "-overview") return "resources";
    return "";
  }
  function resolveSavedTarget(index) {
    const value = getTrackProgress()[index]?.anchor;
    return indexForTarget(value) === String(index) ? value : COURSE + "-part-" + index;
  }
  function route(target) {
    document.dispatchEvent(new CustomEvent("knowledge-programming-navigate", {detail: {target}}));
  }
  function el(tag, text, className) {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (className) n.className = className;
    return n;
  }
  function createHub(panel) {
    const overview = panel.querySelector("#programming-languages-overview");
    if (!overview) return null;
    const hub = el("div", "", "programming-hub");
    hub.setAttribute("aria-label", "Programming languages");
    hub.dataset.programmingGroup = "hub";
    const list = el("div", "", "programming-language-list");
    function button(index, name) {
      const b = el("button", name, "programming-language-choice");
      b.type = "button";
      b.dataset.programmingLanguage = String(index);
      b.addEventListener("click", () => route(resolveSavedTarget(index)));
      const chevron = el("span", "›", "programming-chevron");
      chevron.setAttribute("aria-hidden", "true");
      b.append(chevron);
      return b;
    }
    for (const [index, name] of primary) list.append(button(index, name));
    const extra = el("details", "", "programming-other-languages");
    extra.append(el("summary", "More languages"));
    const small = el("div", "", "programming-language-list programming-secondary-list");
    for (const [index, name] of secondary) small.append(button(index, name));
    const resources = el("button", "Labs and learning resources", "programming-resource-link");
    resources.type = "button";
    resources.addEventListener("click", () => route(COURSE + "-labs"));
    small.append(resources);extra.append(small);hub.append(list, extra);
    overview.after(hub);
    const back = el("button", "‹ Languages", "programming-back");
    back.type = "button";
    back.dataset.programmingGroup = "back";
    back.addEventListener("click", () => route(COURSE));
    hub.after(back);
    let group = "resources";
    for (const child of panel.children) {
      if (child === overview) { child.dataset.programmingGroup = "hub"; continue; }
      if (child === hub || child === back) continue;
      if (child.classList.contains("course-contents")) { child.dataset.programmingGroup = "resources"; continue; }
      const part = child.id?.match(/^programming-languages-part-(\d+)$/);
      if (part) group = part[1];
      else if (child.id === COURSE + "-labs" || child.id === COURSE + "-videos" || child.classList.contains("worked-examples")) group = "resources";
      child.dataset.programmingGroup = group;
    }
    return hub;
  }
  window.prepareKnowledgeProgrammingView = (panel, target) => {
    if (!panel || panel.id !== COURSE + "-lesson") return target;
    let hub = panel.querySelector(":scope > .programming-hub");
    if (!hub) hub = createHub(panel);
    if (!hub) return target;
    const selected = indexForTarget(target);
    window.stopKnowledgeProgrammingShells?.(panel);
    for (const child of panel.children) {
      const group = child.dataset.programmingGroup;
      if (!group) continue;
      child.hidden = selected ? !(group === selected || group === "back") : group !== "hub";
    }
    panel.dataset.programmingTrack = selected;
    if (selected && selected !== "resources") window.mountKnowledgeProgrammingTrack?.(panel, selected);
    return target;
  };
  window.saveKnowledgeProgrammingProgress = (panel, position) => {
    const index = panel?.dataset.programmingTrack;
    if (!index || index === "resources" || indexForTarget(position.anchor) !== index) return;
    const progress = getTrackProgress();progress[index] = {anchor:position.anchor,offset:position.offset,percent:position.percent};
    try {localStorage.setItem(progressKey,JSON.stringify(progress));}catch{}
  };
  window.resolveKnowledgeProgrammingReload = target => {
    const match = String(target || "").match(/^programming-languages-part-(\d+)$/);
    if (match && Number(match[1]) < 6) return resolveSavedTarget(match[1]);
    return target;
  };
})();
