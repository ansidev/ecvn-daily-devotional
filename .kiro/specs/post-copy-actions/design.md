# Design Document

## Overview

This feature extends the existing devotional detail page so readers can copy either the Markdown source or a readable plain-text version of a post. The work stays inside the shared `DevotionalView` boundary used by both locale routes, with supporting changes limited to localization strings, devotional date formatting, and copy-row styling.

The detail page remains a static Astro page. Copy behavior is a small client-side enhancement: buttons expose payload data, the inline script writes to the browser clipboard, and each action has an adjacent live-region status that shows localized feedback for 5 seconds.

## Goals

- Provide separate **Copy Markdown** and **Copy text** actions on Vietnamese and English devotional detail pages.
- Preserve the existing Markdown payload while adding a visible plain-text payload with localized date prefix, title, and rendered body text.
- Show localized success or failure feedback outside each button and dismiss it after 5 seconds.
- Keep the implementation within the existing Astro static-site pattern and add no dependencies.

## Non-Goals

- Changing devotional content files, frontmatter schema, collection definitions, or Markdown rendering.
- Changing detail-page routes, navigation, home/today/archive pages, or unrelated article layout.
- Adding a clipboard library, Markdown parser, client framework, or new runtime dependency.
- Changing the existing Markdown payload format.

## Boundary Commitments

### This Spec Owns

- Copy action markup, payload selection, clipboard invocation, and feedback behavior on devotional detail pages.
- Localized labels and feedback strings for the copy actions.
- Devotional date formatting needed for the plain-text `DD-MM-YYYY` prefix.
- Copy-row layout needed to present two independent actions and status messages.

### Out of Boundary

- Devotional content ingestion, frontmatter schema, collection schema, and Markdown authoring rules.
- Locale routing and the set of supported locales.
- Browser clipboard permission policy and OS-level clipboard behavior.
- Markdown rendering internals provided by Astro/content collections.
- Copy controls on non-devotional pages.

### Allowed Dependencies

- `astro:content` devotional entries for title, date, body, and rendered `<Content />`.
- Existing locale routing and `src/i18n/ui.ts` translation dictionary.
- Existing `src/lib/devotionals.ts` date-formatting module.
- Existing global article styles in `src/styles/global.css`.
- Browser DOM, `navigator.clipboard.writeText`, `setTimeout`/`clearTimeout`, and rendered-text access.

### Revalidation Triggers

- The devotional body container changes from `.prose` or stops representing the rendered `<Content />`.
- Supported locales change or copy labels need different localization keys.
- The plain-text or Markdown payload format changes.
- Copy controls move to a shared layout or non-devotional pages.

## Architecture

### Existing Architecture Analysis

The site is an Astro static content site. `src/pages/devotionals/[...id].astro` and `src/pages/en/devotionals/[...id].astro` both render `src/components/DevotionalView.astro`, which receives the locale and devotional collection entry. The component already renders the article header, summary, rendered `<Content />`, navigation, one copy button, one status span, and an `is:inline` enhancement script.

The existing pattern is progressive enhancement: static markup carries data attributes, and a small inline script wires browser behavior without a framework. This design preserves that pattern because the feature is limited to one article header and two clipboard actions.

### Architecture Pattern & Boundary Map

**Selected pattern**: Static page with localized progressive enhancement.

```mermaid
graph TB
  ViRoute["Vietnamese detail route"] --> DevotionalView
  EnRoute["English detail route"] --> DevotionalView
  DevotionalView --> UiStrings["Localized UI strings"]
  DevotionalView --> DateHelper["Devotional date helper"]
  DevotionalView --> RenderedProse["Rendered prose DOM"]
  DevotionalView --> ClipboardApi["Browser clipboard"]
  DevotionalView --> CopyStyles["Copy row styles"]
```

- **Domain/feature boundary**: `DevotionalView` owns the copy interaction for devotional detail pages; routes remain thin wrappers.
- **Existing patterns preserved**: shared Astro component, `is:inline` enhancement script, centralized `ui.ts` strings, centralized devotional helpers, global CSS.
- **New components rationale**: none; the feature is small enough to remain inside the existing component and supporting files.
- **Dependency direction**: routes and content feed `DevotionalView`; `DevotionalView` depends on i18n strings, date helpers, rendered DOM, browser clipboard APIs, and styles. No lower layer depends back on the component.

### Technology Stack

| Layer           | Choice / Version                    | Role in Feature                                                 | Notes                              |
| --------------- | ----------------------------------- | --------------------------------------------------------------- | ---------------------------------- |
| Frontend        | Astro 7.5.3, TypeScript             | Static detail page and component contract                       | Existing stack; no framework added |
| Content         | `astro:content` markdown collection | Supplies devotional title, date, body, rendered content         | Existing collection                |
| Browser runtime | DOM, Clipboard API, timers          | Builds plain-text payload, writes clipboard, dismisses feedback | Platform-native                    |
| Styling         | Global CSS                          | Copy row layout and status presentation                         | Existing stylesheet                |

