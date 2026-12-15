# Third-party asset provenance

## V238 owner-approved loading screen artwork

- `assets/ui/loading-v238/pinewood-front.jpg`: original Pinewood in-engine V165 exterior render, captured by exact repository architecture test #46691875165, artifact 15511471568 `frontOblique.png`, source SHA-256 `cff4915a5358b8460b94bdcdc37dc6c087472d4c4b10b7e1a7927739ae4fa436`. Cropped (0,185,1160,838) and encoded using Pillow 12.3.0, JPEG quality 95, subsampling 0, optimized. Result SHA-256 `66063882fb3630b44b581e7bb0e99bf8eb18bae1cbfa21ea841c9447b4f086d5`, exactly matches approved standalone HTML. All underlying game assets retain existing license records. No newly sourced third-party image or network dependency. Logo reuses existing production V235 title CSS/markup/filter.

## V237 owner-supplied title start bass blast

- `193028__waveplaysfx__boom-sfx-massive-bass-blastdropbomb.wav`: supplied directly by owner on 2026-12-09; filename identifies WavePlaySFX, Freesound #193028, Boom SFX Massive Bass Blastdropbomb. Original WAV: 192 kHz stereo 32-bit float, 3.001541667 seconds, SHA-256 `7ce04c52cfdc402fd2e3ecc048fd9d2e6f9548279d4314d7d5558fd3f16f2bd3`. Browser copy encoded using FFmpeg libopus, 48 kHz stereo, 24 kbps CBR, no trim, speed, normalization, or gain alteration. Local `assets/audio/menu-v237/menustart.ogg`, SHA-256 `0866e94c66e07e8138294f6a648b33bef92e16fc3980add862d4a67cf12c354f`. Owner supplied; no external source fetched or independent license classification asserted. No remote runtime dependency.

## V236 owner-supplied menu UI recordings

- `menuhover.wav`: supplied directly by owner on 2026-12-09; WAV 44.1 kHz mono signed 16-bit, 551 samples (12.494 ms), source SHA-256 `8ead2d798186e81e2726507b28e870fac9a664ad68f326c45c4078f426b9eb5a`. Source embedded metadata credits Foxfire, *Click / Pop*, 2022. Preserve identical PCM samples and strip non-audio metadata for compact transfer. Local `assets/audio/menu-v236/menuhover.wav`, SHA-256 `140817c9875b8164e6c27fba90df5f1557233565442d5bdf9613da18ca9097b2`.
- `menuclick.wav`: supplied directly by owner on 2026-12-09; WAV 44.1 kHz stereo signed 16-bit, 22,652 frames (.513651 s), source SHA-256 `298a484126390a40007e30525902dfd3b00a1947ac391c9b695eaa3fc95262ee`. Source embedded title `Starry_UI_Click_011`. Encoded from owner WAV using FFmpeg libopus, 64 kbps constrained VBR stereo, no trim, gain or timing edits. Local `assets/audio/menu-v236/menuclick.ogg`, SHA-256 `0db26c324af42109b9f5f1c6fff0d6c6021a3517b3da8b06aa25c702248d92de`. 
- Owner-supplied assets; no external source fetched, and no independently established license classification. No runtime remote dependencies.

## V231 menu ambience (review only)

- **Creepy ambience.wav**, Marissrar, Freesound #366888, [original source](https://freesound.org/s/366888/), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) verified 2026-12-09. Owner supplied 14.887 s, 48 kHz stereo 24-bit PCM WAV, SHA-256 `d5c19748418e0c23424b2de044a166134ca23458fa3d3c7b03cc8ecd44cbeed1`. Silent tail begins 13.887 s. Intended local Ogg Opus loop trims to 13.887 s then overlaps 0.30 s with raised-cosine crossfade, approximately 13.587 s. Vendored from official high-quality MP3 preview https://cdn.freesound.org/previews/366/366888_6050874-hq.mp3 (SHA-256 `98e71cec57d7d5a7a5fc483a7440fd0a0d33bef56761d583bfa91030b5a13156`), waveform RMS-envelope correlation 0.999999696 against owner-supplied WAV. Local 96 kbps Ogg Opus `review/menu-v231/assets/366888-creepy-ambience-loop.ogg` SHA-256 `c1f5338da76f3348074419ad8237f97e420af52ec875f9ddc748eadad9ec9871`, 13.587208 s; preview is not byte-identical to owner WAV. No external runtime fetch.

## V217 recorded terminal glitch (review only)

- **Error**, xkeril, Freesound #631555, [source](https://freesound.org/people/xkeril/sounds/631555/), CC0 1.0 verified 2026-12-08. Owner supplied original `631555__xkeril__error(1).wav`, 0.900 s, 48 kHz, mono, 24-bit PCM; source SHA-256 `3c5a92408854c1944d38e2f1505cab8e704f75ca3ef1b41e47685f63e3072afb`. Local `review/death-v214/assets/631555-error.ogg` is an Ogg Opus 32 kbps CBR transcode, metadata removed, SHA-256 `ba9b44ff6f8affc7952ef16e5bddc4891b3bfe3e1fe089f4397aedd636e43661`. No trimming or pitch changes; gain .75 at playback, scheduled to end at shared blackout. Repository-local decode and pinned hash verified by focused smoke; no third-party runtime fetch.

## V210 approved Attendant gameplay audio

Uses the exact V208 source pins listed below and the V209 `broken` DSP (2-bit, 2.3 kHz sample-and-hold, hard clip, deterministic repeats/dropouts) and 260 Hz +3 dB footstep shelf. All transforms run on locally decoded recorded samples once per shared audio context; short fades and source-region slicing for cue timing. No synthesis, external runtime URL, or newly downloaded source. Existing preview files remain the authoritative source bytes.


## V208 Attendant audio audition (review only)

Twelve source recordings, all creator-page license verified as CC0 1.0 on acquisition run #47878035983. These are the publicly offered high-quality MP3 previews, not account-required full-resolution downloads. The local manifest `review/attendant-v208/assets/manifest.json` pins the source page, downloaded preview URL, raw and processed SHA-256, effect parameters and duration. Processing retains pitch, applies low-pass muffling and bitcrushing to vocals, and separates two recorded thuds from NeoSpica's selected sample. No synthetic audio or third-party runtime requests. All 26 files decoded in desktop Chromium and HRTF positional playback passed. No gameplay integration in this revision.

