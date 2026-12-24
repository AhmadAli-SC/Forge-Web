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

  const seasonalBanner = document.querySelector("#seasonal-banner");
  const seasonalConfig = config.seasonalBanner || {};
  if (seasonalBanner && seasonalConfig.enabled === true) {
    seasonalBanner.querySelector("#seasonal-banner-headline").textContent = seasonalConfig.headline || "";
    seasonalBanner.querySelector(".seasonal-banner-copy p").textContent = seasonalConfig.text || "";
    const quoteLink = seasonalBanner.querySelector("a");
    quoteLink.textContent = seasonalConfig.buttonText || "";
    seasonalBanner.hidden = false;
  }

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
    status.textContent = "";
    if (!form.reportValidity()) return;
    const submit = form.querySelector('[type="submit"]');
    if (!submit) return;
    submit.disabled = true;
    submit.setAttribute("aria-busy", "true");
    submit.textContent = "Sending...";
    status.textContent = "Sending...";
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form)
      });
      const result = await response.json();
      if (!response.ok || result.success !== true) throw new Error("Contact form request was rejected.");
      status.classList.add("is-success");
      status.textContent = "Thanks! Your request has been sent to Ahmad at Forge Digital Studio. We'll follow up shortly.";
      form.reset();
    } catch (error) {
      console.error("Contact form submission failed.", error);
      status.classList.add("is-error");
      status.textContent = "Sorry, your request could not be sent. Please email ahmad@forge-digital.studio directly.";
    } finally {
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.innerHTML = 'Get Your Free Homepage Preview <span aria-hidden="true">→</span>';
    }
  });
})();
