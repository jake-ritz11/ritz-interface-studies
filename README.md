# @ritz · Interface studies

An interactive design engineering portfolio by Jake Ritz. Twelve studies use Summit, a fictional project tracker, to explore layout, motion, loading states, and data visualization.

Try resizing the same card in five contexts, reversing a drawer mid-transition, and delaying a task to see which dependencies move. The workspace brings the interactions together with editable sample data.

## Run locally

From this folder, start a static server.

```sh
python3 -m http.server 8000
```

Open [the gallery](http://localhost:8000/#studies), [Summit](http://localhost:8000/#workspace), or [the design system](http://localhost:8000/#system). The browser loads JavaScript as ES modules over HTTP. Workspace edits and preferences live in local storage.

## Project map

- `index.html` and `app.js` load the site and handle hash navigation.
- `gallery.js` and `app.css` define the study index, thumbnails, and hover transitions.
- `articles.js` contains the study notes and selects the CSS shown in each example.
- `summit.js`, `summit.css`, and `project-data.js` drive the demo workspace.
- `layout.js`, `interactions.js`, `motion.js`, `menu.js`, `select.js`, and `loading.js` implement the interface examples.
- `history.js` and `timeline.js` drive the interactive data studies.

## Static hosting

Serve the repository root as static files. The entry point is `index.html`. There is no build step, package install, backend, or environment configuration. Keep the stylesheets separate because the studies read their CSS rules at runtime.

For Vercel, use the repository root with the Other preset and no build command. For GitHub Pages, publish the root of the main branch. Relative asset URLs and hash routes support project subdirectories. Link the portfolio to the deployed URL with `#studies` or a specific study such as `#card`.
