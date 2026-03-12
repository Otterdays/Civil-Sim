# 🗺️ Civil Sticks Sim 1 - Development Roadmap

> *"In the beginning, there was nothing but empty land and endless possibility. Then the stick people arrived..."*

---

## 📖 The Vision

**Civil Sticks Sim 1** is a hands-off autonomous civilization simulation where you don't play—you *watch*. Tiny stick figure civilizations emerge from the wilderness, found cities, develop technology, form alliances, wage wars, and ultimately rise or fall based entirely on their AI personalities.

The magic is in the **emergent storytelling**. Every game tells a different tale:
- *The peaceful Romans who never went to war but became the cultural center of the world*
- *The aggressive Greeks who conquered everyone, then collapsed from overextension*
- *The clever Egyptians who stayed small but became technologically unstoppable*

You are the **silent observer**, the historian recording history as it unfolds.

---

## 🎭 The Stick People Lore

The stick people are simple beings—literally stick figures—but their societies are rich with ambition.

### The Ancient Era
When civilizations first emerge, they are **stick villages**: a handful of families gathered around a fire. Their leader is chosen by merit—whoever found the best berry bush becomes chief. Cities are just huts. Technology is "hitting rocks together."

### The Classical Era
Stick people discover **writing** (squiggly lines on bark), **organized religion** (worshipping particularly impressive rocks), and **warfare** (pointing sticks at each other aggressively). Cities grow walls. Armies march (waddle) forth.

### The Medieval Era
Stick **feudalism** emerges. Knights ride stick horses. Castles have stick crenellations. The plague is just called "the wobbles" and everyone pretends not to notice.

### The Renaissance Era
Stick artists paint stick Mona Lisas. Stick scientists discover that the world is round (or at least, a circle). Printing presses spread stick literature: "To be or not to be—that is the question" becomes "To stand or fall over."

### The Industrial Era
Stick factories produce stick goods. Stick trains connect stick cities. The rich stick people wear top hats (rectangles). Workers dream of unionizing.

### The Modern Era
Stick people discover electricity, radio, and the concerning implications of nuclear physics. Skyscrapers (tall rectangles) dominate the skyline. The space race begins—who will put a stick on the moon first?

---

## 📊 Legend

### Difficulty Icons
| Icon | Difficulty | Time Est. | Description |
|:----:|:-----------|:----------|:------------|
| 🟢 | **Easy** | < 1 hour | Straightforward implementation |
| 🟡 | **Medium** | 1-3 hours | Moderate complexity |
| 🟠 | **Challenging** | 3-6 hours | Multiple interconnected systems |
| 🔴 | **Hard** | 6-12 hours | Major feature, deep integration |
| ⚫ | **Epic** | 12+ hours | Massive undertaking |

### Priority Tags
| Tag | Meaning |
|:----|:--------|
| 🎯 **CORE** | Essential for base functionality |
| ✨ **POLISH** | Improves UX significantly |
| 🚀 **ADVANCED** | Future enhancement |
| 🐛 **FIX** | Repairs existing issues |
| ⚡ **PERF** | Optimization focused |

### Status
| Icon | Status |
|:----:|:-------|
| ✅ | Complete |
| 🔄 | In Progress |
| 📋 | Planned |
| 💡 | Idea (not committed) |

---

## 🏛️ Phase 0: Foundation (MVP)
*Status: ✅ Complete*

> *"And lo, the first stick person looked upon the empty grassland and said: 'This seems like a reasonable place to hit rocks together.'"*

The bare minimum to have stick people existing and doing things.

### World Generation ✅
The **Procedural World Engine** creates unique terrain each game.

- [x] 🟢 🎯 **Tile Grid System**
  - 150x120 grid of tiles (configurable)
  - Each tile stores: type, height, moisture, yields, owner
  - O(1) lookup by coordinate

- [x] 🟡 🎯 **Perlin Noise Terrain**
  - Height map generates continents vs oceans
  - Threshold-based terrain assignment
  - Octave layering for natural coastlines
  - *Implementation: `terrain.js` uses custom noise function*

- [x] 🟡 🎯 **Biome Distribution**
  - Moisture map layered over height
  - Low moisture + mid height = Desert
  - High moisture + mid height = Grassland
  - Creates realistic climate zones

