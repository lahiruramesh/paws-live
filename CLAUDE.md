# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

PawsLive is a dog monitoring mobile/web app built with Expo (React Native). It lets pet owners watch their dogs via live camera feeds, get bark notifications, track activity/movement, and speak to their dogs remotely through two-way audio. The app targets iOS, Android, and Web.

## Monorepo Structure

This is a Turborepo monorepo with npm workspaces:

- `apps/mobile/` — Expo React Native app (@pawslive/mobile)
- `apps/api/` — Hono backend with Drizzle + PostgreSQL (@pawslive/api)
- `packages/shared/` — Shared types, Zod schemas, API contracts (@pawslive/shared)

## Development Commands

```bash
# Root-level (Turbo)
npm install              # Install all workspace dependencies
npm run dev              # Start both mobile and API concurrently
npm run dev:mobile       # Start only mobile app
npm run dev:api          # Start only API server

# Mobile (from apps/mobile/)
npx expo start           # Start dev server (press i for iOS, a for Android, w for Web)
npx expo start --ios     # Start directly on iOS simulator
npx expo start --android # Start directly on Android emulator
npx expo start --web     # Start web version
npx expo lint            # Run ESLint

# API (from apps/api/)
npm run dev              # Start API with hot reload (tsx watch)
npm run db:generate      # Generate Drizzle migrations
npm run db:migrate       # Run migrations
npm run db:push          # Push schema to DB (no migration files)
npm run db:studio        # Open Drizzle Studio
```

No test runner is configured yet.

## Architecture

### Mobile App (apps/mobile/)
- **Framework**: Expo SDK 54 with React Native 0.81 (New Architecture enabled, React Compiler enabled)
- **Video streaming**: Raw WebRTC with REST-based signaling (no LiveKit)
- **Auth**: Better Auth with `@better-auth/expo` client plugin, session stored in `expo-secure-store`
- **Routing**: Expo Router (file-based) with typed routes. Files in `app/` define routes.
- **Navigation**: Root `Stack` navigator wraps `(auth)` group (sign-in/sign-up), `(tabs)` group (bottom tabs), and `camera` screens. Auth guard in root layout redirects unauthenticated users.
- **Theming**: Light/dark via `@react-navigation/native` ThemeProvider, driven by `useColorScheme()` hook. Colors defined in `constants/theme.ts`
- **Path alias**: `@/*` maps to `apps/mobile/` root (e.g., `@/components/haptic-tab`)
- **Platform-specific code**: Use `.ios.tsx` / `.web.ts` suffixes
- **State management**: Zustand for client state (cameras, activities). Auth state managed by Better Auth's `useSession` hook.
- **API client**: `services/api-client.ts` — typed fetch wrapper for the Hono backend (uses `credentials: 'include'` for cookie-based auth)
- **WebRTC service**: `services/webrtc.ts` — manages peer connections, broadcasting, and signaling via REST polling
- **Auth client**: `lib/auth-client.ts` — Better Auth client with Expo plugin
- **Deep linking scheme**: `pawslive://`

### Backend (apps/api/)
- **Framework**: Hono with @hono/node-server
- **Database**: Drizzle ORM + PostgreSQL (postgres.js driver)
- **Auth**: Better Auth with Drizzle adapter, email/password, Expo plugin. Auth routes at `/api/auth/*`. Session/user middleware sets context variables.
- **Middleware**: `sessionMiddleware` sets user/session in context, `requireAuth` enforces authentication
- **Feature-based structure**: Each feature has `feature.service.ts` (business logic) and `feature.route.ts` (HTTP handlers)
- **WebRTC Signaling**: REST-based signaling via `/api/signaling` (offer/answer/ICE candidate exchange with polling)
- **Validation**: Manual Zod parsing with `.parse()` to avoid type complexity
- **Types**: Shared `AppVariables` type in `types/index.ts` defines context variables (`user`, `session`)

### Shared Package (packages/shared/)
- **Types**: User, Camera, ActivityEvent, CameraShare, UserSettings, SignalingMessage
- **Schemas**: Zod validation schemas (createCamera, updateCamera, etc.)
- **API Contracts**: ApiResponse<T>, PaginatedResponse<T>, route-specific response types

## Key Directories

- `apps/mobile/app/` — Route screens (file-based routing). `(auth)/` for sign-in/sign-up, `(tabs)/` is the tab group
- `apps/mobile/components/` — Reusable components. `components/ui/` for lower-level UI primitives
- `apps/mobile/stores/` — Zustand state stores
- `apps/mobile/services/` — Client-side services (API client, WebRTC, notifications)
- `apps/mobile/lib/` — Auth client configuration
- `apps/api/src/features/` — Feature-based modules (activities, cameras, camera-shares, settings, signaling, users)
  - Each feature has `feature.service.ts` and `feature.route.ts`
  - Services contain business logic and database operations
  - Routes define HTTP handlers with inline Zod validation
- `apps/api/src/middleware/` — Hono middleware (sessionMiddleware, requireAuth)
- `apps/api/src/lib/` — Better Auth configuration
- `apps/api/src/types/` — Shared TypeScript types (AppVariables)
- `apps/api/src/db/` — Drizzle schema, client, migrations
- `packages/shared/src/` — Shared types, schemas, API contracts

## Design System (from UI mockups)

The target design uses:
- **Font**: Plus Jakarta Sans (weights 400-800)
- **Color palette**: Muted sage/teal primary (`#5F8D88`-`#8fa3a3`), warm clay accents (`#D9AE8E`-`#e8b495`), warm off-white backgrounds (`#FAF9F6`-`#fdfbf7`)
- **Icons**: Material Icons Round / Material Symbols Outlined
- **Border radius**: Large rounded corners (1rem-3rem), pill shapes for badges
- **Style**: Soft shadows, glassmorphism overlays on live feed, warm/calm aesthetic
- **Bottom nav**: 4 tabs - Dashboard, History, Settings, Profile

## Conventions

- Kebab-case filenames (`haptic-tab.tsx`, `use-color-scheme.ts`)
- ESLint with `eslint-config-expo` flat config; auto-fix and auto-sort imports on save in VSCode
- Strict TypeScript

## Notes
- Don't include comments unless if necessary
- mobile app is already running through simulator
