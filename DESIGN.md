# TableSizer design notes (rev. 4, Dec 23 2026): a scale model you can edit

- **Who it is for:** interior designers and architects. The test for any change: would a designer put this on screen in front of a client?
- **Idea:** the room is the interface. A 3D scale model fills the screen, with small controls floating over it. No marketing headline, no pop-up, no sign-up before use.
- **Works like a drawing tool:** drag walls, table edges, the table and the door. Dimension lines can be typed into. One tap goes to a flat floor plan, in color or plain line, with the table size written on it. Present hides every control for a client screen. Undo, saved layouts, and a scaled PDF sheet, PNG and DXF.
- **Starting room:** 21' x 14', so the first thing people see really works. Verdicts stay honest: under 24" behind a seated guest is "a squeeze".
- **Color:** gallery white #e6e3dc and #f5f4f0, ink #252522, a quiet olive for "it works", brick red for "it does not". Color comes from the wood, wool and floor. **No blue and no orange anywhere.** The owner rejected a blue version and three recolors of the old layout.
- **Type:** Geist, 400 and 500. Sentence case.
- **Below the planner:** each section has its own layout (plan cards, plan sheet, scale-model rooms, rule drawings, furniture on one floor line, guide index). Do not turn them back into matching card grids. Intro lines sit under their heading.
- **Pictures:** made for this site only. Never use a photo that is on the Fargo Woodworks website (`test.js` checks the old ones stay out), and no stock photos. New photos need the owner's yes first.
- **Phone:** the model, then the numbers, then the controls.

## Files

- `calc.js` sizing rules. `app.js` the planner's state, checks, controls and links. `model3d.js` the 3D room (three.js is in `vendor/`, no outside server). `plan.js` the flat floor plan. `studio.js` dragging, dimension lines, exports. `sheets.js` the PDF, DXF and flat drawing.
- `art.js` the to-scale line drawings, `below.js` the live plan cards and plan sheet under the planner, `img/rooms` and `img/family` the scale-model pictures.
- `guides.js` page text, `sizes.js` the other calculators, `build.js` page layout.

- New calculators each have three files: `tools/<id>.js` (the math and drawing), `guides/<page>.js` (the text) and `tests/<id>.js` (known answers). `build.js` picks them up on its own. Drawings can't use negative coordinates.
- `data/` holds the two original data sets, with a source link on every row. The data pages count from these files.
- `scripts/pictures/` makes the scale-model pictures (Python with `bpy`). Merge each new size into `img/family/family.json` as [inches wide, px wide, px high].

## For any agent or bot editing this site

- Edit `guides/`, `tools/`, `guides.js`, `sizes.js`, `build.js` or `style.css`, never the built HTML. Then run `node build.js && node test.js`.
- Do not restyle the planner or add banners, badges or pop-ups to it.
- Pull `main` first. Copies from before Dec 24 2026 hold an old design and must not be pushed back.
- One owner: the weekly guide sites agent runs this site from the Production OS playbook `guide-sites`.
