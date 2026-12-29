# Requirements Document

## Introduction

Readers of ECVN daily devotionals need quick, unambiguous ways to copy a post for sharing or note-taking. Today each detail page has one Copy action that copies Markdown and leaves feedback visible until another action changes it. The detail page shall offer separate Markdown and plain-text copy actions, localize their labels and feedback, and dismiss feedback automatically.

## Boundary Context

- **In scope**: Devotional detail pages in Vietnamese and English; copy action labels; copied Markdown and plain-text content; localized success and failure feedback; 5-second feedback dismissal; accessibility of feedback.
- **Out of scope**: Devotional content files and schema, detail-page routing, home/today/archive pages, and changes to the existing Markdown payload format.
- **Adjacent expectations**: Both locale detail routes continue to render the same devotional title, date, and body. Clipboard availability and permission behavior remain subject to the reader's browser and device.

## Requirements

### Requirement 1: Localized copy actions

**Objective:** As a devotional reader, I want clearly labeled Markdown and plain-text copy actions, so that I can choose the format I need without guessing.

#### Acceptance Criteria

1. While a devotional detail page is displayed in Vietnamese, the page shall present two copy actions labeled "Sao chép Markdown" and "Sao chép văn bản".
2. While a devotional detail page is displayed in English, the page shall present two copy actions labeled "Copy Markdown" and "Copy text".
3. When a reader activates either copy action, the page shall copy the content associated with that action to the device clipboard.

### Requirement 2: Markdown copy content

**Objective:** As a devotional reader, I want the Markdown action to preserve the existing source format, so that copied devotionals remain usable as Markdown.

#### Acceptance Criteria

1. When a reader activates the Markdown copy action, the page shall copy a Markdown document that begins with the devotional title as a top-level heading.
2. The copied Markdown document shall continue with the devotional's Markdown body in its original order and formatting.
3. The Markdown copy action shall not copy the plain-text rendering of the devotional body.

### Requirement 3: Plain-text copy content

**Objective:** As a devotional reader, I want a readable plain-text version of the post, so that I can paste it into messages, notes, or other plain-text destinations.

#### Acceptance Criteria

1. When a reader activates the plain-text copy action on a Vietnamese detail page, the copied text shall begin with "Ngày " followed by the devotional date formatted as DD-MM-YYYY.
2. When a reader activates the plain-text copy action on an English detail page, the copied text shall begin with "Date " followed by the devotional date formatted as DD-MM-YYYY.
3. When a reader activates the plain-text copy action on either locale, the copied text shall contain the date line, a blank line, the devotional title, a blank line, and the devotional content in that order.
4. The devotional content portion shall be the body as visibly rendered for reading, preserve its reading order and paragraph breaks, and contain no Markdown syntax.

### Requirement 4: Copy feedback

**Objective:** As a devotional reader, I want visible confirmation after copying, so that I know whether the selected format reached the clipboard.

#### Acceptance Criteria

1. When a copy action completes successfully, the page shall display success feedback outside the activated button and associate that feedback with the action.
2. If a copy action cannot complete, the page shall display failure feedback outside the activated button and associate that feedback with the action.
3. When copy feedback is displayed, the page shall hide it after 5 seconds.
4. When a reader activates a copy action while that action's feedback is visible, the page shall replace the feedback with the new result and restart the 5-second dismissal.
5. The page shall expose copy feedback through an accessibility live region so assistive technology can announce it.
