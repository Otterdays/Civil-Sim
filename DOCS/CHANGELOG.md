# Changelog

All notable changes to Civil Sticks Sim 1 will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-01-08

### Added
- **Developer Tools Module** (`js/devtools.js`)
  - Floating debug panel with stats, state inspector, event log, and tools
  - FPS counter and performance monitoring
  - Memory usage tracking (Chrome only)
  - Save/Load game state to localStorage
  - Quick scenario generators (World War, Golden Age, Population Boom)
  - Performance benchmark tool
  - Mid-game civilization spawning
  - Random war trigger for testing
  - Era advancement cheat for all civs
  - Toggle with `F11` or `Ctrl+Shift+D`

- **Test Suite** (`tests/`)
  - Lightweight vanilla JS test runner (`test-runner.js`)
  - Core simulation tests (`core-tests.js`)
  - Browser-based test runner page (`tests/index.html`)

- **Major Visual Enhancements**
  - 🌊 **Animated Water** - Ocean and coast tiles shimmer with wave effects
  - 🏔️ **Enhanced Mountains** - 3D shading with snow caps
  - 🌲 **Rich Forests** - Multiple tree sprites with shadows and gradients
  - 🏞️ **Better Rivers** - Animated flow with sparkle effects
  - 💎 **Glowing Resources** - Resource icons have golden glow
  - 🏛️ **Growing City Centers** - Cities now visually grow with population:
    - Village tier (pop 1-3): Small huts
    - Town tier (pop 4-7): Houses and market
    - City tier (pop 8-12): Towers and walls
    - Metropolis tier (pop 13+): Dense skyline with tall buildings
  - 🏰 **Capital Palace Model** - Capitals display elaborate castle/palace:
    - Central palace with crenellations
    - Side towers with conical roofs
    - Animated flags on towers
    - Glowing crown/star on top
    - Arched gate entrance
  - ⚔️ **War Indicators** - Red pulsing rings around cities at war
  - 🗡️ **War Connection Lines** - Animated dashed lines between warring capitals
  - 🌅 **Ambient Polish** - Vignette effect, gradient backgrounds
  - 🎨 **Better Terrain Lighting** - Sun/shadow based on height

### Fixed
- Fixed tooltip position offset issue (canvas coordinate calculation)

---

## [0.1.0] - 2026-01-08

### Added
- Initial project setup
- Core game systems:
  - Terrain generation with procedural continents, mountains, rivers
  - Resource distribution system
  - City founding, growth, and territory expansion
  - Civilization AI with personality traits
  - Technology tree with era progression
  - Diplomacy system (wars, peace, alliances, trade)
  - Canvas-based map renderer with zoom/pan
  - Minimap with territory overview
  - Event log for game history
  - UI panels for civilization and tile details

### Technical
- Vanilla JavaScript ES6+
- HTML5 Canvas rendering
- CSS3 UI styling
- Modular architecture (utils, config, terrain, resources, city, civilization, technology, diplomacy, renderer, ui, game)
