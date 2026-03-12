# Civil Sticks Sim 1 🏛️

An autonomous civilization simulation where you watch AI-controlled civilizations grow, expand, research, trade, and compete for dominance.

## 🎮 Features

- **Procedural World Generation** - Unique terrain with continents, mountains, rivers, and forests
- **6 AI Civilizations** - Each with unique personalities and decision-making
- **City Growth** - Watch cities expand, grow populations, and claim territory
- **Era Progression** - From Ancient Era to Information Age
- **Diplomacy** - Alliances form, tensions rise, wars break out
- **Resource System** - Strategic resources affect city yields
- **Time Controls** - Pause, normal, fast, and ultra-fast speeds

## 📥 Getting the Code

```bash
git clone https://github.com/Otterdays/Civil-Sim.git Civil-Sim
cd Civil-Sim
```

## 🚀 Quick Start

Simply open `index.html` in your browser!

```bash
# Or use a local server for best results:
npx serve .
```

Then navigate to `http://localhost:3000`

## 🎛️ Controls

| Action | Control |
|--------|---------|
| Pan Map | Click & Drag |
| Zoom | Mouse Wheel |
| Select Tile/City | Click |
| Speed: Pause | ⏸ Button |
| Speed: Normal | ▶ Button |
| Speed: Fast | ⏩ Button |
| Speed: Ultra | ⚡ Button |

## 🌍 World

The procedurally generated world includes:
- **Ocean & Coast** - Water tiles (blue)
- **Grassland** - Fertile plains (green)
- **Plains** - Mixed terrain (tan)
- **Desert** - Arid regions (yellow)
- **Hills** - Elevated terrain (olive)
- **Mountains** - Impassable peaks (gray)
- **Forests** - Tree coverage overlay
- **Rivers** - Flow from mountains to sea

## 🏛️ Civilizations

Each game features 6 randomly selected civilizations:
- 🏛️ Romans, ⚱️ Greeks, 🏺 Egyptians
- 🏯 Chinese, 🕌 Persians, 🌿 Mayans
- ⚔️ Vikings, 🗾 Japanese, 🪷 Indians, 🏹 Mongols

## 📊 Gameplay

This is a **hands-off** simulation. You observe as:

1. **Cities Grow** - Population increases based on food surplus
2. **Territory Expands** - Cities claim nearby tiles
3. **New Cities Founded** - When population allows
4. **Research Progresses** - Civilizations advance through eras
5. **Diplomacy Evolves** - Relations shift, wars start and end

## 📁 Project Structure

```
Civil-Sim/
├── index.html          # Main HTML
├── launch.bat          # Quick launch (npm install + dev)
├── css/
│   └── style.css       # Styling
├── js/
│   ├── utils.js        # Utility functions
│   ├── config.js       # Game configuration
│   ├── terrain.js      # World generation
│   ├── resources.js    # Resource system
│   ├── city.js         # City management
│   ├── civilization.js # Civ AI & management
│   ├── technology.js   # Tech tree
│   ├── diplomacy.js    # Relations & treaties
│   ├── renderer.js     # Canvas rendering
│   ├── ui.js           # UI management
│   ├── devtools.js     # DevTools (F11)
│   ├── units.js        # Unit system
│   └── game.js         # Main game loop
├── tests/              # Test suite
│   ├── index.html      # Test runner
│   ├── test-runner.js
│   └── core-tests.js
└── DOCS/               # Documentation
```

## 🛠️ Configuration

Edit `js/config.js` to customize:
- World size and generation parameters
- Number of starting civilizations
- Game speeds
- AI behavior weights
- Resource distribution

## 🎨 Theme

Dark mode with rich gold accents inspired by ancient civilizations and strategy games.

---

*Watch history unfold. Build nothing. Control everything.*
