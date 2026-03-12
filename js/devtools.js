/**
 * Developer Tools for Civil Sticks Sim 1
 * Debug Console, State Inspector, Performance Profiler, Save/Load System
 */

const DevTools = {
    enabled: false,
    logHistory: [],
    performanceData: [],
    lastFrameTime: 0,
    frameCount: 0,

    /**
     * Initialize developer tools
     */
    init() {
        this.enabled = true;
        this.createDebugPanel();
        this.hookPerformance();
        console.log('🔧 DevTools initialized');
    },

    /**
     * Create floating debug panel
     */
    createDebugPanel() {
        const panel = document.createElement('div');
        panel.id = 'devtools-panel';
        panel.innerHTML = `
            <div class="devtools-header">
                <span>🔧 DevTools</span>
                <button id="devtools-minimize">_</button>
            </div>
            <div class="devtools-content">
                <div class="devtools-tabs">
                    <button class="devtools-tab active" data-tab="stats">Stats</button>
                    <button class="devtools-tab" data-tab="state">State</button>
                    <button class="devtools-tab" data-tab="events">Events</button>
                    <button class="devtools-tab" data-tab="tools">Tools</button>
                </div>
                <div class="devtools-tab-content" id="devtools-stats">
                    <div id="devtools-fps">FPS: --</div>
                    <div id="devtools-tick">Tick: 0</div>
                    <div id="devtools-entities">Entities: --</div>
                    <div id="devtools-memory">Memory: --</div>
                </div>
                <div class="devtools-tab-content hidden" id="devtools-state">
                    <pre id="devtools-state-json"></pre>
                </div>
                <div class="devtools-tab-content hidden" id="devtools-events">
                    <div id="devtools-event-log"></div>
                </div>
                <div class="devtools-tab-content hidden" id="devtools-tools">
                    <button id="devtools-save">💾 Save State</button>
                    <button id="devtools-load">📂 Load State</button>
                    <button id="devtools-scenario">🎲 Generate Scenario</button>
                    <button id="devtools-speed-test">⚡ Performance Test</button>
                    <hr>
                    <button id="devtools-add-civ">➕ Add Civilization</button>
                    <button id="devtools-trigger-war">⚔️ Trigger War</button>
                    <button id="devtools-advance-era">📈 Advance Eras</button>
                </div>
            </div>
        `;

        panel.style.cssText = `
            position: fixed;
            top: 10px;
            right: 10px;
            width: 280px;
            background: rgba(15, 20, 30, 0.95);
            border: 1px solid #d4a853;
            border-radius: 8px;
            font-family: 'Consolas', monospace;
            font-size: 12px;
            color: #e8e6e3;
            z-index: 10000;
            box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        `;

        document.body.appendChild(panel);
        this.setupPanelEvents(panel);
        this.injectStyles();
    },

    /**
     * Inject DevTools CSS
     */
    injectStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .devtools-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 12px;
                background: rgba(212, 168, 83, 0.2);
                border-bottom: 1px solid #d4a853;
                cursor: move;
            }
            .devtools-header button {
                background: none;
                border: none;
                color: #d4a853;
                cursor: pointer;
                font-size: 14px;
            }
            .devtools-content { padding: 10px; }
            .devtools-tabs {
                display: flex;
                gap: 4px;
                margin-bottom: 10px;
            }
            .devtools-tab {
                flex: 1;
                padding: 6px;
                background: rgba(255,255,255,0.05);
                border: 1px solid rgba(255,255,255,0.1);
                border-radius: 4px;
                color: #aaa;
                cursor: pointer;
                font-size: 10px;
            }
            .devtools-tab.active {
                background: rgba(212, 168, 83, 0.3);
                color: #d4a853;
                border-color: #d4a853;
            }
            .devtools-tab-content { min-height: 150px; }
            .devtools-tab-content.hidden { display: none; }
            .devtools-tab-content button {
                display: block;
                width: 100%;
                margin: 4px 0;
                padding: 8px;
                background: rgba(255,255,255,0.05);
                border: 1px solid rgba(255,255,255,0.1);
                border-radius: 4px;
                color: #e8e6e3;
                cursor: pointer;
                text-align: left;
            }
            .devtools-tab-content button:hover {
                background: rgba(212, 168, 83, 0.2);
                border-color: #d4a853;
            }
            #devtools-state-json {
                max-height: 200px;
                overflow: auto;
                font-size: 10px;
                background: rgba(0,0,0,0.3);
                padding: 8px;
                border-radius: 4px;
            }
            #devtools-event-log {
                max-height: 200px;
                overflow: auto;
                font-size: 10px;
            }
            .devtools-event {
                padding: 4px;
                border-bottom: 1px solid rgba(255,255,255,0.05);
            }
            #devtools-fps { color: #4ade80; }
        `;
        document.head.appendChild(style);
    },

    /**
     * Setup panel event listeners
     */
    setupPanelEvents(panel) {
        // Tab switching
        panel.querySelectorAll('.devtools-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                panel.querySelectorAll('.devtools-tab').forEach(t => t.classList.remove('active'));
                panel.querySelectorAll('.devtools-tab-content').forEach(c => c.classList.add('hidden'));
                tab.classList.add('active');
                document.getElementById(`devtools-${tab.dataset.tab}`).classList.remove('hidden');
            });
        });

        // Minimize
        document.getElementById('devtools-minimize').addEventListener('click', () => {
            const content = panel.querySelector('.devtools-content');
            content.style.display = content.style.display === 'none' ? 'block' : 'none';
        });

        // Tool buttons
        document.getElementById('devtools-save')?.addEventListener('click', () => this.saveState());
        document.getElementById('devtools-load')?.addEventListener('click', () => this.loadState());
        document.getElementById('devtools-scenario')?.addEventListener('click', () => this.generateScenario());
        document.getElementById('devtools-speed-test')?.addEventListener('click', () => this.runPerformanceTest());
        document.getElementById('devtools-add-civ')?.addEventListener('click', () => this.addCivilization());
        document.getElementById('devtools-trigger-war')?.addEventListener('click', () => this.triggerRandomWar());
        document.getElementById('devtools-advance-era')?.addEventListener('click', () => this.advanceAllEras());

        // Draggable
        this.makeDraggable(panel);
    },

    /**
     * Make panel draggable
     */
    makeDraggable(panel) {
        const header = panel.querySelector('.devtools-header');
        let isDragging = false;
        let startX, startY, startLeft, startTop;

        header.addEventListener('mousedown', (e) => {
            isDragging = true;
            startX = e.clientX;
            startY = e.clientY;
            startLeft = panel.offsetLeft;
            startTop = panel.offsetTop;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            panel.style.left = `${startLeft + e.clientX - startX}px`;
            panel.style.top = `${startTop + e.clientY - startY}px`;
            panel.style.right = 'auto';
        });

        document.addEventListener('mouseup', () => isDragging = false);
    },

    /**
     * Hook into game loop for performance monitoring
     */
    hookPerformance() {
        const self = this;
        const originalGameLoop = Game.prototype.gameLoop;

        Game.prototype.gameLoop = function () {
            const start = performance.now();
            originalGameLoop.call(this);
            const elapsed = performance.now() - start;

            self.frameCount++;
            if (start - self.lastFrameTime >= 1000) {
                const fps = Math.round(self.frameCount * 1000 / (start - self.lastFrameTime));
                self.updateStats(fps, this);
                self.frameCount = 0;
                self.lastFrameTime = start;
            }

            self.performanceData.push({ time: start, elapsed });
            if (self.performanceData.length > 100) self.performanceData.shift();
        };
    },

    /**
     * Update stats display
     */
    updateStats(fps, game) {
        const fpsEl = document.getElementById('devtools-fps');
        const tickEl = document.getElementById('devtools-tick');
        const entitiesEl = document.getElementById('devtools-entities');
        const memoryEl = document.getElementById('devtools-memory');

        if (fpsEl) fpsEl.textContent = `FPS: ${fps}`;
        if (tickEl) tickEl.textContent = `Tick: ${game.tickCount}`;

        if (entitiesEl) {
            const cities = game.getAllCities().length;
            const civs = game.civilizations.filter(c => !c.isEliminated).length;
            entitiesEl.textContent = `Civs: ${civs} | Cities: ${cities}`;
        }

        if (memoryEl && performance.memory) {
            const mb = Math.round(performance.memory.usedJSHeapSize / 1048576);
            memoryEl.textContent = `Memory: ${mb}MB`;
        }
    },

    /**
     * Save game state to localStorage
     */
    saveState() {
        const game = window.game;
        const state = {
            version: '0.1.1',
            timestamp: Date.now(),
            year: game.year,
            tickCount: game.tickCount,
            civilizations: game.civilizations.map(civ => ({
                id: civ.id,
                name: civ.name,
                color: civ.color,
                icon: civ.icon,
                treasury: civ.treasury,
                science: civ.science,
                currentEra: civ.currentEra,
                researchProgress: civ.researchProgress,
                personality: civ.personality,
                focusedOn: civ.focusedOn,
                isEliminated: civ.isEliminated,
                atWarWith: Array.from(civ.atWarWith),
                alliances: Array.from(civ.alliances),
                relations: { ...civ.relations },
                cities: civ.cities.map(city => ({
                    id: city.id,
                    name: city.name,
                    x: city.x,
                    y: city.y,
                    population: city.population,
                    food: city.food,
                    production: city.production,
                    isCapital: city.isCapital,
                })),
            })),
            eventLog: game.eventLog.slice(-50),
        };

        localStorage.setItem('civilsim_save', JSON.stringify(state));
        console.log('💾 State saved!');
        game.logEvent('💾 Game state saved', 'info');
    },

    /**
     * Load game state from localStorage
     */
    loadState() {
        const saved = localStorage.getItem('civilsim_save');
        if (!saved) {
            console.warn('No saved state found');
            return;
        }

        const state = JSON.parse(saved);
        console.log('📂 Loading saved state from', new Date(state.timestamp));
        window.game.logEvent('📂 Game state loaded', 'info');
        // Full state restoration would require more work - this is a starting point
        alert(`Save found from ${new Date(state.timestamp).toLocaleString()}\nFull restore not yet implemented.`);
    },

    /**
     * Generate a test scenario
     */
    generateScenario() {
        const game = window.game;
        const scenarios = [
            { name: 'World War', action: () => this.triggerWorldWar() },
            { name: 'Golden Age', action: () => this.triggerGoldenAge() },
            { name: 'Population Boom', action: () => this.triggerPopBoom() },
        ];

        const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
        console.log(`🎲 Generating scenario: ${scenario.name}`);
        game.logEvent(`🎲 Scenario: ${scenario.name}`, 'info');
        scenario.action();
    },

    /**
     * Run performance benchmark
     */
    runPerformanceTest() {
        const game = window.game;
        const startTick = game.tickCount;
        const startTime = performance.now();

        // Run 100 ticks as fast as possible
        const originalRate = game.tickRate;
        game.tickRate = 0;
        game.isPaused = false;

        setTimeout(() => {
            const elapsed = performance.now() - startTime;
            const ticksRun = game.tickCount - startTick;
            const ticksPerSecond = Math.round(ticksRun / (elapsed / 1000));

            game.tickRate = originalRate;
            console.log(`⚡ Performance: ${ticksPerSecond} ticks/sec`);
            game.logEvent(`⚡ Benchmark: ${ticksPerSecond} ticks/sec`, 'info');
        }, 1000);
    },

    /**
     * Trigger wars between all civs
     */
    triggerWorldWar() {
        const civs = window.game.civilizations.filter(c => !c.isEliminated);
        for (let i = 0; i < civs.length; i++) {
            for (let j = i + 1; j < civs.length; j++) {
                if (!civs[i].atWarWith.has(civs[j].id)) {
                    civs[i].declareWar(civs[j], window.game);
                }
            }
        }
    },

    /**
     * Give all civs gold and science boost
     */
    triggerGoldenAge() {
        window.game.civilizations.forEach(civ => {
            if (!civ.isEliminated) {
                civ.treasury += 500;
                civ.science += 200;
            }
        });
        window.game.logEvent('🌟 A global golden age begins!', 'info');
    },

    /**
     * Boost all city populations
     */
    triggerPopBoom() {
        window.game.getAllCities().forEach(city => {
            city.population += 5;
        });
        window.game.logEvent('👶 Population boom across the world!', 'info');
    },

    /**
     * Trigger a random war
     */
    triggerRandomWar() {
        const civs = window.game.civilizations.filter(c => !c.isEliminated);
        if (civs.length < 2) return;

        const civ1 = civs[Math.floor(Math.random() * civs.length)];
        let civ2;
        do {
            civ2 = civs[Math.floor(Math.random() * civs.length)];
        } while (civ2.id === civ1.id);

        if (!civ1.atWarWith.has(civ2.id)) {
            civ1.declareWar(civ2, window.game);
        }
    },

    /**
     * Advance all civs to next era
     */
    advanceAllEras() {
        window.game.civilizations.forEach(civ => {
            if (!civ.isEliminated && civ.currentEra < Config.eras.length - 1) {
                civ.advanceEra(window.game);
            }
        });
    },

    /**
     * Add a new civilization mid-game
     */
    addCivilization() {
        const game = window.game;
        const terrain = game.terrain;
        const usedConfigs = new Set(game.civilizations.map(c => c.name));
        const availableConfigs = Config.civilizations.filter(c => !usedConfigs.has(c.name));

        if (availableConfigs.length === 0) {
            console.warn('No more civilization configs available');
            return;
        }

        const config = availableConfigs[0];
        const positions = terrain.findStartingPositions(1);

        if (positions.length === 0) {
            console.warn('No valid starting positions');
            return;
        }

        const civ = new Civilization(Utils.generateId(), config);
        civ.foundCity(positions[0].x, positions[0].y, true);
        game.civilizations.push(civ);

        // Initialize relations
        for (const other of game.civilizations) {
            if (other.id !== civ.id) {
                civ.relations[other.id] = Utils.randomFloat(-10, 10);
                other.relations[civ.id] = Utils.randomFloat(-10, 10);
            }
        }

        game.logEvent(`${civ.icon} The ${civ.name} have appeared!`, 'city');
    },

    /**
     * Log a custom event
     */
    log(message, type = 'debug') {
        this.logHistory.push({ time: Date.now(), message, type });
        console.log(`[DevTools] ${message}`);

        const logEl = document.getElementById('devtools-event-log');
        if (logEl) {
            const entry = document.createElement('div');
            entry.className = 'devtools-event';
            entry.textContent = `${new Date().toLocaleTimeString()}: ${message}`;
            logEl.insertBefore(entry, logEl.firstChild);

            while (logEl.children.length > 50) {
                logEl.removeChild(logEl.lastChild);
            }
        }
    },

    /**
     * Get full game state as JSON
     */
    getStateSnapshot() {
        const game = window.game;
        return {
            year: game.year,
            tick: game.tickCount,
            civCount: game.civilizations.filter(c => !c.isEliminated).length,
            totalCities: game.getAllCities().length,
            worldPop: game.getWorldPopulation(),
            wars: game.diplomacy.countWars(),
            alliances: game.diplomacy.countAlliances(),
        };
    },

    /**
     * Update state display
     */
    updateStateDisplay() {
        const stateEl = document.getElementById('devtools-state-json');
        if (stateEl) {
            stateEl.textContent = JSON.stringify(this.getStateSnapshot(), null, 2);
        }
    }
};

// Auto-init on DOM ready (with key shortcut)
document.addEventListener('DOMContentLoaded', () => {
    // Press F12 or Ctrl+Shift+D to toggle DevTools
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F11' || (e.ctrlKey && e.shiftKey && e.key === 'D')) {
            e.preventDefault();
            if (!DevTools.enabled) {
                DevTools.init();
            } else {
                const panel = document.getElementById('devtools-panel');
                if (panel) panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
            }
        }
    });
});

// Make globally available
window.DevTools = DevTools;
