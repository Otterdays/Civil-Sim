/**
 * Unit System - Peons, Workers, and other units that move around the map
 */

class Unit {
    constructor(civ, x, y, type = 'worker') {
        this.id = Utils.generateId();
        this.civ = civ;
        this.x = x;
        this.y = y;
        this.type = type;

        // Movement
        this.targetX = x;
        this.targetY = y;
        this.path = []; // Path of tiles to follow
        this.moveProgress = 0;
        this.moveSpeed = 0.25; // Much faster movement (was 0.08)
        this.isMoving = false;

        // Visual interpolation
        this.visualX = x;
        this.visualY = y;

        // State
        this.task = 'idle'; // idle, moving, working, gathering, returning
        this.taskTimer = 0;
        this.idleTime = 0;
        this.carryingResource = null;
        this.homeCity = null;

        // Animation
        this.animFrame = 0;
        this.animTimer = 0;
        this.direction = 0; // 0=down, 1=left, 2=up, 3=right
    }

    /**
     * Update unit each tick
     */
    update(terrain) {
        // Animation timer (runs always for smooth animation)
        this.animTimer += 0.15;
        if (this.animTimer >= 1) {
            this.animTimer -= 1;
            this.animFrame = (this.animFrame + 1) % 4;
        }

        // Movement
        if (this.isMoving) {
            this.moveProgress += this.moveSpeed;

            // Interpolate visual position smoothly
            const t = Math.min(1, this.moveProgress);
            this.visualX = Utils.lerp(this.x, this.targetX, t);
            this.visualY = Utils.lerp(this.y, this.targetY, t);

            // Update direction based on movement
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            if (Math.abs(dx) > Math.abs(dy)) {
                this.direction = dx > 0 ? 3 : 1; // right or left
            } else {
                this.direction = dy > 0 ? 0 : 2; // down or up
            }

            if (this.moveProgress >= 1) {
                this.x = this.targetX;
                this.y = this.targetY;
                this.visualX = this.x;
                this.visualY = this.y;
                this.isMoving = false;
                this.moveProgress = 0;

                // Check what we arrived at
                const tile = terrain.getTile(this.x, this.y);

                // If we were gathering and arrived at a resource
                if (this.task === 'gathering' && tile && tile.resource) {
                    this.carryingResource = tile.resource;
                    this.task = 'returning';
                    // Immediately start heading home
                    this.returnTowardsHome(terrain);
                    return;
                }

                // If we were returning home and arrived near city
                if (this.task === 'returning' && this.homeCity) {
                    const distToHome = Utils.distance(this.x, this.y, this.homeCity.x, this.homeCity.y);
                    if (distToHome <= 2) {
                        // Delivered resource!
                        this.carryingResource = null;
                        this.task = 'idle';
                        this.idleTime = 0;
                        return;
                    }
                }

                // If we have more path to follow
                if (this.path.length > 0) {
                    const next = this.path.shift();
                    this.moveTo(next.x, next.y);
                } else {
                    this.task = 'idle';
                    this.idleTime = 0;
                }
            }
        } else {
            this.idleTime++;
            // Find a new task after very short idle (1-3 ticks)
            if (this.idleTime > 1 + Math.random() * 2) {
                this.findNewTask(terrain);
            }
        }
    }

    /**
     * Find something to do - prioritize resource gathering
     */
    findNewTask(terrain) {
        this.idleTime = 0;

        // If carrying a resource, return home
        if (this.carryingResource) {
            this.returnTowardsHome(terrain);
            this.task = 'returning';
            return;
        }

        // Decide what to do based on task weights
        const roll = Math.random();

        if (roll < 0.6) {
            // Seek resources (primary task)
            if (!this.seekResource(terrain)) {
                // No resource found, wander instead
                this.wanderToNewLocation(terrain);
            }
        } else if (roll < 0.85) {
            // Wander to explore
            this.wanderToNewLocation(terrain);
        } else if (roll < 0.95) {
            // Return towards home city area
            this.returnTowardsHome(terrain);
        } else {
            // Very brief idle
            this.taskTimer = Math.random() * 2;
        }
    }

