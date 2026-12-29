# Pond artwork

The two sheets below were created with the built-in ImageGen tool, then separated and encoded as WebP files in `public/pond/`. The favicon uses the original `koi-portrait.webp` and a head-only outline derived from `silhouette.svg`. Its 16, 32, 48 and 180 px renditions are in `src/app/favicon.ico`, with the 180 px PNG at `public/pond/icon.png`.

## Watercolours

Row order for the individual WebP assets

|        |           |        |          |
| ------ | --------- | ------ | -------- |
| spring | summer    | autumn | winter   |
| bottle | dragonfly | pad    | branch   |
| tea    | shuttle   | vase   | passport |
| night  | lantern   | gold   | fan      |

```text
A single square transparent sprite sheet for a charming Japanese koi pond art portfolio, 4 columns by 4 rows. Exactly 16 hand-painted watercolor and fine dark ink illustrations, precise regular 4x4 grid with no drawn grid, no labels, no typography, no borders or sticker outlines. Each object isolated and centered inside its own equal square with generous transparent padding, no overlaps, no cast shadows. Vibrant pigments, traditional nihonga with playful storybook charm, detailed miniature natural objects, strong recognizable silhouettes. Read in row-major order:
row 1: one pink cherry blossom flower front view | a single pink lotus flower with green base | one red-orange maple leaf | a single intricate icy blue snowflake.
row 2: an angled turquoise transparent glass bottle with cork and a rolled letter inside tied in red | top view teal dragonfly with four translucent wings | green round lily pad seen from above | small branch with many pink cherry blossoms entering from the left.
row 3: small rustic ceramic cup of green tea with a saucer | white badminton shuttlecock | small cobalt and white glazed porcelain vase with painted koi | vintage dark red Japanese notebook with stitching and tiny gold koi emblem.
row 4: a round glowing golden moon with delicate mist | a hanging warm vermilion Japanese paper lantern with tassel | shimmering metallic yellow-gold butterfly koi fish top down with head pointing RIGHT tail left | a vermilion folding fan with gold detailing.
Make it a true transparent PNG sprite atlas, 4 evenly spaced columns and 4 evenly spaced rows.
```

## Passport impressions

`public/pond/seals.webp` is a 3 × 2 sheet. The order matches the discoveries in `src/components/discoveries/discoveries.ts`.

```text
One wide atlas sheet, exactly THREE columns, TWO rows, six equally large vermilion traditional Japanese ink seals on pure white paper with wide white gutters, each a bold monochrome RED woodcut pictogram inside a distressed double circle of red ink. Absolutely NO text, no characters, no letters, no words, no calligraphy. Authentic hand-carved linocut illustrative quality, appealing, iconic, simple and bold for small stamp use. Top row left a cheerful frog, top center a diagonal message bottle with a rolled scroll inside, top right a steaming Japanese cup of tea. Bottom row left a cute open laptop with </> code symbol on screen, bottom center a big composite four-season blossom with maple leaf and snowflake, bottom right elegant koi fish curling under crescent moon. Only six stamps each centered in its own square, all circles fully visible with plenty of white space. 3:2 landscape.
```

## Project previews

`public/pond/kangxi-laitu.webp` is the upper half of a diptych made with the built-in imagegen tool. The lower half was the earlier Heureuse Heure preview and is no longer used.

```text
A watercolor art diptych for two separate horizontal illustrated postcards stacked vertically, overall portrait aspect 3:4. Precisely two equal-sized rectangular full bleed scenes, no gutter, one landscape in the TOP HALF, one in the BOTTOM HALF. The split is exactly at 50% height. Each scene is a beautiful detailed expressive transparent watercolor and ink travel journal illustration, warm cream washi paper grain, rich contrasting washes, visible hand drawn loose fine sepia ink, lively, delightful, Japanese picture book. No lettering, no numbers, no labels, no writing anywhere, no margins.
UPPER HALF: Close-up of a whimsical retro Taiwanese TV talk show set with an adorable light green frog puppet in front of a vintage silver microphone and surprised wide open mouth, comical eyes, on an orange velvet chair, dramatic teal and vermilion curtains behind, a paper yellow starburst, small stage lights, little sparkles. One frog only. His face is in center of this upper scene. Saturated coral and warm gold. No humans, no frame around the scene.
LOWER HALF: Taiwanese travel postcard, the distinctive pagoda-shaped teal glass Taipei 101 standing tall EXACTLY in horizontal center with its spire visible, iconic stacked tiers, bird's eye view looking across city rooftops at dusk from a leafy hillside, soft blue mountain silhouettes, glowing tangerine pink sunset sun to right, golden lights in windows, rich indigo and turquoise, dark pine boughs framing foreground. Keep the whole tower and sunset well within lower half, independent from the other scene, no animals here.
```

`public/pond/heureuse-heure.webp` shows Fishbowl, generated by Codex from the prompt below and encoded at 1086 × 720. The Explore card and the project page share it. The page keeps the crop near the top so the koi stays visible on phones.

```text
A horizontal 3:2 full-bleed watercolor and fine sepia ink illustration on warm cream washi paper, Japanese picture book style. A round glass fishbowl, centered, filled with folded blank paper slips in coral, cream and teal. One playful orange koi leaps out with a small splash. Wooden table, warm evening lantern light, soft indigo background. Keep the bottom fifth calm and dark enough for a caption. No people, no lettering, no numbers, no border.
```
