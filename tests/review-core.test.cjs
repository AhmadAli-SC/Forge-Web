const test = require("node:test");
const assert = require("node:assert/strict");
const reviewCore = require("../review-core.js");

test("rating validation accepts whole and half stars from 1 to 5", () => {
  for (const rating of [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]) {
    assert.equal(reviewCore.isValidRating(rating), true, `${rating} should be valid`);
  }
});

test("rating validation rejects values outside the range or half-star scale", () => {
  for (const rating of [0.5, 0, 1.25, 4.25, 5.5, "not a rating"]) {
    assert.equal(reviewCore.isValidRating(rating), false, `${rating} should be invalid`);
  }
});

test("submission payload contains no client-controlled moderation fields", () => {
  const data = {
    display_name: "Test Client",
    email: "private@example.test",
    package: "Starter",
    why_chosen: "The clear service and communication.",
    review_text: "The process was clear and the finished website works well.",
    rating: "4.5",
    consent: "on",
    claimed_discount: "on",
    website_consent: "on",
    show_amount: "on",
    amount: "399",
    currency: "USD",
    company_website: "",
    verified: "on",
    moderation_status: "approved"
  };
  const validation = reviewCore.validateSubmission(data);
  const payload = reviewCore.buildRpcParams(data, "pending/123e4567-e89b-12d3-a456-426614174000.jpg", validation);

  assert.equal(validation.valid, true);
  assert.equal(payload.p_claimed_discount, true);
  assert.equal(payload.p_website_consent, true);
  assert.equal(payload.p_show_amount, true);
  assert.equal("p_verified" in payload, false);
  assert.equal("p_moderation_status" in payload, false);
});

test("review photo validation enforces supported image types and a 3 MB limit", () => {
  assert.equal(reviewCore.isValidPhoto({ type: "image/png", size: 1024 }), true);
  assert.equal(reviewCore.isValidPhoto({ type: "image/svg+xml", size: 1024 }), false);
  assert.equal(reviewCore.isValidPhoto({ type: "image/jpeg", size: 3 * 1024 * 1024 + 1 }), false);
});
