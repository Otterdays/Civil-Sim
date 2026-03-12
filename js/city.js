/**
 * City System
 */

class City {
    constructor(civ, x, y, name, isCapital = false) {
        this.id = Utils.generateId();
        this.civ = civ;
        this.x = x;
        this.y = y;
        this.name = name;
        this.isCapital = isCapital;

        // Population and growth
        this.population = Config.start.startingPop;
        this.food = 0;
        this.foodNeeded = this.calculateFoodNeeded();

        // Production
        this.production = 0;
        this.productionQueue = [];

        // Resources
        this.gold = 0;
        this.culture = 0;
        this.science = 0;

        // Territory
        this.territory = [];
        this.workedTiles = [];

        // Stats
        this.founded = null; // Set when game starts
        this.buildings = [];

        // Initialize territory
        this.expandTerritory(true);
    }

    /**
     * Calculate food needed for next population
     */
    calculateFoodNeeded() {
        return Math.floor(15 + (this.population * 5));
    }

    /**
     * Get total yields from all worked tiles
     */
    calculateYields() {
        let totalFood = 2; // Base city yield
        let totalProduction = 1;
        let totalGold = 0;

        for (const tile of this.workedTiles) {
            totalFood += tile.yields.food;
            totalProduction += tile.yields.production;
            totalGold += tile.yields.gold;
        }

        // Population bonus
        totalProduction += Math.floor(this.population * 0.5);

        // Building bonuses would go here

        return {
            food: totalFood,
            production: totalProduction,
            gold: totalGold,
            science: Math.floor(this.population * 0.5),
            culture: Math.floor(this.population * 0.3),
        };
    }

    /**
     * Alias for calculateYields (used by unit spawning)
     */
    getYields() {
        return this.calculateYields();
    }

    /**
     * Process a turn for this city
     */
    processTurn(terrain) {
        // Assign workers to best tiles
        this.assignWorkers(terrain);

        // Calculate yields
        const yields = this.calculateYields();

        // Food consumption and growth
        const foodConsumed = this.population * Config.city.baseFoodConsumption;
        const netFood = yields.food - foodConsumed;

        this.food += netFood;

        // Check for population growth
        if (this.food >= this.foodNeeded) {
            this.population++;
            this.food = 0;
            this.foodNeeded = this.calculateFoodNeeded();

            // Expand territory with population
            if (this.population % 3 === 0) {
                this.expandTerritory(false);
            }
        } else if (this.food < 0) {
            // Starvation
            this.food = 0;
            if (this.population > 1) {
                this.population--;
            }
        }

        // Process production
        this.production += yields.production;

        // Accumulate other yields
        this.gold = yields.gold;
        this.science = yields.science;
        this.culture += yields.culture;

        return yields;
    }

    /**
     * Assign workers to best available tiles
     */
    assignWorkers(terrain) {
        this.workedTiles = [];

        // Get available tiles in territory
        const available = this.territory.filter(t =>
            t.type !== 'ocean' && t.type !== 'mountain' && t !== this.tiles
        );

        // Sort by total yield value
        available.sort((a, b) => {
            const aValue = a.yields.food * 2 + a.yields.production * 1.5 + a.yields.gold;
            const bValue = b.yields.food * 2 + b.yields.production * 1.5 + b.yields.gold;
            return bValue - aValue;
        });

        // Assign workers (population determines how many tiles we can work)
        const maxWorkers = Math.min(this.population, available.length);
        this.workedTiles = available.slice(0, maxWorkers);
    }

    /**
     * Expand city borders
     */
    expandTerritory(initial = false) {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        const radius = initial ? 2 : Config.city.maxWorkRadius;

        for (let dy = -radius; dy <= radius; dy++) {
            for (let dx = -radius; dx <= radius; dx++) {
                const tx = this.x + dx;
                const ty = this.y + dy;

                const tile = terrain.getTile(tx, ty);
                if (!tile) continue;

                // Check distance
                const dist = Math.abs(dx) + Math.abs(dy);
                if (dist > radius + 1) continue;

                // Only claim if not already owned by another civ
                if (tile.owner === null || tile.owner === this.civ.id) {
                    if (!this.territory.includes(tile)) {
                        tile.owner = this.civ.id;
                        this.territory.push(tile);
                    }
                }
            }
        }
    }

    /**
     * Get city strength (for combat)
     */
    getStrength() {
        let strength = 10 + this.population * 2;

        // Building bonuses would add here

        // Capital bonus
        if (this.isCapital) {
            strength += 5;
        }

        return strength;
    }

    /**
     * Get info for UI display
     */
    getInfo() {
        const yields = this.calculateYields();
        const foodConsumed = this.population * Config.city.baseFoodConsumption;

        return {
            id: this.id,
            name: this.name,
            population: this.population,
            isCapital: this.isCapital,
            food: this.food,
            foodNeeded: this.foodNeeded,
            netFood: yields.food - foodConsumed,
            production: yields.production,
            gold: yields.gold,
            science: yields.science,
            culture: yields.culture,
            territory: this.territory.length,
            strength: this.getStrength(),
        };
    }
}

// Make globally available
window.City = City;