- [x] 🟡 🎯 **River Generation**
  - Rivers flow from mountains to sea
  - Follow height gradient downhill
  - Add +1 food to adjacent tiles
  - *Rivers are sacred to stick people*

- [x] 🟢 🎯 **Forest Placement**
  - High moisture = more forests
  - Forests provide +1 production
  - Visualized as clusters of tree sprites

- [x] 🟢 🎯 **Strategic Resources**
  - **Food**: Wheat 🌾, Cattle 🐄, Fish 🐟
  - **Production**: Stone 🪨, Iron ⛏️, Horses 🐴
  - **Luxury**: Gold 💰, Gems 💎, Ivory 🦣, Furs 🧥
  - Rarity-weighted placement per terrain type

- [x] 🟢 🎯 **Starting Position Finder**
  - Algorithm finds tiles with:
    - Not ocean/mountain
    - At least 3 workable tiles nearby
    - Minimum distance from other civs
    - Bonus points for rivers/resources

### Civilization Core ✅
The **Stick Society Engine** manages AI-controlled nations.

- [x] 🟡 🎯 **Civilization Identity**
  - Name (Rome, Greece, Egypt, China, etc.)
  - Color (distinct hex for territory)
  - Icon (emoji: 🏛️ ⚱️ 🏺 🏯 etc.)
  - Personality traits (generated at spawn)

- [x] 🟢 🎯 **City Founding**
  - Civs start with 1 capital city
  - Cities claim surrounding tiles as territory
  - Each city has: population, food, production, culture
  - *"A stick person's home is their castle (eventually, literally)"*

- [x] 🟡 🎯 **Population Growth**
  - Food surplus → stored food
  - Stored food > threshold → +1 population
  - Threshold scales exponentially
  - Negative food → starvation (pop loss)

- [x] 🟢 🎯 **Tile Yields**
  - Each tile produces: Food 🌾, Production ⚙️, Gold 💰
  - Citizens work tiles within city radius
  - Better tiles = faster growth
  - *"The stick people discovered farming, and everything changed"*

- [x] 🟡 🎯 **Territory Expansion**
  - Culture accumulates each turn
  - At thresholds, city gains adjacent tiles
  - Prioritizes high-yield tiles
  - Creates organic border growth

- [x] 🟢 🎯 **Worker Assignment**
  - Citizens automatically assigned to best tiles
  - Prioritizes: food (if hungry) > production > gold
  - Unworked tiles produce nothing

- [x] 🟡 🎯 **AI Personality Generation**
  - **Aggression** (0-1): Likelihood to declare war
  - **Expansion** (0-1): Priority on founding cities
  - **Diplomacy** (0-1): Willingness to make peace/allies
  - **Science** (0-1): Research prioritization
  - Creates unique civ behaviors each game

### Game Loop ✅
The **Time Engine** drives history forward.

- [x] 🟢 🎯 **Year Tracking**
  - Game starts at 4000 BC
  - Each tick advances time (configurable years)
  - Eras determined by global year

- [x] 🟢 🎯 **Turn Processing**
  - Each civ processes in order each tick
  - City yields calculated → treasury/science updated
  - AI decisions made → expansion/diplomacy
  - Events logged

- [x] 🟢 🎯 **Speed Controls**
  - Pause (⏸️): Time frozen, still observable
  - Normal (▶️): 1 tick/second
  - Fast (▶️▶️): 4 ticks/second
  - Ultra (▶️▶️▶️): 10 ticks/second
  - *"History has a fast-forward button"*

- [x] 🟢 🎯 **Event Logging**
  - All significant events recorded
  - Types: War 🔴, Peace 🟢, City 🔵, Tech 🟣, Trade 🟡
  - Timestamp + description
  - Creates narrative as you watch

### Rendering ✅
The **Visual Engine** brings the stick world to life.

- [x] 🟠 🎯 **Canvas Tile Rendering**
  - HTML5 Canvas 2D context
  - Viewport culling (only draw visible tiles)
  - Terrain colors from config
  - Frame-rate independent rendering

- [x] 🟡 🎯 **Camera Controls**
  - Click + drag to pan
  - Mouse wheel to zoom (0.3x - 3x)
  - Smooth interpolation on controls

