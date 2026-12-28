# TaskFlow Panel

[Türkçe](README.md) · **English**

TaskFlow Panel is a task board for a mobile app team. Its task model matches the
[TaskFlow API](https://github.com/ulascancmgl/backend-gelistirme-taskflow).
It is the final project of the Web Development; JavaScript course.

**Live app:** https://ulascancmgl.github.io/web-gelistirme-taskflow/

![Task board](docs/ekran-goruntuleri/01-gorev-listeleme.png)

## Features

- **Add:** title, description, priority, status and assignee; invalid fields are shown in the form
- **List:** three columns by status, high priority first in each
- **Update:** every field from the form, status directly on the card
- **Delete:** with a confirmation dialog
- **Search and filter:** search that ignores Turkish character differences, priority filter
- **LocalStorage:** tasks are kept in the browser and synced between open tabs
- **Phone and keyboard use:** single column on narrow screens, fully usable by keyboard

Data stays in the browser you use; there is no server or user account, and the app does not connect to the API.
The interface is in Turkish.

## Screenshots

| Add | Update |
|---|---|
| ![Add a task](docs/ekran-goruntuleri/02-gorev-ekleme.png) | ![Update a task](docs/ekran-goruntuleri/03-gorev-guncelleme.png) |

| Delete | Search |
|---|---|
| ![Delete a task](docs/ekran-goruntuleri/04-gorev-silme.png) | ![Search](docs/ekran-goruntuleri/05-arama.png) |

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
| `src/hooks` | Connects React to the task store |
| `src/services` | Reads and writes LocalStorage |
| `src/utils` | Validation, sorting and search |
| `src/interfaces` | Task model (JSDoc types and constants) |

## Deployment

The app is live on GitHub Pages. Every push to `main` is published automatically once the tests pass.

Netlify was tried first. Its login showed the account as suspended ("Your account has been suspended", 28 December
2026), so GitHub Pages is used instead; the course guideline allows "Netlify or an equivalent".

<img src="docs/yayin/netlify-hesap-askida.png" alt="Netlify screen: Your account has been suspended. Please contact support for assistance." width="360">

**Built with:** React, Vite, Tailwind CSS
