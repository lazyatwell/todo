## Commands

Run these from the repository root. The GitHub Pages workflow uses Node.js 22 and pnpm 10 to build and publish `dist/` on pushes to `main`.

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies. |
| `pnpm dev` | Start the Vite development server with hot reload. |
| `pnpm lint` | Run ESLint across the repository. |
| `pnpm exec eslint src/App.jsx` | Lint a single file. |
| `pnpm format` | Format JS, JSX, CSS, and SCSS under `src/` in place. |
| `pnpm build` | Build the production app into `dist/`. |
| `pnpm preview` | Serve the most recent production build locally. |

The repository has no automated test suite or configured test runner, so there is no command for running a single test.

## Architecture

### Board state and ordering

`src/App.jsx` owns the add-dialog draft and the urgency/importance board. The board maps each of the four `QUADRANTS` keys in `src/constants/quadrants.js` to an ordered array of todos. Each todo has `id`, `name`, `category`, and `completed`. `CoordinateSystem` renders each array in order and passes row actions back to `App`. Adding a todo prepends it. Toggling completion moves completed items to the end of that quadrant.

`App` configures dnd-kit's mouse, touch, and keyboard sensors. Each quadrant is both a drop target and a `SortableContext` for its rows, so `over.id` can be a quadrant key or a todo ID. `src/hooks/useDragAndDrop.js` resolves the target on drop. A quadrant target means the front of the list, and a row target supplies its index. Moving between quadrants updates both arrays and the todo's `category`. Drag lookup spans the whole board, so todo IDs must be unique across quadrants and distinct from quadrant keys.

### Persistence and backups

`App` loads the board through `src/utils/storage.js` and saves changes to the `todo-quadrant-data` localStorage key. JSON backups use the same quadrant map. `src/utils/dataManager.js` exports it directly and validates imports by filling missing quadrants with empty arrays and filtering out entries without an ID or name. A confirmed import replaces the entire board. Changes to quadrant keys or todo fields therefore affect both saved browser data and backup files.

### Language and layout

`src/main.jsx` initializes i18next through `src/i18n/index.js`. UI strings live in `src/i18n/locales/zh.json` and `en.json`. Chinese is the default and fallback, and the toolbar saves the language choice under `app-language`.

`src/styles/App.scss` brings together the component styles. The board switches from a two-by-two grid to a vertical stack on mobile. The grid and quadrant ordering live in the `coordinate-system` and `quadrant` Sass partials under `src/styles/components/`, with breakpoints shared through `src/styles/_mixins.scss` and `_variables.scss`.