## File Structure Plan

### Directory Structure

```text
src/
├── components/
│   └── DevotionalView.astro   # Shared detail article; owns copy controls and feedback script
├── i18n/
│   └── ui.ts                  # Localized copy labels, date prefix, and feedback strings
├── lib/
│   └── devotionals.ts         # Devotional date formatting helpers
└── styles/
    └── global.css             # Article copy-row layout and status styling
```

### Modified Files

- `src/components/DevotionalView.astro` — Replace the single copy action with two per-action groups, add text-payload data attributes, and extend the inline script for payload construction, clipboard writes, per-action feedback, and 5-second dismissal.
- `src/i18n/ui.ts` — Update `copyMarkdown` values, add `copyText`, `copyDateLabel`, `textCopied`, and `textCopyFailed` for both locales.
- `src/lib/devotionals.ts` — Add a UTC `DD-MM-YYYY` devotional date formatter for the plain-text prefix.
- `src/styles/global.css` — Add per-action grouping and wrapping for the copy row while preserving existing button/status styling.

## System Flows

```mermaid
sequenceDiagram
  participant Reader
  participant Page as Devotional detail page
  participant Clipboard as Device clipboard
  Reader->>Page: Activate copy action
  Page->>Page: Build selected payload
  Page->>Clipboard: Write text
  alt Clipboard write succeeds
    Clipboard-->>Page: Resolved
    Page->>Reader: Show success feedback for 5 seconds
  else Clipboard write fails
    Clipboard-->>Page: Rejected
    Page->>Reader: Show failure feedback for 5 seconds
  end
```

## Requirements Traceability

| Requirement             | Summary                                                                     | Components                                        | Interfaces                                                   | Flows                               |
| ----------------------- | --------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ | ----------------------------------- |
| 1.1, 1.2, 1.3           | Localized copy actions and clipboard activation                             | `DevotionalView.astro`, `ui.ts`                   | Copy action data attributes, clipboard payload               | Copy activation                     |
| 2.1, 2.2, 2.3           | Markdown payload preserves title heading and Markdown body                  | `DevotionalView.astro`                            | `data-content` Markdown contract                             | Markdown copy                       |
| 3.1, 3.2, 3.3, 3.4      | Plain-text payload uses localized date, title, and rendered body text       | `DevotionalView.astro`, `ui.ts`, `devotionals.ts` | `data-date-line`, `data-title`, rendered `.prose` text       | Text copy                           |
| 4.1, 4.2, 4.3, 4.4, 4.5 | Per-action success/failure feedback with live region and 5-second dismissal | `DevotionalView.astro`, `ui.ts`, `global.css`     | `data-copy-status`, localized feedback labels, timeout state | Success, failure, repeat activation |

## Components and Interfaces

### Component Summary

| Component              | Domain/Layer      | Intent                                                          | Req Coverage                 | Key Dependencies                                                                                   | Contracts |
| ---------------------- | ----------------- | --------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------- | --------- |
| `DevotionalView.astro` | UI                | Render devotional detail article and own copy controls/feedback | 1.1–4.5                      | `ui.ts` (P0), `devotionals.ts` (P0), rendered `.prose` (P0), Clipboard API (P0), `global.css` (P1) | State     |
| `ui.ts`                | Localization      | Provide copy labels, date prefix, and feedback strings          | 1.1, 1.2, 3.1, 3.2, 4.1, 4.2 | None                                                                                               | —         |
| `devotionals.ts`       | Domain formatting | Format devotional dates for copy payload                        | 3.1, 3.2, 3.3                | None                                                                                               | —         |
| `global.css`           | UI styling        | Lay out independent copy actions and status text                | 1.1, 1.2, 4.1, 4.2           | None                                                                                               | —         |

### UI

#### `DevotionalView.astro`

| Field             | Detail                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| Intent            | Render the devotional detail article and provide the two copy actions with localized feedback. |
| Requirements      | 1.1–1.3, 2.1–2.3, 3.1–3.4, 4.1–4.5                                                             |
| Owner / Reviewers | Implementation owner; reviewer verifies both locale routes and feedback timing.                |

**Responsibilities & Constraints**

- Render two copy actions inside the article header: Markdown copy and plain-text copy.
- Preserve the existing Markdown payload contract: `# <title>` followed by the devotional Markdown body.
- Build the plain-text payload at click time from the localized date line, title, and rendered `.prose` text.
- Write payloads with `navigator.clipboard.writeText` only after reader activation.
- Show per-action success or failure feedback outside the button and clear it after 5 seconds.
- Keep all behavior local to the devotional detail page; routes remain unchanged.

**Dependencies**

