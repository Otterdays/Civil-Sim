## 🧠 My Thoughts - Civil-Sim Development

> Internal reasoning and decision documentation

---

## 2026-01-08 - Project Initialization

### Current Understanding
User wants a **hands-off civilization simulation** - a game where AI civilizations autonomously grow, compete, and evolve while the user watches. This is different from typical Civ games where the player controls everything.

Key insight: The player is an **observer**, not a participant.

### Design Philosophy Chosen

**Why Browser-Based?**
- Zero installation friction
- Runs anywhere
- Easy to share
- Familiar tech stack
- Quick iteration

**Why Vanilla JS?**
- No build step needed
- No dependency management
- Simpler debugging
- Faster initial development
- Can add frameworks later if needed

**Why Canvas Over DOM?**
- Many tiles to render (100x80 = 8000 tiles)
- DOM would be too slow
- Canvas gives us proper game-like rendering
- Easy to implement pan/zoom
- Minimap is natural

**Why Not WebGL?**
- Overkill for 2D tiles
- More complex to set up
- Canvas is plenty fast for this scale
- Could upgrade later if needed

### Options Considered

**Architecture Options:**
1. ❌ Single monolithic file - Too hard to maintain at this scale
2. ❌ ES6 modules with imports - Needs a server, adds complexity
3. ✅ Multiple script files with global namespace - Simple, works everywhere

**World Generation Options:**
1. ❌ Hand-crafted maps - Not procedural, limited replay value
2. ❌ True Perlin noise - Overkill, complex to implement
3. ✅ Sine-based noise approximation - Good enough, simple to understand

**AI Complexity Options:**
1. ❌ Machine learning - Way too complex for MVP
2. ❌ Complex decision trees - Might be needed later
3. ✅ Simple weighted random with personality - Creates variety, easy to tune

### Decision: MVP Feature Set

Included in MVP:
- World generation ✅
- Civilizations with AI ✅
- City growth ✅
- Territory expansion ✅
- Era progression ✅
- Basic diplomacy ✅
- Full rendering ✅
- Speed controls ✅

Deferred to later:
- Military units (Phase 1)
- Buildings (Phase 1)
- Combat (Phase 1)
- Victory conditions (Phase 5)
- Save/Load (Phase 6)
- Audio (Phase 2)

### Rationale
Getting a playable simulation running is more important than having every feature. The core gameplay loop of "watch civs grow and interact" works without combat. Combat and military add a lot of complexity - better to do it right in Phase 1.

---

## 2026-01-08 - Documentation Strategy

### Current Understanding
User requested comprehensive documentation with a focus on ROADMAP.md. They want:
- Granular checklists
- Difficulty icons
- Full feature mapping
- Design philosophy

### Decision: LOCO MODE Documentation

Created an extensive ROADMAP with:
- 🟢🟡🟠🔴⚫ difficulty scale
- 🎯✨🚀🐛⚡ priority tags
- ✅🔄📋💡❌ status icons
- 7 development phases
- 100+ individual tasks
- Quick wins table
- Design philosophy section
- Sprint planning
- Balance targets

This serves multiple purposes:
1. **Development guide** - Know what to work on next
2. **Scope definition** - Clear boundaries
3. **Estimation** - Difficulty icons help planning
4. **History** - Track what was considered
5. **Onboarding** - Someone new could understand the vision

### Rationale
Good documentation early prevents confusion later. The game is complex enough that without a roadmap, it's easy to lose track of what's been done and what needs doing.

---

## Open Questions

1. **Balance tuning** - How fast should eras progress? Need to test.
2. **Map sizes** - Is 100x80 the right default? Maybe offer presets.
3. **Civ count** - 6 feels right, but should be configurable.
4. **Combat complexity** - When we add units, how detailed should combat be?

---

*These notes help maintain context across sessions and explain non-obvious decisions.*
