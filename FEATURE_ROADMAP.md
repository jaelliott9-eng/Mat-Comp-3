# Mat-Comp-3 Studio — Feature Roadmap

This project keeps the existing Material 3 Studio workflows intact while adding a Samsung-focused theme and customization suite.

## Feature set

### 1. AI Theme Generator
- Prompt-driven generation of Material 3 color schemes, typography, shapes, wallpapers, and component styling.
- Generate light/dark variants and accessible contrast alternatives.
- Apply a generated theme to the existing studio state; never overwrite a workspace without confirmation.
- Uses the existing Gemini integration. Requires GEMINI_API_KEY on the server; keep keys server-side.

### 2. Samsung Theme Park Export
- Export theme assets and metadata in documented, supported formats where possible.
- Provide a guided handoff to Samsung Theme Park and a compatibility checklist.
- Do not claim one-tap installation or direct Theme Park import unless Samsung exposes a supported interface. Final packaging/installation may require Theme Park on the Galaxy device.

### 3. Live Galaxy Preview
- Device-frame previews for Galaxy phone dimensions, status/navigation bars, widgets, icons, and lock-screen concepts.
- Responsive presets including Galaxy S-series proportions.
- Clearly label previews as simulations; they are not a live mirror of the connected phone unless a supported device bridge is implemented.

### 4. Theme Marketplace
- Browse, search, preview, and save community theme packs.
- Server-side validation, moderation/reporting, author attribution, and safe asset handling before public submissions.
- Start with a curated catalogue; public publishing requires moderation and storage policy.

### 5. Cloud Sync
- Account-based synchronization of workspaces, saved themes, and settings across devices.
- Conflict-aware versioning and restore points.
- Requires authentication, a persistent database, and private object storage. Do not sync private data before the user signs in and consents.

### 6. AI Widget Builder
- Prompt-based creation of widget layouts and configuration from a constrained component schema.
- Preview, validate, edit, and export widget definitions.
- AI output must be schema-validated before it is applied or exported.

### 7. Icon Pack Studio
- Create adaptive icon concepts, foreground/background layers, themed icon sets, and export manifests.
- Include size/format checks and an icon preview grid.
- Package exports for supported Android workflows; installation may require a launcher or Samsung-supported customization app.

## Delivery sequence

1. **Foundation:** feature hub/navigation, shared asset model, server API contracts, validation, and test coverage.
2. **Local creator tools:** AI Theme Generator, Galaxy Preview, AI Widget Builder, Icon Pack Studio.
3. **Export:** Samsung Theme Park handoff and downloadable theme/icon/widget bundles.
4. **Online services:** authentication, Cloud Sync, marketplace catalogue, upload moderation, and persistence.
5. **Release hardening:** accessibility, security review, quotas, backup/restore, mobile testing, and production build.

## Deployment configuration

The Render blueprint service is named `mat-comp-3-studio` so it can be created separately from the existing `Comp-mat-3` service. Configure the following environment variables in the new Render service:
- `GEMINI_API_KEY`
- `THEME_ADMIN_KEY`
- `APP_URL`
- `ALLOWED_ORIGINS`

The blueprint also uses a persistent disk for theme data. Cloud Sync and Marketplace will need a database and private asset storage before they can be enabled for real users.

## Security and product constraints

- Keep Gemini and admin secrets on the server; never bundle them into the web app or APK.
- Authenticate and authorize every private workspace, sync, upload, and moderation operation.
- Enforce file type, size, and content validation for uploaded themes, wallpapers, and icons.
- Rate-limit AI generation and public write endpoints.
- Label previews and export compatibility accurately; do not imply Samsung endorsement or unsupported direct integration.
