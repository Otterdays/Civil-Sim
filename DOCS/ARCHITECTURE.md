# Civil-Sim Architecture

> Deep dive into system design, data flow, and implementation details

---

## 📐 System Overview

Civil-Sim is a browser-based civilization simulation built with vanilla JavaScript. The architecture follows a **modular design** with clear separation of concerns between rendering, game logic, and UI.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              BROWSER                                     │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌────────────────────────────────────────────────────────────────────┐ │
│  │                         HTML5 CANVAS                                │ │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐             │ │
│  │  │   Terrain    │  │  Territories │  │    Cities    │             │ │
│  │  │   Layer      │  │    Layer     │  │    Layer     │             │ │
│  │  └──────────────┘  └──────────────┘  └──────────────┘             │ │
│  └────────────────────────────────────────────────────────────────────┘ │
│                                                                          │
│  ┌─────────────┐  ┌─────────────────────────────────┐  ┌─────────────┐ │
│  │   Sidebar   │  │          HUD / Controls          │  │   Detail    │ │
│  │   (Civs)    │  │   Era | Year | Speed | Stats    │  │   Panel     │ │
│  └─────────────┘  └─────────────────────────────────┘  └─────────────┘ │
├─────────────────────────────────────────────────────────────────────────┤
│                           JAVASCRIPT ENGINE                              │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │  Game   │ │ Terrain │ │  Civ    │ │Renderer │ │   UI    │          │
│  │  Loop   │ │ System  │ │ System  │ │ System  │ │ System  │          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Game Loop

The simulation runs on a **fixed timestep** game loop with variable rendering.

```
┌─────────────────────────────────────────────────────────────────┐
│                         GAME LOOP                                │
│                                                                  │
│   requestAnimationFrame ──→ Check Elapsed Time                  │
│                                     │                            │
│                          ┌──────────┴──────────┐                │
│                          ↓                     ↓                 │
│                    [Time >= Tick]        [Time < Tick]          │
│                          │                     │                 │
│                    ┌─────┴─────┐               │                 │
│                    ↓           ↓               │                 │
│              Process Tick   Update UI          │                 │
│                    │           │               │                 │
│                    └─────┬─────┘               │                 │
│                          ↓                     ↓                 │
│                    ┌───────────────────────────┐                │
│                    │    RENDER FRAME           │                │
│                    │  (always runs at 60fps)   │                │
│                    └───────────────────────────┘                │
│                                │                                 │
│                                ↓                                 │
│                    requestAnimationFrame ←──────────────────────│
└─────────────────────────────────────────────────────────────────┘
```

### Tick Processing Order

```javascript
processTick() {
    1. Advance game year
    2. For each civilization:
       a. Check elimination status
       b. Process all cities (yields, growth)
       c. Accumulate resources (gold, science)
       d. Process research
       e. Run AI decision making
    3. Process global diplomacy (every 5 ticks)
    4. Check era transitions
    5. Update UI
}
```

---

## 🌍 World System

### Terrain Generation Pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Generate   │ → │  Generate   │ → │  Determine  │
│  Height Map │    │ Moisture Map│    │Terrain Type │
└─────────────┘    └─────────────┘    └─────────────┘
       │                  │                  │
       ↓                  ↓                  ↓
  Noise Layers      Noise + Latitude    Height + Moisture
  (4 octaves)        Adjustment          Thresholds
       │                  │                  │
       └──────────────────┼──────────────────┘
                          ↓
                ┌─────────────────┐
                │  POST-PROCESS   │
                │  • Add Rivers   │
                │  • Add Forests  │
                │  • Add Resources│
                └─────────────────┘
```

### Tile Data Structure

```javascript
Tile {
    x: number,              // Grid X position
    y: number,              // Grid Y position
    type: TerrainType,      // 'grassland', 'ocean', etc.
    height: float,          // 0.0 - 1.0 elevation
    moisture: float,        // 0.0 - 1.0 moisture level
    hasForest: boolean,     // Forest overlay
    hasRiver: boolean,      // River passing through
    resource: Resource?,    // Bonus resource if any
    owner: CivId?,          // Which civ owns this tile
    city: City?,            // City on this tile if any
    yields: {               // Calculated tile output
        food: number,
        production: number,
        gold: number
    }
}
```

### Terrain Type Thresholds

```
Height Value:
0.0 ─────────────────────────────────────────────── 1.0
 │           │           │                     │
 │   OCEAN   │   COAST   │      LAND          │ MTN
 │           │           │                     │
0.0        0.25        0.35                  0.75

Land Biomes (by moisture when 0.35 < height < 0.75):
Moisture:
0.0 ─────────────────────────────────────────────── 1.0
 │     DESERT    │    PLAINS    │   GRASSLAND   │