- [x] 🟢 🎯 **Terrain Coloring**
  - Each terrain type has distinct color
  - Height shading (lighter = higher)
  - Water animation shimmer

- [x] 🟡 🎯 **Territory Overlays**
  - Civ color fills owned tiles (30% opacity)
  - Border edges drawn at territory boundaries
  - Creates clear nation visualization

- [x] 🟡 🎯 **City Markers**
  - **Villages** (pop 1-3): Small huts
  - **Towns** (pop 4-7): Houses cluster
  - **Cities** (pop 8-12): Towers + walls
  - **Metropolis** (pop 13+): Skyline
  - **Capitals**: Palace with flags + crown

- [x] 🟢 🎯 **Minimap**
  - Corner overview of entire map
  - Territory colors shown
  - Viewport indicator rectangle

- [x] 🟢 🎯 **Tile Tooltips**
  - Hover shows: terrain type, yields, features
  - Resource icons displayed
  - Owner information

### User Interface ✅
The **Information Panels** help you observe.

- [x] 🟡 🎯 **Main Menu**
  - World size slider (100-300)
  - Civilization count slider (2-10)
  - Start button
  - Version display

- [x] 🟡 🎯 **Top HUD**
  - Current year display
  - Era badge (Ancient, Classical, etc.)
  - Speed controls
  - Game title

- [x] 🟡 🎯 **Civilization Sidebar**
  - Card for each civ
  - Shows: icon, name, cities, population
  - Relationship indicators (ally/neutral/hostile/war)
  - Click to select

- [x] 🟡 🎯 **Detail Panel**
  - Selected civ: treasury, science, era, cities list
  - Selected tile: terrain, yields, owner, city info
  - Close button

- [x] 🟢 🎯 **Bottom Stats Bar**
  - Global: civilizations, cities, population
  - Active wars, alliances
  - Map controls (zoom +/-)

- [x] 🟢 🎯 **Event Log**
  - Scrolling list of recent events
  - Color coded by type
  - Collapsible panel

---

## 🏗️ Phase 1: Core Systems Expansion
*Status: 📋 Planned*

> *"The stick people looked upon their mud huts and thought: 'What if we could hit rocks together... inside a building?'"*

Deepen every system with interconnected mechanics.

### 1.1 Enhanced City Mechanics
Cities are the heart of stick civilization.

- [ ] 🟢 🎯 **Food Storage Visualization**
  - Progress bar showing food toward next pop
  - Green when growing, red when starving
  - Turns to next growth displayed
  - *Implementation: Add to city tooltip and detail panel*

- [ ] 🟢 🎯 **Production Queue Display**
  - Show current construction and turns remaining
  - Icons for building/unit being constructed
  - Queue up to 3 items

- [ ] 🟡 🎯 **Building System**
  Buildings provide permanent city bonuses.
  
  **Food Buildings:**
  - [ ] 🟢 Granary: +2 food storage capacity
  - [ ] 🟡 Aqueduct: +2 food (requires river) — *"Stick engineers triumph!"*
  - [ ] 🟡 Hospital: +1 food per 4 population
  
  **Production Buildings:**
  - [ ] 🟢 Workshop: +1 production
  - [ ] 🟡 Factory: +25% production (Industrial Era)
  - [ ] 🟢 Barracks: Units train 25% faster
  
  **Gold Buildings:**
  - [ ] 🟢 Market: +25% gold
  - [ ] 🟡 Bank: +1 gold per 3 population
  - [ ] 🟠 Stock Exchange: +50% gold (Modern Era)
  
  **Science Buildings:**
  - [ ] 🟢 Library: +1 science per 2 population
  - [ ] 🟡 University: +33% science
  - [ ] 🟠 Research Lab: +50% science (Modern Era)
  
  **Culture Buildings:**
  - [ ] 🟢 Monument: +2 culture
  - [ ] 🟡 Temple: +1 culture, +1 happiness — *"Stick people ponder existence"*
  - [ ] 🟠 Opera House: +3 culture
  
  **Defense Buildings:**
  - [ ] 🟢 Walls: +50% city defense
  - [ ] 🟡 Castle: +100% city defense (Medieval)
  - [ ] 🟠 Star Fort: +200% city defense (Renaissance)

