/**
 * Main Game Controller
 */

class Game {
    constructor() {
        // Core systems
        this.terrain = null;
        this.civilizations = [];
        this.diplomacy = null;
        this.unitManager = null;
        this.renderer = null;
        this.ui = null;

        // Time management
        this.year = Config.start.startingYear;
        this.tickRate = Config.speeds.normal;
        this.currentSpeed = 'normal';
        this.isPaused = false;
        this.lastTick = 0;
        this.tickCount = 0;

        // Game loop
        this.isRunning = false;
        this.animationFrame = null;

        // Event log
        this.eventLog = [];

        // Make globally accessible
        window.game = this;
    }

    /**
     * Initialize the game
     */
    async init() {
        console.log('🎮 Initializing Civil Sticks Sim 1...');

        // Get canvas elements
        const canvas = document.getElementById('game-canvas');
        const minimap = document.getElementById('minimap');

        // Initialize renderer
        this.renderer = new Renderer(canvas, minimap);

        // Generate world
        console.log('🌍 Generating world...');
        this.terrain = new Terrain(Config.world.width, Config.world.height);
        this.terrain.generate();

        // Distribute resources
        const resources = new Resources(this.terrain);
        resources.distributeResources();

        // Find starting positions
        const startPositions = this.terrain.findStartingPositions(Config.start.civilizations);
        console.log(`📍 Found ${startPositions.length} starting positions`);

        // Create civilizations
        this.createCivilizations(startPositions);

        // Initialize diplomacy
        this.diplomacy = new DiplomacyManager(this);

        // Initialize unit manager and spawn initial units
        this.unitManager = new UnitManager(this);
        this.unitManager.initializeUnits();

        // Initialize UI
        this.ui = new UI(this);
        window.ui = this.ui;

        // Center view on first civ
        if (this.civilizations.length > 0 && this.civilizations[0].capital) {
            this.renderer.centerOn(
                this.civilizations[0].capital.x,
                this.civilizations[0].capital.y
            );
        }

        // Initial UI update
        this.ui.update();

        console.log('✅ Initialization complete!');
        this.logEvent('🌅 The dawn of civilization begins...', 'info');

        // Start game loop
        this.start();
    }

    /**
     * Create all civilizations
     */
    createCivilizations(positions) {
        const configs = Utils.shuffle([...Config.civilizations]).slice(0, positions.length);

        for (let i = 0; i < positions.length; i++) {
            const pos = positions[i];
            const config = configs[i];

            const civ = new Civilization(Utils.generateId(), config);

            // Found capital city
            civ.foundCity(pos.x, pos.y, true);
            civ.capital.founded = this.year;

            this.civilizations.push(civ);

            this.logEvent(
                `${civ.icon} The ${civ.name} have founded ${civ.capital.name}!`,
                'city'
            );
        }

        // Initialize relationships to neutral
        for (const civ of this.civilizations) {
            for (const other of this.civilizations) {
                if (civ.id !== other.id) {
                    civ.relations[other.id] = Utils.randomFloat(-10, 10);
                }
            }
        }
    }

    /**
     * Start the game loop
     */
    start() {
        this.isRunning = true;
        this.lastTick = performance.now();
        this.gameLoop();
    }

    /**
     * Stop the game loop
     */
    stop() {
        this.isRunning = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }

    /**
     * Main game loop
     */
    gameLoop() {
        if (!this.isRunning) return;

        const now = performance.now();
        const elapsed = now - this.lastTick;

        // Process tick if enough time has passed
        if (elapsed >= this.tickRate && !this.isPaused) {
            this.processTick();
            this.lastTick = now;
        }

        // Always render
        this.renderer.render(this);

        // Continue loop
        this.animationFrame = requestAnimationFrame(() => this.gameLoop());
    }

    /**
     * Process one game tick
     */
    processTick() {
        this.tickCount++;

        // Advance time
        this.year += Config.start.yearsPerTick;

        // Process each civilization
        for (const civ of this.civilizations) {
            civ.processTurn(this);
        }

        // Update units (peons moving around)
        if (this.unitManager) {
            this.unitManager.update();
        }

        // Process diplomacy
        if (this.tickCount % 5 === 0) {
            this.diplomacy.processAutoDiplomacy();
        }

        // Check for era advancement in overall game
        this.checkEraTransition();

        // Update UI
        this.ui.update();
    }

    /**
     * Check if the most advanced civ should trigger era message
     */
    checkEraTransition() {
        // This is handled by individual civs in processTurn
    }

    /**
     * Set game speed
     */
    setSpeed(speed) {
        this.currentSpeed = speed;

        if (speed === 'paused') {
            this.isPaused = true;
            this.tickRate = Infinity;
        } else {
            this.isPaused = false;
            this.tickRate = Config.speeds[speed] || Config.speeds.normal;
        }
    }

    /**
     * Log an event
     */
    logEvent(message, type = 'info') {
        this.eventLog.push({
            year: this.year,
            message,
            type,
            timestamp: Date.now(),
        });

        // Trim old events
        if (this.eventLog.length > 200) {
            this.eventLog = this.eventLog.slice(-100);
        }

        // Update UI
        if (this.ui) {
            this.ui.addLogEntry(message, type);
        }
    }

    /**
     * Get all cities from all civilizations
     */
    getAllCities() {
        const cities = [];
        for (const civ of this.civilizations) {
            cities.push(...civ.cities);
        }
        return cities;
    }

    /**
     * Get total world population
     */
    getWorldPopulation() {
        let total = 0;
        for (const civ of this.civilizations) {
            total += civ.totalPopulation;
        }
        return total;
    }

    /**
     * Get game stats
     */
    getStats() {
        return {
            year: this.year,
            civilizations: this.civilizations.filter(c => !c.isEliminated).length,
            cities: this.getAllCities().length,
            population: this.getWorldPopulation(),
            wars: this.diplomacy.countWars(),
            alliances: this.diplomacy.countAlliances(),
        };
    }
}

// Main Menu Logic
document.addEventListener('DOMContentLoaded', () => {
    // Menu elements
    const menu = document.getElementById('main-menu');
    const startBtn = document.getElementById('btn-start-game');
    const gameContainer = document.getElementById('game-container');
    
    // Settings elements
    const worldSizeInput = document.getElementById('setting-world-size');
    const worldSizeDisplay = document.getElementById('world-size-display');
    const civCountInput = document.getElementById('setting-civ-count');
    const civCountDisplay = document.getElementById('civ-count-display');
    
    // Update displays when sliders change
    worldSizeInput.addEventListener('input', (e) => {
        const size = parseInt(e.target.value);
        const ratio = 0.8; // Maintain aspect ratio roughly
        const width = size;
        const height = Math.floor(size * ratio);
        worldSizeDisplay.textContent = `${width}x${height}`;
        
        // Update config
        Config.world.width = width;
        Config.world.height = height;
    });
    
    civCountInput.addEventListener('input', (e) => {
        const count = parseInt(e.target.value);
        civCountDisplay.textContent = count;
        
        // Update config
        Config.start.civilizations = count;
    });
    
    // Start Game
    startBtn.addEventListener('click', () => {
        // Hide menu with fade out
        menu.style.opacity = '0';
        menu.style.transition = 'opacity 0.5s ease';
        
        setTimeout(() => {
            menu.style.display = 'none';
            gameContainer.classList.remove('hidden');
            
            // Initialize game
            const game = new Game();
            game.init().catch(console.error);
        }, 500);
    });
});