0.0             0.2            0.4             1.0
```

---

## 🏛️ Civilization System

### Civilization Class Hierarchy

```
┌─────────────────────────────────────────────────┐
│                  Civilization                    │
├─────────────────────────────────────────────────┤
│ Identity                                         │
│   • id, name, color, icon                       │
├─────────────────────────────────────────────────┤
│ Assets                                           │
│   • cities[], capital, treasury                 │
├─────────────────────────────────────────────────┤
│ Knowledge                                        │
│   • currentEra, researchProgress, technologies  │
├─────────────────────────────────────────────────┤
│ Diplomacy                                        │
│   • relations{}, atWarWith[], alliances[]       │
├─────────────────────────────────────────────────┤
│ AI State                                         │
│   • personality{}, focusedOn                    │
├─────────────────────────────────────────────────┤
│ Methods                                          │
│   • processTurn(), makeDecisions()              │
│   • foundCity(), declareWar(), makePeace()      │
└─────────────────────────────────────────────────┘
           │
           │ owns 1..n
           ↓
┌─────────────────────────────────────────────────┐
│                     City                         │
├─────────────────────────────────────────────────┤
│ Identity                                         │
│   • id, name, x, y, isCapital                   │
├─────────────────────────────────────────────────┤
│ Population                                       │
│   • population, food, foodNeeded                │
├─────────────────────────────────────────────────┤
│ Production                                       │
│   • production, productionQueue[], buildings[]  │
├─────────────────────────────────────────────────┤
│ Territory                                        │
│   • territory[], workedTiles[]                  │
├─────────────────────────────────────────────────┤
│ Methods                                          │
│   • processTurn(), calculateYields()            │
│   • expandTerritory(), assignWorkers()          │
└─────────────────────────────────────────────────┘
```

### AI Decision Tree

```
                    ┌─────────────────┐
                    │  START OF TURN  │
                    └────────┬────────┘
                             ↓
                    ┌─────────────────┐
                    │ Update Focus    │
                    │ Based on State  │
                    └────────┬────────┘
                             ↓
              ┌──────────────┼──────────────┐
              ↓              ↓              ↓
        ┌──────────┐  ┌──────────┐  ┌──────────┐
        │ At War?  │  │ < 3 Cities│  │ Low Gold?│
        └────┬─────┘  └────┬─────┘  └────┬─────┘
             │              │              │
      Focus: MILITARY  Focus: EXPAND  Focus: ECONOMY
             │              │              │
             └──────────────┼──────────────┘
                            ↓
                  ┌─────────────────────┐
                  │ Should Expand?      │
                  │ (pop >= threshold)  │
                  └──────────┬──────────┘
                             ↓
                   ┌─────────┴─────────┐
                   ↓                   ↓
              [Can Expand]        [Cannot]
                   │                   │
            ┌──────┴──────┐            │
            │ Find Best   │            │
            │ Location    │            │
            │ Found City  │            │
            └─────────────┘            │
                   │                   │
                   └─────────┬─────────┘
                             ↓
                  ┌─────────────────────┐
                  │ Diplomacy Decisions │
                  │ • Consider Peace    │
                  │ • Consider War      │
                  │ • Update Relations  │
                  └─────────────────────┘
```

---

## 🎨 Rendering Pipeline

### Layer Order (Bottom to Top)

```
┌─────────────────────────────────────────────┐
│ 6. UI Overlays (Tooltips, Selection)        │ ← Topmost
├─────────────────────────────────────────────┤
│ 5. City Names & Population Labels           │
├─────────────────────────────────────────────┤
│ 4. City Markers (Stars, Circles)            │
├─────────────────────────────────────────────┤
│ 3. Territory Borders                        │
├─────────────────────────────────────────────┤
│ 2. Territory Fill (Semi-transparent)        │
├─────────────────────────────────────────────┤
│ 1. Terrain (Base colors, forests, rivers)   │ ← Base layer
├─────────────────────────────────────────────┤
│ 0. Background (Dark fill)                   │
└─────────────────────────────────────────────┘
```

### Viewport Culling

```javascript
// Only render visible tiles
const startX = Math.max(0, Math.floor(-offsetX / tileSize));
const startY = Math.max(0, Math.floor(-offsetY / tileSize));
const endX = Math.min(width, Math.ceil((canvasWidth - offsetX) / tileSize));
const endY = Math.min(height, Math.ceil((canvasHeight - offsetY) / tileSize));