- [ ] 🟡 🎯 **Happiness System**
  Every stick person wants to be happy.
  
  - Happiness sources: Buildings, resources, small empire
  - Unhappiness sources: Large population, war, missing luxuries
  - <50% happiness: Growth halved
  - <25% happiness: Unrest (production halved)
  - *"An unhappy stick person is just a limp stick"*

- [ ] 🟢 🎯 **City Renaming**
  - AI renames captured cities 30% of the time
  - Name pools per civilization
  - Event log shows: "Rome renamed Athenae to Roma Orientalis!"

- [ ] 🟡 ✨ **City Specialization AI**
  - Cities focus on one area based on local resources
  - Coastal cities → trade focus
  - Mountain-adjacent → production focus
  - River-adjacent → food focus
  - Shows specialization icon in city label

### 1.2 Military System
*"Point sharp stick at enemy. Repeat."*

War is inevitable among stick civilizations.

- [ ] 🟠 🎯 **Unit Class Architecture**
  ```
  Unit {
    id, civId, name, type
    x, y, visualX, visualY
    movement, moveRemaining
    strength, health (0-100)
    experience, promotions[]
    state: idle | moving | attacking | fortified
  }
  ```

- [ ] 🟡 🎯 **Unit Types by Era**
  
  **Ancient Era:**
  - [ ] 🟢 Warrior: Strength 8, Move 2 — *"Me hit thing!"*
  - [ ] 🟢 Archer: Strength 6 (11 ranged), Move 2 — *"Me hit thing from far!"*
  - [ ] 🟢 Spearman: Strength 10 vs mounted, Move 2
  
  **Classical Era:**
  - [ ] 🟡 Swordsman: Strength 14, Move 2
  - [ ] 🟡 Horseman: Strength 12, Move 4 — *"Fast stick on four sticks"*
  - [ ] 🟡 Catapult: Strength 7 (15 vs cities), Move 2
  
  **Medieval Era:**
  - [ ] 🟠 Knight: Strength 20, Move 4, +50% vs wounded
  - [ ] 🟠 Crossbowman: Strength 12 (18 ranged), Move 2
  - [ ] 🟡 Pikeman: Strength 16 vs mounted, Move 2
  
  **Renaissance Era:**
  - [ ] 🟠 Musketman: Strength 24, Move 2
  - [ ] 🟠 Cannon: Strength 14 (28 vs cities), Move 2
  
  **Industrial Era:**
  - [ ] 🟠 Rifleman: Strength 34, Move 2
  - [ ] 🟠 Cavalry: Strength 30, Move 5
  - [ ] 🔴 Artillery: Strength 20 (40 vs cities), Move 2
  
  **Modern Era:**
  - [ ] 🔴 Infantry: Strength 50, Move 2
  - [ ] 🔴 Tank: Strength 60, Move 5 — *"Big rectangle of death"*

- [ ] 🟡 🎯 **Unit Movement**
  - A* pathfinding around mountains/oceans
  - Terrain movement costs (forests = 2, hills = 2)
  - Smooth visual interpolation between tiles
  - Move points refresh each turn

- [ ] 🟠 🎯 **Combat Resolution**
  ```
  Damage = (Attacker Strength / Defender Strength) × 30 × modifiers
  
  Modifiers:
  - Terrain: +25% hills, +50% fortified
  - Flanking: +10% per adjacent friendly
  - Health: -0.5% per missing HP
  - Experience: +5% per promotion
  ```

- [ ] 🟡 🎯 **Unit Upkeep**
  - Each unit costs gold per turn
  - Basic = 1 gold, Advanced = 2 gold, Modern = 3 gold
  - Bankrupt civs: units disband
  - *"War is expensive, even for sticks"*

- [ ] 🟢 🎯 **Unit Rendering**
  - Stick figure for each unit type
  - Civ color
  - Health bar above unit
  - Movement trails when marching

- [ ] 🟠 🎯 **AI Military Decisions**
  - Build army when feeling threatened
  - Attack weaker neighbors (aggression-based)
  - Defend cities under attack
  - Retreat when heavily damaged

