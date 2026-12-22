# LocalForge Digital website

A responsive static agency website built with plain HTML, CSS, and JavaScript. No build step or dependencies are required.

## Edit your business settings

Update `config.js` with the agency phone, email, domain, and form endpoint. The optional `logoPath` accepts the supplied logo asset path; the current workspace did not include a logo file, so a text brand mark is used until one is added. Replace the bracketed phone, email, and domain placeholders before publishing.

The homepage contact form performs required-field and browser email validation. To enable submission, set `formEndpoint` in `config.js` to a POST endpoint that accepts JSON. With an empty endpoint, the site explicitly says the form is not connected and points visitors to phone and email; it does not display a false success. The six testimonial entries in `app.js` use copy supplied for this project. Confirm each review, client identity, project details, and permission to publish before representing them as verified endorsements. Initials badges are used instead of stock or fabricated personal photos; the verified badge only appears for entries explicitly marked `verified: true`.

## Preview

Open `index.html` directly in a browser or serve the project folder using any static web host. Each fictional business concept is a separate page in `demos/`. Demo forms validate locally and confirm: “Concept demo: nothing was sent.” External ordering URLs and map locations are illustrative placeholders; replace them before using any demo as a real business website.