// Render only tiles in [startX, endX) × [startY, endY)
```

### Coordinate Systems

```
WORLD COORDINATES                    SCREEN COORDINATES
(tile positions)                     (pixel positions)

    0  1  2  3  4                    0   32  64  96  128
    ┌──┬──┬──┬──┬──                  ┌───┬───┬───┬───┬───
  0 │  │  │  │  │                  0 │   │   │   │   │
    ├──┼──┼──┼──┼──                32 ├───┼───┼───┼───┼───
  1 │  │  │  │  │        →        64 │   │   │   │   │
    ├──┼──┼──┼──┼──               96 ├───┼───┼───┼───┼───
  2 │  │  │  │  │                128 │   │   │   │   │

CONVERSION:
screenX = worldX * tileSize * zoom + offsetX
screenY = worldY * tileSize * zoom + offsetY

worldX = (screenX - offsetX) / (tileSize * zoom)
worldY = (screenY - offsetY) / (tileSize * zoom)
```

---

## 🔗 Module Dependencies

```
                    ┌─────────┐
                    │  game   │
                    └────┬────┘
                         │
          ┌──────────────┼──────────────┐
          ↓              ↓              ↓
    ┌──────────┐   ┌──────────┐   ┌──────────┐
    │ terrain  │   │civilization│   │ renderer │
    └────┬─────┘   └─────┬─────┘   └─────┬────┘
         │               │               │
         ↓               ↓               │
    ┌──────────┐   ┌──────────┐         │
    │ resources│   │   city   │         │
    └──────────┘   └─────┬────┘         │
                         │               │
                  ┌──────┴──────┐       │
                  ↓             ↓       ↓
             ┌──────────┐  ┌──────────┐
             │technology│  │diplomacy │
             └──────────┘  └──────────┘
                  │             │
                  └──────┬──────┘
                         ↓
                    ┌─────────┐
                    │ config  │
                    └────┬────┘
                         ↓
                    ┌─────────┐
                    │  utils  │
                    └─────────┘
```

---

## 💾 Data Flow

### Turn Processing Data Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        TURN START                                │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ For Each City:                                                   │
│   workedTiles ──→ yields{food, prod, gold}                      │
│                         │                                        │
│                         ↓                                        │
│   food += yields.food - (population × consumption)              │
│   IF food >= foodNeeded THEN population++                       │
│   IF food < 0 THEN population--                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ For Each Civilization:                                           │
│   treasury += Σ(city.gold)                                       │
│   science += Σ(city.science)                                     │
│   researchProgress += science                                    │
│   IF researchProgress >= threshold THEN advanceEra()            │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│ AI Decisions:                                                    │
│   evaluateState() ──→ setFocus()                                │
│   IF shouldExpand() THEN findLocation() ──→ foundCity()         │
│   updateDiplomacy() ──→ declareWar() | makePeace()              │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                         TURN END                                 │
│                     UI.update()                                  │
│                   Renderer.render()                              │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📦 Configuration System

All tunable values are centralized in `config.js`:

```javascript
Config = {
    world: {
        width: 100,           // Map width in tiles
        height: 80,           // Map height in tiles
        tileSize: 32,         // Pixels per tile
        seaLevel: 0.35,       // Height threshold for water
        mountainLevel: 0.75,  // Height threshold for mountains
    },
    
    start: {
        civilizations: 6,     // Number of AI civs
        startingPop: 1,       // Initial city population
        startingYear: -4000,  // Game start year
        yearsPerTick: 10,     // Year advancement per tick
    },
    
    speeds: {
        paused: Infinity,     // No updates
        normal: 1000,         // 1 tick per second
        fast: 400,            // 2.5 ticks per second
        ultra: 100,           // 10 ticks per second
    },
    
    city: { /* growth settings */ },
    terrainYields: { /* per-terrain yields */ },
    terrainColors: { /* hex colors */ },
    resources: { /* resource definitions */ },
    civilizations: { /* civ configs */ },
    // ...etc
}
```

---

## 🧪 Testing Strategy

### Unit Testable Components
| Component | Test Focus |
|:----------|:-----------|
| Utils | Math functions, noise, pathfinding |
| Terrain | Generation consistency, valid tiles |
| City | Yield calculation, growth logic |
| Civilization | Decision making, state transitions |
| Diplomacy | Relation changes, war/peace logic |

### Integration Points
- Game loop timing
- Renderer ↔ Game state sync
- UI ↔ Game state binding
- Event log propagation

---

## 🔮 Future Architecture Considerations

### If Performance Becomes an Issue
1. **Web Workers** for AI calculations
2. **Canvas layering** (static terrain buffer)
3. **Spatial indexing** for large maps
4. **Object pooling** for frequently created objects

### If Adding Multiplayer
1. **State serialization** for sync
2. **Event sourcing** for replay
3. **Lock-step** simulation model
4. **WebSocket** communication layer

### If Adding Save/Load
1. **JSON serialization** of game state
2. **Version migration** for save format changes
3. **Compression** for large saves
4. **IndexedDB** for browser storage

---

*Last Updated: 2026-01-08*