- [ ] 🟡 🎯 **City Conquest**
  - City defense = base + walls + garrison
  - Siege: Each turn, city takes damage
  - 0 HP: City captured, population halved
  - Resistance period: 5 turns reduced productivity

- [ ] 🟢 ✨ **Battle Animations**
  - Flash effect on combat
  - Damage numbers float up
  - Death animation (stick falls over)
  - Victory sound effect

### 1.3 Diplomacy Enhancements
*"Friend? Enemy? It's complicated."*

- [ ] 🟡 🎯 **Formal Treaties**
  Binding agreements between civilizations.
  
  - [ ] 🟢 **Open Borders**: Units can pass through territory
  - [ ] 🟢 **Defensive Pact**: Attack one, fight both
  - [ ] 🟡 **Trade Agreement**: +10% gold for both parties
  - [ ] 🟡 **Research Agreement**: Both get bonus science
  - [ ] 🟠 **Vassal State**: Weaker civ becomes protectorate

- [ ] 🟡 🎯 **Casus Belli System**
  Wars have *reasons* that affect reputation.
  
  - **Formal War**: Declared properly, minor penalty
  - **Surprise War**: No warning, major penalty — *"Dishonorable stick!"*
  - **Reconquest**: Taking back a lost city, no penalty
  - **Holy War**: Religious differences, varies
  - **Liberation**: Freeing conquered civ, positive reputation

- [ ] 🟢 🎯 **War Weariness**
  - Long wars decrease happiness
  - +1 unhappiness per 10 turns at war
  - Affects both attacker and defender
  - *"The stick people grow weary of pointing sticks at each other"*

- [ ] 🟡 🎯 **Peace Negotiations**
  - Losing side may offer peace
  - Terms: Gold payment, city trades, treaty
  - AI evaluates based on war score
  - "White peace" if even

- [ ] 🟢 ✨ **Diplomatic Messages**
  Event log shows flavor text:
  - "The Egyptian Ambassador arrives with gifts! 🎁"
  - "Rome DEMANDS you cease expansion near their borders! 😤"
  - "Greece proposes an alliance against the Chinese menace"

- [ ] 🟠 🚀 **World Congress** (Late Game)
  - Global voting on policies
  - Sanctions, trade embargoes, world fair
  - Influence based on power/culture
  - *"The stick people invented bureaucracy. Everyone regrets it."*

### 1.4 Technology Improvements
*"First, hit rocks. Then, hit rocks BETTER."*

- [ ] 🟡 🎯 **Tech Tree Visualization**
  - Visual tree showing all technologies
  - Lines connecting prerequisites
  - Highlight available techs
  - Show who has researched what

- [ ] 🟢 🎯 **Current Research Display**
  - Progress bar in top HUD
  - Tech name and icon
  - Turns remaining estimate

- [ ] 🟢 🎯 **Tech Completion Notifications**
  - Event: "🔬 Rome has discovered Writing!"
  - Special fanfare for era-changing techs
  - *"The stick people can now draw squiggles on purpose!"*

- [ ] 🟡 🎯 **Tech Prerequisites**
  ```
  Writing → Philosophy → Education
  Bronze Working → Iron Working → Steel
  Wheel → Mathematics → Engineering
  ```

- [ ] 🟢 🎯 **Era Advancement Bonuses**
  - +10% all yields when entering new era
  - First civ to reach era: +20 gold
  - Era tracks globally and per-civ

- [ ] 🟠 🚀 **Tech Trading**
  - Civs can share known technologies
  - Cost: Gold or reciprocal tech
  - Spread of knowledge accelerates late game

---

## 🎨 Phase 2: Visual Polish
*Status: 📋 Planned*

> *"A stick in motion is beautiful. A stick at rest is just a line."*

### 2.1 Terrain Rendering ✅ (Partially Complete)
- [x] 🟠 ✨ **Animated Water** — Shimmer effect on oceans
- [x] 🟢 ✨ **Forest Rendering** — Tree clusters with shadows
- [x] 🟢 ✨ **Mountain Peaks** — 3D effect with snow caps
- [x] 🟢 ✨ **Resource Icons** — Glow effect
- [ ] 🟡 ✨ **Smooth Tile Transitions** — Blend terrain edges
- [ ] 🟡 ✨ **River Curves** — Bezier curve rendering
- [ ] 🟡 ✨ **Day/Night Cycle** — Cosmetic map shading
- [ ] 🟠 ✨ **Weather Effects** — Rain, snow, sandstorms

