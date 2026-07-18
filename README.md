# Todo App

A full-featured React todo app with CRUD operations, persisted to `localStorage` so your tasks survive a page refresh.

## Features

- **Create** — add new tasks via the input field or Enter key
- **Read** — view tasks, filtered by All / Active / Completed
- **Update** — double-click a task (or the pencil icon) to edit it inline
- **Delete** — remove a single task, or clear all completed tasks at once
- Toggle a task complete/incomplete with the checkbox
- Live counts of active and completed tasks
- All data is saved to `localStorage` automatically — no backend needed

## Setup

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Notes

- Data is stored under the `localStorage` key `todo-app-tasks` as JSON. Clearing your browser storage will clear your tasks.
- Since this is plain `localStorage`, tasks are per-browser and per-device — they won't sync across devices unless you add a backend.
