(function (root, factory) {
  const core = factory();
  if (typeof module === "object" && module.exports) module.exports = core;
  else root.FORGE_REVIEW_CORE = core;
})(globalThis, function () {
  const packages = new Set(["Starter", "Business", "Premium", "Care Plan"]);
  const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const maxPhotoBytes = 3 * 1024 * 1024;
  const isChecked = (value) => value === true || value === "on";

  function isValidRating(value) {
    const rating = Number(value);
    return Number.isFinite(rating)
      && rating >= 1
      && rating <= 5
      && Math.abs(rating * 2 - Math.round(rating * 2)) < 1e-8;
  }

  function validateSubmission(data) {
    const errors = {};
    const displayName = String(data.display_name || "").trim();
    const email = String(data.email || "").trim();
    const packageName = String(data.package || "");
    const whyChosen = String(data.why_chosen || "").trim();
    const reviewText = String(data.review_text || "").trim();
    const amountText = String(data.amount || "").trim();
    const currency = String(data.currency || "").trim().toUpperCase();
    const showAmount = isChecked(data.show_amount);

    if (displayName.length < 2 || displayName.length > 80) errors.display_name = "Enter a display name between 2 and 80 characters.";
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
    if (!packages.has(packageName)) errors.package = "Choose a package or service.";
    if (whyChosen.length < 10 || whyChosen.length > 500) errors.why_chosen = "Explain why you chose us in 10 to 500 characters.";
    if (reviewText.length < 20 || reviewText.length > 2000) errors.review_text = "Write a review between 20 and 2,000 characters.";
    if (!isValidRating(data.rating)) errors.rating = "Choose a rating from 1 to 5 in half-star steps.";
    if (!isChecked(data.consent)) errors.consent = "Consent is required before submitting.";
    if (isChecked(data.claimed_discount) && !isChecked(data.website_consent)) {
      errors.website_consent = "Website display permission is required when claiming the founding discount.";
    }
    if (String(data.company_website || "").trim()) errors.company_website = "Review submission could not be accepted.";

    let amount = null;
    if (amountText) {
      amount = Number(amountText);
      if (!Number.isFinite(amount) || amount <= 0 || amount > 1000000) errors.amount = "Enter an amount between 1 and 1,000,000.";
      if (!/^[A-Z]{3}$/.test(currency)) errors.currency = "Choose a currency when providing an amount.";
    } else if (showAmount) {
      errors.show_amount = "Enter an amount before choosing to show it publicly.";
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
      amount,
      currency,
      showAmount
    };
  }

  function isValidPhoto(file) {
    return Boolean(file)
      && allowedPhotoTypes.has(file.type)
      && file.size > 0
      && file.size <= maxPhotoBytes;
  }

  function buildRpcParams(data, photoPath, validation) {
    return {
      p_display_name: String(data.display_name).trim(),
      p_email: String(data.email).trim(),
      p_package: String(data.package),
      p_why_chosen: String(data.why_chosen).trim(),
      p_review_text: String(data.review_text).trim(),
      p_rating: Number(data.rating),
      p_consent: isChecked(data.consent),
      p_photo_path: photoPath || null,
      p_amount: validation.amount,
      p_currency: validation.amount === null ? null : validation.currency,
      p_show_amount: validation.showAmount,
      p_claimed_discount: isChecked(data.claimed_discount),
      p_website_consent: isChecked(data.website_consent),
      p_website: String(data.company_website || "")
    };
  }

  return { isValidRating, validateSubmission, isValidPhoto, buildRpcParams };
});
