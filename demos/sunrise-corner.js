const menuTabs = [...document.querySelectorAll("[data-menu-tab]")];
const menuPanels = [...document.querySelectorAll("[data-menu-panel]")];

function selectMenu(name) {
  menuTabs.forEach((tab) => {
    const selected = tab.dataset.menuTab === name;
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
    tab.classList.toggle("is-active", selected);
  });
  menuPanels.forEach((panel) => {
    panel.hidden = panel.dataset.menuPanel !== name;
  });
}

menuTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectMenu(tab.dataset.menuTab));
  tab.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const next = menuTabs[(index + direction + menuTabs.length) % menuTabs.length];
    next.focus();
    selectMenu(next.dataset.menuTab);
  });
});

const weeklyHours = [
  { open: 8, close: 14 },
  { open: 7, close: 15 },
  { open: 7, close: 15 },
  { open: 7, close: 15 },
  { open: 7, close: 15 },
  { open: 7, close: 15 },
  { open: 8, close: 15 },
];
const now = new Date();
const today = weeklyHours[now.getDay()];
const currentHour = now.getHours() + now.getMinutes() / 60;
const isOpen = currentHour >= today.open && currentHour < today.close;

document.querySelectorAll("[data-open-status]").forEach((status) => {
  status.textContent = isOpen ? "Open now" : "Closed now";
  status.classList.toggle("is-open", isOpen);
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll("[data-reveal]");
if (!reduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("sunrise-enhanced");
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
