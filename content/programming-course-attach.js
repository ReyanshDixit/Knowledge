(() => {
  const library = window.knowledgeProgrammingExamples;
  const bySection = new Map((library?.examples ?? []).map(example => [example.sectionId, example]));
  window.appendKnowledgeProgrammingShells = (panel, courseId) => {
    if (courseId !== library?.courseId || typeof window.mountKnowledgeShell !== "function") return;
    for (const heading of panel.querySelectorAll("h2[id]")) {
      const example = bySection.get(heading.id);
      if (!example) continue;
      const slot = document.createElement("div");
      slot.className = "knowledge-programming-shell-slot";
      slot.dataset.programmingShell = heading.id;
      let next = heading.nextElementSibling;
      while (next && !/^H[12]$/.test(next.tagName)) next = next.nextElementSibling;
      panel.insertBefore(slot, next);
    }
  };
  window.mountKnowledgeProgrammingTrack = (panel, track) => {
    if (!/^\d+$/.test(track)) return;
    for (const slot of panel.querySelectorAll(".knowledge-programming-shell-slot")) {
      if (!slot.dataset.programmingShell.startsWith("programming-languages-chapter-" + track + "-") || slot.dataset.mounted === "true") continue;
      const example = bySection.get(slot.dataset.programmingShell);
      if (example) {
        window.mountKnowledgeShell(slot, example);
        slot.dataset.mounted = "true";
      }
    }
  };
  window.stopKnowledgeProgrammingShells = panel => {
    panel.querySelectorAll(".knowledge-programming-shell-slot").forEach(slot => slot.stopShell?.());
  };
  window.disposeKnowledgeProgrammingShells = panel => {
    panel.querySelectorAll(".knowledge-programming-shell-slot").forEach(slot => slot.disposeShell?.());
  };
})();
