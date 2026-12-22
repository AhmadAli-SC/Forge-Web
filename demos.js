// Concept forms intentionally validate locally and never transmit visitor information.
document.querySelectorAll("[data-demo-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = form.querySelector(".demo-form-status");
    if (!form.reportValidity()) return;
    if (status) status.textContent = "Concept demo: nothing was sent.";
    form.reset();
  });
});
