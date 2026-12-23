# TableSizer design notes (rev. 3, Dec 23 2026): the blueprint you can edit

- **Idea:** the planner is the page. Cobalt field, white line work, and one real walnut top drawn to scale. Results are the biggest type on the screen.
- **Type:** Schibsted Grotesk only (400 to 700), sentence case. No small tracked capitals, no labels sitting above headings.
- **Color:** cobalt #1a45d6, deep navy #0c1b52 for text and the footer, pale blue #e8eefe for one band, white everywhere else.
- **Layout:** full-width bands, no boxed cards. "Every table, at the same scale" on the home page is drawn from real sizes (`WALL` in build.js).
- **Phone:** the drawing and the numbers come first, then the controls.
- Rev. 2 (stone background, Cormorant Garamond, tracked capitals) is replaced. Its notes are in git history.

## For any agent or bot editing this site

- Edit `guides.js`, `sizes.js`, `build.js` or `style.css`, never the built HTML. Then run `node build.js && node test.js`.
- Pull `main` first. Copies from before Dec 23 2026 hold the old design and must not be pushed back.
- One owner: the weekly guide sites agent runs this site from the Production OS playbook `guide-sites`.
