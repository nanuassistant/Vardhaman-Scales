# Motion and Animation System

**Status:** Baseline principles · **Applies to:** all animated UI

Use motion only to clarify **state, hierarchy, causality or feedback**. Motion must be
fast, interruptible and accessible. Do not animate everything.

Related: [UX and UI Design System](13-UX-UI-DESIGN-SYSTEM.md) ·
[Testing](16-TESTING-ACCEPTANCE-CRITERIA.md)

---

## Principles

1. **Rolling numbers:** selected dashboard KPIs only; respect reduced motion.
2. **Staggering:** subtle related card/list entrances; short delays.
3. **Exaggeration:** rare meaningful success/critical state, not routine actions.
4. **Shared element:** job/order list to detail when it improves continuity.
5. **Origin awareness:** menus/dialogs originate from the triggering control when practical.
6. **Morph:** controls expand/collapse while preserving meaning.
7. **Scroll snap:** limited mobile stage summaries; never trap reading/forms.
8. **Squash and stretch:** very subtle tactile feedback; never distort text.
9. **Rubber banding:** prefer native platform behavior.
10. **Labor illusion:** honest work feedback; never fabricate progress.
11. **Doherty threshold:** immediate acknowledgement; target visible response within
    ~400 ms, with progress for longer work.
12. **Anticipation:** preview consequential actions and affected records.
13. **Skeleton screens:** layout-matched and only for real loading.
14. **Fitts's law:** frequent actions and mobile targets comfortably large/reachable.
15. **Von Restorff:** emphasize one primary action/critical exception, not many.
16. **Change blindness:** mark important automated changes with timestamp/source.
17. **Interruptible motion:** navigation/cancel must not wait for animation.
18. **Peak-end rule:** clear reassuring completion moments; no manipulative celebration.
19. **Nineteenth item:** the source says **"filing"**; meaning is not confirmed. Do not
    assume a filling animation, feeling/emotional design or another term.

> **OPEN QUESTION (Q25):** The nineteenth principle is ambiguous. Do not implement it
> until the owner clarifies the intended concept.

## Tiers

| Tier | Use |
|---|---|
| Tier 0 | No motion for dense/sensitive data and reduced-motion users |
| Tier 1 | Micro-feedback |
| Tier 2 | State transitions |
| Tier 3 | Rare milestone feedback |

## Constraints

- Honor `prefers-reduced-motion`.
- Avoid flashing, parallax and long blocking transitions.
- Prefer transform/opacity.
- Test low-end Android and Windows browsers.
- Never hide or delay essential information behind animation.
- Motion must not be required to understand state.

## Acceptance criteria

- [ ] Every animation corresponds to a real state change.
- [ ] Motion is interruptible; navigation never waits for it.
- [ ] Reduced-motion mode disables non-essential animation.
- [ ] No fabricated progress or manipulative celebration.
- [ ] Automated changes show timestamp/source.
- [ ] Low-end Android and Windows browsers are tested.
- [ ] The ambiguous nineteenth item remains unimplemented (Q25).

## Open questions

- Meaning of "filing" in principle 19 (Q25).
- Whether motion tokens are centralized in a library (implementation decision).
