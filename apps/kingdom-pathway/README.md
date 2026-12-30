# Kingdom Pathway preview

Run `node apps/kingdom-pathway/serve.mjs` from the repository root with Node 22. Open [Kingdom Pathway](http://127.0.0.1:4277/). The previous [Grove link](http://127.0.0.1:4277/grove/) opens the same home page. The server listens on loopback and serves only `dist/`. Set `PORT` to use another port. Run `node apps/kingdom-pathway/build.mjs` after edits and refresh the browser.

The site has eight pages. Try opening a program group, expanding a service and following the inquiry link. Try a monthly gift with a custom amount and optional fee coverage. Use fictional contact details throughout.

The preview forms show a review screen with edit and reset options. They have no submission or payment endpoint. Drafts are discarded on route changes. Email links open the visitor’s email application. The privacy and terms pages explain this prototype and link out to the ministry’s official pages.

## Implementation and checks

`content.mjs` holds shared copy and program data. `home.mjs` renders the home page. `pages.mjs` renders the inner pages. `build.mjs` generates static HTML for every deep link. `preview.js` loads same-origin HTML on internal navigation, updates history and focus, and swaps pages immediately. Only the homepage has entrance animations. `site.css` staggers the opening copy and fades it in while sliding down. Lower sections appear once as they enter view in browsers with CSS timeline triggers. Browsers with view timelines alone use scroll progress. The fallback is a timed entrance on load. Keyboard focus, program targets and reduced motion keep the content immediately visible. Fonts and images are served locally. No framework, analytics, external embeds or 3D libraries are required.

Run `node apps/kingdom-pathway/verify.mjs` with the repository’s Playwright, Chromium and axe dependencies installed. It builds and serves a separate loopback test instance. Use `--flows` to test navigation, forms and fading, or `--layouts` for responsive checks, link targets, asset budgets and axe. Automated checks complement visual review. They do not certify accessibility or real-device compatibility.

## Before sharing

The ministry’s site provided the logo and existing photography. The foothill landscape is generated concept artwork. Confirm imagery rights, mission copy, services, contact details, nonprofit status and donation terms with the client. The example fee and gift options require approval. No testimonials or participant stories are implied. See [the source ledger](../../REFERENCES.md).

## Cloudflare Pages preview

[Open the review branch](https://review.kingdom-pathway-review-mlz8tk.pages.dev/). Anyone with the URL can view it. The `noindex` response header discourages search indexing and provides no access control. Share only sample form data.

The separate Direct Upload project `kingdom-pathway-review-mlz8tk` serves only the contents of `apps/kingdom-pathway/dist/`. For approved updates, run `node apps/kingdom-pathway/verify.mjs` first to rebuild and test. Upload the verified directory to the same project on the `review` branch. An authenticated Wrangler equivalent from the repository root is

```sh
npx wrangler pages deploy apps/kingdom-pathway/dist --project-name kingdom-pathway-review-mlz8tk --branch review
```

Keep the production branch `main` unused. Verify the branch URL after deployment. No custom domain, Fresno app or Squarespace changes are needed.

## Future Squarespace work

The public site identifies itself as Squarespace 7.1. A single page with linked sections is the closest built-in option for continuous navigation. If separate URLs are essential, first test a supported custom-code approach on a duplicate site, including forms, giving, history, accessibility and editing. This preview router is specific to this static preview. Do not insert it into Squarespace or replace a live payment flow with the sample controls.
