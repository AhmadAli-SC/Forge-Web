(() => {
  const config = window.FORGE_DIGITAL_CONFIG || {};
  const email = config.email || "ahmad@forge-digital.studio";
  document.body.classList.add("js-ready");

  document.querySelectorAll(".brand-text").forEach((el) => {
    el.replaceChildren(document.createTextNode(config.brandName || "Forge Digital Studio"));
  });
  document.querySelectorAll(".footer-main > p").forEach((el) => {
    el.textContent = config.tagline || "Fast, mobile-first websites for US restaurants and local businesses";
  });
  if (config.logoPath && !config.logoPath.includes("[")) {
    document.querySelectorAll(".brand-mark").forEach((el) => {
      const image = document.createElement("img");
      image.src = config.logoPath;
      image.alt = config.brandName || "Forge Digital Studio";
      image.className = "brand-logo-image";
      el.replaceChildren(image);
      if (el.closest(".footer-brand")) el.classList.add("brand-mark-light");
    });
  }
  document.querySelectorAll("[data-contact-email]").forEach((el) => {
    el.textContent = email;
    el.href = `mailto:${email}`;
  });
  document.querySelectorAll("[data-domain]").forEach((el) => {
    const domain = (config.domain || "forge-digital.studio").replace(/^https?:\/\//, "");
    el.textContent = domain;
    el.href = `https://${domain}`;
  });
  document.querySelector("#current-year")?.replaceChildren(String(new Date().getFullYear()));

  const header = document.querySelector(".site-header");
  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 20);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector("#primary-nav");
  menuButton?.addEventListener("click", () => {
    const open = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    nav?.classList.toggle("is-open", open);
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
    menuButton?.setAttribute("aria-label", "Open navigation");
  }));

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const statValues = document.querySelectorAll(".stat-value[data-count]");
  const animateStat = (element) => {
    const target = Number(element.dataset.count);
    const suffix = element.dataset.suffix || "";
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      element.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 1200;
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - (1 - progress) ** 3;
      element.textContent = `${Math.round(target * eased)}${suffix}`;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateStat(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.65 });
    statValues.forEach((element) => statsObserver.observe(element));
  } else {
    statValues.forEach((element) => {
      element.textContent = `${element.dataset.count}${element.dataset.suffix || ""}`;
    });
  }

  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#form-status");
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.className = "form-status";
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    if (!config.formEndpoint || !config.formEndpoint.trim()) {
      status.classList.add("is-error");
      status.textContent = `The form isn't connected yet. Please email ${email}.`;
      return;
    }
    const submit = form.querySelector('[type="submit"]');
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    submit.textContent = "Sending your request…";
    status.textContent = "Sending…";
    try {
      const response = await fetch(config.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error("Request failed");
      status.classList.add("is-success");
      status.textContent = "Thanks — your request was sent. We'll be in touch soon.";
      form.reset();
    } catch (error) {
      status.classList.add("is-error");
      status.textContent = `We couldn't send your request. Please email ${email}.`;
    } finally {
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.innerHTML = 'Get Your Free Homepage Preview <span aria-hidden="true">→</span>';
    }
  });
})();
