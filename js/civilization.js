/**
 * Civilization AI System
 */

class Civilization {
    constructor(id, config) {
        this.id = id;
        this.name = config.name;
        this.color = config.color;
        this.icon = config.icon;

        // Cities
        this.cities = [];
        this.capital = null;

        // Stats
        this.totalPopulation = 0;
        this.treasury = 100;
        this.science = 0;

        // Technology
        this.currentEra = 0;
        this.researchProgress = 0;
        this.technologies = [];

        // Diplomacy
        this.relations = {}; // civId -> relationship value (-100 to 100)
        this.atWarWith = new Set();
        this.alliances = new Set();

        // AI state
        this.personality = this.generatePersonality();
        this.focusedOn = 'expansion'; // expansion, military, economy, science

        // Status
        this.isEliminated = false;
        this.cityNameIndex = 0;
    }

    /**
     * Generate random AI personality traits
     */
    generatePersonality() {
        return {
            aggression: Utils.randomFloat(0.2, 0.8),
            expansion: Utils.randomFloat(0.3, 0.9),
            diplomacy: Utils.randomFloat(0.2, 0.8),
            science: Utils.randomFloat(0.3, 0.7),
        };
    }

    /**
     * Get the next city name from the pool
     */
    getNextCityName() {
        const names = Config.cityNames[this.name] || ['City'];
        const name = names[this.cityNameIndex % names.length];
        this.cityNameIndex++;
        return name;
    }

    /**
     * Found a new city at location
     */
    foundCity(x, y, isCapital = false) {
        const name = this.getNextCityName();
        const city = new City(this, x, y, name, isCapital);

        this.cities.push(city);

        if (isCapital) {
            this.capital = city;
        }

        // Mark city tile
        const terrain = window.game?.terrain;
        if (terrain) {
            const tile = terrain.getTile(x, y);
            if (tile) {
                tile.city = city;
                tile.owner = this.id;
            }
        }

        return city;
    }

    /**
     * Process a full turn for this civilization
     */
    processTurn(game) {
        if (this.isEliminated) return;

        // Check elimination
        if (this.cities.length === 0) {
            this.isEliminated = true;
            game.logEvent(`${this.icon} ${this.name} have been eliminated!`, 'war');
            return;
        }

        // Process cities
        let totalYields = { food: 0, production: 0, gold: 0, science: 0, culture: 0 };
        this.totalPopulation = 0;

        for (const city of this.cities) {
            const yields = city.processTurn(game.terrain);
            totalYields.food += yields.food;
            totalYields.production += yields.production;
            totalYields.gold += yields.gold;
            totalYields.science += yields.science;
            totalYields.culture += yields.culture;

            this.totalPopulation += city.population;
        }

        // Update treasury
        this.treasury += totalYields.gold;

        // Update science
        this.science += totalYields.science;
        this.processResearch(game);

        // AI decisions
        this.makeDecisions(game);
    }

    /**
     * Process research and era advancement
     */
    processResearch(game) {
        const scienceNeeded = this.calculateScienceNeeded();
        this.researchProgress += this.science;

        if (this.researchProgress >= scienceNeeded) {
            this.researchProgress -= scienceNeeded;
            this.advanceEra(game);
        }
    }

    /**
     * Calculate science needed for next era
     */
    calculateScienceNeeded() {
        const base = 500;
        return base * Math.pow(2, this.currentEra);
    }

    /**
     * Advance to next era
     */
    advanceEra(game) {
        if (this.currentEra < Config.eras.length - 1) {
            this.currentEra++;
            const era = Config.eras[this.currentEra];
            game.logEvent(`${this.icon} ${this.name} entered the ${era.name}!`, 'tech');
        }
    }

    /**
     * AI decision making
     */
    makeDecisions(game) {
        // Decide focus based on situation
        this.updateFocus();

        // Try to expand (found new cities)
        if (this.shouldExpand()) {
            this.tryExpand(game);
        }

        // Diplomacy decisions
        this.makeDiplomacyDecisions(game);
    }

    /**
     * Update AI focus based on current situation
     */
    updateFocus() {
        const cityCount = this.cities.length;
        const atWar = this.atWarWith.size > 0;

        if (atWar) {
            this.focusedOn = 'military';
        } else if (cityCount < 3) {
            this.focusedOn = 'expansion';
        } else if (this.treasury < 50) {
            this.focusedOn = 'economy';
        } else {
            // Random focus change based on personality
            const roll = Math.random();
            if (roll < this.personality.expansion && cityCount < Config.city.maxCities) {
                this.focusedOn = 'expansion';
            } else if (roll < this.personality.aggression) {
                this.focusedOn = 'military';
            } else if (roll < this.personality.science) {
                this.focusedOn = 'science';
            } else {
                this.focusedOn = 'economy';
            }
        }
    }

    /**
     * Should the AI try to expand?
     */
    shouldExpand() {
        if (this.cities.length >= Config.city.maxCities) return false;

        // Check if any city can support expansion
        const canExpand = this.cities.some(
            city => city.population >= Config.city.expansionThreshold
        );

        return canExpand && this.focusedOn === 'expansion';
    }

