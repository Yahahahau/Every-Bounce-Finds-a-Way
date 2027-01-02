# Every Bounce Finds a Way

A floating ball, a zigzag maze, and a slingshot that slows time. Plain HTML, CSS and JavaScript: no build step, no dependencies.

**Play:** https://yahahahau.github.io/Every-Bounce-Finds-a-Way/

## How to play

Hold anywhere to aim (time slows down), pull back, let go. Short pulls go gently, long pulls go hard, and a tap brakes. Reach the door.

- 72 levels: chapter 1 has six zones, chapters 2, 3 and 4 have two each, plus an endless dive
- Chapter 2, "Riddle of the Keys": five kinds of puzzle door, stone dice, mirrors and light, floating moulds. No traps, no dying
- Chapter 3, "Behind the Smile": a town where everybody has to smile. Yellow walls are solid while **smiley** faces you, purple ones when it turns its back. Cameras, masks, laughter, a looking glass, a chase, a throat and a boss. What smiley says depends on the skin you wear
- Chapter 4, "Where There Is No Light": twelve levels in the dark. Blue lends a hand that carries a lantern, and the lantern swings from real forces. Aiming draws the light together into a beam. Shadows are cast by walls, blades and spikes; some of them are alive, and one of them is yours. The songs play slower and lower down there
- The endless dive: sixteen themes, and every third floor is an odd one: rooms of puzzling doors, a cell with a clock, two roads, or a hall where everything may be broken
- Coins, skins and trails
- **Blue**, a small pixel friend who helps when a trap keeps beating you
- **EyE**, who owns the last level of every zone in chapter 1 and sometimes turns up elsewhere. Do not leave the results screen open too long.
- **BLINK, STATIC and SPIT**, its minions. After Blue gives you his power, hit them hard to delete them; three in a row clears the screen.

The resolution of the picture, and of light and shadow in Chapter 4, can be set in Settings → Picture.

The EyE scenes flash and tear the picture. Turn that off in Settings → Picture, or use your system's reduced motion setting.

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk may block the music.

## Update it

GitHub Pages serves the `main` branch as it is. Push a change and the site follows within a minute or two.

## Files

