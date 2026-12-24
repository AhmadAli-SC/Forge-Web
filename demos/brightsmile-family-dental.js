const brightsmileRevealItems = document.querySelectorAll("[data-reveal]");
const brightsmileReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!brightsmileReduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("brightsmile-enhanced");
  const brightsmileObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  brightsmileRevealItems.forEach((item) => brightsmileObserver.observe(item));
} else {
  brightsmileRevealItems.forEach((item) => item.classList.add("is-visible"));
}
