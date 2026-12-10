# UX and UI Design System

**Status:** Direction baseline · **Applies to:** owner, employee and customer surfaces

## Direction

Premium, trustworthy enterprise service-operations UI. Calm, clear and legible; **not
flashy or e-commerce-like**.

## Visual foundation

- Deep navy/ink navigation.
- White and neutral surfaces.
- Restrained teal/green for positive/primary emphasis.
- Amber/red only for warnings/errors.
- Consistent spacing, typography, borders, density and icons.
- Meet WCAG contrast and keyboard-focus expectations.

Exact tokens, fonts and component APIs are defined during implementation; they must stay
within this direction.

## Three experiences

| Experience | Design priorities |
|---|---|
| **Owner desktop command center** | Data-dense tables, filters, KPI summaries, exception queues |
| **Employee mobile-first workspace** | Large touch targets, short forms, quick actions, text/voice/photo capture |
| **Customer portal** | Plain language, simple timeline, estimate decision, shipment details |

```mermaid
flowchart LR
    OWNER["Owner<br/>desktop-first density"] --> DS["Shared design system"]
    EMP["Employee<br/>mobile-first"] --> DS
    CUST["Customer<br/>plain-language portal"] --> DS
    DS --> TOK["Tokens · typography · spacing · states"]
    DS --> A11Y["Accessibility · keyboard · contrast"]
    DS --> PAT["Tables · timelines · forms · dialogs"]
```

## Interaction

- Search by customer/ticket/order/SKU/LR.
- Make status and next action clear.
- Timelines for histories.
- Tables for operational lists.
- Design empty, loading, error, offline and denied states.
- Preview and explain high-impact actions.
- **Never use color alone for status.**

## Responsive and accessible

- Responsive desktop/tablet/mobile.
- Support keyboard, screen readers, zoom and touch.
- Avoid overflow in employee-critical workflows.
- Consistent date/time/currency formats.
- Customer-safe language in the portal.

## Content and honesty

- No fake KPIs, trends or progress.
- No manipulative celebration.
- Show the source and timestamp of automated changes where relevant.
- Use the [Glossary](GLOSSARY.md) for user-facing domain terms.

---

## Acceptance criteria

- [ ] WCAG contrast and keyboard focus are verified.
- [ ] Status is conveyed by text/icon as well as color.
- [ ] Owner, employee and customer surfaces follow their experience priorities.
- [ ] Empty, loading, error, offline and denied states exist.
- [ ] High-impact actions preview affected records.
- [ ] Mobile employee workflows avoid horizontal overflow and tiny targets.
- [ ] Customer-facing copy is plain language and contains no internal data.
- [ ] Motion follows [Motion System](14-MOTION-AND-ANIMATION-SYSTEM.md).

## Open questions

- Brand assets, exact palette and typography (not specified).
- Localization languages (not specified).
- Whether a component library is mandated (Q21).
