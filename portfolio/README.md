# Donkey Lee · Portfolio

[Yun-Chen Lee’s portfolio](https://www.donkeylee.com) is an illustrated koi pond built with Next.js 15, React 19, TypeScript, and native WebGL. Tailwind CSS 4 handles layout and spacing. Each feature owns its CSS Modules for illustration, animation and responsive scene composition.

## Local development

Use Node.js 22.12 or newer in the 22.x line and pnpm 9.14.2. The major Node version is in `.nvmrc` and the pnpm version is pinned in `package.json`.

```sh
cd portfolio
pnpm install --frozen-lockfile
pnpm --dir scripts/release install --frozen-lockfile --ignore-scripts
pnpm dev
```

Open [localhost:3000](http://localhost:3000). To use a different port, run `pnpm exec next dev --hostname 127.0.0.1 -p 3157`.

## Routes and interactions

| URL                                   | What opens                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------------ |
| `/` or `/#hero`                       | The cover, with pointer-driven refraction across the name and koi              |
| `/#explore`                           | The pond with feeding, seasonal activities and the stamp collection            |
| `/#about`                             | The illustrated notebook with story, education, skills and an interactive desk |
| `/#projects` or `/#projects/jobradar` | JobRadar AI and its GitHub repository                                          |
| `/#projects/kangxi-laitu`             | Coming soon · choose a reaction from an illustrated filmstrip                  |
| `/#projects/heureuse-heure`           | Heureuse Heure with its game site, repository and a three-round Fishbowl demo  |
| `/#experience` or `/#experience/2023` | The experience journal or a specific year                                      |
| `/#contact`                           | A letter with contact links                                                    |
| `/resume`                             | The PDF viewer, original document and download                                 |

The cover opens onto the exploration scene through a pair of sliding doors. The exploration scene shares the swimming fish renderer and leaves the water undistorted. Its header carries Résumé and Contact stamp links beside the season picker. When motion is paused or WebGL is unavailable, CSS displays the painted fish. The site respects reduced-motion preferences.

## Pond discoveries

Visitors collect six stamps in the Passport. Progress is kept in the browser only.

| Stamp               | How to earn it                                                      |
| ------------------- | ------------------------------------------------------------------- |
| Frog Whisperer      | Make the frog hop across the Experience stepping stones three times |
| Message in a Bottle | Open the bottle drifting between Intro, Projects and Experience     |
| Tea Time            | Drink the tea on the Intro desk, then refill the cup                |
| Curious Developer   | Open the Intro laptop and run a command other than `clear`          |
| Four Seasons        | Play by the bank once in each season                                |
| The Chosen One      | Feed the koi three times, then catch the golden koi                 |

Catching the golden koi also adds **Moonlit Night** to the season picker, with a moon reflection and an ink koi on the water. With six stamps, the Passport opens a postcard editor that exports a seasonal or moonlit card as a PNG.

Each season has its own scene in the bottom-right corner of the pond. Every scene works with pointer, touch and Enter or Space.

| Season | Scene and interaction                                                               |
| ------ | ----------------------------------------------------------------------------------- |
| Spring | Shake the cherry boughs. Petals fall on the bank and ripple where they touch water. |
| Summer | Call the dragonfly to the lotus pads, then release it.                              |
| Autumn | A hedgehog peeks from a hollow log and sneezes a leaf onto the water.               |
| Winter | Greet the bird on a snowy perch beside the thin ice.                                |

## Where to make changes

- [Profile](src/lib/site/profile.ts) holds the biography, education, contact links, experience and projects. [Projects](src/components/journal/Projects.tsx) contains the two interactive previews. Match each project slug to its illustration in `public/pond/`.
- [Pond](src/components/pond/Pond.tsx) handles hash navigation, the two scenes, the doors and the explore header. [Explore](src/components/explore/Explore.tsx) contains the clickable objects, koi feeding, the golden koi, the bottle and the moonlight. The [stepping stones](src/components/explore/Frog.tsx) hold the frog and the Experience links. [Journal](src/components/journal/Journal.tsx) renders the notebook pages, and [Desk](src/components/journal/Desk.tsx) holds the teacup and laptop.
- [Water](src/components/water/Water.tsx) manages fish movement, the night pond and the canvas lifecycle. [Waves](src/components/water/waves.ts) computes the water surface gradients used by the [WebGL shader](src/components/water/renderer.ts). [Gold koi](src/components/water/goldKoi.ts) drives the golden koi's visits.
- [SeasonPicker](src/components/seasons/SeasonPicker.tsx) handles the season menu and Moonlit Night. The [season provider](src/providers/season/index.tsx) saves the selection in `portfolio:season`, and the [boot script](src/lib/season/script.ts) applies it before paint.
- [SeasonPlay](src/components/seasons/SeasonPlay.tsx) mounts the scene for the current season and holds the spring and summer scenes. [SeasonSurface](src/components/seasons/SeasonSurface.tsx) shares petal, leaf and ripple impacts and the timers. [DragonflyFlight](src/components/seasons/DragonflyFlight.ts) animates summer. [AutumnHideaway](src/components/seasons/AutumnHideaway.tsx) and [WinterBird](src/components/seasons/WinterBird.tsx) draw on their own canvases through [HedgehogMotion](src/components/seasons/HedgehogMotion.ts) and [WinterPond](src/components/seasons/WinterPond.ts). Winter keeps a painted fallback. Seasonal artwork lives in `public/pond/seasons/` and loads through [loadSeasonArtwork](src/components/seasons/loadSeasonArtwork.ts).
- [Discoveries](src/components/discoveries/discoveries.ts) stores stamps, note progress and moonlight in `portfolio:pond:v1` in local storage. [Passport](src/components/discoveries/Passport.tsx) unlocks the [postcard editor](src/components/discoveries/Postcard.tsx) after six stamps. The browser exports the card as a PNG.
- [Artwork notes](docs/pond-art.md) document the illustration prompts and sprite order. The website icons are `src/app/favicon.ico` and `public/pond/icon.png`.
- [Résumé](src/app/resume/page.tsx) uses the client-side [PDF viewer](src/components/resume/ResumeViewer.tsx). Replace `public/Yun-Chen-Lee-Resume.pdf` to update the document. Keep the `pdfjs-dist` hoist in `.npmrc` for worker resolution.

## Verify a change

Run `pnpm check` for formatting, lint, type checking and unit tests. Use `pnpm lint:fix` to apply lint fixes, then `pnpm format` to sort imports and format.

For the full GitHub check, stop any dev server using this checkout’s `.next` directory and run the following commands.

```sh
pnpm test:e2e:install  # once per Playwright version
pnpm verify
```

Verification builds Next.js and runs Playwright against that build on port 3185. For faster iteration, `pnpm test:e2e` starts or reuses a dev server on port 3000. Set `E2E_BASE_URL` to test another running server with that command.

## Deploy and release

Merge features into `main` and review [Staging](https://staging.donkeylee.com). When ready, open [Prepare portfolio release](https://github.com/Donkey0322/Donkey0322/actions/workflows/release.yml) and select **Run workflow** on `main`. It reads the latest main revision, commits the version and changelog directly to main, then opens one PR into production. Merge that PR to go live.

See the [deployment guide](docs/deployment.md) for setup, version rules and recovery.