| File | What it does |
| --- | --- |
| `game.js` | Main loop, drawing, menus, settings |
| `world.js` | Maze generation and the automatic level checker |
| `eye.js`, `crash.js`, `rot.js` | EyE, the console-style crashes, the decaying results screen |
| `imps.js`, `talk.js`, `drop.js` | EyE's five minions and how they get deleted, the conversation with Blue and its liquid bubble |
| `blue.js`, `coin.js`, `skins.js` | Blue, the 3D vector coin, skins and trails |
| `star.js` | The immortal core: ten seconds of breaking everything, its clock and Blue's card. Motion after pieces from uiverse-io/galaxy (MIT) by csemszepp, mobinkakei, yaroslavas2001, 0xnihilism and SelfMadeSystem |
| `dye.js` | The colour wheel in the shop (new colour 10 coins, recent colour 5) |
| `pix.js` | The picture behind a menu going dark and falling apart into big pixels, and coming back together |
| `scar.js` | Damaged places: EyE's own slime and broken traps where its processes live, sparks and glitches where shots hit |
| `kin.js` | The EyE skin, EyE's good half: a ball of square blocks that keeps every block square and the same size however it is stretched, the pictures it leaves behind, the glitch where it hits, and how EyE and its processes react to it |
| `rift.js` | Everything that is broken: the damaged window, traps with corrupted data, the picture around EyE's slime. Mixes sixteen kinds of picture damage at random angles; every wrong pixel is a copy from the same picture |
| `rip.js` | Page elements that arrive in square blocks, sixteen to one, with short circuits in between: `Rip.show([elements])` |
| `sight.js` | What the camera can see: every part of the maze asks here before it is drawn, and details fall away when they are too small |
| `w95.js` | A reusable kit of Windows 95 controls for any canvas: windows, title bars, menus, buttons, scroll bars, tabs, taskbar, Start menu. One file, no dependencies; `w95.html` shows every part |
| `win.js` | Error windows drawn pixel by pixel, and the copies a hung window leaves behind |
| `tale.js` | The two ending films, the shader, and the way they wait for a tap |
| `puzzle.js` | Part two: the doors and puzzle pieces, the twelve rooms, the hints |
| `smiley.js` | smiley as a reusable model: a real solid drawn as flat vector shapes, turned any way, no library. How to use it is written at the top of the file |
| `plan.js` | The level architect: write down what should happen in a level (or let it write that itself) and it lays out the way, the traps, the side rooms, the coins and the houses so that nothing overlaps, then measures everything again. How to use it is written at the top of the file |
| `townkit.js` | The town of Chapter 3 as a kit: houses, shops, trees, lamps, statues and hedges, each with a painted front and a wooden back. One call, `TownKit.draw`, puts any of them anywhere |
| `grin.js`, `grinview.js` | Part three: the rules, the twelve levels and the boss, and how the town looks from both sides |
| `lamp.js` | The lantern of Chapter 4: a small rope and rigid body simulation at 240 steps a second (chain, glass and brass, air drag, wind, walls), its golden six-sided drawing that turns with the chain, the lamp posts, Blue's hand, and the outline of nobody |
| `dark.js` | 2D light and shadow: visibility polygons from every lamp along the true rounded walls, crisp edges, beams, and one picture of darkness laid over the game. Its resolution can be set |
| `night.js` | Part four: the twelve levels, the creatures of shadow, mirrors, wind and the last hall |
| `says.js`, `reel.js` | Part three: everything that is said, in two languages and for each skin, and its seven films |
| `rig.js` | Blue as a reusable pixel-perfect puppet: poses, clips, looks. How to use it is written at the top of the file |
| `sheet.js` | The physics of a turning page: 289 points with weight, stiffness and air, held by one hand. `leaf.js` gives it its picture, light and shadow |
| `soundcare.js` | Listens whether the game can be heard. If the phone takes the sound away it wakes the audio engine or builds a new one, and the song goes on where it was. Also the sound card in the settings |
| `lip.js` | The wet top edge of the sheets: a row of points that pull on each other, so waves run, come back from the corners and cross |
| `odd.js` | The odd floors of the endless mode: puzzling doors (six tricks), the cell, two roads, the smash hall |
| `fresh.js` | Six traps of the endless mode: pendulum, watching eye, lightning, echo, glass, false coin |
| `breaks.js` | What every kind of trap does when it is broken: each comes apart in its own way |
| `hue.js` | Ground colours that change along an endless floor |
| `hold.js` | Keeps the system from answering a long press: no selection frame, magnifier, picture menu or dragged ghost, on the whole page. Text fields stay selectable |
| `cursor.js`, `cursor/` | The animated cursor, drawn by Nooby4 and read straight from an Adobe Animate texture atlas (`Animation.json`, `spritemap1.json`, `spritemap1.png`). `cursor/points.json` holds the exact point that clicks, for every pose |
| `silk.js` | Blue without pixels: the same poses drawn as smooth shapes and moved in every frame, with weight, overlap and squash and stretch. Switched on by turning the pixel filter off in the settings |
| `foley.js` | One-shot noises for the film; built from scratch here when `fight-sound.js` is not there |
| `vram.js` | The results screen after EyE: garbage in the picture memory, a lost palette, smeared and duplicated interface |
| `mosh.js` | Broken pictures: datamoshing (the old frame stays and is replaced block by block), stretched polygons, missing textures |
| `bounce.js`, `bouncesounds.js` | The voice of the ball: one recording split into tap, body and thud, mixed again for every hit by speed, angle, material and space |
| `hole.js` | Black holes: the lens that bends the picture, the tide on the ball, the spiral in and the rebirth |
| `music.js`, `songs.js`, `songs2.js` | Beat follower and mixer, and the two song lists (files in `music/` and `music2/`). A song whose file is missing is skipped |
| `book.js`, `bookdata.js`, `book.css`, `book/` | The handbook: page turning, its words in two languages, and films made from the scenes in `clips.js` |
| `studio0.js`, `studio.js`, `clips.js`, `mp4.js` | The cutting room: open the game with `#studio` at the end of the address. Every film of the handbook is a replay there, played by the running game. Ball, tail, colours, cursor, level and length can be exchanged, you can play a scene yourself, and the result is written out as an MP4. Nothing in it touches a player's save. `mp4.js` is mp4-muxer 5.2.2 by Vanilagy (MIT) |
| `tools/render_book.py` | Draws all films of the handbook anew: `python3 tools/render_book.py all`. Takes the file saved in the cutting room with `--edits` |
| `glitch.js`, `glitch-sound.js` | Glitch sound engine and its recording |
| `chapters.js`, `intro.js` | Chapter films and the opening |
| `tools/make_glitch.py` | Makes the glitch sound |

## Credits

Game, Blue and EyE by Nooby4. Rounded corners adapted from [cornerKit](https://github.com/bejarcode/cornerKit) (see `cornerkit-license.txt`). System font in the error windows: "MS Sans Serif" by lou, CC BY-SA 3.0 (see `winfont-license.txt`). 

Music: *Jazz Hop*, *Upbeat Jazz*, *Chill Lofi* and *Jazzy Lofi*, uploaded as no copyright music by Chill - Copyright Free Music. The covers were drawn for this game. *crystal settings* by alyzea, *shop* by nicopatty, *video game lobby* by nicopatty and dashie, *Wii Shop Channel* by Toasty and *Windows 95* by Che Mac and Ed Lake belong to their artists and are used with permission given to Nooby4. The handbook plays *bee.* by GroovyDominoes52. Its page-turn sound is by c_janine (Pixabay).
