# Brief: post-copy-actions

## Problem

Readers on a devotional detail page need quick ways to copy either the Markdown source or a readable plain-text version for sharing or note-taking. The current single copy action is ambiguous, provides no plain-text option, and its feedback does not disappear automatically.

## Current State

The site is an Astro static content site. `src/components/DevotionalView.astro` is shared by the Vietnamese route `src/pages/devotionals/[...id].astro` and the English route `src/pages/en/devotionals/[...id].astro`. It renders the devotional title, date, summary, and rendered `<Content />` from `astro:content`.

The existing copy UI already has one button wired by an inline script to `navigator.clipboard.writeText`. It copies a Markdown payload built from the title and `devotional.body`, writes localized copied/failed labels from `src/i18n/ui.ts`, and updates a shared `aria-live` status span. The status text is not hidden after a timeout. Relevant styles live in `src/styles/global.css` under `.article__copy`.

## Desired Outcome

On both locale detail pages:

- The existing copy action is labeled **Copy Markdown** / **Sao chép Markdown** and preserves the current Markdown payload behavior.
- A second action labeled **Copy text** / **Sao chép văn bản** copies plain text in this shape:

```text
Ngày <DD>-<MM>-<YYYY>       # vi locale
Date <DD>-<MM>-<YYYY>       # en locale

<title>

<visible plain-text content>
```

- `<visible plain-text content>` is the devotional content as rendered for reading, without Markdown syntax.
- Each copy action shows localized success or failure feedback outside its button and hides that feedback after 5 seconds.

## Approach

Extend the shared `DevotionalView.astro` component and `src/i18n/ui.ts` rather than duplicating behavior across the two locale routes. Keep the site static and enhance the existing inline clipboard script. For plain text, derive the content from the rendered devotional body at click time so Markdown markers are not copied; prepend the locale-appropriate date label and title. Give each action its own status element or an unambiguous shared status mechanism, with timeout cleanup.

## Scope

- **In**: devotional detail copy controls for `vi` and `en`; Markdown/text payload selection; localized button/status labels; 5-second feedback dismissal; accessible status text; focused styling only if needed.
- **Out**: changing devotional content schema or Markdown files; changing detail routes; adding copy actions to home/today/archive pages; changing the existing Markdown payload format; adding a clipboard dependency or framework.

## Boundary Candidates

- Copy payload construction: Markdown source payload vs visible plain-text payload.
- Clipboard interaction UX: button wiring, success/failure feedback, timeout cleanup, accessibility.
- Localization: button labels, date prefix, and status messages for `vi`/`en`.

## Out of Boundary

- Content ingestion, frontmatter, collection schema, or Markdown authoring rules.
- Routing, navigation, SEO, or page layout beyond the copy-control row.
- Copy support for non-devotional pages.

## Upstream / Downstream

- **Upstream**: `astro:content` devotional entries, `DevotionalView.astro`, locale routing, `src/i18n/ui.ts`, global article styles.
- **Downstream**: readers who copy devotionals into notes, messages, or other plain-text destinations; future copy-format changes should extend this same component boundary.

## Existing Spec Touchpoints

- **Extends**: none.
- **Adjacent**: `.kiro/specs/staged-github-actions-workflow` covers CI workflow staging and is unrelated.

## Constraints

- Preserve Astro static generation; avoid a client framework or new dependency unless implementation proves the existing inline-script pattern insufficient.
- Support both `vi` and `en` detail routes through the shared component.
- Clipboard writes may fail or be unavailable; failure feedback must be visible and also auto-hide.
- Feedback must be outside the button and programmatically associated for assistive technology.
