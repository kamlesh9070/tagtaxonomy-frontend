# Tag Taxonomy Service - Frontend

Angular 22 standalone components frontend application.

## Quick Start

```bash
cd tagtaxonomy-frontend
npm install
npm start
```

Frontend runs on `http://localhost:4200`

## Documentation

- See [../shared/ARCHITECTURE.md](../shared/ARCHITECTURE.md) for system design
- See [../shared/QUICKSTART.md](../shared/QUICKSTART.md) for full setup
- API endpoint configuration in [src/app/app.config.ts](src/app/app.config.ts)

## Tech Stack

- Angular 22
- TypeScript 5.5 (Strict Mode)
- Signals API
- Reactive Forms
- Angular Material 22
- RxJS 7.8
- Standalone Components

## Structure

```
src/app/
├── features/              Tag Type & Tag Value features
├── services/              HTTP clients
├── models/                TypeScript interfaces
├── shared/                Reusable components (toolbar, dialogs)
├── interceptors/          API interceptor
└── app.config.ts          Main configuration
```

## Key Features

- ✅ Standalone components only
- ✅ Signals-based reactivity
- ✅ Reactive forms with validation
- ✅ Hierarchical tree view
- ✅ Angular Material UI
- ✅ Type-safe API integration

## Development

```bash
npm start
```

## Testing

```bash
npm test
```

## Building for Production

```bash
npm run build -- --configuration production
```

## Docker Build

```bash
docker build -f Dockerfile -t tagtaxonomy-frontend:1.0.0 .
```

---

For complete setup and integration with backend, see [../shared/README.md](../shared/README.md)
