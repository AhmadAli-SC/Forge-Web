(() => {
  const demo = document.querySelector(".pizza-demo");
  if (!demo) return;

  const tabs = [...demo.querySelectorAll("[data-menu-tab]")];
  const activateTab = (tab) => {
    tabs.forEach((item) => {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      demo.querySelector(`#${item.dataset.menuTab}`).hidden = !selected;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab));
    tab.addEventListener("keydown", (event) => {
      const nextIndex = event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (index - 1 + tabs.length) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : -1;
      if (nextIndex < 0) return;
      event.preventDefault();
      tabs[nextIndex].focus();
      activateTab(tabs[nextIndex]);
    });
  });

  const actionStatus = demo.querySelector("#pizza-action-status");
  demo.querySelectorAll("[data-demo-only]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.preventDefault();
      actionStatus.textContent = "Demo only: nothing was sent.";
      actionStatus.hidden = false;
    });
  });

  demo.querySelector("[data-brick-demo-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    form.querySelector(".pizza-form-status").textContent = "Demo only: nothing was sent.";
    form.reset();
  });

  const reveals = [...demo.querySelectorAll(".pizza-reveal")];
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  demo.classList.add("pizza-reveal-active");
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  reveals.forEach((item) => observer.observe(item));
})();
