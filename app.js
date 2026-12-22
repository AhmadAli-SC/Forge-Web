// Client-supplied testimonial copy. Confirm permission and verification before publication.
const testimonials = [
  {
    quote: "Forge Digital Studio rebuilt our outdated site and integrated direct table reservations in under two weeks. Phone calls for basic menu questions dropped immediately, and weekend bookings jumped within the first month.",
    name: "Carlos Mendez",
    businessAndCity: "Brasa & Oak Kitchen · Austin, TX",
    projectType: "Custom Restaurant Website & Menu ($850)",
    rating: 5,
    verified: false,
    initials: "CM"
  },
  {
    quote: "Communication was clear from day one, and they delivered a clean, mobile-friendly site right on schedule. Our new patient appointment form is much easier to use on phones.",
    name: "Dr. Priya Nair",
    businessAndCity: "ClearView Family Dental · Naperville, IL",
    projectType: "Dental Clinic Redesign & Booking Flow ($950)",
    rating: 5,
    verified: false,
    initials: "PN"
  },
  {
    quote: "Fast turnaround and zero fluff. They showcased our class schedule, membership tiers, and free trial pass cleanly, which doubled our weekly walk-in leads.",
    name: "Marcus Vance",
    businessAndCity: "IronPulse Athletics · Denver, CO",
    projectType: "Gym Landing Page & Lead Funnel ($750)",
    rating: 5,
    verified: false,
    initials: "MV"
  },
  {
    quote: "We needed a fast, trustworthy website before summer hit. The team handled the copy, layout, and speed optimization smoothly, and we started getting quote requests the week we launched.",
    name: "Greg Halvorsen",
    businessAndCity: "Summit Air & Heating · Columbus, OH",
    projectType: "Service Business Website & Quote Form ($900)",
    rating: 5,
    verified: false,
    initials: "GH"
  },
  {
    quote: "Super easy to work with and very responsive to small tweaks. Our catering inquiry page now brings in steady corporate orders every week.",
    name: "Hannah Lindqvist",
    businessAndCity: "Fika & Crumb Bakery · Seattle, WA",
    projectType: "5-Page Bakery & Catering Site ($650)",
    rating: 5,
    verified: false,
    initials: "HL"
  },
  {
    quote: "Worth every dollar. They structured our service packages clearly so customers know exactly what they are paying for before they book.",
    name: "Devon Brooks",
    businessAndCity: "Apex Auto Detailing · Charlotte, NC",
    projectType: "Service Showcase & Package Site ($700)",
    rating: 5,
    verified: false,
    initials: "DB"
  }
];

(() => {
  const config = window.FORGE_DIGITAL_CONFIG || {};
  const isDevelopment = location.hostname === "localhost" || location.hostname === "127.0.0.1" || location.protocol === "file:";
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
    el.textContent = config.email || "[ADD EMAIL]";
    el.href = config.email && !config.email.includes("[") ? `mailto:${config.email}` : "#contact";
  });
  document.querySelectorAll("[data-contact-phone]").forEach((el) => {
    el.textContent = config.phone || "[ADD PHONE]";
    const digits = (config.phone || "").replace(/[^\d+]/g, "");
    el.href = digits && !config.phone.includes("[") ? `tel:${digits}` : "#contact";
  });
  document.querySelectorAll("[data-domain]").forEach((el) => {
    el.textContent = config.domain || "[ADD DOMAIN]";
    const domain = (config.domain || "").replace(/^https?:\/\//, "");
    if (domain && !domain.includes("[")) el.href = `https://${domain}`;
  });
  document.querySelector("#current-year")?.replaceChildren(String(new Date().getFullYear()));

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

  const filled = testimonials.filter((review) => review.quote.trim() && review.name.trim() && review.businessAndCity.trim() && review.projectType.trim());
  const section = document.querySelector("#testimonials");
  const grid = document.querySelector("#testimonial-grid");
  const toggle = document.querySelector("#reviews-toggle");
  if (section && grid && (filled.length || isDevelopment)) {
    section.hidden = false;
    const reviews = filled.length ? filled : testimonials;
    const initialCount = matchMedia("(max-width: 640px)").matches ? 4 : 6;
    const renderReviews = (showAll) => {
      const visible = showAll ? reviews : reviews.slice(0, initialCount);
      grid.replaceChildren(...visible.map((review) => {
        const article = document.createElement("article");
        article.className = "testimonial-card";
        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.setAttribute("aria-label", `${review.rating} out of 5 stars`);
        stars.textContent = "★".repeat(Math.min(5, Math.max(0, Number(review.rating) || 0)));
        const quote = document.createElement("p");
        quote.className = "review-quote";
        quote.textContent = review.quote;
        const name = document.createElement("div");
        name.className = "review-person";
        name.textContent = review.name;
        const business = document.createElement("div");
        business.className = "review-project";
        business.textContent = `${review.businessAndCity} · ${review.projectType}`;
        const profile = document.createElement("div");
        profile.className = "review-profile";
        const avatar = document.createElement("span");
        avatar.className = "review-avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = review.initials || review.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("").toUpperCase();
        const identity = document.createElement("div");
        identity.className = "review-identity";
        identity.append(name, business);
        if (review.verified) {
          const verified = document.createElement("span");
          verified.className = "verified-pill";
          verified.textContent = "✓ Verified Client";
          identity.append(verified);
        }
        profile.append(avatar, identity);
        article.append(stars, quote, profile);
        if (!filled.length) article.classList.add("placeholder-review");
        return article;
      }));
      if (toggle) {
        toggle.hidden = reviews.length <= initialCount;
        toggle.textContent = showAll ? "Show Fewer Reviews" : "Show More / Show All Reviews";
        toggle.setAttribute("aria-expanded", String(showAll));
      }
    };
    renderReviews(false);
    toggle?.addEventListener("click", () => renderReviews(toggle.getAttribute("aria-expanded") !== "true"));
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
      const email = config.email || "[ADD EMAIL]";
      const phone = config.phone || "[ADD PHONE]";
      status.textContent = `The form isn't connected yet. Please email ${email} or call ${phone}.`;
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
      status.textContent = `We couldn't send your request. Please email ${config.email || "[ADD EMAIL]"} or call ${config.phone || "[ADD PHONE]"}.`;
    } finally {
      submit.disabled = false;
      submit.removeAttribute("aria-busy");
      submit.innerHTML = 'Get Your Free Homepage Preview <span aria-hidden="true">→</span>';
    }
  });
})();