- Inbound: `src/pages/devotionals/[...id].astro` and `src/pages/en/devotionals/[...id].astro` — supply locale, devotional, and navigation props (P0).
- Outbound: `src/i18n/ui.ts` — localized labels and feedback strings (P0).
- Outbound: `src/lib/devotionals.ts` — `DD-MM-YYYY` date formatter (P0).
- Outbound: rendered `.prose` DOM — source of visible plain-text content (P0).
- Outbound: `navigator.clipboard.writeText` — clipboard write (P0).
- External: Browser DOM/timer APIs — status timeout cleanup (P1).

**Contracts**: Service [ ] / API [ ] / Event [ ] / Batch [ ] / State [x]

##### Copy Action Data Contract

| Action     | Required attributes                                                                       | Payload source                                                 |
| ---------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Markdown   | `data-copy-markdown`, `data-content`, `data-copied-label`, `data-error-label`             | `data-content` contains `# <title>\n\n<devotional.body>`       |
| Plain text | `data-copy-text`, `data-date-line`, `data-title`, `data-copied-label`, `data-error-label` | `${data-date-line}\n\n${data-title}\n\n<rendered .prose text>` |
| Status     | `data-copy-status`, `aria-live="polite"`                                                  | Receives localized success or failure text                     |

##### State Management

- **State model**: Ephemeral per-action status text plus a timeout handle for that status element.
- **Persistence & consistency**: No persistence; each detail page initializes its own buttons.
- **Concurrency strategy**: Each action owns its status span and timeout. Activating an action clears only that action's pending dismissal before showing the new result.

**Implementation Notes**

- **Integration**: Extend the existing `is:inline` script rather than adding a module script or dependency. The script runs after the article markup and binds `[data-copy-markdown]` and `[data-copy-text]` buttons.
- **Validation**: `pnpm check`, `pnpm check:astro`, `pnpm build`, plus browser smoke on Vietnamese and English detail pages.
- **Risks**: `innerText` formatting varies slightly across browsers; normalize CRLF and excessive blank lines, then trim. Clipboard denial is expected and must produce failure feedback.

### Supporting File Responsibilities

- `src/i18n/ui.ts` — Update `copyMarkdown` to the explicit Markdown labels, add `copyText`, `copyDateLabel`, `textCopied`, and `textCopyFailed` for `en` and `vi`.
- `src/lib/devotionals.ts` — Add `formatDevotionalDateShort(date)` returning UTC `DD-MM-YYYY` for the copy date line.
- `src/styles/global.css` — Add `.article__copy-action` grouping and allow `.article__copy` to wrap; keep existing button and `[data-copy-status]` styling.

## Error Handling

### Error Strategy

Clipboard writes are user-initiated and may fail because the API is unavailable, the document is not in a secure context, or permission is denied. The copy script catches write failures and renders the action's localized failure label in that action's status region. Missing copy markup is a no-op so unrelated pages are unaffected.

### Error Categories and Responses

| Category         | Condition                                     | Response                                                                           |
| ---------------- | --------------------------------------------- | ---------------------------------------------------------------------------------- |
| User/environment | Clipboard write rejects or API is unavailable | Show localized failure feedback for 5 seconds                                      |
| User/environment | Rendered `.prose` content is absent           | Copy date/title with an empty content portion rather than failing the whole action |
| System           | Copy script or status element missing         | No-op; static page remains usable                                                  |
| Business logic   | None                                          | —                                                                                  |

## Testing Strategy

### Static Verification

- Run `pnpm check` for the project's configured checks.
- Run `pnpm check:astro` for Astro/content type checking.
- Run `pnpm build` to verify static generation for all detail routes.

### Browser/UI Verification

- On a Vietnamese detail page, activate **Sao chép Markdown** and verify the clipboard contains `# <title>` followed by Markdown body.
- On the same page, activate **Sao chép văn bản** and verify the clipboard starts with `Ngày DD-MM-YYYY`, then blank line, title, blank line, and rendered plain-text body without Markdown syntax.
- On an English detail page, repeat both checks with `Copy Markdown`, `Copy text`, and `Date DD-MM-YYYY`.
- Verify success feedback appears outside the activated button, is announced through the live region, and disappears after 5 seconds.
- Verify failure feedback appears when clipboard writing is blocked or unavailable.
- Verify activating the same action while feedback is visible replaces the message and restarts the 5-second dismissal.

## Security Considerations

- Clipboard writes occur only after explicit reader activation.
- No devotional content is sent to a third party; the browser clipboard is the only destination.
- No new dependencies or external scripts are introduced.

## Performance & Scalability

- The change adds two buttons, two status spans, one date formatter call, and a small inline script to an existing static page.
- Plain-text extraction happens only on click and reads the already-rendered article body.
- Copy-row CSS uses wrapping so feedback text does not force horizontal overflow on narrow screens.
