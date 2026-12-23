(() => {
  const config = window.FORGE_DIGITAL_CONFIG || {};
  const core = window.FORGE_REVIEW_CORE;
  const section = document.querySelector("#testimonials");
  const reviewGrid = document.querySelector("#review-grid");
  const reviewState = document.querySelector("#review-state");
  const reviewError = document.querySelector("#review-error");
  const emptyState = document.querySelector("#review-empty");
  const form = document.querySelector("#review-form");
  const formStatus = document.querySelector("#review-form-status");
  const discountCheckbox = form && form.elements.claimed_discount;
  const websiteConsent = form && form.elements.website_consent;
  const photoExtensions = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
  };
  const supabaseUrl = String(config.supabaseUrl || "").replace(/\/+$/, "");
  const supabaseKey = String(config.supabaseAnonKey || "");

  if (!section || !reviewGrid || !reviewState || !reviewError || !emptyState || !form) return;
  if (!core) {
    reviewState.hidden = true;
    reviewError.textContent = "The review feature couldn’t initialize. Please try again later.";
    reviewError.hidden = false;
    return;
  }
  const syncWebsiteConsent = () => {
    if (discountCheckbox && websiteConsent) websiteConsent.required = discountCheckbox.checked;
  };
  discountCheckbox?.addEventListener("change", syncWebsiteConsent);
  syncWebsiteConsent();

  const isConfigured = (() => {
    try {
      const url = new URL(supabaseUrl);
      return (url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname)))
        && supabaseKey.length > 0;
    } catch {
      return false;
    }
  })();
  const apiHeaders = () => ({
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`
  });
  const setStatus = (element, message, kind) => {
    element.textContent = message;
    element.classList.toggle("is-error", kind === "error");
    element.classList.toggle("is-success", kind === "success");
  };
  const initialsFor = (name) => String(name || "?")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "?";
  const formatDate = (value) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))) return "";
    const date = new Date(`${value}T12:00:00Z`);
    return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(date);
  };
  const formatAmount = (amount, currency) => {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(Number(amount));
    } catch {
      return `${Number(amount).toFixed(2)} ${currency}`;
    }
  };
  const apiPathForObject = (path) => path.split("/").map(encodeURIComponent).join("/");

  async function getSignedPhotoUrl(path) {
    const response = await fetch(`${supabaseUrl}/storage/v1/object/sign/review-photos/${apiPathForObject(path)}`, {
      method: "POST",
      headers: { ...apiHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 3600 })
    });
    if (!response.ok) throw new Error(`Photo signing failed (${response.status}).`);
    const result = await response.json();
    const signedPath = result.signedURL.startsWith("/object/")
      ? `/storage/v1${result.signedURL}`
      : result.signedURL;
    return new URL(signedPath, `${supabaseUrl}/`).href;
  }

  function makeRating(rating) {
    const value = Number(rating);
    const wrapper = document.createElement("div");
    wrapper.className = "review-rating";
    wrapper.setAttribute("role", "img");
    wrapper.setAttribute("aria-label", `${value} out of 5 stars`);
    const stars = document.createElement("span");
    stars.className = "review-stars";
    stars.setAttribute("aria-hidden", "true");
    for (let index = 1; index <= 5; index += 1) {
      const star = document.createElement("span");
      star.className = "review-star";
      star.textContent = "★";
      if (value >= index) star.classList.add("is-full");
      else if (value >= index - 0.5) star.classList.add("is-half");
      stars.append(star);
    }
    const numeric = document.createElement("span");
    numeric.className = "review-rating-value";
    numeric.textContent = `${value.toFixed(1)}/5`;
    wrapper.append(stars, numeric);
    return wrapper;
  }

  async function makeReviewCard(review) {
    const card = document.createElement("article");
    card.className = "review-card glass-panel";

    const header = document.createElement("div");
    header.className = "review-card-header";
    const avatar = document.createElement("span");
    avatar.className = "review-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = initialsFor(review.display_name);
    if (review.photo_path) {
      try {
        const image = document.createElement("img");
        image.src = await getSignedPhotoUrl(review.photo_path);
        image.alt = `${review.display_name} profile`;
        avatar.replaceChildren(image);
        avatar.removeAttribute("aria-hidden");
      } catch (error) {
        console.warn("An approved review photo could not be loaded.", error);
      }
    }

    const person = document.createElement("div");
    person.className = "review-person";
    const name = document.createElement("strong");
    name.textContent = review.display_name;
    const packageName = document.createElement("span");
    packageName.className = "review-package";
    packageName.textContent = review.package;
    person.append(name, packageName);
    header.append(avatar, person);

    const why = document.createElement("p");
    why.className = "review-why";
    const whyLabel = document.createElement("strong");
    whyLabel.textContent = "Why they chose us: ";
    why.append(whyLabel, document.createTextNode(review.why_chosen));

    const quote = document.createElement("p");
    quote.className = "review-quote";
    quote.textContent = review.review_text;

    const footer = document.createElement("div");
    footer.className = "review-card-footer";
    const date = document.createElement("time");
    date.className = "review-date";
    date.dateTime = review.review_date;
    date.textContent = formatDate(review.review_date);
    footer.append(date);
    if (review.amount !== null && review.amount !== undefined && review.currency) {
      const amount = document.createElement("span");
      amount.className = "review-price";
      amount.textContent = formatAmount(review.amount, review.currency);
      footer.append(amount);
    }

    const badges = document.createElement("div");
    badges.className = "review-badges";
    if (review.verified === true) {
      const verified = document.createElement("span");
      verified.className = "review-badge";
      verified.textContent = "✓ Verified Client";
      badges.append(verified);
    }
    if (review.received_discount === true) {
      const discount = document.createElement("span");
      discount.className = "review-badge is-discount";
      discount.textContent = "Received a founding client discount";
      badges.append(discount);
    }
    card.append(header, makeRating(review.rating), why, quote, footer);
    if (badges.childElementCount) card.append(badges);
    return card;
  }

  async function loadApprovedReviews() {
    reviewGrid.replaceChildren();
    emptyState.hidden = true;
    reviewError.hidden = true;
    reviewState.hidden = false;
    reviewState.textContent = "Loading approved reviews…";

    if (!isConfigured) {
      reviewState.hidden = true;
      reviewError.textContent = "Client reviews are not connected yet. Configure the Supabase URL and public anon key to enable reviews.";
      reviewError.hidden = false;
      emptyState.hidden = false;
      return;
    }

    try {
      const fields = "id,display_name,photo_path,package,why_chosen,review_text,rating,review_date,amount,currency,received_discount,verified";
      const response = await fetch(`${supabaseUrl}/rest/v1/reviews?select=${fields}&order=review_date.desc&limit=100`, {
        headers: { ...apiHeaders(), Accept: "application/json" }
      });
      if (!response.ok) throw new Error(`Review query failed (${response.status}).`);
      const reviews = await response.json();
      if (!Array.isArray(reviews)) throw new Error("Review query returned an invalid response.");
      reviewState.hidden = true;
      if (!reviews.length) {
        emptyState.hidden = false;
        return;
      }
      reviewGrid.append(...await Promise.all(reviews.map(makeReviewCard)));
    } catch (error) {
      console.error("Approved reviews could not be loaded.", error);
      reviewState.hidden = true;
      reviewError.textContent = "Approved reviews couldn’t be loaded. Please try again later.";
      reviewError.hidden = false;
      emptyState.hidden = false;
    }
  }

  function makePendingPhotoPath(file) {
    if (!core.isValidPhoto(file)) throw new Error("Choose a JPG, PNG, or WebP photo no larger than 3 MB.");
    if (!window.crypto || typeof window.crypto.randomUUID !== "function") {
      throw new Error("Secure photo uploads are not supported in this browser.");
    }
    return `pending/${window.crypto.randomUUID()}.${photoExtensions[file.type]}`;
  }

  async function uploadPendingPhoto(file, path) {
    const response = await fetch(`${supabaseUrl}/storage/v1/object/review-photos/${apiPathForObject(path)}`, {
      method: "POST",
      headers: {
        ...apiHeaders(),
        "Content-Type": file.type,
        "x-upsert": "false"
      },
      body: file
    });
    if (!response.ok) throw new Error(`Photo upload failed (${response.status}).`);
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    formStatus.className = "review-form-status";
    if (!form.reportValidity()) return;
    const data = Object.fromEntries(new FormData(form).entries());
    const validation = core.validateSubmission(data);
    if (!validation.valid) {
      const firstError = Object.values(validation.errors)[0];
      setStatus(formStatus, firstError || "Check the form fields and try again.", "error");
      return;
    }
    if (!isConfigured) {
      setStatus(formStatus, "Review submissions are not available until Supabase is configured.", "error");
      return;
    }

    const submitButton = form.querySelector('[type="submit"]');
    const photo = form.elements.photo.files[0] || null;
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = "Submitting review…";
    setStatus(formStatus, "Submitting your review for approval…");
    try {
      const photoPath = photo ? makePendingPhotoPath(photo) : null;
      const payload = core.buildRpcParams(data, photoPath, validation);
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/submit_review`, {
        method: "POST",
        headers: { ...apiHeaders(), "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(`Review submission failed (${response.status}): ${detail.slice(0, 300)}`);
      }
      let photoUploadFailed = false;
      if (photo) {
        setStatus(formStatus, "Your review is submitted. Attaching your photo…");
        try {
          await uploadPendingPhoto(photo, photoPath);
        } catch (error) {
          console.error("Review photo could not be uploaded.", error);
          photoUploadFailed = true;
        }
      }
      form.reset();
      syncWebsiteConsent();
      setStatus(formStatus, photoUploadFailed
        ? "Your review was submitted for approval, but the photo couldn’t be uploaded. It will use initials instead."
        : "Thanks. Your review was submitted for approval and will only appear publicly after it is approved.", "success");
    } catch (error) {
      console.error("Review submission failed.", error);
      setStatus(formStatus, error.message.startsWith("Choose a JPG") || error.message.startsWith("Secure photo")
        ? error.message
        : "Your review couldn’t be submitted. Please check your connection and try again.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");
      submitButton.innerHTML = 'Submit for Review <span aria-hidden="true">→</span>';
    }
  });

  loadApprovedReviews();
})();
