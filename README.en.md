# TaskFlow Panel

[Türkçe](README.md) · **English**

TaskFlow Panel is a task board for a mobile app team. Its task model matches the
[TaskFlow API](https://github.com/ulascancmgl/backend-gelistirme-taskflow).
It is the final project of the Web Development; JavaScript course.

> Work in progress. The empty board view is ready; adding, listing, updating and deleting tasks and saving them to
> LocalStorage come in the next stages.

## Setup

Requires [Node.js](https://nodejs.org) 22.13 or later.

```bash
git clone https://github.com/ulascancmgl/web-gelistirme-taskflow.git
cd web-gelistirme-taskflow
npm install
npm run dev
```

The app opens at `http://localhost:5173`.

| Command | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist/` |
| `npm run lint` | Lint |
| `npm test` | Tests |

## Folders

| Folder | Contents |
|---|---|
| `src/components` | Reusable UI parts |
| `src/pages` | Pages |
| `src/interfaces` | Task model (JSDoc types and constants) |

**Built with:** React, Vite, Tailwind CSS
