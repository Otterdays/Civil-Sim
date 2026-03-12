/**
 * Game Configuration - All tunable parameters
 */

const Config = {
    // World settings
    world: {
        width: 150,
        height: 120,
        tileSize: 32, // Pixels per tile
        seaLevel: 0.40,
        mountainLevel: 0.78,
        forestDensity: 0.45,
    },

    // Starting conditions
    start: {
        civilizations: 6,
        startingPop: 1,
        startingYear: -4000,
        yearsPerTick: 10,
    },

    // Time speeds (ms per tick)
    speeds: {
        paused: Infinity,
        normal: 1000,
        fast: 400,
        ultra: 100,
    },

    // City mechanics
    city: {
        minDistance: 5, // Minimum tiles between cities
        maxCities: 20, // Per civilization
        baseGrowthRate: 0.02,
        baseFoodConsumption: 2,
        baseProductionRate: 1,
        expansionThreshold: 10, // Population needed to found new city
        maxWorkRadius: 3,
    },

    // Resource yields per terrain type
    terrainYields: {
        ocean: { food: 1, production: 0, gold: 0 },
        coast: { food: 2, production: 0, gold: 1 },
        grassland: { food: 3, production: 1, gold: 0 },
        plains: { food: 2, production: 2, gold: 0 },
        desert: { food: 0, production: 1, gold: 1 },
        tundra: { food: 1, production: 1, gold: 0 },
        hills: { food: 1, production: 3, gold: 0 },
        mountain: { food: 0, production: 0, gold: 0 },
        forest: { food: 2, production: 2, gold: 0 },
    },

    // Terrain colors for rendering
    terrainColors: {
        ocean: '#1a4c7c',
        coast: '#2d7eb5',
        grassland: '#4a8f3c',
        plains: '#8b9f4a',
        desert: '#d4b968',
        tundra: '#a8b5a0',
        hills: '#6b7c54',
        mountain: '#5a5a5a',
        forest: '#2d5a2d',
    },

    // Resource types and their bonuses
    resources: {
        wheat: { food: 2, rarity: 0.15, terrain: ['grassland', 'plains'] },
        cattle: { food: 1, production: 1, rarity: 0.1, terrain: ['grassland', 'plains'] },
        fish: { food: 3, rarity: 0.2, terrain: ['coast', 'ocean'] },
        stone: { production: 2, rarity: 0.1, terrain: ['hills', 'plains'] },
        iron: { production: 2, rarity: 0.08, terrain: ['hills', 'mountain'] },
        gold: { gold: 3, rarity: 0.05, terrain: ['hills', 'desert'] },
        gems: { gold: 2, rarity: 0.04, terrain: ['hills', 'mountain'] },
        horses: { production: 1, rarity: 0.08, terrain: ['grassland', 'plains'] },
        ivory: { gold: 2, rarity: 0.03, terrain: ['plains', 'forest'] },
        furs: { gold: 1, rarity: 0.1, terrain: ['forest', 'tundra'] },
    },

    // Civilization names and colors
    civilizations: [
        { name: 'Romans', color: '#c41e3a', icon: '🏛️' },
        { name: 'Greeks', color: '#4169e1', icon: '⚱️' },
        { name: 'Egyptians', color: '#daa520', icon: '🏺' },
        { name: 'Chinese', color: '#ff4500', icon: '🏯' },
        { name: 'Persians', color: '#8b4513', icon: '🕌' },
        { name: 'Mayans', color: '#228b22', icon: '🌿' },
        { name: 'Vikings', color: '#4682b4', icon: '⚔️' },
        { name: 'Japanese', color: '#dc143c', icon: '🗾' },
        { name: 'Indians', color: '#ff8c00', icon: '🪷' },
        { name: 'Mongols', color: '#556b2f', icon: '🏹' },
    ],

    // City name pools per civilization
    cityNames: {
        Romans: ['Rome', 'Carthage', 'Alexandria', 'Antioch', 'Milan', 'Ravenna', 'Londinium', 'Lutetia'],
        Greeks: ['Athens', 'Sparta', 'Corinth', 'Thebes', 'Delphi', 'Olympia', 'Rhodes', 'Syracuse'],
        Egyptians: ['Thebes', 'Memphis', 'Luxor', 'Giza', 'Alexandria', 'Karnak', 'Heliopolis', 'Abydos'],
        Chinese: ['Beijing', 'Shanghai', 'Xian', 'Nanjing', 'Hangzhou', 'Luoyang', 'Kaifeng', 'Chengdu'],
        Persians: ['Persepolis', 'Susa', 'Pasargadae', 'Ecbatana', 'Babylon', 'Isfahan', 'Shiraz', 'Tabriz'],
        Mayans: ['Tikal', 'Chichen Itza', 'Palenque', 'Copan', 'Calakmul', 'Uxmal', 'Mayapan', 'Quirigua'],
        Vikings: ['Oslo', 'Uppsala', 'Hedeby', 'Birka', 'Jorvik', 'Trondheim', 'Roskilde', 'Sigtuna'],
        Japanese: ['Kyoto', 'Edo', 'Osaka', 'Nara', 'Kamakura', 'Hiroshima', 'Nagoya', 'Sendai'],
        Indians: ['Delhi', 'Pataliputra', 'Varanasi', 'Ujjain', 'Hampi', 'Agra', 'Jaipur', 'Mumbai'],
        Mongols: ['Karakorum', 'Sarai', 'Tabriz', 'Beijing', 'Samarkand', 'Bukhara', 'Urgench', 'Merv'],
    },

    // Era progression
    eras: [
        { name: 'Ancient Era', year: -4000, color: '#8b4513' },
        { name: 'Classical Era', year: -1000, color: '#daa520' },
        { name: 'Medieval Era', year: 500, color: '#4a4a4a' },
        { name: 'Renaissance', year: 1400, color: '#6b4c7a' },
        { name: 'Industrial Era', year: 1750, color: '#5a5a5a' },
        { name: 'Modern Era', year: 1900, color: '#2f4f4f' },
        { name: 'Information Era', year: 1980, color: '#1e3a5f' },
    ],

    // AI behavior weights
    ai: {
        expansionWeight: 0.4,
        militaryWeight: 0.3,
        economyWeight: 0.3,
        aggressiveness: 0.5, // Base chance of war
        peaceDesire: 0.3,    // Base chance of seeking peace
    },

    // Diplomacy settings
    diplomacy: {
        warWeariness: 0.05,   // Per turn war desire reduction
        relationDecay: 0.01,  // Natural relation decay to neutral
        tradeBonus: 0.1,      // Relation boost from trade
        borderFriction: -0.05, // Relation penalty for shared borders
    },

    // UI settings
    ui: {
        maxLogEntries: 50,
        minimapScale: 0.1,
        tooltipDelay: 500,
    },
};

// Make globally available
window.Config = Config;