    /**
     * Seek out a resource tile to gather from
     */
    seekResource(terrain) {
        const range = 10;
        const resourceTiles = [];

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                if (dx === 0 && dy === 0) continue;

                const nx = this.x + dx;
                const ny = this.y + dy;
                const tile = terrain.getTile(nx, ny);

                if (tile && terrain.isWalkable(nx, ny) && tile.resource) {
                    // Prefer resources in own territory
                    let score = 10;
                    if (tile.owner === this.civ.id) {
                        score += 15;
                    }

                    // Closer resources are better
                    const dist = Math.abs(dx) + Math.abs(dy);
                    score -= dist * 0.5;

                    if (score > 0) {
                        resourceTiles.push({ x: nx, y: ny, score, resource: tile.resource });
                    }
                }
            }
        }

        if (resourceTiles.length > 0) {
            // Sort by score and pick the best one (with some randomness)
            resourceTiles.sort((a, b) => b.score - a.score);
            const choice = resourceTiles[Math.floor(Math.random() * Math.min(3, resourceTiles.length))];

            this.moveTo(choice.x, choice.y);
            this.task = 'gathering';
            this.targetResource = choice.resource;
            return true;
        }

        return false;
    }

    /**
     * Wander to a random location in territory
     */
    wanderToNewLocation(terrain) {
        const range = 5 + Math.floor(Math.random() * 5); // Wander 5-10 tiles
        const possibleMoves = [];

        for (let dy = -range; dy <= range; dy++) {
            for (let dx = -range; dx <= range; dx++) {
                if (dx === 0 && dy === 0) continue;

                const nx = this.x + dx;
                const ny = this.y + dy;
                const tile = terrain.getTile(nx, ny);

                if (tile && terrain.isWalkable(nx, ny)) {
                    let score = 1;

                    if (tile.owner === this.civ.id) {
                        score += 5; // Strongly prefer own territory
                    }

                    // Resources are very interesting
                    if (tile.resource) {
                        score += 8;
                    }

                    // Distance penalty (prefer closer)
                    const dist = Math.abs(dx) + Math.abs(dy);
                    score -= dist * 0.1;

                    if (score > 0) {
                        possibleMoves.push({ x: nx, y: ny, score });
                    }
                }
            }
        }

        if (possibleMoves.length > 0) {
            // Pick weighted random
            const totalScore = possibleMoves.reduce((sum, m) => sum + Math.max(0.1, m.score), 0);
            let pick = Math.random() * totalScore;

            for (const move of possibleMoves) {
                pick -= Math.max(0.1, move.score);
                if (pick <= 0) {
                    this.moveTo(move.x, move.y);
                    this.task = 'moving';
                    break;
                }
            }
        }
    }

    /**
     * Move back towards home city
     */
    returnTowardsHome(terrain) {
        if (!this.homeCity) return;

        // Move somewhat towards home
        const dx = this.homeCity.x - this.x;
        const dy = this.homeCity.y - this.y;

        // Move part way
        const targetX = this.x + Math.sign(dx) * Math.min(3, Math.abs(dx));
        const targetY = this.y + Math.sign(dy) * Math.min(3, Math.abs(dy));

        if (terrain.isWalkable(targetX, targetY)) {
            this.moveTo(targetX, targetY);
            this.task = 'returning';
        }
    }

    /**
     * Start moving to a target
     */
    moveTo(x, y) {
        this.targetX = x;
        this.targetY = y;
        this.isMoving = true;
        this.moveProgress = 0;
    }

    /**
     * Get unit icon based on type
     */
    getIcon() {
        switch (this.type) {
            case 'worker': return '👷';
            case 'settler': return '🚶';
            case 'warrior': return '⚔️';
            case 'scout': return '🏃';
            default: return '●';
        }
    }
}

