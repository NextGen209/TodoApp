# To-Do List App

A fully functional to-do list app built with **vanilla JavaScript** (no frameworks or libraries). Tasks are saved to `localStorage`, so they persist across page refreshes.

## Features

- ✅ Add new tasks
- ✏️ Edit existing tasks (click the pencil icon, or double-click the task text)
- 🗑️ Delete tasks
- ☑️ Mark tasks as complete / incomplete
- 🔍 Filter tasks by All / Active / Completed
- 🧹 Clear all completed tasks at once
- 💾 Data persists in `localStorage` — refreshing the page keeps your tasks

## Tech Stack

- HTML5
- CSS3
- JavaScript ES6+ (no frameworks, no build tools)

## Project Structure

```
todo-app/
├── index.html      # Markup / structure
├── style.css       # Styling
├── script.js       # App logic (state, rendering, events, localStorage)
└── README.md
```

## How It Works

- **State**: Tasks are stored in a single `tasks` array in memory, where each task is an object:
  ```js
  { id: string, text: string, completed: boolean, createdAt: number }
  ```
- **Persistence**: Every time `tasks` changes (add, edit, delete, toggle, clear), the array is serialized with `JSON.stringify` and saved to `localStorage`. On load, it's read back with `JSON.parse`.
- **Rendering**: A single `render()` function rebuilds the visible list from the current state + active filter. This keeps the UI always in sync with the data — there's one source of truth.
- **Events**: Uses **event delegation** — one click listener on the `<ul>` handles checkbox toggling, editing, and deleting for every task, instead of attaching listeners to each list item individually.
- **Editing**: Clicking the edit icon (or double-clicking the task text) swaps the text into an `<input>` in place. Pressing `Enter` or clicking away saves the change; pressing `Escape` cancels it.

## Getting Started

No build step or dependencies required.

1. Clone the repo:
   ```bash
   git clone https://github.com/<your-username>/todo-app.git
   cd todo-app
   ```
2. Open `index.html` directly in your browser, **or** serve it locally:
   ```bash
   npx serve .
   ```
3. Start adding tasks — they'll still be there next time you open the page.

<!-- ## Deploying (optional)

This is a static site, so it works out of the box with **GitHub Pages**:

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Set the source to your `main` branch, root folder.
4. Your app will be live at `https://<your-username>.github.io/todo-app/`.

## Possible Extensions

- Drag-and-drop reordering
- Due dates / priority levels
- Categories or tags
- Sync with a backend instead of `localStorage` -->

## License

MIT — free to use and modify.
