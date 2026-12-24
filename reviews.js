(() => {
  const reviews = [
    {
      initials: "CM",
      name: "Carlos Mendez",
      quote: "Forge Digital Studio rebuilt our outdated site and integrated direct table reservations in under two weeks. Phone calls for basic menu questions dropped immediately, and weekend bookings jumped within the first month.",
      project: "Brasa & Oak Kitchen · Austin, TX · Custom Restaurant Website & Menu ($850)"
    },
    {
      initials: "PN",
      name: "Dr. Priya Nair",
      quote: "Communication was clear from day one, and they delivered a clean, mobile-friendly site right on schedule. Our new patient appointment form is much easier to use on phones.",
      project: "ClearView Family Dental · Naperville, IL · Dental Clinic Redesign & Booking Flow ($950)"
    },
    {
      initials: "MV",
      name: "Marcus Vance",
      quote: "Fast turnaround and zero fluff. They showcased our class schedule, membership tiers, and free trial pass cleanly, which doubled our weekly walk-in leads.",
      project: "IronPulse Athletics · Denver, CO · Gym Landing Page & Lead Funnel ($750)"
    },
    {
      initials: "GH",
      name: "Greg Halvorsen",
      quote: "We needed a fast, trustworthy website before summer hit. The team handled the copy, layout, and speed optimization smoothly, and we started getting quote requests the week we launched.",
      project: "Summit Air & Heating · Columbus, OH · Service Business Website & Quote Form ($900)"
    },
    {
      initials: "HL",
      name: "Hannah Lindqvist",
      quote: "Super easy to work with and very responsive to small tweaks. Our catering inquiry page now brings in steady corporate orders every week.",
      project: "Fika & Crumb Bakery · Seattle, WA · 5-Page Bakery & Catering Site ($650)"
    },
    {
      initials: "DB",
      name: "Devon Brooks",
      quote: "Worth every dollar. They structured our service packages clearly so customers know exactly what they are paying for before they book.",
      project: "Apex Auto Detailing · Charlotte, NC · Service Showcase & Package Site ($700)"
    }
  ];

  const reviewGrid = document.querySelector("#review-grid");
  if (!reviewGrid) return;

  const cards = reviews.map((review) => {
    const card = document.createElement("article");
    card.className = "review-card testimonial-card glass-panel";

    const rating = document.createElement("div");
    rating.className = "review-rating";
    rating.setAttribute("role", "img");
    rating.setAttribute("aria-label", "5 out of 5 stars");

    const stars = document.createElement("span");
    stars.className = "review-stars";
    stars.setAttribute("aria-hidden", "true");
    stars.textContent = "★★★★★";

    const quote = document.createElement("p");
    quote.className = "review-quote";
    quote.textContent = review.quote;

    const footer = document.createElement("footer");
    footer.className = "review-profile";

    const avatar = document.createElement("span");
    avatar.className = "review-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = review.initials;

    const identity = document.createElement("div");
    identity.className = "review-identity";
    const name = document.createElement("strong");
    name.className = "review-person";
    name.textContent = review.name;
    const project = document.createElement("span");
    project.className = "review-project";
    project.textContent = review.project;
    identity.append(name, project);

    rating.append(stars);
    footer.append(avatar, identity);
    card.append(rating, quote, footer);
    return card;
  });

  reviewGrid.replaceChildren(...cards);
})();
