/**
 * Resource System
 */

class Resources {
    constructor(terrain) {
        this.terrain = terrain;
    }

    /**
     * Distribute resources across the map
     */
    distributeResources() {
        console.log('Distributing resources...');

        for (let y = 0; y < this.terrain.height; y++) {
            for (let x = 0; x < this.terrain.width; x++) {
                const tile = this.terrain.getTile(x, y);

                // Check each resource type
                for (const [resourceName, resource] of Object.entries(Config.resources)) {
                    // Check if terrain is valid for this resource
                    if (!resource.terrain.includes(tile.type)) continue;

                    // Random chance to spawn
                    if (Math.random() < resource.rarity) {
                        tile.resource = {
                            name: resourceName,
                            ...resource,
                        };

                        // Add resource yields to tile
                        if (resource.food) tile.yields.food += resource.food;
                        if (resource.production) tile.yields.production += resource.production;
                        if (resource.gold) tile.yields.gold += resource.gold;

                        break; // Only one resource per tile
                    }
                }
            }
        }

        console.log('Resources distributed!');
    }

    /**
     * Get resource icon for display
     */
    static getIcon(resourceName) {
        const icons = {
            wheat: '🌾',
            cattle: '🐄',
            fish: '🐟',
            stone: '🪨',
            iron: '⚙️',
            gold: '💰',
            gems: '💎',
            horses: '🐴',
            ivory: '🦣',
            furs: '🦊',
        };
        return icons[resourceName] || '❓';
    }
}

// Make globally available
window.Resources = Resources;
