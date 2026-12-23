# The people of KLOVERS World

Makes every file in `public/assets/world/people/v2` (Adam, Lina and everyone
else) from the [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox)
avatar library (MIT: the notice ships as
`public/assets/world/people/ROCKETBOX-LICENSE.txt`, keep it there).

A person in the game is a **head** and a **fit** (outfit), two files on one
skeleton, put together by `src/game/player/Person.tsx`. All men share one
skeleton and all women another, and every head shares one layout, so any head
goes with any outfit of the same sex. Who wears what: `src/game/npc/looks.ts`.

## What comes out

For each head and outfit, four files:

| File | Used |
|---|---|
| `*.s.glb` | phones (512 px picture inside) |
| `*.m.glb` | computers (1024 px) |
| `*.m.webp` | phones, for the learner and the nearest two people |
| `*.l.webp` | computers, for the learner and the nearest four |

The picture's alpha says what each spot is (skin 232, upper garment 200,
lower garment 168, else 255): the game tints skin and dyes cloth by it.
Heads carry the shapes `blink aa ee oo smile brow` and `face1`…`face4`
(how faces differ from one another, with the Asian to European direction
taken out, so everyone in Korea stays Korean).

## Running it

Needs Python 3 with numpy, scipy, Pillow and opencv, and for packing
`npm i --no-save @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer`.

1. Clone Rocketbox (sparse: only the avatars in `sources.txt`) and set
   `ROCKETBOX=/path/to/clone`.
2. In an empty work folder (everything lands there), dump each FBX:
   `node <repo>/scripts/world-people/dump.mjs <avatar>.fbx <Avatar_Name>`
3. `python3 <repo>/scripts/world-people/neck.py` once: the shared neck ring.
4. For each size, `SUF=.s`, then `.m`, then `.l`:
   `python3 …/heads.py; python3 …/fits.py; python3 …/learners.py`
   (names as arguments make only those, e.g. `heads.py lina`).
5. `node …/pack.mjs <in> <out>` with the `.s.glb` and `.m.glb` files of
   `out2` as input. Copy the result, and `out2/tex/*.m.webp` and `*.l.webp`,
   to a **new** folder (`v3`), and change `BASE` in `Person.tsx`: these files
   are cached for a year.

## The pieces

- `rbx.py` reads a dump; `sources.txt` lists the avatars used.
- `rig.py` turns the library's bones to the way the game's motions
  (`anim-*.glb`) expect them. The two `*.ref.json` files are the skeletons
  those motions were made on: the bodies themselves are gone, keep these.
- `cut.py`, `neck.py`: head and body parted at one slanted plane, with one
  ring of points for all, so there is no seam whoever wears what.
- `head.py`, `heads.py`: faces, hair colour, freckles, the face shapes.
- `fits.py`: outfits. `learners.py`: Adam's and Lina's, from the canon.
- `glb.py` writes the files, `pack.mjs` compresses them.
