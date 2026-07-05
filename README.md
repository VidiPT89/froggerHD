# 🐸 Frogger HD — Hop, Dodge, Make It Home

> A polished, animated remake of the 1981 arcade classic — five lanes of traffic, a river full of logs and diving turtles, and a countdown clock that never lets up.

**🎮 [Live Demo](https://vidipt89.github.io/froggerHD/)**

"Frogger" is a browser-based lane-crossing game built with vanilla HTML, CSS and JavaScript — no frameworks, no build step, no game engine. Guide the frog across five lanes of traffic, hitch a ride on logs and turtles to cross the river, and fill all five lily-pad homes before the clock runs out. Every level speeds the traffic and the river up a little more.

## 📦 What's Inside

- 🛣️ Five road lanes — cars, trucks and bikes, each with its own speed and direction — and five river lanes of logs and turtles
- 🐢 Diving turtles that cycle between surfaced, warning-flash and fully submerged, forcing you to time each hop
- 🪵 Logs of different lengths that carry the frog along as it rides them, with drowning if it drifts off the edge or the water underneath
- 🌺 Five lily-pad homes to fill per level — land off-target or on an already-claimed pad and it's game over for that life
- ⏱️ A per-life countdown timer with a colour-shifting bar and a warning tick under 5 seconds, plus a time bonus added to your score on every successful home landing
- 🎯 Three difficulty levels — Easy (5 lives), Normal (4 lives), Hard (3 lives) — each tuning traffic speed and the time limit
- ♾️ Endless level progression — fill every home and the next level begins faster, same lives and score
- 🏆 Best score tracked per difficulty, saved locally, with a "new record" callout and confetti burst on game over
- 🎉 Recurring extra lives as your score climbs, awarded again and again at increasing thresholds
- 🔊 Fully synthesized retro sound effects via the Web Audio API — hops, splashes, squashes, home chimes, time warnings, level fanfare — no audio files
- 🇵🇹 🇬🇧 One-click language toggle between European Portuguese and English, remembered between visits
- ⌨️ 📱 Full keyboard support (arrows/WASD) plus a touch-friendly on-screen D-pad with a dedicated pause button
- ⏸️ Pause/resume at any time, with a dimmed overlay and its own translated hint text
- 🎬 An animated intro splash on load that auto-dismisses into the game, crediting the developer
- 🌌 Animated ambient background rendered on a dedicated canvas, independent of the game screen
- 🖥️ Subtle CRT-style scanline overlay for an authentic arcade-cabinet feel

## 🛠️ Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

## 🏗️ Project Structure

```
froggerHD/
├── index.html      # Page structure, difficulty picker, game card, canvas, HUD, modal
├── style.css       # Theme, layout, CRT/scanline effects, responsive rules
├── script.js       # Board, lane/obstacle engine, hop movement, i18n, sound and rendering
├── LICENSE         # MIT License
└── README.md
```

## ⚙️ Game Mechanics

```
New Game (per difficulty):
  lives, time limit, traffic/river speed multiplier = difficulty preset
  five lily-pad homes empty, score = 0, level = 1

Each Hop:
  1. Queue a one-tile hop toward an empty tile; hops chain smoothly if you keep
     tapping a direction, and landing on an already-claimed lily pad is blocked
  2. Landing on a river lane checks for a log or surfaced turtle underneath —
     find one and you ride it; miss it, or the turtle dives, and you drown
  3. Landing on a road lane is checked against every car each frame — get
     clipped and it's game over for that life
  4. Landing on an empty lily pad scores 50pts + a time bonus and refills the
     timer; forward progress into a new row also scores along the way
  5. All five lily pads filled → next level, faster traffic and river, homes
     reset, lives and score carry over
  6. Timer hits zero, a car connects, or the water swallows you → lose a life;
     lives exhausted → game over, compare score to the saved per-difficulty best
```

## 🚀 How to Run

```bash
# 1. Clone the repository
git clone https://github.com/VidiPT89/froggerHD.git

# 2. Open index.html in your browser
cd froggerHD
open index.html    # macOS
# or: start index.html (Windows) / xdg-open index.html (Linux)

# 3. Pick a difficulty, press Space (or tap the board) and start hopping
```

No build step, no dependencies — it's static HTML/CSS/JS and can also be served with any static file server (e.g. `python3 -m http.server`).

## 📝 Notes

- This is the "HD" remake of [frogger](https://github.com/VidiPT89/frogger), the original minimal DOM-based version of the game — same core idea (dodge traffic, cross the river, reach home), rebuilt from scratch on canvas with smooth animated hops, diving turtles and extra mechanics
- The original's single home tile and simple lane loops were replaced with five lily-pad homes, a life timer, difficulty presets, level progression and a full scoring system
- Language, sound and best-score preferences are stored in `localStorage`, so they persist between visits
- `prefers-reduced-motion` is respected across the interface's decorative animations

---

Developed by **David Arsénio Martins** — *"Vidi"*
