# Donkey Lee · Portfolio

[Yun-Chen Lee’s portfolio](https://www.donkeylee.com) is an illustrated koi pond built with Next.js 15, React 19, TypeScript, and native WebGL. Tailwind CSS 4 handles layout and spacing. Each feature owns its CSS Modules for illustration, animation and responsive scene composition.

## Local development

Use Node.js 22.12 or newer in the 22.x line and pnpm 9.14.2. The major Node version is in `.nvmrc` and the pnpm version is pinned in `package.json`.

```sh
cd portfolio
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000). To use a different port, run `pnpm exec next dev --hostname 127.0.0.1 -p 3157`.

## Routes and interactions

| URL | What opens |
| --- | --- |
| `/` or `/#hero` | The cover, with pointer-driven refraction across the name and koi |
| `/#explore` | The pond with feeding, seasonal activities and the stamp collection |
| `/#about` | The illustrated notebook with story, education, skills and an interactive desk |
| `/#projects` or `/#projects/jobradar` | JobRadar AI and its GitHub repository |
| `/#projects/kangxi-laitu` | Coming soon · choose a reaction from an illustrated filmstrip |
| `/#projects/heureuse-heure` | Coming soon · play a single photo guessing round |
| `/#experience` or `/#experience/2023` | The experience journal or a specific year |
| `/#contact` | A letter with contact links |
| `/resume` | The PDF viewer, original document and download |

The cover opens onto the exploration scene through a pair of sliding doors. The exploration scene shares the swimming fish renderer and leaves the water undistorted. When motion is paused or WebGL is unavailable, CSS displays the painted fish. The site respects reduced-motion preferences.

## Where to make changes

- [Profile](src/lib/site/profile.ts) holds the biography, education, contact links, experience and projects. [Projects](src/components/journal/Projects.tsx) contains the two interactive previews. Match each project slug to its illustration in `public/pond/`.
- [Pond](src/components/pond/Pond.tsx) handles hash navigation, the two scenes and the doors. [Explore](src/components/explore/Explore.tsx) and [Journal](src/components/journal/Journal.tsx) contain the clickable objects and notebook pages.
- [Water](src/components/water/Water.tsx) manages fish movement and the canvas lifecycle. [Waves](src/components/water/waves.ts) computes the water surface gradients used by the [WebGL shader](src/components/water/renderer.ts).
- [SeasonPicker](src/components/seasons/SeasonPicker.tsx) and [SeasonPlay](src/components/seasons/SeasonPlay.tsx) handle the menu and seasonal interactions. The [season provider](src/providers/season/index.tsx) saves the selection in `portfolio:season`. The [boot script](src/lib/season/script.ts) applies it before paint.
- [Discoveries](src/components/discoveries/discoveries.ts) stores stamps, note progress and moonlight in `portfolio:pond:v1` in local storage. [Passport](src/components/discoveries/Passport.tsx) unlocks the [postcard editor](src/components/discoveries/Postcard.tsx) after six stamps. The browser exports the card as a PNG.
- [Artwork notes](docs/pond-art.md) document the illustration prompts and sprite order. The website icons are `src/app/favicon.ico` and `public/pond/icon.png`.
- [Résumé](src/app/resume/page.tsx) uses the client-side [PDF viewer](src/components/resume/ResumeViewer.tsx). Replace `public/Yun-Chen-Lee-Resume.pdf` to update the document. Keep the `pdfjs-dist` hoist in `.npmrc` for worker resolution.

## Verify a change

Run `pnpm check` for lint, type checking and unit tests. Use `pnpm lint:fix` to apply lint fixes.

For the full GitHub check, stop any dev server using this checkout’s `.next` directory and run the following commands.

```sh
pnpm test:e2e:install  # once per Playwright version
pnpm verify
```

Verification builds Next.js and runs Playwright against that build on port 3185. For faster iteration, `pnpm test:e2e` starts or reuses a dev server on port 3000. Set `E2E_BASE_URL` to test another running server with that command.

## Deploy and release

After [cutover](docs/deployment.md), **merge into `develop` to stage. Merge the generated release PR into `master` to go live.**

1. Branch from `develop` and open a PR back to it. Review the Vercel Preview and **Verify** checks.
2. Squash merge using a title such as `feat: add a winter pond`. Test the combined changes on [Staging](https://staging.donkeylee.com) with Vercel login. Continue merging features until ready.
3. Review the latest **Release v…** PR from `automation/release` into `master`. Confirm the staged commit, changelog and green checks, then merge to let Vercel deploy [production](https://www.donkeylee.com). GitHub Actions verifies the live commit before creating the tag and GitHub Release.

See the [deployment guide](docs/deployment.md) for migration from v2.0.0, version rules and recovery.
