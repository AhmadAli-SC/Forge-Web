# Forge Digital Studio website

A responsive static agency website built with plain HTML, CSS, and JavaScript. No build step or dependencies are required.

## Edit your business settings

Update `config.js` with the agency email, domain, and seasonal banner settings. Set `seasonalBanner.enabled` to `false` to hide the banner; its headline, text, and button label are in the same object. The optional `logoPath` accepts the supplied logo asset path; the current workspace did not include a logo file, so a text brand mark is used until one is added. The contact email is `ahmad@forge-digital.studio`.

The homepage contact form performs required-field and browser email validation, then submits to Web3Forms. Its access key is embedded in the form and is intended to route requests to `ahmad@forge-digital.studio`. Demo page forms remain local-only and never submit leads.

## Edit client testimonials

The six homepage testimonials are stored in the `reviews` array in `reviews.js`. Edit those entries to update the initials, client name, quote, or project details. The cards use initials avatars and are not linked to the demo-only forms.

## Preview

Open `index.html` directly in a browser or serve the project folder using any static web host. Each fictional business concept is a separate page in `demos/`. Demo forms validate locally and confirm: “Concept demo: nothing was sent.” External ordering URLs and map locations are illustrative placeholders; replace them before using any demo as a real business website.
