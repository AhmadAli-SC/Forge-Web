const ironpeakRevealItems = document.querySelectorAll("[data-reveal]");
const ironpeakReduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!ironpeakReduceMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("ironpeak-enhanced");
  const ironpeakObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  ironpeakRevealItems.forEach((item) => ironpeakObserver.observe(item));
} else {
  ironpeakRevealItems.forEach((item) => item.classList.add("is-visible"));
}
