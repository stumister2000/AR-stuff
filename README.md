# Kitchen planner

An editable 3D model of the kitchen, estimated from photos, with IKEA ideas you can switch on and off.

- `index.html`: page and styles
- `kitchen-data.js`: room, items, IKEA products and ideas (centimetres)
- `kitchen-models.js`: how each item type is drawn
- `app.js`: 3D view, editing, undo and saving

To run it, serve the folder (`python3 -m http.server`) and open the page. It loads three.js from a CDN.

Dimensions are estimates, not a survey. Prices came from IKEA Ireland search listings in December 2026.
