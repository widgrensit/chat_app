# chat_app_v2

Angular 20 / Ionic 8 standalone chat client for the Chatli messaging backend.

## Build & run
```bash
eval "$(mise activate bash)"
npm install
npm start                # Dev server
npm run build            # Production build
npm run lint             # ESLint
```

## Architecture
- Fully standalone components (no NgModules)
- Bootstrap: `bootstrapApplication()` with `provideIonicAngular()`
- Builder: `@angular-devkit/build-angular:application` with `browser` key
- Ionic imports: individual components from `@ionic/angular/standalone`
- Ionicons: `addIcons()` in component constructors
- State: Angular signals (`signal`, `computed`)
- HTTP: `withInterceptors([authInterceptor, errorInterceptor])`

## Backend connection
- REST API: http://localhost:8090/v1 (public), http://localhost:8090/client (auth)
- WebSocket: ws://localhost:8090/client/device/:deviceid/user/:userid/ws

## Structure
- `src/app/pages/` — page components (login, signup, chats, contacts, messages, tabs)
- `src/app/services/` — auth, chat, message, user services
- `src/app/models/` — data models
- `src/app/components/` — reusable components (avatar)
- `src/app/guards/` — route guards
- `src/app/interceptors/` — auth + error interceptors
