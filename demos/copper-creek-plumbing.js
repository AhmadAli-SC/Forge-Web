const copperCreekRevealItems = document.querySelectorAll("[data-reveal]");
const copperCreekReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!copperCreekReduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("copper-creek-enhanced");
  const copperCreekObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  copperCreekRevealItems.forEach((item) => copperCreekObserver.observe(item));
} else {
  copperCreekRevealItems.forEach((item) => item.classList.add("is-visible"));
}