### 2.2 City Visuals ✅ (Complete)
- [x] 🟡 ✨ **Growing City Model** — Village → Town → City → Metropolis
- [x] 🟢 ✨ **Capital Palace** — Elaborate castle with flags
- [x] 🟢 ✨ **Population Display** — Pop badge under city name
- [ ] 🟡 ✨ **Construction Indicators** — Scaffold overlay when building
- [ ] 🟡 ✨ **City Status Icons** — Happy 😊, Unhappy 😞, Growing 📈

### 2.3 UI Enhancements ✅ (Partial)
- [x] 🟢 ✨ **Main Menu** — Pre-game settings
- [ ] 🟢 ✨ **Animated Sidebar** — Smooth civ card transitions
- [ ] 🟡 ✨ **Graph Views** — Population/Power over time
- [ ] 🟢 ✨ **Notification Toasts** — Pop-up alerts
- [ ] 🟡 ✨ **Settings Panel** — In-game configuration
- [ ] 🟢 ✨ **Keyboard Shortcuts** — Space=pause, +/-=speed

### 2.4 Audio
- [ ] 🟡 ✨ **Background Music** — Era-appropriate ambient tracks
- [ ] 🟢 ✨ **UI Sound Effects** — Clicks, notifications
- [ ] 🟡 ✨ **Event Sounds** — War horn, city founded chime
- [ ] 🟠 ✨ **Dynamic Music** — Intensity matches game state

---

## 🧠 Phase 3: Advanced AI
*Status: 📋 Planned*

> *"The stick person doesn't just hit rocks. The stick person plans WHICH rocks to hit."*

### 3.1 Strategic AI
Long-term thinking for stick civilizations.

- [ ] 🟠 🚀 **Goal Setting**
  - AI sets high-level objectives: Conquer X, Research Y, Build Z
  - Goals influence turn-by-turn decisions
  - Goals change based on world state

- [ ] 🟠 🚀 **Threat Assessment**
  - AI calculates military power of neighbors
  - Diplomatic stance based on relative power
  - Preemptive actions when threatened

- [ ] 🟡 🚀 **Alliance Strategy**
  - AI seeks allies against stronger foes
  - Betrayal calculation (low diplomacy = treacherous)
  - Coalition building

- [ ] 🟠 🚀 **City Placement Optimization**
  - AI evaluates tile yields before settling
  - Avoids settling too close to enemies
  - Strategic chokepoint cities

### 3.2 Personality Depth
Every civ should feel unique.

- [ ] 🟡 🚀 **Leader Traits**
  - Specific named leaders (Caesar, Cleopatra, etc.)
  - Unique bonuses per leader
  - Historical flavor

- [ ] 🟢 🚀 **Visible Agendas**
  - "Rome values military strength"
  - "Greece seeks knowledge"
  - Helps predict AI behavior

- [ ] 🟡 🚀 **Historical Grudges**
  - AI remembers past slights
  - Trust slowly rebuilds
  - *"You attacked us 200 years ago and we haven't forgotten!"*

- [ ] 🟢 🚀 **Rivalry System**
  - Natural enemies based on proximity/expansion
  - Rival civs more likely to conflict
  - Creates persistent narrative threads

---

## 🌐 Phase 4: World Features
*Status: 📋 Planned*

### 4.1 Natural Wonders
Unique tiles with major bonuses.

- [ ] 🟡 🚀 Great Barrier Reef: +2 food, +1 gold
- [ ] 🟢 🚀 Mt. Everest: +2 culture, +1 production
- [ ] 🟢 🚀 Grand Canyon: +3 culture
- [ ] 🟡 🚀 Victoria Falls: +2 food, +2 culture

### 4.2 World Events
Random occurrences that shake up games.