/**
 * Unit Manager - handles all units in the game
 */
class UnitManager {
    constructor(game) {
        this.game = game;
        this.units = [];
        this.maxUnitsPerCiv = 30; // Cap to prevent infinite spawning
    }

    /**
     * Initialize units for all civilizations
     */
    initializeUnits() {
        for (const civ of this.game.civilizations) {
            if (civ.isEliminated) continue;

            // Spawn initial workers for each city
            for (const city of civ.cities) {
                const startingWorkers = Math.min(3, city.population);
                this.spawnWorkersForCity(city, startingWorkers);
            }
        }

        console.log(`👷 Spawned ${this.units.length} initial units`);
    }

    /**
     * Spawn workers around a city
     */
    spawnWorkersForCity(city, count) {
        const terrain = this.game.terrain;

        // Find the civ that owns this city
        const civ = this.game.civilizations.find(c =>
            c.cities.some(ct => ct.id === city.id)
        );
        if (!civ) return;

        // Check unit cap
        const civUnits = this.getCivUnits(civ.id).length;
        if (civUnits >= this.maxUnitsPerCiv) return;

        // Only spawn as many as we can afford
        const actualCount = Math.min(count, this.maxUnitsPerCiv - civUnits);

        for (let i = 0; i < actualCount; i++) {
            // Find a valid spot near the city
            let x = city.x;
            let y = city.y;

            // Random offset - spread workers out more
            for (let attempt = 0; attempt < 20; attempt++) {
                const testX = city.x + Utils.randomInt(-4, 4);
                const testY = city.y + Utils.randomInt(-4, 4);

                if (terrain.isWalkable(testX, testY)) {
                    // Check if another unit is already there
                    const occupied = this.units.some(u =>
                        Math.floor(u.x) === testX && Math.floor(u.y) === testY
                    );
                    if (!occupied) {
                        x = testX;
                        y = testY;
                        break;
                    }
                }
            }

            const unit = new Unit(civ, x, y, 'worker');
            unit.homeCity = city;
            this.units.push(unit);
        }
    }

    /**
     * Update all units
     */
    update() {
        const terrain = this.game.terrain;

        for (const unit of this.units) {
            if (!unit.civ.isEliminated) {
                unit.update(terrain);
            }
        }

        // Occasionally spawn new workers for growing cities (tied to food)
        if (this.game.tickCount % 10 === 0) {
            for (const civ of this.game.civilizations) {
                if (civ.isEliminated) continue;

                // Count total civ units
                const civUnits = this.getCivUnits(civ.id).length;
                if (civUnits >= this.maxUnitsPerCiv) continue;

                for (const city of civ.cities) {
                    // Only spawn if city has food surplus (depth!)
                    const foodSurplus = city.getYields ? city.getYields().food - city.population : 0;
                    if (foodSurplus <= 0) continue;

                    // Count workers near this city
                    const cityWorkers = this.units.filter(u =>
                        u.civ.id === civ.id &&
                        u.homeCity && u.homeCity.id === city.id
                    ).length;

                    // Desired workers based on population (but capped)
                    const desiredWorkers = Math.min(city.population, 5);

                    // Spawn chance based on food surplus
                    if (cityWorkers < desiredWorkers && Math.random() < 0.05 * foodSurplus) {
                        this.spawnWorkersForCity(city, 1);
                    }
                }
            }
        }

        // Remove units from eliminated civs
        this.units = this.units.filter(u => !u.civ.isEliminated);
    }

    /**
     * Get units at a specific tile
     */
    getUnitsAt(x, y) {
        return this.units.filter(u =>
            Math.floor(u.visualX) === x && Math.floor(u.visualY) === y
        );
    }

    /**
     * Get all units for a civilization
     */
    getCivUnits(civId) {
        return this.units.filter(u => u.civ.id === civId);
    }
}

// Make globally available
window.Unit = Unit;
window.UnitManager = UnitManager;
