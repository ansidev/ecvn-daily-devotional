# Implementation Plan

## Task 1: Add localized copy strings

- [x] 1.1 Add explicit localized labels and feedback strings
  - Vietnamese detail pages show “Sao chép Markdown” and “Sao chép văn bản”; English detail pages show “Copy Markdown” and “Copy text”.
  - Each locale provides date prefixes and success/failure labels for both actions.
  - Observable completion: the translation dictionaries expose all labels and feedback strings for both locales.
  - _Boundary: ui.ts_
  - _Requirements: 1.1, 1.2, 4.1, 4.2_

## Task 2: Add short devotional date formatting

- [x] 2.1 Format devotional dates for plain-text copy
  - The date value is zero-padded and ordered day-month-year using UTC date fields.
  - Observable completion: single-digit and double-digit day/month inputs produce the required `DD-MM-YYYY` value.
  - _Boundary: devotionals.ts_
  - _Requirements: 3.1, 3.2, 3.3_

## Task 3: Implement copy actions and feedback

- [x] 3.1 Render Markdown and plain-text copy actions
  - The Markdown action preserves the existing title-heading plus Markdown-body payload.
  - The plain-text action carries the localized date line and title needed to construct its payload.
  - Observable completion: both locale detail pages render two correctly labeled actions with their payload inputs.
  - _Boundary: DevotionalView.astro_
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3_

- [ ] 3.2 Write selected payload and show per-action feedback
  - Plain-text content comes from the rendered `.prose` body and preserves reading order and paragraph breaks without Markdown syntax.
  - Clipboard success or failure updates only the activated action's associated live region.
  - Feedback hides after 5 seconds; repeated activation replaces the message and restarts the timer.
  - Observable completion: browser interaction shows the expected Markdown or plain-text clipboard content and the corresponding localized feedback behavior.
  - _Boundary: DevotionalView.astro_
  - _Requirements: 1.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5_

## Task 4: Integrate copy-row layout and verify the user-visible behavior

- [ ] 4.1 Present and validate both copy actions across page widths
  - The copy row groups each button with its own status text and wraps when the available width is narrow.
  - Existing article and button styling remains consistent with the current site.
  - Observable completion: browser inspection at narrow and wide viewport widths shows readable controls and feedback without horizontal overflow.
  - _Boundary: global.css_
  - _Requirements: 1.1, 1.2, 4.1, 4.2_

- [ ] 4.2 Run the defined static and browser verification
  - Run `pnpm check`, `pnpm check:astro`, and `pnpm build`.
  - On Vietnamese and English detail pages, verify both action labels, localized `DD-MM-YYYY` prefixes, Markdown source preservation, and plain-text content/order/paragraph breaks without Markdown syntax.
  - Verify success and clipboard failure feedback, live-region association, dismissal after 5 seconds, and timer restart on repeated activation.
  - Observable completion: all three commands pass and each listed browser behavior is observed on both locale routes.
  - _Depends: 1.1, 2.1, 3.1, 3.2, 4.1_
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 3.1, 3.2, 3.3, 3.4, 4.1, 4.2, 4.3, 4.4, 4.5_
