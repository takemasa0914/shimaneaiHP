"use strict";

(() => {
  const journey = document.getElementById("journey");
  const tabs = journey ? Array.from(journey.querySelectorAll(".v-stops a")) : [];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

  function select(index) {
    tabs.forEach((tab, position) => {
      const current = position === index;
      tab.setAttribute("aria-selected", String(current));
      tab.tabIndex = current ? 0 : -1;
      panels[position].hidden = !current;
    });
  }

  function visit(index, moveFocus) {
    select(index);
    if (location.hash !== tabs[index].hash) history.pushState(null, "", tabs[index].hash);
    if (moveFocus) tabs[index].focus({ preventScroll: true });
  }

  if (journey) {
    journey.dataset.interactive = "";
    journey.querySelector(".v-stops").setAttribute("role", "tablist");
    tabs.forEach((tab, index) => {
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panels[index].id);
      panels[index].setAttribute("role", "tabpanel");
      panels[index].setAttribute("aria-labelledby", tab.id);
      tab.addEventListener("click", event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        visit(index, false);
      });
      tab.addEventListener("keydown", event => {
        let next = index;
        switch (event.key) {
          case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
          case "ArrowRight": next = (index + 1) % tabs.length; break;
          case "Home": next = 0; break;
          case "End": next = tabs.length - 1; break;
          case " ": break;
          default: return;
        }
        event.preventDefault();
        visit(next, true);
      });
      if (index < tabs.length - 1) {
        panels[index].querySelector(".v-next").addEventListener("click", event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          visit(index + 1, true);
          journey.querySelector(".v-journey-top").scrollIntoView({ block: "start" });
        });
      }
    });
    select(0);
  }

  function revealFragment(scroll) {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;
    const panelIndex = panels.indexOf(target.closest(".v-scene"));
    if (panelIndex !== -1) select(panelIndex);
    else if (journey && target === journey) select(0);
    for (let node = target; node; node = node.parentElement) {
      if (node.tagName === "DETAILS") node.open = true;
    }
    if (scroll) target.scrollIntoView({ block: "start" });
  }
  window.addEventListener("hashchange", () => revealFragment(true));
  window.addEventListener("pageshow", () => revealFragment(Boolean(location.hash)));
  document.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || !link.hash) return;
    if (link.origin === location.origin && link.pathname === location.pathname && link.hash === location.hash) {
      revealFragment(true);
    }
  });
  revealFragment(Boolean(location.hash));
})();


// Each directory row keeps its native disclosure when scripting is unavailable.
document.querySelectorAll(".people-table").forEach(table => {
  table.querySelectorAll("button[aria-controls]").forEach(button => {
    const details = document.getElementById(button.getAttribute("aria-controls"));
    function sync() {
      button.setAttribute("aria-expanded", String(details.open));
      button.textContent = details.open ? "−" : "＋";
    }
    button.addEventListener("click", () => {
      details.open = !details.open;
      sync();
    });
    details.addEventListener("toggle", sync);
    sync();
  });
  table.classList.add("directory-ready");
});
