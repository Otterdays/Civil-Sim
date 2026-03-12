/**
 * Terrain Generation System
 */

class Terrain {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.tiles = [];
        this.seed = Math.random() * 10000;
    }

    /**
     * Generate the entire world map
     */
    generate() {
        console.log('Generating terrain...');

        // Initialize tile array
        this.tiles = new Array(this.height);
        for (let y = 0; y < this.height; y++) {
            this.tiles[y] = new Array(this.width);
        }

        // Generate height map using noise
        const heightMap = this.generateHeightMap();

        // Generate moisture map for biome determination
        const moistureMap = this.generateMoistureMap();

        // Convert to terrain types
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const height = heightMap[y][x];
                const moisture = moistureMap[y][x];

                this.tiles[y][x] = this.createTile(x, y, height, moisture);
            }
        }

        // Post-processing
        this.addRivers();
        this.addForests();

        console.log('Terrain generation complete!');
        return this.tiles;
    }

    /**
     * Generate height map using layered noise
     */
    generateHeightMap() {
        const map = [];

        for (let y = 0; y < this.height; y++) {
            map[y] = [];
            for (let x = 0; x < this.width; x++) {
                // Base continental noise
                let height = Utils.smoothNoise2D(x, y, 40, 4, 0.5);

                // Add some variation
                height += Utils.smoothNoise2D(x + 500, y + 500, 20, 3, 0.4) * 0.3;

                // Boost height to create more land (shift distribution up)
                height = height * 0.6 + 0.35;

                // Gentle edge falloff (only at very edges)
                const edgeX = Math.min(x, this.width - x) / (this.width * 0.15);
                const edgeY = Math.min(y, this.height - y) / (this.height * 0.15);
                const edgeFalloff = Math.min(1, Math.min(edgeX, edgeY));

                // Only apply falloff near edges
                if (edgeFalloff < 1) {
                    height = height * (0.3 + edgeFalloff * 0.7);
                }

                map[y][x] = Utils.clamp(height, 0, 1);
            }
        }

        return map;
    }

    /**
     * Generate moisture map for biomes
     */
    generateMoistureMap() {
        const map = [];

        for (let y = 0; y < this.height; y++) {
            map[y] = [];
            for (let x = 0; x < this.width; x++) {
                // Base moisture from noise
                let moisture = Utils.smoothNoise2D(x + 1000, y + 1000, 25, 4, 0.55);

                // Add secondary noise layer for more variation
                moisture += Utils.smoothNoise2D(x + 2000, y + 2000, 15, 2, 0.3) * 0.3;

                // Coastal moisture boost - tiles near water are wetter
                // This will be applied after terrain is generated, so for now use position
                const distToEdge = Math.min(
                    x, this.width - x,
                    y, this.height - y
                ) / 20;
                moisture += Math.max(0, 0.2 - distToEdge * 0.1);

                map[y][x] = Utils.clamp(moisture, 0, 1);
            }
        }

        return map;
    }

    /**
     * Create a tile based on height and moisture
     */
    createTile(x, y, height, moisture) {
        let type;

        // Determine terrain type based on height
        if (height < Config.world.seaLevel - 0.12) {
            type = 'ocean';
        } else if (height < Config.world.seaLevel) {
            type = 'coast';
        } else if (height > Config.world.mountainLevel) {
            type = 'mountain';
        } else if (height > Config.world.mountainLevel - 0.08) {
            type = 'hills';
        } else {
            // Land biomes - better distribution
            // Normalize moisture for land tiles
            const landMoisture = moisture;

            // Use latitude for temperature effect (poles are cold)
            const latitudeRatio = Math.abs((y / this.height) - 0.5) * 2; // 0 at equator, 1 at poles

            if (latitudeRatio > 0.8 && landMoisture > 0.3) {
                // Far north/south = tundra
                type = 'tundra';
            } else if (landMoisture < 0.25 && latitudeRatio < 0.6) {
                // Low moisture, not at poles = desert
                type = 'desert';
            } else if (landMoisture < 0.45) {
                // Medium-low moisture = plains
                type = 'plains';
            } else {
                // Good moisture = grassland
                type = 'grassland';
            }
        }

        return {
            x,
            y,
            type,
            height,
            moisture,
            hasForest: false,
            hasRiver: false,
            resource: null,
            owner: null,
            city: null,
            yields: { ...Config.terrainYields[type] },
        };
    }

    /**
     * Add rivers flowing from mountains to sea
     */
    addRivers() {
        const riverCount = Math.floor((this.width + this.height) / 20);

        for (let i = 0; i < riverCount; i++) {
            // Find a mountain or hill tile to start
            let startX, startY;
            let attempts = 0;

            do {
                startX = Utils.randomInt(0, this.width - 1);
                startY = Utils.randomInt(0, this.height - 1);
                attempts++;
            } while (
                attempts < 100 &&
                !['mountain', 'hills'].includes(this.tiles[startY][startX].type)
            );

            if (attempts >= 100) continue;

            // Flow downhill to ocean
            let x = startX;
            let y = startY;
            let length = 0;
            const maxLength = 50;

            while (length < maxLength) {
                const tile = this.tiles[y][x];
                if (tile.type === 'ocean' || tile.type === 'coast') break;

                tile.hasRiver = true;
                tile.yields.food += 1; // Rivers boost food

                // Find lowest neighbor
                const neighbors = this.getNeighbors(x, y);
                let lowest = tile;
                let lowestHeight = tile.height;

                for (const n of neighbors) {
                    if (n.height < lowestHeight) {
                        lowest = n;
                        lowestHeight = n.height;
                    }
                }

                if (lowest === tile) break; // No lower neighbor

                x = lowest.x;
                y = lowest.y;
                length++;
            }
        }
    }

    /**
     * Add forests to appropriate tiles
     */
    addForests() {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const tile = this.tiles[y][x];

                if (['grassland', 'plains', 'hills'].includes(tile.type)) {
                    const forestChance = tile.moisture * Config.world.forestDensity;

                    if (Math.random() < forestChance) {
                        tile.hasForest = true;
                        tile.yields.production += 1;
                    }
                }
            }
        }
    }

    /**
     * Get neighboring tiles
     */
    getNeighbors(x, y) {
        const neighbors = [];
        const dirs = [
            [-1, 0], [1, 0], [0, -1], [0, 1],
            [-1, -1], [-1, 1], [1, -1], [1, 1]
        ];

        for (const [dx, dy] of dirs) {
            const nx = x + dx;
            const ny = y + dy;

            if (nx >= 0 && nx < this.width && ny >= 0 && ny < this.height) {
                neighbors.push(this.tiles[ny][nx]);
            }
        }

        return neighbors;
    }

    /**
     * Get tile at coordinates
     */
    getTile(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return null;
        }
        return this.tiles[y][x];
    }

    /**
     * Check if tile is land (not water)
     */
    isLand(x, y) {
        const tile = this.getTile(x, y);
        return tile && !['ocean', 'coast'].includes(tile.type);
    }

    /**
     * Check if tile is walkable (for units/settlers)
     */
    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile && tile.type !== 'ocean' && tile.type !== 'mountain';
    }

    /**
     * Find suitable starting positions for civilizations
     */
    findStartingPositions(count) {
        const positions = [];
        const minDistance = Math.max(10, Math.floor(Math.sqrt(this.width * this.height) / (count + 2)));

        // Find all suitable tiles - accept any land tile
        const candidates = [];
        const margin = 3;

        // Valid terrain for starting
        const validTerrain = ['grassland', 'plains', 'hills', 'desert', 'tundra', 'forest'];

        for (let y = margin; y < this.height - margin; y++) {
            for (let x = margin; x < this.width - margin; x++) {
                const tile = this.tiles[y][x];

                // Accept any walkable land tile
                if (validTerrain.includes(tile.type) ||
                    (tile.type !== 'ocean' && tile.type !== 'coast' && tile.type !== 'mountain')) {

                    // Score based on desirability
                    let score = 5;

                    // Prefer grassland/plains
                    if (tile.type === 'grassland') score += 5;
                    if (tile.type === 'plains') score += 3;

                    // Bonus for nearby water
                    const neighbors = this.getNeighbors(x, y);
                    const hasWater = neighbors.some(n => n.type === 'coast' || n.type === 'ocean');
                    if (hasWater) score += 3;

                    // Bonus for rivers
                    if (tile.hasRiver) score += 2;

                    // Moisture bonus
                    score += tile.moisture * 3;

                    candidates.push({ x, y, score });
                }
            }
        }

        console.log(`Found ${candidates.length} candidate tiles for starting positions`);

        // Sort by score (best first)
        candidates.sort((a, b) => b.score - a.score);

        // Shuffle top candidates for variety
        const topCount = Math.min(candidates.length, Math.floor(candidates.length * 0.3));
        const topCandidates = candidates.slice(0, topCount);
        Utils.shuffle(topCandidates);

        // Recombine
        const shuffledCandidates = [...topCandidates, ...candidates.slice(topCount)];

        // Pick positions with minimum distance constraint
        for (const candidate of shuffledCandidates) {
            if (positions.length >= count) break;

            const tooClose = positions.some(
                p => Utils.distance(p.x, p.y, candidate.x, candidate.y) < minDistance
            );

            if (!tooClose) {
                positions.push({ x: candidate.x, y: candidate.y });
            }
        }

        console.log(`Selected ${positions.length} starting positions`);
        return positions;
    }
}

// Make globally available
window.Terrain = Terrain;