    /**
     * Try to found a new city
     */
    tryExpand(game) {
        const terrain = game.terrain;

        // Find best location for new city
        const candidates = [];

        for (let y = 0; y < terrain.height; y++) {
            for (let x = 0; x < terrain.width; x++) {
                const tile = terrain.getTile(x, y);

                // Must be suitable land
                if (!['grassland', 'plains'].includes(tile.type)) continue;
                if (tile.city) continue;

                // Must be far enough from other cities
                let tooClose = false;
                for (const city of game.getAllCities()) {
                    const dist = Utils.distance(x, y, city.x, city.y);
                    if (dist < Config.city.minDistance) {
                        tooClose = true;
                        break;
                    }
                }
                if (tooClose) continue;

                // Prefer tiles closer to existing territory
                let nearOwnTerritory = false;
                const neighbors = terrain.getNeighbors(x, y);
                for (const n of neighbors) {
                    if (n.owner === this.id) {
                        nearOwnTerritory = true;
                        break;
                    }
                }

                // Score the location
                let score = tile.moisture * 3 +
                    (tile.hasRiver ? 5 : 0) +
                    (nearOwnTerritory ? 10 : 0) +
                    (neighbors.some(n => n.type === 'coast') ? 3 : 0);

                candidates.push({ x, y, score });
            }
        }

        if (candidates.length === 0) return;

        // Pick best candidate
        candidates.sort((a, b) => b.score - a.score);
        const best = candidates[0];

        // Found the city
        const city = this.foundCity(best.x, best.y, false);
        game.logEvent(`${this.icon} ${this.name} founded ${city.name}!`, 'city');
    }

    /**
     * Make diplomacy-related decisions
     */
    makeDiplomacyDecisions(game) {
        for (const civ of game.civilizations) {
            if (civ.id === this.id || civ.isEliminated) continue;

            const relation = this.getRelation(civ.id);
            const atWar = this.atWarWith.has(civ.id);

            // Consider making peace
            if (atWar && Math.random() < Config.diplomacy.peaceDesire) {
                if (relation > -30) {
                    this.makePeace(civ, game);
                }
            }

            // Consider declaring war
            if (!atWar && !this.alliances.has(civ.id)) {
                const warChance = (this.personality.aggression * 0.1) *
                    (relation < -50 ? 2 : 1) *
                    (this.focusedOn === 'military' ? 2 : 1);

                if (Math.random() < warChance) {
                    this.declareWar(civ, game);
                }
            }

            // Update relations based on borders
            if (this.sharesBorderWith(civ, game.terrain)) {
                this.modifyRelation(civ.id, Config.diplomacy.borderFriction);
            }
        }

        // Natural relation decay toward neutral
        for (const civId in this.relations) {
            if (this.relations[civId] > 0) {
                this.relations[civId] -= Config.diplomacy.relationDecay;
            } else if (this.relations[civId] < 0) {
                this.relations[civId] += Config.diplomacy.relationDecay;
            }
        }
    }

    /**
     * Get relationship value with another civ
     */
    getRelation(civId) {
        return this.relations[civId] || 0;
    }

    /**
     * Modify relationship with another civ
     */
    modifyRelation(civId, amount) {
        this.relations[civId] = Utils.clamp(
            (this.relations[civId] || 0) + amount,
            -100,
            100
        );
    }

    /**
     * Declare war on another civilization
     */
    declareWar(target, game) {
        if (this.atWarWith.has(target.id)) return;

        this.atWarWith.add(target.id);
        target.atWarWith.add(this.id);

        this.modifyRelation(target.id, -50);
        target.modifyRelation(this.id, -50);

        // Remove alliance if exists
        this.alliances.delete(target.id);
        target.alliances.delete(this.id);

        game.logEvent(`⚔️ ${this.name} declared war on ${target.name}!`, 'war');
    }

    /**
     * Make peace with another civilization
     */
    makePeace(target, game) {
        if (!this.atWarWith.has(target.id)) return;

        this.atWarWith.delete(target.id);
        target.atWarWith.delete(this.id);

        this.modifyRelation(target.id, 20);
        target.modifyRelation(this.id, 20);

        game.logEvent(`🕊️ ${this.name} and ${target.name} made peace!`, 'peace');
    }

    /**
     * Check if this civ shares a border with another
     */
    sharesBorderWith(otherCiv, terrain) {
        for (const city of this.cities) {
            for (const tile of city.territory) {
                const neighbors = terrain.getNeighbors(tile.x, tile.y);
                for (const n of neighbors) {
                    if (n.owner === otherCiv.id) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    /**
     * Get current era info
     */
    getEra() {
        return Config.eras[this.currentEra];
    }

    /**
     * Get summary info for UI
     */
    getInfo() {
        return {
            id: this.id,
            name: this.name,
            color: this.color,
            icon: this.icon,
            population: this.totalPopulation,
            cities: this.cities.length,
            era: this.getEra().name,
            treasury: this.treasury,
            science: this.science,
            atWar: this.atWarWith.size > 0,
            isEliminated: this.isEliminated,
            focus: this.focusedOn,
        };
    }
}

// Make globally available
window.Civilization = Civilization;
