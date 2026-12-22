# Kitchen planner

An editable 3D model of the kitchen and living room, estimated from photos, with IKEA ideas and four wall-removal layouts you can switch on and off.

- `index.html`: page and styles
- `kitchen-data.js`: room, items, IKEA products and ideas (centimetres)
- `kitchen-models.js`: how each item type is drawn
- `app.js`: 3D view, editing, undo and saving

To run it, serve the folder (`python3 -m http.server`) and open the page. It loads three.js from a CDN.

Dimensions are estimates, not a survey. Prices were checked on ikea.com/ie on 22 December 2026.