- **Muffled thud**, NeoSpica: [source](https://freesound.org/people/NeoSpica/sounds/512241/), CC0 1.0. Local `512241.mp3` SHA-256 `2a0fe0a5cf15d2995a5ee5c61ab3d3b9ecd56e99b5837fee3f3c1b990558ddd3`; `512241-processed.ogg` SHA-256 `200f4aa0a77aa6d409457ce1a9c0d585f51a1599962767d92dd52d4a29d29093`.
- **Gagged Scream**, Kreastricon62: [source](https://freesound.org/people/Kreastricon62/sounds/759435/), CC0 1.0. Local `759435.mp3` SHA-256 `f8fa64cf22d6ac0293fa2cd364d872685a5c712144ba40516823d48701f6354c`; `759435-processed.ogg` SHA-256 `2148bb176f546f47c9ebfde871a22ccb8bc2faa39b644ce3e26501173050a0ef`.
- **Male Screams**, marc3122: [source](https://freesound.org/people/marc3122/sounds/556976/), CC0 1.0. Local `556976.mp3` SHA-256 `a7c4abd986ee308854ac33b6d5cad5f67d5d4c2b0eb36bd1a2231d3f93597dc4`; `556976-processed.ogg` SHA-256 `c58d51aba0744c8998134bdc3b8786d738c5c33207e95669f4aa08b4ed56ee29`.
- **Death Scream 08**, MrFossy: [source](https://freesound.org/people/MrFossy/sounds/547185/), CC0 1.0. Local `547185.mp3` SHA-256 `2058e912e65d4431cd356fe8678c5783f0f84fa9b33440fad3925684d12e35e2`; `547185-processed.ogg` SHA-256 `3c88818be629b87d5f1ffd7617373be103f5f8a0d26f626cb88e8635ff58deac`.
- **Death Scream 01**, MrFossy: [source](https://freesound.org/people/MrFossy/sounds/547184/), CC0 1.0. Local `547184.mp3` SHA-256 `8674f8f2cdba3cd6fb2a57b6f603403908df8c642ae6064452554da92eee169e`; `547184-processed.ogg` SHA-256 `dab8a6991faa82e6acacb02bc3602ed23f850dfdac7c505a95c751b292313cfc`.
- **Male Grunts**, Kodack: [source](https://freesound.org/people/Kodack/sounds/256603/), CC0 1.0. Local `256603.mp3` SHA-256 `f0235bb72fc4a549a6ecfb0e237c271e91a4ed845c25f4ebb70735bb3c9b3d76`; `256603-processed.ogg` SHA-256 `bc41be091944e9b7e1251dc23eb43364043c7aa9a417253d41bf3dc9aa0badb1`.
- **Grunt 1**, vmgraw: [source](https://freesound.org/people/vmgraw/sounds/257710/), CC0 1.0. Local `257710.mp3` SHA-256 `678c86ebcc5200f6d188d1b21a6a2e505900dcbbd65870c998d6212b41f9786f`; `257710-processed.ogg` SHA-256 `b857f3278dc7789a79a2a9731d04d5ac26dec92e254bf90d80429535b3b5dba6`.
- **Pain Grunt 07**, MrFossy: [source](https://freesound.org/people/MrFossy/sounds/547205/), CC0 1.0. Local `547205.mp3` SHA-256 `c602f97bdb52b64093e389192bb85c65303f2e128503742779d39e48d9d1851a`; `547205-processed.ogg` SHA-256 `e10a806ff1573bbb736ce62d38743fc095eeffbbbae85a32148103275f6a29b3`.
- **Pain Grunt 12**, MrFossy: [source](https://freesound.org/people/MrFossy/sounds/547195/), CC0 1.0. Local `547195.mp3` SHA-256 `8b38e3a885bc8c914fa2dadc7d01e17a31b0ce8c0f042f62d575aabaef0f85d5`; `547195-processed.ogg` SHA-256 `bac5ab31aca4b0ad24cdbf3b6c4a388c4fd255349835833e0d44834b7f613986`.
- **Pain Grunt 13**, MrFossy: [source](https://freesound.org/people/MrFossy/sounds/547192/), CC0 1.0. Local `547192.mp3` SHA-256 `1faaafc205ba9e9c66c244dfed90ad849628f6e72e021246bc0dcffddca55b80`; `547192-processed.ogg` SHA-256 `81d557da7bc97e69fe3d960fc91b03c3654a928786f64a60a11e25fa2aaec3c2`.
- **Loud Distorted Entity Scream**, Traftz: [source](https://freesound.org/people/Traftz/sounds/852202/), CC0 1.0. Local `852202.mp3` SHA-256 `77e04a5f4c9741f14a8f00810a6b643f21957f099684bcbaff90b71a34a9856b`; `852202-processed.ogg` SHA-256 `d1e0efcd114720cf480c47a0ea3ceeddc034805693d38a3022b81e9786efc670`.
- **Muffled Cries**, Specul8Publishing: [source](https://freesound.org/people/Specul8Publishing/sounds/848650/), CC0 1.0. Local `848650.mp3` SHA-256 `655ea28b980264e01802f5c3b80f854277cb39d0c4bdd0a9d7d2935da4ff55a0`; `848650-processed.ogg` SHA-256 `7bee63acfd86751a1c7eeedf27735f08228ebfcdc3ff1d890be1bba087319c3f`.

- NeoSpica recorded impact split: `step-a.ogg`, SHA-256 `893e15e69b2f1e5adb4c3509dbd882bf8247f2aded2a5c86a052723072cbdc6d`.
- NeoSpica recorded impact split: `step-b.ogg`, SHA-256 `cd22f933a3c290d0920de11ada991f6446b7ef8d4108bed9905433dc5a2080af`.


## V207 independent Attendant candidates (review only)

All four unmodified downloads were acquired from the listed CC0 source pages, with source-page license text checked before acquisition in Actions #47860825432. The exact byte counts, SHA-256 hashes, source filenames and archive members are recorded in `review/attendant-v207/assets/manifest.json`. No third-party requests are made during preview rendering. No candidate is yet integrated into production gameplay.

- `review/attendant-v207/assets/scissorman.zip` — **Scissorman**, Goth Scarecrow, CC0 1.0; [source](https://goth-scarecrow.itch.io/scissorman); original `Scissorman.zip`; SHA-256 `d112f75bcc70f587c0cb54e6535335a77d312ab6e0a190f7fa8ae894f4d41968`. Original rig and animation data retained.
- `review/attendant-v207/assets/zombie.glb` — **Lowpoly Stylized Zombie**, Midnight Atoms, CC0 1.0; [source](https://midnight-atoms.itch.io/lowpoly-stylized-zombie); original `Zombie_Anim_v3.glb`; SHA-256 `b0b4a237406e8ff8a7eddad74cfb5e5994971845a5c83ae4c8f18bc5be87eefd`. Original rig and animation data retained.
- `review/attendant-v207/assets/nightmare.zip` — **Nightmare Monsters**, Teh_Bucket, CC0 1.0; [source](https://opengameart.org/content/nightmare-monsters); original `vividcharacters.zip`; SHA-256 `961c5918c4420382e1dacae3272f2154514540e16b3178ad0abaed42a556f4f1`. Original author credits: models by Teh_Bucket, textures by Joao Paulo (3dtextures.me), Sonask concept by raymoohawk with permission for public-domain release. Gydedmany is archived but not selectable because its source texture dependency mechj_n.png is unavailable.
- `review/attendant-v207/assets/pale.glb` — **Low Poly Horror Monster**, Mint, CC0 1.0; [source](https://mint.gg/free-3d-models/low-poly-horror-monster); original `low-poly-horror-monster.glb`; SHA-256 `fa29f2c7167aacb822e38032d7df6bc8a5edc5f543ce428aa32ae538526d32eb`. Mint Modeler generated asset; unrigged static candidate.


## V181 review-only Wrapped character

- `review/attendant-v181/wrapped-source.zip` — **The Wrapped** by Codyanka, CC0 1.0 Universal as explicitly stated on the [creator's asset page](https://codyanka.itch.io/the-wrapped). Unmodified `TheWrapper V2.zip`, SHA-256 `ae8e0203e6b887dcc072521ca5a04c96858280a25e4b4559f1fc1e3669c4ca92`. Contains the original 1,200-triangle FBX, diffuse material texture and Blender file. All six actual embedded animation clips remain intact; locally served original archive. V184 also uses this same pinned archive for the actual gameplay Attendant; no external runtime fetch.

All third-party visual and audio assets used by this build were selected because their source licensing could be verified as **Creative Commons Zero (CC0 1.0)** unless otherwise noted below.

## Owner-supplied opening cinematic sound effects: v82 (2026-11-05)

These five WAV recordings were supplied directly by the project owner for this specific opening cinematic. Preserve their original bytes; they are not third-party CC0 claims. Runtime paths are same-origin and bundled locally under `opening/audio/cinematic/v82/`.

- `opening/audio/cinematic/v82/Beep.wav` — unmodified owner-provided audio; SHA-256 `126e4543b169105dccd8c0c1129513ffed22ca52eff41d33a48c9198c1e8b9c7`.
- `opening/audio/cinematic/v82/MetalDoorOpen.wav` — unmodified owner-provided audio; SHA-256 `22cc1374f09e697907966dc2210613f2e682a2074aa1232ff1827ede76639acc`.
- `opening/audio/cinematic/v82/MetalDoorClose.wav` — unmodified owner-provided audio; SHA-256 `65593760b14117379e05f002fc800dbbb78540fa2892f9b855dc8e4f7fa8fc2c`.
- `opening/audio/cinematic/v82/CarDoorOpen.wav` — unmodified owner-provided audio; SHA-256 `c02fc7489f76e3682b6303990eabfe0b5a7c63acbfd8a822129a30e2e1059e52`.
- `opening/audio/cinematic/v82/CarDoorClose.wav` — unmodified owner-provided audio; SHA-256 `86e8f8fe30fe7e239094a54a912747889a59802f415030cb6cc66d465565c310`.

## Original v81 storm-night panorama and decayed landscaping (2026-11-04)

- `opening/assets/v81/storm-night-sky.jpg` — original, locally generated and reviewed 1536×768 equirectangular dark midnight thundercloud panorama. Its SHA-256 is `4d755d1d4def3ead403a0eeb1bf634483115cec03dcc3be6d42ccc433a9aecc6`. Runtime loads only this same-origin JPEG and waits for it before showing the cinematic.
- The v81 front planters and dying shrubs still use the exact two original locally vendored Innerscene CC0 GLB models under `opening/assets/v63/`. Foliage is weathered with native-geometry deformations and vertex colors; pots match the old sign's `#21332f` backdrop. No third-party media, remote runtime requests, or substitute model geometry were added.

## Original v80 architectural surface albedo (2026-11-04)

These three texture images are original, project-generated raster assets, not third-party downloads. They depict era-appropriate 1980s mall ceiling finishes and an abandoned sidewalk; no external runtime requests are used. Images were generated for Pinewood, inspected, and compressed to 1024×1024 JPEG (quality 88) for fast same-origin loading.

- `opening/assets/v80/aged-acoustic-ceiling-albedo.jpg` — worn, yellowed retail mineral-fiber 2×4 suspended ceiling and water stains. SHA-256 `5a3220b6a74319bf77498ec9593dfe2b5a2b4919f1d23684982ab7d5676fe6f7`.
- `opening/assets/v80/stained-plaster-ceiling-albedo.jpg` — aging off-white painted gypsum, service/back-of-house ceilings. SHA-256 `4541c84a9df0a623db11015744bfca2ab5b591824da9750af9f19699ca65ade3`.
- `opening/assets/v80/worn-sidewalk-albedo.jpg` — dilapidated, cracked sidewalk panels, grime and sporadic moss. SHA-256 `872a984cee5c4e9e90377366bcd9a8901e8fa0739362c0acb83219fc8c78eb22`.

The two ceiling finishes are preloaded by the v67 shell renderer in the same map set as other physical building textures; the separate exterior sidewalk is awaited by the v65 opening first-frame cover. Each map repeats at an explicitly defined physical scale instead of stretching over full geometry.

## Runtime storage policy — authoritative v15
- **No third-party asset or browser library is loaded from an external host during play.** All runtime models, model dependencies, PBR textures, decals/images, sound effects, ambience, music, Three.js and Pako are served from this repository.
- `assets/vendor/runtime/manifest.json` records original provenance, any verified replacement mirror used during development-time vendoring, the repository-local runtime path, byte count, SHA-256 digest, and dependent GLTF/model files.
- The v15 migration currently contains **59 top-level runtime media assets plus 30 dependent files** discovered from the assembled v14 runtime.
- External links elsewhere in this document are provenance/source references only. They are not browser runtime fetch targets.
- The development-only vendoring pipeline is `scripts/vendor-runtime-assets.mjs`; `patches/local-assets-v15.js.txt` maps the final assembled browser runtime to pinned local copies; `scripts/audit-local-assets-v15.mjs` enforces the no-remote-runtime rule and verifies hashes.
- Historical stale runtime mirrors were repaired with pinned verified equivalents: Kenney Factory Kit via `levinzonr/godot-asset-placer` commit `1dbf9fd782566780d6a6c52bd4197f448622f0aa`; Kenney Prototype Kit via `RetroDECK/RetroQUEST` commit `dfa19a5602a31f64bd890d15279a61f43b127328`; Poly Haven CC0 Book via `mgaralc/portfolio` commit `6a9da7106a598bb3962acea0c1158195c75a1fdb`; and the complete Poly Haven Cassette Player package via `QueenOfSquiggles/squiggle-pt` commit `deabff55b5df0b8989e58400bdf05de1c8e1eae1`.

## Kenney — Mini Arcade
- Original source: https://kenney.nl/assets/mini-arcade
- License: CC0 1.0
- Pinned runtime mirror: `RetroDECK/RetroQUEST` commit `dfa19a5602a31f64bd890d15279a61f43b127328`
- The mirrored package contains the original `License.txt` stating CC0.
- Used for arcade machines, air hockey, basketball, claw machine and cash register.

## Kenney — Furniture Kit
- Original source: https://kenney.nl/assets/furniture-kit
- License: CC0 1.0
- Primary pinned runtime mirror: `RetroDECK/RetroQUEST` commit `dfa19a5602a31f64bd890d15279a61f43b127328`
- Additional pinned runtime mirror for the hiding cabinet: `vinhelysia/godot-fps-cogito` commit `1268440e90e370db6c3351ec4cd7429f3ca278b3`
- The mirrored package contains the original `License.txt` stating CC0.
- Hiding-cabinet runtime file: `addons/cogito/Assets/Models/Kenney/Furniture/GLTF format/bookcaseClosedDoors.glb`. The GLB contains separate `doorLeft` and `doorRight` nodes used by Pinewood's existing physical hide animation.
- Cassette Castle full-height browsing-rack runtime file: `assets/kenney_furniture-kit/Models/GLTF format/bookcaseOpen.glb` from the pinned `RetroDECK/RetroQUEST` mirror.
- Cassette Castle v14 low-center-fixture runtime file: `assets/kenney_furniture-kit/Models/GLTF format/bookcaseOpenLow.glb` from the same pinned mirror.
- Used for food-court tables/chairs, the portable-radio decoy, full-height hiding cabinets, Cassette Castle perimeter racks, and Cassette Castle v14's low center fixtures.

## Kenney — Space Kit
- Original source: https://kenney.nl/assets/space-kit
- License: CC0 1.0
- Pinned runtime mirror: `vinhelysia/godot-fps-cogito` commit `1268440e90e370db6c3351ec4cd7429f3ca278b3`
- Runtime file: `addons/cogito/Assets/Models/Kenney/SpaceInterior/GLTF format/KSI_counter.glb`.
- Used by Cassette Castle v14 for the three-module listening bar and the checkout counter. Placement is grounded from measured model bounds; tabletop props are anchored to the measured counter top.

## Quaternius — Ultimate House Interior / Furniture Pack
- Creator/source: https://quaternius.com/packs/furniture.html
- Additional public-domain catalog reference: https://poly.pizza/bundle/Ultimate-House-Interior-Pack-2SXnFbwFzm
- License: CC0 / Public Domain.
- Pinned runtime mirror: `BGS3934/BGS3934.github.io` commit `2efb99e0ba4d22a65489c21d01651447be433ef5`.
- Current Cassette Castle runtime file:
  - `Assets/Furniture/Stool.glb`
- `Assets/Furniture/Table Round Small.glb` remains historical v13 provenance but is no longer used by the authoritative v14 store layout.
- **Permanently retired/banned:** Quaternius `Shelf Large.glb` and `Shelf Small.glb`. Those fixtures produced toy-scale presentation in the prior Cassette Castle implementation. `patches/cassette-castle-rebuild-v13.js.txt` scrubs their runtime keys/URLs, and project rules prohibit reintroducing them under any alias.

## Kenney — Mini Dungeon
- Original source: https://kenney.nl/assets/mini-dungeon
- License: CC0 1.0
- Pinned runtime mirror: `Enthceph/hangman` commit `4e84f92f27d924a46a52ea0cf4d06a5dc90a9c12`
- Used for the Last Shift journal/book and recovered paper/note pickup visuals.
- Runtime files: `book.glb` and `banner.glb` from `assets/kenney_mini-dungeon/Models/GLB format/`.

## KayKit — Dungeon Remastered
- Creator: Kay Lousberg
- Source: https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0
- License: CC0 1.0 Universal
- Pinned runtime commit: `b0ca9bd96a8072ab36a3a5464f00ed1e06a16d07`
- Runtime file: `addons/kaykit_dungeon_remastered/Assets/gltf/key.gltf.glb`.
- Used for the slimmer Chapter 1 service-key pickup model.

## Kenney — Factory Kit 3.0
- Original source: https://kenney.nl/assets/factory-kit
- License: CC0 1.0
- Pinned runtime mirror: `Enthceph/hangman` commit `4e84f92f27d924a46a52ea0cf4d06a5dc90a9c12`
- The mirrored `assets/kenney_factory-kit_3.0/License.txt` identifies Factory Kit 3.0 as Creative Commons Zero (CC0).
- Runtime files: `machine-window.glb`, `door-wide-half.glb`, `structure-wall.glb`, `floor.glb`, and `button-floor-square-small.glb` from `assets/kenney_factory-kit_3.0/Models/GLB format/`.
- Used for the wall-mounted breaker cabinet housing plus the freight elevator doors, cabin walls, floor/ceiling, and call button. The freight elevator no longer uses any visible procedural shell or procedural door fallback; only the breaker retains its generated fallback if its vendored GLB fails.

## Kenney — Prototype Kit
- Original source: https://kenney.nl/assets/prototype-kit
- License: CC0 1.0
- Pinned runtime mirror: `Enthceph/hangman` commit `4e84f92f27d924a46a52ea0cf4d06a5dc90a9c12`
- The mirrored `assets/kenney_prototype-kit/License.txt` identifies Prototype Kit 1.0 as Creative Commons Zero (CC0).
- Runtime file: `wall-doorway-wide.glb` from `assets/kenney_prototype-kit/Models/GLB format/`.
- Used as the recessed architectural surround for the freight elevator. The physical moving-door state machine and walk-in progression remain game-authored, while all visible elevator architecture is now assembled from CC0 modular GLBs.

## Kenney — Starter Kit City Builder
- Source repository: https://github.com/KenneyNL/Starter-Kit-City-Builder
- Asset license: CC0 1.0. The repository README explicitly states that its included sprites, 3D models, and sound effects are CC0 licensed; the starter-kit code itself is MIT.
- Pinned runtime commit: `4535092b740b378b700efd9df9e27a631815b84a`
- Runtime file: `models/pavement-fountain.glb` (source blob `07bdcd359c5e30171bce764979b80e486d375ebd`).
- Used for the imported center sculpture/nozzle form of Pinewood Mall's Chapter 1 central fountain. The surrounding basin is authored to Pinewood's exact existing footprint rather than scaling the entire source model to become the fountain boundary.

## Kenney — Mini Market
- Original source: https://kenney.nl/assets/mini-market
- License: CC0 1.0
- Pinned runtime mirror: `AkiraNim/CLTCrossing` commit `6fe4cd6dcb6fbfa4267d3b9971c0968e0fe375b6`
- Used for stocked retail shelving, endcaps, display counters, return fixture and cash registers elsewhere in Pinewood. Cassette Castle v14 does **not** use the baked-stock Mini Market shelf as a browsing fixture.

## Kenney — Food Kit
- Original source: https://kenney.nl/assets/food-kit
- License: CC0 1.0
- Pinned runtime mirror: `AkiraNim/CLTCrossing` commit `6fe4cd6dcb6fbfa4267d3b9971c0968e0fe375b6`
- Used for food-court dressing such as pizza, pizza box and cups.

## Poly Haven
Poly Haven assets are released under CC0.

- Terrazzo Tiles: https://polyhaven.com/a/terrazzo_tiles
- Dirty Carpet: https://polyhaven.com/a/dirty_carpet
- Floor Tiles 06: https://polyhaven.com/a/floor_tiles_06
- Concrete Wall 001: https://polyhaven.com/a/concrete_wall_001
- Marble Tiles: https://polyhaven.com/a/marble_tiles
  - Used for the worn stone coping, rim, and imported center treatment of the Chapter 1 central fountain.
- Grey Tiles: https://polyhaven.com/a/grey_tiles
  - Used for the recessed dry basin floor and inner basin surfaces of the Chapter 1 central fountain.
- Cassette Player: https://polyhaven.com/a/cassette_player
  - Original Poly Haven GLTF URL (provenance only): `https://dl.polyhaven.org/file/ph-assets/Models/gltf/2k/cassette_player/cassette_player_2k.gltf`
  - Used at Cassette Castle listening stations.
  - Cassette Castle v13 extracts the model's separately named cassette/tape component and clones that **actual model component** as retail stock and loose listening-station media; v14 keeps that grounding/stock system and changes the store layout around it.
  - v13/v14 anchor those cassette clones to measured fixture support surfaces instead of hard-coded world-Y positions.
  - If that tape component cannot be extracted, the affected stock is simply omitted. There is no generated low-poly cassette fallback in Cassette Castle.

The documented Poly Haven 1K JPG diffuse, OpenGL normal and roughness maps used by Pinewood are vendored under `assets/vendor/runtime/` and served locally; the Poly Haven URLs above are provenance only.

## Three.js
- https://threejs.org/
- MIT License
- Runtime version pinned to 0.180.0.
- Served locally from `vendor/three/`; the deployed game does not load Three.js from unpkg or jsDelivr. Runtime files include `vendor/three/build/three.module.js`, its required `vendor/three/build/three.core.js`, and the needed `examples/jsm` addons. The vendored r180 `three.core.js` is pinned to Git blob `7dcd0fbcbc04b8d9a20ecb96c1ce344cb55150d5`.

## Pako
- Source: https://github.com/nodeca/pako
- MIT License.
- Runtime version pinned to 2.1.0 and served locally from `vendor/pako/pako.esm.mjs`; jsDelivr is not a runtime dependency.

## CC0 sound effects and ambience

All non-music gameplay SFX in the current build are real recorded samples. They are vendored under `assets/audio/cc0/` rather than fetched from third-party sites during play.

### Kenney — RPG Audio and Interface Sounds
- Original sources: https://kenney.nl/assets/rpg-audio and https://kenney.nl/assets/interface-sounds
- License: CC0 1.0
- Pinned provenance/audit mirror: `Sonofg0tham/tailgate` commit `99de980908146410f5bb3b0efcd6711e22b253b9`; its `CREDITS.md` maps the mirrored filenames to the original Kenney packs and records the CC0 license.
- Used for footsteps, breaker switch, door/shutter/latch sounds, metal impacts, pickups, error/toggle/confirmation cues, thrown-object handling, and paper handling.

### OpenGameArt — recorded CC0 sources
- Heartbeat sounds — bart — https://opengameart.org/content/heartbeat-sounds — CC0 1.0
- Ghost breath — qubodup — https://opengameart.org/content/ghost-breath — CC0 1.0
- Static — xhunterko — https://opengameart.org/content/static — CC0 1.0
- Electronic device loop — qubodup — https://opengameart.org/content/electronic-device-loop — CC0 1.0
- Ambient horror — techiew — https://opengameart.org/content/ambient-horror — CC0 1.0
- Electric Buzz — themightyglider — https://opengameart.org/content/electric-buzz — CC0 1.0
- Bell dings/chimes — PWL — https://opengameart.org/content/bell-dingschimes — CC0/public domain
- Squish Sounds Effects — EZduzziteh — https://opengameart.org/content/squish-sounds-effects — CC0 1.0
- Horror scream1 — Vinrax — https://opengameart.org/content/horror-scream1 — CC0 1.0
- Used for heartbeat layers, breath/whisper cues, radio static, electrical room tone, danger ambience, electrical buzz, intercom bell, and death/gore layers.

### Loudness normalization
The source recordings are normalized during vendoring with FFmpeg EBU R128 processing and transcoded to stereo 44.1 kHz Vorbis OGG:
- integrated loudness target: **-20 LUFS**
- true-peak ceiling: **-2 dBTP**
- loudness-range target: **7 LU**

Runtime per-event gains still make footsteps quieter than doors, impacts, and death sounds. Those are intentional mix choices rather than compensation for inconsistent source-file loudness. The final runtime contains no Web Audio oscillator or generated-random-noise fallback for non-music SFX; if an individual local sample cannot be decoded, that cue is skipped instead of synthesized.

## PCAS synthesized overhead voice

Pinewood's overhead **Pinewood Closing and Accountability System (PCAS)** announcements are pre-rendered project audio stored under `assets/audio/pa/`. They are intentionally separate from the CC0 recorded SFX library.

- Canonical spoken text and synthesis settings: `story/pa-lines.json`.
- Generation pipeline: `scripts/generate-pcas-voice.mjs` and `.github/workflows/generate-pcas-voice.yml`.
- Build-time text-to-speech engine: **eSpeak NG 1.51**, GPL-3.0-or-later. Source: https://github.com/espeak-ng/espeak-ng. eSpeak NG is used only by the development/build workflow and is not shipped to or executed by the game browser.
- Build-time audio processor: **FFmpeg**. Source: https://ffmpeg.org/. FFmpeg is used only by the development/build workflow and is not a browser dependency.
- The authored English announcement text is original Pinewood game content. The final OGG files are generated from that authored text and then processed into the fictional PCAS presentation.
- Processing chain: mono 44.1 kHz, 220–4550 Hz ceiling-speaker band limiting, hard compression, two lightly detuned delayed doubles, restrained 11-bit degradation, electrical flutter, presence EQ, 54/137 ms mall slapback, and normalization to approximately -20 LUFS / -2 dBTP.
- `assets/audio/pa/manifest.json` records the exact text, duration and SHA-256 digest of every generated announcement. `scripts/audit-pcas-voice-v19.mjs` verifies those hashes and text mappings.
- Runtime playback is **repository-local only**. The game does not call eSpeak, FFmpeg, a cloud TTS API, `speechSynthesis`, or `SpeechSynthesisUtterance` while playing. If a local PCAS clip cannot decode, Pinewood keeps the subtitle and skips the voice rather than synthesizing a remote or procedural replacement.

## Original/game-specific work
The Attendant model and animation rig, story, levels, interaction systems, UI, generated signage/posters, gore visuals, particle effects and fallback geometry/textures are original to this project build. The current non-music sound effects are third-party CC0 recordings documented above rather than project-generated procedural audio.

## Additional CC0 assets / references for the storefront polish pass

### VHS cassette 3D — GGBotNet / OpenGameArt
- Original source: https://opengameart.org/content/vhs-cassette-3d
- License: CC0 1.0
- Pinned runtime mirror: `zodiepupper/snow` commit `b9dc9c35bec885aacf31cfca729adcd3e304ef90`
- Runtime file: `assets/vhs_cassette_3d/VHS_cassette.glb`
- Used for physical VHS tapes throughout Video Planet. The game's old generated VHS geometry remains only as a fallback if the vendored GLB cannot load.

### Neon / dirty-light visual references
- Neon Sign 2 — OpenGameArt: https://opengameart.org/content/neon-sign-2 — CC0
- Grungy Lights Texture Pack — OpenGameArt: https://opengameart.org/content/grungy-lights-texture-pack — CC0/public-domain relicensing

Pinewood's named storefront signs are generated locally because their lettering is game-specific. The generated material now incorporates the distressed/dead-tube treatment of those CC0 references, plus emissive mapping, point-light spill, bloom response, and independent randomized flicker bursts. No runtime dependency on the OpenGameArt image files is required.

### Video Planet shelf reference
- User-provided visual reference: https://sketchfab.com/3d-models/vhs-shelf-4ac998896ed044deb1038d89f7841012
- The referenced Sketchfab model is licensed **CC BY**, so it is not embedded in Pinewood under the project's CC0-only third-party asset policy.
- The new Video Planet rental fixtures are original game geometry following its tall, shallow, multi-tier 1990s rental-store proportions.
- Quaternius Furniture Pack was additionally verified as a CC0 furniture-proportion reference: https://quaternius.com/packs/furniture.html

### Cassette Castle v13 foundation + v14 authoritative retail/listening rebuild
- v13 grounding/foundation patch: `patches/cassette-castle-rebuild-v13.js.txt`.
- **Authoritative final store-layout patch:** `patches/cassette-castle-rebuild-v14.js.txt`.
- Full-height perimeter browsing racks: Kenney Furniture Kit `bookcaseOpen.glb`, CC0, pinned to the `RetroDECK/RetroQUEST` commit documented above, scaled from measured bounds to **2.00 m** in v14.
- Low center fixtures: Kenney Furniture Kit `bookcaseOpenLow.glb`, CC0, from the same pinned mirror, scaled from measured bounds to **1.08 m** in v14.
- Listening bar and checkout: Kenney Space Kit `KSI_counter.glb`, CC0, from the pinned `vinhelysia/godot-fps-cogito` mirror. Three imported modules form the listening bar; one imported module forms checkout.
- Listening stools: Quaternius `Stool.glb`, CC0/Public Domain.
- Listening hardware and cassette stock: Poly Haven Cassette Player and its extracted tape component, CC0.
- Furniture is grounded to the floor from measured `THREE.Box3` bounds. Players/registers/loose cassette media are anchored to measured counter/shelf support surfaces rather than guessed absolute Y coordinates.
- v14 adds only visual floor/wall/accent finishes and localized warm point lights; these finishes do not modify authored floor walkability, physical collision, or AI navigation.
- v14 reduces the roomtone/static mix only while the listener is inside Cassette Castle.
- Quaternius `Shelf Large.glb` and `Shelf Small.glb` are **permanently banned**. Their resource keys, URLs and historical aliases are scrubbed from the assembled runtime and must never be reintroduced.
- The old Kenney Mini Market baked-stock `shelf-end.glb` remains retired from Cassette Castle.
- v13's generated `fallbackCassette` geometry, generated cassette reels, procedural glowing listening rings, primitive furniture fallbacks, v9 `placeCassetteCc0`, `stockRealCassetteFixture`, `addCassetteDisplayFixture`, and `dressCassetteListeningTable` helpers remain retired.
- v14 additionally retires the v13 center double-rack maze and three isolated round listening-table islands from the final store layout.
- If a required remote CC0 model/component cannot load, the affected prop/stock is omitted rather than replaced with a visible procedural stand-in or left floating.
- Vinyl-record props remain omitted because prior candidate record/turntable assets were not all CC0. Pinewood's CC0-only third-party asset rule takes precedence over filling every merchandising category.

### Blood decals
- Gore Blood Gibs Meat Chunks — Reactorcore — https://opengameart.org/content/gore-blood-gibs-meat-chunks — CC0 / public domain.
- Audit/download mirror: `goshanskiy/last-light` pinned commit `b40e1a2e7f28182681e2d9622f36592165b5d0ef`; its `src/assets/CREDITS.md` identifies both decals below as derived from Reactorcore's CC0 pack.
- Vendored byte-for-byte into this repository:
  - `assets/decals/blood/decal_blood_01.png` — Git blob SHA `6cfc25f7f05363ef64a9a6acf280d595a7a7dee9` (exactly matches the audited source blob).
  - `assets/decals/blood/decal_blood_02.png` — Git blob SHA `dfa02a4790e53f11145a2475c92cafbde80d5b81` (exactly matches the audited source blob).
- Used as authored wall/floor stains around the Chapter 1 storefront concourse. Each plane is explicitly mounted to a known storefront-pillar face or to the Chapter 1 floor plane with only a millimetre-scale anti-z-fighting offset.
- There is **no procedural blood-decal fallback**. If either vendored PNG cannot load, that decal is skipped rather than replaced with generated circles/splats.

## CC0 music

### Abandoned mall music — Furniture Shop
- Author: SkyleTheFrench
- Original source: https://opengameart.org/content/furniture-shop
- License: CC0 1.0
- Original source-file URL (provenance only; runtime copy is vendored locally): `https://opengameart.org/sites/default/files/furniture_shop_loop.ogg`
- Used as the looping retail/mall music bed. It is faded down as The Attendant approaches and intentionally warped at runtime with half-speed playback, delayed echo copies, and intermittent detune drift.

### Attendant proximity music — Insistent: background loop
- Author: yd
- Original source: https://opengameart.org/content/insistent-background-loop
- License: CC0 1.0
- Original source-file URL (provenance only; runtime copy is vendored locally): `https://lpc.opengameart.org/sites/default/files/Insistent.ogg`
- Used as the darker threat layer. It fades in progressively with The Attendant's navigation-distance proximity while the mall loop recedes.

## Opening cinematic v34: THE CALL

- **Visual models, signage, exterior/interior locations, keypad, vehicle, work phone:** original procedural Three.js geometry and CanvasTexture illustrations made for Pinewood. No third-party 3D models or texture downloads in this prelude; the existing local Three.js module supplies the renderer.
- **Renee Ward dialogue:** 11 new performances generated at the user's request with AI Voice Generator (Level 2 Labs / AI Doc Maker), using the Crisp voice style established for Renee. All eleven are mastered with FFmpeg and vendored as local OGG files under opening/audio/. The matching manifest contains exact text, duration, and SHA-256 per clip.
- **Voice source and rights:** user-generated voice outputs under the provider's terms (https://www.aidocmaker.com/terms-of-service). Provider attribution is retained consistently with Renee's existing voice production. Development-only source links are documented in opening/voice-sources-v34.json, never fetched at runtime.
- **Audio production:** scripts/vendor-opening-voices-v34.mjs; no runtime voice cloud calls or speech synthesis. Ambient music and SFX remain deferred pending cinematic review.

## Opening cinematic v34b user-supplied rain and radio treatment

- Original sound recordings: `car-rain.wav` and `outside-rain.wav`, supplied directly by the game owner on 2026-10-28 for use in this cinematic. No third-party stock source, licensing claim, or external browser URL.
- Locally vendored delivery assets: `opening/audio/car-rain.ogg` (SHA-256 `9f074f1f437633d1301d79543529a831bf4178d03e257080d997864f579d3ee6`) and `opening/audio/outside-rain.ogg` (SHA-256 `102d1291f41c41ec98699ab1caf35e30b5ddd8bd6b88ece70bc8aec29ce1e314`). Both were normalized toward -26 LUFS, true-peak-limited, loop seam-crossfaded, encoded at 32 kbps Opus in OGG, and served from the repository root only.
- Playback: car loop while seated, outside loop from exiting the vehicle to the service entrance, fade to silence after entry. Programmatic crossfades and voice-aware ducking keep Renee intelligible; pausing/skipping releases both sound streams.
- Renee's eleven opening recordings reuse the same extreme v29 handheld-radio mastering as the live game (`scripts/reprocess-renee-walkie-v28.mjs`): band pass 650–2150 Hz, 12:1 compression, 9-bit grit, filtered pink-noise bed, beginning/end squelch, and -22.5 integrated LUFS target. The source rerecording is *not* required during playback; each clip remains local.


## The Call v75 — Scailman Low-Poly Sedan (CC BY 4.0)

- **Creator:** scailman. Original [Low-Poly Sedan car](https://sketchfab.com/3d-models/low-poly-sedan-car-aeb2699532b4402e8b75ec8888b800b9) © scailman, licensed [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Credit and license link required for redistribution, including this game.
- **Runtime:** exact user-supplied converted GLB: `opening/assets/v75/low-poly_sedan_car.glb` (422,016 bytes; SHA-256 `224db7dfd80b36dccf868f8bc71e221a284df6b8e7dca9986843c382c7722b7e`). The original Sketchfab metadata is preserved in the GLB. The file has 44 meshes, separate articulated FL/FR/RL/RR door groups, separate steering wheel, interior panels, and no external images or textures.
- **Modifications for the game:** unit normalization to a 1.86 m body width, rotation toward the mall, muted nighttime body color/glass transparency, clock mounted onto its original dashboard, and driver-side door hinge animation.
- The v42 Grab3D hatchback documented below is historical and is no longer referenced by the opening cinematic runtime.

## The Call v42: full, enclosed CC0 hatchback and weathered mall exterior

- **Complete 1990s Hatchback**: Grab3D, CC0-1.0, https://grab3d.com/models/vehicles/1990s-hatchback/ . Original vendored full-car GLB: `opening/assets/v42/1990s-hatchback.glb`. Actual source roof, front/rear seats, steering wheel, transparent window glass and exterior. Exact SHA-256 and source URL: `opening/assets/v42/manifest.json`. Browser renders this single model and no hand-authored car or phone mount.
- **Asphalt 02**: Poly Haven CC0, https://polyhaven.com/a/asphalt_02. 1K color/normal/roughness `opening/assets/v37/asphalt_*.jpg`.
- **Cracked Concrete Wall**: Poly Haven CC0, https://polyhaven.com/a/cracked_concrete_wall. `opening/assets/v37/wall_*.jpg`.
- **Rusty Metal**: Poly Haven CC0, https://polyhaven.com/a/rusty_metal. `opening/assets/v37/rust_*.jpg`.
- **Fog, lamp halos, wet ground**: original authored Three.js scene lighting, no bundled third-party lamp mesh.

**Retired from runtime and repository:** The prior open 1990s car interior, truck cabin interior, and separately mounted phone files were deliberately deleted in v42. Their prior review iterations are historical and should not be reintroduced without owner approval.

## The Call v48 — OpenGameArt Playerhands forearm and hand (CC0)

- Original creator: **sandsound**, OpenGameArt.org, `Playerhands`, 2013; source https://opengameart.org/content/playerhands. The author explicitly confirmed conversion to CC0 in the page comments on May 28, 2015.
- Original ZIP: https://opengameart.org/sites/default/files/hand.zip (original rigged `hand_rig.blend`, other .blend and MD5 model/animation, `hands.png`).
- License: **CC0 1.0 (public domain dedication)**, independent of the previously considered Innerscene model.
- Export: Blender from original `hand_rig.blend` to a locally committed `opening/assets/v48/playerhands-forearm.glb` containing **the continuous source forearm and hand with weighted joints**, not an isolated palm model. The original bone names include `ArmUp`, `ArmDown`, `Hand`, `ThumbA`, `ThumbB`, `ThumbTip`.
- Local runtime: reads only `opening/assets/v48/manifest.json` and `opening/assets/v48/playerhands-forearm.glb`; no OpenGameArt URL is requested in the game.
- Conversion/reproducibility: `scripts/vendor-playerhands-v48.mjs`, `scripts/export-playerhands-v48.py` and `.github/workflows/vendor-playerhands-v48.yml`. SHA-256 of both upstream archive and committed GLB pinned in manifest.
- Purpose: first-person phone-holding hand and joint-driven check-in tap in the preview-only opening cinematic. No use of procedural capsule hands or the discarded v47 hand-only asset.

## The Call v54 — MakeHuman/Innerscene continuous right forearm and five fingers (CC0)

- Original source: [Innerscene Male base mesh — 3D Person, Rigged A-pose](https://www.innerscene.com/tools/library/3d-parts/male-base-mesh-3d-person-rigged-a-pose-380e6d89), adapted from the [MakeHuman Community](https://www.makehumancommunity.org/) CC0 assets. Innerscene explicitly dedicates this 163-bone, 109k-triangle anatomical base mesh to **CC0 1.0**; the asset page confirms unrestricted reuse and modification, including commercially.
- Exact source binary: \`male-base-mesh-base_male.glb\`, 4,498,248 bytes, SHA-256 \`86c7cdfa989924b45e2e5110c131a4a4e6251ceb4e71246be68e468f3a32ca86\`. Original downloadable URL and pinned SHA appear in \`scripts/vendor-call-right-forearm-v54.mjs\`.
- Offline extraction: \`scripts/vendor-call-right-forearm-v54.mjs\` crops only weighted triangles associated with the source **right lower forearm, wrist, metacarpals, and five finger chains** while retaining the source original bind transforms and 163-bone rig. This is not the old Innerscene hand-only mesh; the connected forearm surface is real weighted anatomy.
- Local runtime artifact: \`opening/assets/v54/makehuman-right-forearm.glb\`, with SHA-256/triangle/vertex counts recorded in \`opening/assets/v54/manifest.json\` and validated by \`scripts/audit-call-right-forearm-v54.mjs\`.
- Runtime never requests a URL from Innerscene or MakeHuman. Old v48 sandsound forearm retained only for historical regression and rollback; the review intro uses v54 only.

## Opening v63 imported exterior landscape models (review-only)

- **Weathering steel planter** — Innerscene Corp original 3D asset, CC0 1.0:
  https://www.innerscene.com/tools/library/3d-parts/weathering-steel-planter-1a0662ed ; locally vendored as
  `opening/assets/v63/weathering-steel-planter.glb`, SHA-256
  `10e21b1334a3277ac6d0df1a14045370c68ce487a46ddd921c0dff316261415f`.
- **Rounded landscape shrub** — Innerscene Corp original 3D asset, CC0 1.0:
  https://www.innerscene.com/tools/library/3d-parts/rounded-landscape-shrub-71bcc316 ; locally vendored as
  `opening/assets/v63/rounded-landscape-shrub.glb`, SHA-256
  `bb5605f4367e53f4a11c007c5a46ae92e08c6a6f7a277d23d33e840f354ecef2`.
- The glTF assets themselves declare Innerscene Corp authorship and CC0
  dedication. All visible landscaping in v63 is cloned from these models.
  Runtime requests are restricted to local `opening/assets/v63/` files.

## The Call v65 — boarded public mall entrance (review-only)

- **Weathered Planks** — Poly Haven, CC0 1.0 ([asset](https://polyhaven.com/a/weathered_planks), [license](https://polyhaven.com/license)).
- Vendored diffuse texture: `opening/assets/v65/weathered_planks_diff_1k.jpg`, 599,581 bytes, SHA-256 `01c9a372cfd7a7bf471b59c2458ed3ccecc93448aebf7ba0cc5b3b5b6ed24349`.
- Used only for the boarded closed main public entrance in the v65 cinematic review. The tall facade, concrete entry surround and period-inspired Pinewood Mall sign are code-native. No remote runtime asset request. See `opening/assets/v65/SOURCES.md`.

## Pinewood standalone Builder CC0 model library (2026-11-05)

The separately hosted Builder includes 482 locally copied self-contained GLB models. All are under CC0-1.0. The per-file assets/vendor/builder/catalog-v1.json manifest records original upstream URLs, author/pack information, exact SHA-256 and byte length for each binary; URLs are documentation only and never fetched by browser runtime.

- Kenney CC0 model packs: https://kenney.nl (license https://creativecommons.org/publicdomain/zero/1.0/); self-contained mirror pinned to https://github.com/Hidencod/tge-assets/commit/ea2f2aa1ca8da0898330c97df8a5489976b051d0.
- 3DAssets.dev individually CC0 public-domain models: https://3dassets.dev/assets and linked pack/model pages; pinned, locally downloaded from versioned immutable GLBs. This collection includes a silted ornamental fountain and seasonal retail decorations.
- These assets do not supersede the campaign runtime v69 licensing, nor any banned Cassette Castle shelf fixture.

## V84 cinematic/front parking-lot dressing (2026-11-09)

The original four crooked/fallen Kenney pine models were removed from the staged exterior in v85. They did not read as dead enough. Their replacements are unmodified CC0 source models, now downloaded and pinned **inside this repository**, not authored by this project:

- `cc0-dead-tree-gothic` (2 instances): original gnarled, leafless dead tree, original source: https://3dassets.dev/assets/vampire-crypt-and-gothic-cathedral-dead-tree-0c7883bc ; immutable upstream GLB https://cdn.3dassets.dev/assets/23051/v1/model.glb ; SHA-256 `41d6b432268e7bc44a1c2ebfcf06de1340a1f20577ca1ac258c0f7c7179ac618`; local `opening/assets/v85/dead-tree-gothic.glb`; CC0-1.0.
- `cc0-dead-tree-survival` (2 instances): original bare, forked dead tree, original source: https://3dassets.dev/assets/wipe-day-survival-island-dead-tree-c66812b4 ; immutable upstream GLB https://cdn.3dassets.dev/assets/27431/v1/model.glb ; SHA-256 `26c0b53ba23f740e1e6d2a40582783767ea9e1fb638f3801f8d9d935cee54e8b`; local `opening/assets/v85/dead-tree-survival.glb`; CC0-1.0.
- `kenney-furniture-kit-trashcan` (4 instances): original unaltered Kenney CC0 trash cans, as pinned in `assets/vendor/builder/catalog-v1.json`.

The new trees are **third-party source models** with provenance in `opening/assets/v85/manifest.json` (CC0 Universal: https://creativecommons.org/publicdomain/zero/1.0/). No foliage was procedurally stripped, no material was generated, and no prop models were invented. The only newly authored visual geometry remains the stall-side, closed-rear, lane, stop, and crossing painted marks in `opening/parking-markings-v84.js`. Every parking entrance remains unpainted. No third-party URL is a browser runtime fetch target. The original sedan, façade, and eight weathered planter models remain unchanged.

## Builder v87: room finishes and period-correct technology (2026-11-09)

All of the following are **bundled repository-local** files. Provenance, exact SHA-256 and byte lengths are in `assets/vendor/builder/finishes/manifest-v87.json` and `assets/vendor/builder/era-catalog-v87.json`. No browser downloads assets from their upstream hosts.

**Room finishes:** Six 1K color/albedo images from [Poly Haven](https://polyhaven.com) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): `concrete_wall_003`, `concrete_wall_004`, `worn_tile_floor`, `interior_tiles`, `dirty_tiles`, `concrete_floor`. They are stored under `assets/vendor/builder/finishes/`. The original Terrazo, tile, dirty carpet, concrete and aged-ceiling textures retain their previously recorded sources.

**Period-accurate CRT:** `retro-crt-pc-1990s.glb` is an existing sourced model, **not authored by Pinewood**, under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). **Original author: MadeByYeshe (CrazyDrPants)**, original model/source: https://crazydrpants.itch.io/retro-crt-computer ; **adapted/GLB remix by TTT (tt-toe)**, https://github.com/tt-toe/bevy_tui_texture/blob/main/examples/assets/models/retro_crt.glb . The source and authors are credited here to satisfy attribution. The file is vendored at `assets/vendor/builder/models/era-v87/retro-crt-pc-1990s.glb` with SHA-256 `b934a33047b3cccf476b89f84ab19fb51a40ffbe0ece8ea95e442340befaaf78`. No modifications beyond model scaling at runtime. It replaces the visibly modern, flat LCD in the new Builder catalog; old saved IDs remain supported but render the period CRT.

**Additional original CC0 props:** `old-pc-compact-tower`, `old-pc-tower`, `tile-rubble-pile`, `charred-rubble-pile`, `spilled-trash-can`, `refuse-bags`, and `period-magazines`, sourced as unchanged, versioned GLBs from [3DAssets.dev](https://3dassets.dev/assets), all [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Their individual licensed source pages, immutable versioned download URLs, model sizes, and hashes are all recorded in `assets/vendor/builder/era-catalog-v87.json`.

These are Builder-only additions. Protected story/shell geometry and original story-campaign runtime assets remain unchanged.


## Builder v91: 50 locally pinned Poly Haven CC0 material photographs

All **50** Builder v91 1K JPEG albedo source photographs are published by [Poly Haven](https://polyhaven.com/textures) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Each individual texture's **official asset page, official 1K download URL, exact original file byte length, and SHA-256** are recorded in [assets/vendor/builder/materials-v91/manifest-v91.json](assets/vendor/builder/materials-v91/manifest-v91.json). All 50 files live locally in `assets/vendor/builder/materials-v91/`. Their new Builder surface and prop mappings are recorded in `builder/material-options-v91.mjs`; no runtime network requests go to Poly Haven.

The set adds **20 wall**, **13 floor**, and **8 ceiling** room-finish options, with shared materials deliberately available on more than one type of surface. It also contains **18 material-role mappings** (including warm and dark wood, furniture veneer, steel hardware, fabric, painted metal, brick/concrete, and stone) for material-by-material enhancement of source color-only CC0 GLBs. Some photographs serve both room finishes and props. The model GLBs are never altered; their original per-part material names, original colors, embedded image maps, and authorship remain intact. Browser-only UV projection and cloned shader materials apply to the Builder view; the game campaign and saved placement schema are unchanged.


## Builder v93: original cardboard boxes and input-device source restoration (2026-11-10)

The two existing Kenney CC0 original box meshes are saved with their correct source model IDs, but the original glTF mistakenly names both paper surfaces **`wood` and `woodDark`**, so v91's automated enhancer coated the boxes with conspicuous timber grain and v92 did not catch them as furniture panels. The fix recognizes both `Cardboardboxopen` and `Cardboardboxclosed` explicitly. Two real ambientCG CC0 original **1K JPG albedo** maps, [Cardboard 001](https://ambientcg.com/view?id=Cardboard001) (worn/broken paper) and [Cardboard 002](https://ambientcg.com/view?id=Cardboard002) (smooth brown paper), were downloaded from official 1K-JPG archives, extracted without editing the originals, and locally pinned under `assets/vendor/builder/materials-v93/`. The manifest records the per-file SHA-256, byte length, zip download SHA-256, original source URLs, archive member and CC0 license. No browser/network remote asset loading is permitted.

Open boxes use worn cardboard and closed boxes use clean cardboard. Both preserve original distinct outer/inner material groups, flaps, proportions, saved IDs and original binary meshes. Broad-panel UV projection covers each source panel with <1 repeat and uses intentionally matte, nonmetallic paper shading, not wood. The Builder's original source CRT PC maintains **all twenty** embedded images, including separate `Ucupaint_Keyboard_Creme` and `Mouse_Cream` texture maps. The standalone Kenney keyboard/mouse source GLBs themselves always had no image maps: the keyboard has two plain colored source materials (`metalDark` and `metalMedium`), and mouse one (`metalDark`). `builder/source-peripherals-v93.mjs` now gives placed/previewed standalone peripherals isolated clones of the EXACT original geometry and material colors, bypassing all artificial texturing, so no enhancements from shared material caches can leak in. The distinct original detailed CRT bundle is not replaced with those simple standalone models. All copyright/license/source hash metadata are preserved and this remains Builder-only.
\n\n## Pinewood Builder v97: Surface Decals & Grime

The 36 published **floor/wall transparent PNG overlays** under `assets/vendor/builder/decals-v97/` are generated offline from seven original **ambientCG** 1K image textures, licensed **CC0 1.0 Universal**. Sources: `SurfaceImperfections004`, `SurfaceImperfections005`, `SurfaceImperfections006`, `Smear005`, `Fingerprints001`, `Fingerprints002`, `Scratches005`. Author/collector ambientCG. Each official source URL is `https://ambientcg.com/view?id=<SOURCE_ID>` and each official JPEG ZIP download is `https://ambientcg.com/get?file=<SOURCE_ID>_1K-JPG.zip`. The archive member and its original SHA-256, archive SHA-256 and bytes, local 640px RGBA PNG SHA-256 and bytes are **recorded individually** in `assets/vendor/builder/decals-v97/manifest-v97.json`. License: https://creativecommons.org/publicdomain/zero/1.0/ . The development-only derivation script is `tools/vendor-builder-decals-v97.py`; no website is called by the browser or game.
\n\n## Contractor vestibule Quaternius CC0 models and original Pinewood wall/cobwebs (v98)

Source author: **Quaternius**, CC0 1.0 public domain. The independently archived Quaternius Zombie Apocalypse Kit (March 2024) glTF files used for nine real 3D assets (original pallet, broken pallet, orange traffic cones, plastic and metal work barriers, spare pipe bundle, loose cinder block and steel barrel) came from https://github.com/agentkaerf/FreeModels/tree/main/Zombie%20Apocalypse%20Kit%20-%20March%202024/Environment/glTF . Original Quaternius CC0 policy: https://quaternius.com/faq.html . Each original glTF download path/hash/byte count and converted locally pinned self-contained .glb SHA-256/bytes appear in `assets/vendor/builder/vestibule-v98/manifest-v98.json`.

Ten additional contractor assets, including the period-proportioned compact forklift and manual pallet jack, were **originally authored specifically for The Attendant Pinewood Builder** using primitive-based solid 3D geometry (trimesh) and require no third-party model license. Twenty-eight retro wall notices, whiteboards, bulletin boards, calendars and fictitious Pinewood advertisements plus eight translucent corner/ceiling cobweb graphics were also **originally designed and rendered** for the Builder. No third-party graphic artwork, external textures, or external browser runtime requests were used. All local models and graphics were created and hash-pinned by the development-only script `tools/vendor-vestibule-v98.py`, with source and output IDs, SHA-256, category, dimensions and license in the manifest. These decorations are independent of the 36 ambientCG CC0 grime decals already licensed in v97.

## Builder v99: source-backed replacements for ten contractor GLBs (2026-11-11)

All ten v98 generated contractor 3D models have been replaced, retaining their catalog IDs and file paths, with independently published CC0 1.0 source models. All 19 physical contractor models are now third-party sourced. The 36 originally designed wall/cobweb graphics and 36 separately licensed grime overlays remain unchanged.

**Six original Innerscene Free Parts Library GLBs** (source author: Innerscene):
- https://www.innerscene.com/tools/library/3d-parts/electric-counterbalance-forklift-7acc0547
- https://www.innerscene.com/tools/library/3d-parts/manual-pallet-jack-5ff28a4a
- https://www.innerscene.com/tools/library/3d-parts/step-fold-step-ladder-acbe7baf
- https://www.innerscene.com/tools/library/3d-parts/rolling-tool-chest-c23c4e4c
- https://www.innerscene.com/tools/library/3d-parts/cord-reel-utility-organizer-258e2bfe
- https://www.innerscene.com/tools/library/3d-parts/work-stand-portable-work-light-1befa4ba

**Four Poly Haven CC0 glTF sources** converted to GLB without building new mesh geometry:
- Metal Toolbox, Mateusz Sadek: https://polyhaven.com/a/metal_toolbox
- Industrial Storage Cart, Jule Bielitz: https://polyhaven.com/a/industrial_storage_cart
- Plastic Broom, L: https://polyhaven.com/a/plastic_broom
- Modular Electric Cables, Kuutti Siitonen: https://polyhaven.com/a/modular_electric_cables

The electrical conduit entry selects the original long, medium and short straight cable meshes from the Poly Haven modular kit, without creating new mesh shapes. The actual portable work light is a floor stand, not a full-height tripod; the storage cart has a lower cabinet. The new catalog labels reflect these source models. Innerscene identifies its own original models and CC0 licensing but does not document whether they were modeled by a human or with AI; Poly Haven explicitly describes human creation.

**License:** CC0 1.0, https://creativecommons.org/publicdomain/zero/1.0/ . All exact source download URLs, per-source-file checksums and final self-contained GLB SHA-256 checksums, original authors, image/material count and source publisher are pinned in assets/vendor/builder/vestibule-v98/manifest-v98.json.

The ten model files are local, with source geometry/materials preserved. The original IDs, Builder save schema, 41 rooms, default Snap OFF / Allow overlap ON, original Quaternius models, wall/ceiling graphics, playable campaign and cinematic remain unchanged. No remote browser asset requests. The prior v98 original-geometry entries described in the historical licensing section are superseded.

## Builder v100: textured source boards and worn, peeling posters (2026-11-11)

The independent 3D whiteboard and wall-mounted cork board were **downloaded from published third-party assets**, not modeled in this project. Their exact original GLB binary bytes, 2K PBR image maps and mesh anatomy are retained, with a modest Builder-only color/roughness patina that keeps every source map intact. Additional surface handling marks come from the project's already pinned real ambientCG CC0 photographs under `assets/vendor/builder/decals-v97/grime-wall-smears.png` (Fingerprints001) and `wall-dust-bloom.png` (SurfaceImperfections004), softly mapped onto both board faces without altering source geometry or PBR texture coordinates.

- [Grab3D Whiteboard](https://grab3d.com/models/furniture/whiteboard/): CC0, 13,236 triangles, actual flip-panel wheeled presentation board with charts, drawn scribbles, eraser and markers, measured 1.38 × 0.56 × 1.74 metres. Original file: https://grab3d.com/dl/whiteboard/whiteboard.glb
- [Grab3D Cork Board](https://grab3d.com/models/furniture/cork-board/): CC0, 5,810 triangles, 0.90 × 0.06 × 0.60 m wall board, with a cork surface, pinned notes, curled paper, photo and push pins. Original file: https://grab3d.com/dl/cork-board/cork-board.glb
- **Material-source creation disclosure:** Grab3D's own downloadable LICENSE.txt states its source asset geometry/textures were generated using Blender scripts written with AI coding assistance, not directly AI-rendered images/meshes. These are **independent existing third-party assets**, but do not describe them as individually hand-modeled.
- [GGBotNet Torn Posters Texture](https://opengameart.org/content/torn-posters-texture), CC0 by GGBotNet (2019), original https://opengameart.org/sites/default/files/torn-posters-1.1.png. Six local, transparent paper variants derive from this existing third-party source image through cropping, faded tint, ragged alpha masks and baked fold shading. The Builder adds small outward curvature to the decal plane for genuinely lifted and hanging corners. The six images are **processed variants of one source artwork**, not six separately purchased or hand-modeled 3D poster props.

All new model/image paths, source URLs, license, creator details, original bytes and SHA-256 plus per-variant local SHA-256 appear in `assets/vendor/builder/wall-decay-v100/manifest-v100.json`. CC0 licensing: https://creativecommons.org/publicdomain/zero/1.0/ . Original 3D source models are unchanged, and the wall/poster treatment operates only in the standalone Builder. No third-party runtime requests.

New standalone catalog categories: **Abandoned Office Boards** (2 models) and **Peeling Posters & Paper** (6 wall stamps). Combined Builder catalog grows from 602 to 610 entries. The preexisting 602 entries, 41-room physical shell, 36 CC0 grime overlays, 36 Pinewood wall/ceiling graphics, save schema, existing placements, and Snap OFF / Allow overlap ON preferences remain intact. The wheeled whiteboard is floor-standing; do not describe it as a wall-mounted whiteboard.

## Builder v101: physical lighting, richer dirt, wall calendars and realistic desk plants (2026-11-11)

**Source provenance:** Three **independently authored/hosted** PBR plant GLBs are downloaded as exact third-party CC0 originals from the Innerscene Free Parts Library (two originally by Poly Haven's photographed/scanned models), never remodeled. Their exact original downloads, authors, source image counts, source SHA-256 and local GLB SHA-256 are in `assets/vendor/builder/mood-v101/manifest-v101.json`.

- **Potted Zebra Haworthia**, original by James Ray Cock (Poly Haven Potted Plant 04), redistributed by Innerscene under CC0: https://www.innerscene.com/tools/library/3d-parts/potted-zebra-haworthia-4acc845e ; original https://polyhaven.com/a/potted_plant_04 .
- **Terracotta Heartleaf**, original by Rico Cilliers (Poly Haven Potted Plant 02), redistributed by Innerscene under CC0: https://www.innerscene.com/tools/library/3d-parts/potted-plant-in-a-terracotta-pot-fd420e6b ; original https://polyhaven.com/a/potted_plant_02 .
- **Ceramic Desk Snake Plant**, original Innerscene CC0: https://www.innerscene.com/tools/library/3d-parts/sword-plant-plant-accessory-8a944229 .
- **Neglected Browning Haworthia** is a **non-destructive variation of the original sourced haworthia**, not a fourth independently found model. It preserves the source geometry, UVs and image maps and darkens/desaturates upper foliage materials to suggest neglect without replacing source mesh. Not claimed to be an actually photographed dead plant. All four are locally served and placeable on desks or shelves; desktop support behavior unchanged.

**Calendar provenance:** Four **realistic calendar image-based wall props**, two larger business/scheduling planners and two smaller personal wall calendars, were generated by recompositing two properly licensed **public-domain/CC0 photographs of actual existing wall calendars**. They are explicitly **photo-derived 2D wall cards, not falsely presented as four independent 3D source models**. A lightly curled, real-scale lit plane simulates worn paper, reusing existing wall attachment, opacity, transform and save support. The page grids and business header were redated to **1997**, to match the canonical November 14, 1997 Last Shift without claiming these newly composited print designs were actually published in 1997. Sunday-first weekday calculations are validated against the actual 1997 calendar.

- Claudio Elias's `WallCalendar.jpg` photo, Wikimedia Commons public domain (PD-self): https://commons.wikimedia.org/wiki/File:WallCalendar.jpg .
- Amitbalani's `Manual scrollable wooden wall calendar.jpg` photo, Wikimedia Commons CC0 1.0: https://commons.wikimedia.org/wiki/File:Manual_scrollable_wooden_wall_calendar.jpg .
- Exact source downloads, final image file SHA-256 and CC0/PD provenance pinned in the v101 manifest. **No remote runtime fetches.**

**Lighting fix:** `builder/decals-v97.js` now renders paper/poster/wall-art stamps with non-emissive, rough `MeshStandardMaterial`, not an always-bright unlit `MeshBasicMaterial`, so dark rooms no longer have self-illuminated posters. Existing source 2D textures, tear alpha and placement saved schema retained.

**Grime visibility:** Original 36 ambientCG CC0 dirt surfaces were authored with alpha masks too faint for the dark vestibule. `builder/decal-visibility-v101.mjs` now makes an in-memory `CanvasTexture` from each exact original local CC0 PNG, nonlinearly expands only existing nonzero alpha and tones pigment darker. No fake new imagery, no remote loads, no changes to pinned PNG bytes or manifest. New opacity slider behavior still multiplies the stronger source stamp, from 0.08 to 1, and saves in unchanged v1 drafts. Dark source-only material cannot glow.

**Selection:** Clicking genuinely empty canvas space with a selected object now detaches the transform gizmo and clears the inspector; clicking another prop selects it. Transform gizmo interactions, material editing, placement and camera movement are not intercepted.

Scope is **Builder-only**. No plot/game/cinematic asset changes, no banned furniture, all 41 rooms, Snap OFF / Allow Overlap ON, previous decal models, source vendor pins, v1 save imports and all existing ID mappings retained. Target catalog after asset vendoring: **618 entries** (610 before, +4 plants including withering variation, +4 calendars). Never claim live until the source binaries land, targeted tests pass, and GitHub Pages deployment succeeds.

## Builder v105: heavy CC0 decay, physical litter, independent poster artwork, and corrected planner

**No new external dependencies at runtime.** The Builder locally hosts every source photograph and converted GLB in `assets/vendor/builder/decay-v105/`, with exact SHA-256 and original/derived file sizes in `manifest-v105.json`. These additions are Builder authoring props, not automatically added to the playable chapters.

**Two independently sourced CC0 PBR 3D trash models, preserving source geometry/UVs/maps:**

- [Poly Haven Trashbag](https://polyhaven.com/a/trashbag), creator Benny Weimer, CC0 1.0. Original 1K glTF components and publisher MD5 source checks are recorded in `manifest-v105.json`; packed into `models/trashbag.glb` without creating replacement 3D meshes.
- [Poly Haven Plastic Bottle Gallon](https://polyhaven.com/a/plastic_bottle_gallon), creator Rahul Chaudhary, CC0 1.0. Original PBR mesh and images are packed into `models/plastic_bottle_gallon.glb`; the exact component URLs, publisher MD5 values, local component SHA-256s and GLB SHA-256 are pinned.

**Heavy photographic dirt/grime sources:**

- [ambientCG Ground111](https://ambientcg.com/view?id=Ground111), [Ground103](https://ambientcg.com/view?id=Ground103), and [Ground090](https://ambientcg.com/view?id=Ground090), CC0 1.0. New exact source-photograph albedo scans were extracted from each official 1K archive. Dark irregular-alpha overlays, cropped/scaled from the source pixels, become prominent floor grit/rubble/dust. The ZIP SHA-256 and extracted source image SHA-256 are recorded.
- Four more forceful shoe/furniture scuffs and wall dirt patterns are derived from the already archived ambientCG CC0 photographs in `assets/vendor/builder/decals-v97/`. Their original source images and unchanged v97 files retain their original pins; only the new v105 processed PNGs carry strengthened contrast/opacity and appropriately feathered edges.

**Ten different peeling posters, not ten crops of one image:** `manifest-v105.json` records the individually vetted source name, original license, author, description page or local original source path, full original source pixel signature, source SHA-256 and final source-backed aged/peeling PNG checksum. New external public-domain/CC0 artwork is used only where the original source can actually be downloaded and its right-to-use terms inspected; if the public source API is unavailable, distinct **original-Pinewood** advertising/notices previously published locally in `vestibule-v98/images/` are an explicitly attributed fallback. The ten original image pixel signatures and hashes **must all differ**; equal redirect placeholders are rejected. The poster image and their labels are original-artwork-based composites, not independent 3D poster models.

**1997 facilities annual planner:** The earlier commercial wall-card blended the Claudio Elias public-domain photo of a calendar as a texture substrate. That photograph contained a different printed year, visible beneath the 1997 overlay. The corrected version creates fresh paper fibers from a neutral color sampled from the PD photograph and constructs **1997-only grid/text**. It incorporates no actual source photo pixels, so old printed dates cannot show through. The derived planner image SHA-256 and bytes have been repinned in `mood-v101/manifest-v101.json`. Other period-correct calendars and source rights are unchanged.

**Bulletin board discoverability:** The existing genuine Grab3D CC0 cork board (`wall-decay-v100/models/aged-cork-bulletin-board.glb`) is still the **exact original independently downloaded GLB** with unchanged source SHA-256. Its category is now **Bulletin Boards & Noticeboards**, and its catalog label begins **BULLETIN BOARD**, with a more useful displayed scale and its existing wall-mount handling. It has not been replaced by a fabricated mesh.


## V160–V162 licensed department-store service furniture
- Kenney Furniture Kit CC0 1.0, previously vendored pinned RetroDECK/RetroQUEST `dfa19a5602a31f64bd890d15279a61f43b127328`, `assets/kenney_furniture-kit/Models/GLTF format/desk.glb`, local `assets/vendor/runtime/47206cda3d12810c/desk.glb`, SHA-256 `0164fe828f028b321730fb8c74502e353583f751be74da1682d42fff7d3c5a42`.
- Kenney Mini Arcade CC0 1.0, same pinned mirror, `assets/kenney_mini-arcade/Models/GLB format/cash-register.glb`, local `assets/vendor/runtime/6aeac44b7c9c0f17/cash-register.glb`, SHA-256 `51d57ddbc623921a54782c40add49664072b192d66b0fa7c16f18f0fb0185c8f`. Existing pinned local colormap dependency retained. Both reused, not new downloads.

## V163 original galleries
Reuses existing locally vendored CC0-1.0 Retro Arcade and Mall 1989 catalog models: [Mall Bench](https://3dassets.dev/assets/retro-arcade-and-mall-1989-mall-bench-1c2eb350), SHA-256 `633f077a40467d64d0bd7928f45392148edfa0f72c32f07293a8ef4e9749f0f6`; [Mall Bin](https://3dassets.dev/assets/retro-arcade-and-mall-1989-mall-bin-816b3425), SHA-256 `37227067b795e103d67ccac530b22310eaef413c45415bb0c2f392f5ebbb5ef3`. Exact pinned local paths and provenance are in `assets/vendor/builder/catalog-v1.json`. Directory and wayfinding artwork is original Pinewood canvas print; no off-origin runtime fetch.

V163 seating station planters reuse existing Innerscene Corp CC0-1.0 assets under `opening/assets/v63/`: `weathering-steel-planter.glb` (SHA-256 `10e21b1334a3277ac6d0df1a14045370c68ce487a46ddd921c0dff316261415f`) and `rounded-landscape-shrub.glb` (SHA-256 `bb5605f4367e53f4a11c007c5a46ae92e08c6a6f7a277d23d33e840f354ecef2`). Existing manifest records source and license. No new remote runtime dependency.

## V202 opening caption font and revised radio clips

VCR OSD Mono by Riciery Leal: the same local font used in the owner's Dead Channel project, copied from `public/fonts/VCR_OSD_MONO_1.001.ttf` to `opening/fonts/VCR_OSD_MONO_1.001.ttf`; original source https://www.dafont.com/vcr-osd-mono.font (100% Free; Dead Channel records author confirmation of commercial use). Git blob `dcca687a434d5c7b6a3027e65e0b7d8728b25c71`. Used locally only. Two revised Renee Ward recordings use the existing AI Voice Generator Crisp profile, with the existing V29 radio treatment and duration/hash records in `opening/audio/manifest.json`. Development-only provenance in `opening/audio/voice-sources-v202.json`. No cloud audio or fonts at runtime.

## V241 current loading artwork
- `assets/ui/loading-v241/pinewood-front.jpg`: fresh 1280x720 JPEG from the current published opening exterior renderer at frontElevation, using shared architecture review, no inspection fill, no review chrome. Capture-only omission of obsolete V84 props rooted in planters; actual scene and existing models otherwise unchanged. Source runtime commit `e9178ec0ef2d46242bcd9dcdfa3c1152d8bbf69e`; exact capture and hash in adjacent `capture.json`. All underlying game assets retain existing license records. No external runtime asset.

V241 final corrected capture: run #49609844095, artifact 16913967642, omitted obsolete planter prop `bare-back`; JPEG SHA-256 `a105e0c1534fe5593e76ca3b768c86329e5df709c7ab9c942b4c42c92e96145c`.
