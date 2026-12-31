# pic-me

A free wildlife Field Guide for families and classrooms. Explore the animal library, practice recognition and spelling in three games, and try a conservation project. No sign-up is required.

React 19, TypeScript, Vite, Tailwind CSS and daisyUI. The app runs in the browser with local photos and browser storage. Sharp is a development dependency for maintaining and validating media.

## Development

Use Node 22.13+ and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm run dev
pnpm run lint
pnpm test
pnpm run build
pnpm run preview
```

| Path | Activity |
|---|---|
| `/` | Field Guide, Quick quiz and game selector |
| `/animals` | Explore animals by name, habitat, food or group, then play a quiz with the results |
| `/help-wildlife` | Conservation challenges and printable projects |
| `/adults` | For adults, with family and classroom plans and a field notes worksheet |
| `/credits` | Searchable photo credits, sources and browser storage details |

## Documentation

- [Learning activities and release checklist](docs/FREE-LAUNCH.md)
- [Family and classroom playtest](docs/PLAYTEST.md)
- [Adding animals and reviewing photo licences](docs/MEDIA.md)
- [Domain terms](CONTEXT.md)
- The [earlier engineering handoff](docs/HANDOFF.md), [checklist](docs/TODO.md) and [milestones](docs/MILESTONES.md) describe older releases. Use the release checklist and media guide above for the current Field Guide.

Vercel uses the Vite build and [route rewrites and response headers](vercel.json). Production builds include an offline media audit. The online source review is a separate maintainer command.