- [ ] 🟢 🚀 **Drought**: Affected tiles lose -1 food for 10 turns
- [ ] 🟢 🚀 **Plague**: Cities lose 10% population — *"The Wobbles strike!"*
- [ ] 🟡 🚀 **Earthquake**: Random building destroyed
- [ ] 🟠 🚀 **Great Person**: Specialist spawns with unique ability
- [ ] 🟢 🚀 **Barbarian Uprising**: Hostile units spawn in wilderness

### 4.3 City-States
Single-city nations that provide bonuses.

- [ ] 🟠 🚀 **Militaristic**: Provides free units
- [ ] 🟠 🚀 **Cultural**: Provides culture bonus
- [ ] 🟠 🚀 **Trade**: Provides gold bonus
- [ ] 🟡 🚀 **Influence System**: Gifts increase influence
- [ ] 🟡 🚀 **Quests**: Objectives for influence gains

---

## 🏆 Phase 5: Victory & Endgame
*Status: 📋 Planned*

> *"In the end, there can be only one... or a tie, we're not picky."*

### Victory Conditions
- [ ] 🟡 🎯 **Domination**: Control all original capitals
- [ ] 🟡 🎯 **Science**: Complete the space program
- [ ] 🟡 🎯 **Culture**: Dominant cultural influence globally
- [ ] 🟡 🎯 **Diplomatic**: Win World Congress vote
- [ ] 🟢 🎯 **Score**: Highest score at end year (2050 AD)

### Endgame Features
- [ ] 🟢 🎯 **Score Calculation**: Pop + territory + techs + wonders
- [ ] 🟢 🎯 **Leaderboard**: Final rankings
- [ ] 🟡 ✨ **Timeline Replay**: Watch history unfold again
- [ ] 🟠 ✨ **Statistics Screen**: Detailed post-game analysis

---

## ⚡ Phase 6: Performance & Quality
*Status: 🔄 In Progress*

### 6.1 Performance Optimization
- [ ] 🟡 ⚡ **Terrain Canvas Caching** — Pre-render static terrain
- [x] 🟠 ⚡ **Viewport Culling** — Only render visible tiles
- [ ] 🟢 ⚡ **Object Pooling** — Reuse objects
- [ ] 🟡 ⚡ **Web Workers** — Offload AI calculations

### 6.2 Save System
- [ ] 🟠 🎯 **Save to JSON** — Full state serialization
- [ ] 🟡 🎯 **Load Game** — Restore from save
- [ ] 🟢 🎯 **Auto-save** — Every 50 turns
- [ ] 🟢 ✨ **Multiple Slots** — Manage saves

### 6.3 Testing (✅ Complete)
- [x] 🟠 🎯 **Unit Tests** — Core logic testing
- [x] 🟡 🎯 **Test Runner** — Browser-based runner
- [x] 🟢 🎯 **DevTools** — Debug console + profiler

---

## 📅 Current Sprint Focus

### Sprint 1: Foundation ✅
- World generation
- Basic civilizations
- Rendering & UI

### Sprint 2: Visual Polish 🔄
- Growing city centers ✅
- Enhanced terrain ✅
- Main menu ✅
- War visuals ✅

### Sprint 3: Units & Combat (Next)
- Unit class implementation
- Basic movement
- Combat resolution
- City conquest

---

## 🎯 Quick Wins
*High-impact, low-effort tasks*

| Task | Effort | Impact |
|:-----|:------:|:------:|
| Keyboard shortcuts (space = pause) | 🟢 | High |
| Make minimap clickable | 🟢 | High |
| Add civ elimination animation | 🟢 | Medium |
| Show current year in tab title | 🟢 | Low |
| Center on capital button | 🟢 | Medium |

---

## 📝 Design Philosophy

### Why "Hands-Off"?
You don't play Civil Sticks Sim—you *observe*. This creates:
- **Emergent Stories**: Every game writes its own history
- **Relaxing Gameplay**: Background entertainment
- **AI Focus**: Development effort on interesting behavior
- **Unpredictability**: You never know who will win

### The Stick People Promise
1. **Simple shapes, complex behavior**
2. **Every civ feels unique**
3. **History writes itself**
4. **War is interesting, peace is too**
5. **It should make you smile**

---

*Last Updated: 2026-01-08*
*Version: 0.1.1*
*"May your sticks stand tall and your rocks be hittable."*
