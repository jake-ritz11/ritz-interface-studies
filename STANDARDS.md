# Interface standards

The twelve studies on this site, plus the layout rule in `AGENTS.md`, written as rules for any project I build. Each project gets a `DESIGN.md`
before its UI is built. It goes through every rule below and marks each one **met** (and how), **skipped**
(and why), or **not used** (the project has nothing it applies to).

Each rule links to the study that shows it working: https://jake-ritz11.github.io/ritz-interface-studies/

## Layout

**1. A component lays itself out from its own width, not the screen's.**
A 200 px sidebar and a 700 px content area need different layouts at the same viewport width. Use container
queries on the component. Long unbroken text wraps inside its own track (`minmax(0, 1fr)` plus
`overflow-wrap: anywhere`) and never pushes the layout sideways.
Check: drag the component's container narrow with a long unbroken string in it.
[Rethinking responsive layouts](https://jake-ritz11.github.io/ritz-interface-studies/#card)

**2. Decide what keeps the last 300 pixels.**
As a view narrows, name what stays visible, what turns compact and what moves into details. A container that
measures only that region decides, so a panel opening on a wide screen counts too. State that should survive a
breakpoint, such as a half-typed draft, does.
Check: open the secondary panel, type a few words, then resize.
[When the sidebar runs out of room](https://jake-ritz11.github.io/ritz-interface-studies/#shell)

**3. Keep the next action in reach halfway down a long list.**
Search and filters can be the next action on any row, so they stay put; summary charts and chips can scroll
away. The list owns its scroll, the toolbar is `position: sticky; top: 0` inside it, and `scroll-padding`
reserves the toolbar's height so keyboard focus never lands under it.
Check: jump halfway down and find an item without scrolling back up; Shift+Tab from a row near the top.
[Keep filters within reach](https://jake-ritz11.github.io/ritz-interface-studies/#sticky)

**4. Layouts hold still as content changes.**
Reserve room for scrollbars on both axes; use stable gutters for vertical scrolling. Going into and out of
overflow, during drag, resize, reset and filter changes, moves nothing around it.
Check: filter to one result and back; the controls do not move. (From `AGENTS.md`.)

## Data

**5. A filter keeps the other choices in view.**
Each option shows how many results it would give, counted before that filter is applied, so picking one never
zeroes out the rest. Picking the same option again returns to the wider set. A search with no matches keeps
the search and filters in place, with a way to clear them.
Check: pick one option and read the counts on the others.
[Filtering without losing context](https://jake-ritz11.github.io/ritz-interface-studies/#filter)

**6. A number shows what it is made of.**
A percentage sits next to the counts behind it, so a change in the total is visible as a change in the total.
Check: can a reader tell why a number went down?
[Visualizing progress over time](https://jake-ritz11.github.io/ritz-interface-studies/#history)

**7. Show what moves when one thing changes.**
When items depend on each other, show the slack between them and which ones have none.
[Visualizing dependencies](https://jake-ritz11.github.io/ritz-interface-studies/#timeline)

## Waiting and saving

**8. Show the shape of what is coming.**
Placeholders take the shape of the rows that will arrive, not a spinner. A fast response keeps the previous
content on screen instead of flashing a loading state. Controls that do not depend on the data work before it
arrives. Values that only make sense together arrive together; an early "0 results" is never shown as an
answer. A failed request gives an error and a retry, and keeps what the user had typed.
Check: slow the network, then make the request fail.
[What to show while you wait](https://jake-ritz11.github.io/ritz-interface-studies/#loading)

**9. Say whether a save is a promise or a fact.**
An optimistic update shows the result at once and keeps a pending mark until the request finishes. Where a false
success would be costly, wait for the server and make the wait explicit.
Check: make the request fail after an optimistic update.
[Making save feel instant](https://jake-ritz11.github.io/ritz-interface-studies/#save)

## Motion

**10. Pick the curve for the job.**
A menu that must respond quickly covers most of its distance early. Durations for frequent actions stay near
200 ms. Everything still works, and stops moving, with reduced motion on.
[The shape of easing](https://jake-ritz11.github.io/ritz-interface-studies/#motion)

**11. Motion can be interrupted.**
Animate between states with transitions, not separate enter and exit keyframes, so a reversal starts from where
the element is now.
Check: open and close it again quickly.
[Designing for interruption](https://jake-ritz11.github.io/ritz-interface-studies/#drawer)

**12. A menu grows from its trigger.**
The corner next to the trigger stays put. An action menu runs once; a dropdown remembers its value, keeps a
checkmark on it, and supports arrow keys, type-to-find and Escape.
[Where a menu comes from](https://jake-ritz11.github.io/ritz-interface-studies/#pop)

**13. The second tooltip comes at once.**
The first label waits, so labels do not flash as the pointer crosses the page; after one opens, neighbors open
without delay for a short window. Accessible names are always present, whether the label shows or not.
[The second tooltip](https://jake-ritz11.github.io/ritz-interface-studies/#tips)

## DESIGN.md template

```md
# <Project> design

Who it is for, what they come to do, and the screens that does it in.

| # | Rule | Status | How, or why not |
| - | ---- | ------ | --------------- |
| 1 | Own width | met | `@container` on ... |
| ... | | | |
```
