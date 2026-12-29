# Research & Design Decisions

## Summary

- **Feature**: `post-copy-actions`
- **Discovery Scope**: Extension — light discovery against the existing Astro devotional detail page.
- **Key Findings**:
  - `src/components/DevotionalView.astro` is shared by the Vietnamese and English detail routes and already contains the only copy control.
  - The existing inline script copies a Markdown payload but has one status span, no timeout dismissal, and no plain-text action.
  - The plain-text requirement needs the rendered devotional body, not the Markdown source; the browser's rendered-text representation avoids adding a Markdown parser or dependency.

## Research Log

### Existing copy implementation

- **Context**: Determine the smallest compatible extension point for EDD-4.
- **Sources Consulted**: `src/components/DevotionalView.astro`, `src/pages/devotionals/[...id].astro`, `src/pages/en/devotionals/[...id].astro`, `src/i18n/ui.ts`, `src/lib/devotionals.ts`, `src/styles/global.css`, `package.json`.
- **Findings**:
  - Both locale routes render `DevotionalView`, so one component change covers `vi` and `en`.
  - The current button copies `# <title>\n\n<devotional.body>` through an inline `is:inline` script.
  - `src/i18n/ui.ts` already centralizes copy labels and feedback strings.
  - `src/lib/devotionals.ts` already owns devotional date formatting.
  - `.article__copy` styles already provide the copy-row layout.
- **Implications**: Extend the shared component, i18n dictionary, date helper, and copy-row CSS; do not touch routes or content schema.

### Plain-text payload source

- **Context**: Requirement 3.4 requires visible plain text without Markdown syntax.
- **Sources Consulted**: `src/content/devotionals/2026-12-29-khi-khong-cau-hoi-duc-gie-ho-va.md`, MDN `HTMLElement.innerText`, MDN `Navigator.clipboard.writeText`.
- **Findings**:
  - `devotional.body` is Markdown source and contains syntax such as `**bold**` markers.
  - The rendered `.prose` container contains the reader-visible HTML produced by Astro's `<Content />`.
  - Reading the rendered container's text at click time produces plain text without copying Markdown markers.
  - `navigator.clipboard.writeText` is the platform API for user-activated clipboard writes and returns a promise that can reject when permission is denied or unavailable.
- **Implications**: Build the text payload in the browser at activation time from `.prose` rendered text; keep Markdown copy on the existing source payload.

### Feedback behavior

- **Context**: Requirements 4.1–4.5 require per-action feedback, failure handling, 5-second dismissal, restart on repeat activation, and live-region exposure.
- **Sources Consulted**: Existing `DevotionalView.astro` status span, MDN live region guidance.
- **Findings**:
  - The current single `aria-live="polite"` span is not sufficient for two independent actions because both buttons would share one status target.
  - Each action needs its own status span inside a per-action wrapper so feedback is visibly and programmatically associated with the activated button.
  - A per-status timeout must be cleared before showing new feedback so repeated clicks restart the 5-second window.
- **Implications**: Add one status span per copy action and store/clear the timeout for that span.

## Architecture Pattern Evaluation

| Option                                | Description                                                          | Strengths                                                                          | Risks / Limitations                                                                               | Notes                   |
| ------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------------- |
| Shared component + inline enhancement | Extend `DevotionalView.astro` markup and existing `is:inline` script | Matches current Astro pattern; no build or dependency changes; covers both locales | Client logic remains inline JavaScript rather than TypeScript                                     | Selected                |
| Bundled client module                 | Move copy behavior to a TypeScript module imported by Astro          | Better typing and reuse                                                            | Adds a new script pattern for a tiny feature; more files for little gain                          | Rejected for this scope |
| Server-side plain-text payload        | Strip Markdown or render HTML during Astro build                     | No DOM dependency at click time                                                    | Requires Markdown parsing/rendering machinery or brittle regex; duplicates rendered content logic | Rejected                |

## Design Decisions

### Decision: Keep copy behavior in the shared detail component

- **Context**: EDD-4 affects only the devotional detail page in two locales.
- **Alternatives Considered**:
  1. Duplicate copy controls in each locale route — rejected because routes already share `DevotionalView`.
  2. Create a separate copy-controls component — rejected because the markup is small and already belongs to the article header.
- **Selected Approach**: Extend `DevotionalView.astro`, `ui.ts`, `devotionals.ts`, and `global.css`.
- **Rationale**: Preserves the existing responsibility boundary and avoids parallel implementations.
- **Trade-offs**: The component gains a small amount of client behavior; kept local to the copy row.
- **Follow-up**: Verify both locale routes render the same controls.

### Decision: Derive plain text from rendered content at click time

- **Context**: Requirement 3.4 excludes Markdown syntax and wants visible reading content.
- **Alternatives Considered**:
  1. Copy `devotional.body` raw — rejected because it contains Markdown markers.
  2. Strip Markdown with regex during build — rejected as brittle for nested formatting.
  3. Read rendered `.prose` text in the browser — selected.
- **Selected Approach**: Normalize the rendered `.prose` text (`innerText` with `textContent` fallback) and combine it with the localized date line and title.
- **Rationale**: Uses the same text the reader sees and requires no parser or dependency.
- **Trade-offs**: Depends on the rendered DOM, so the `.prose` container must remain the devotional body container.
- **Follow-up**: Verify copied text has no `**`, heading, or link Markdown syntax.

### Decision: Per-action status spans with timeout cleanup

- **Context**: Requirements 4.1–4.5 need independent feedback and restartable dismissal.
- **Alternatives Considered**:
  1. One shared status span — rejected because it cannot clearly associate feedback with each action.
  2. Replace button label temporarily — rejected because requirement places feedback outside the button.
- **Selected Approach**: Wrap each button with its own `data-copy-status` live region and clear/reset that span's timeout on every activation.
- **Rationale**: Small DOM change, preserves accessibility, and directly satisfies the feedback contract.
- **Trade-offs**: Slightly more markup and CSS than a single shared status.
- **Follow-up**: Verify repeated clicks restart the 5-second timer and failures show failure text.

## Risks & Mitigations

- Rendered text normalization may vary by browser — mitigate by normalizing CRLF and excessive blank lines, then trimming outer whitespace.
- Clipboard permission may be denied — mitigate by catching `writeText` rejection and showing localized failure feedback.
- The `.prose` container could change — mitigate by treating it as the explicit devotional body container in this design and verifying rendered output.
- Feedback text may change row width — mitigate with `flex-wrap` on the copy row and per-action grouping.

## References

- [MDN: Clipboard API `writeText`](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText) — clipboard write behavior and promise rejection.
- [MDN: `HTMLElement.innerText`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLElement/innerText) — rendered text representation used for plain-text payload.
- Internal: `src/components/DevotionalView.astro`, `src/i18n/ui.ts`, `src/lib/devotionals.ts`, `src/styles/global.css`.
