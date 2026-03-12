/**
 * Technology System
 */

const Technologies = {
    // Ancient Era
    agriculture: { era: 0, name: 'Agriculture', cost: 50, unlocks: ['granary'] },
    pottery: { era: 0, name: 'Pottery', cost: 50, unlocks: ['pottery_works'] },
    animalHusbandry: { era: 0, name: 'Animal Husbandry', cost: 60, unlocks: ['pasture'] },
    mining: { era: 0, name: 'Mining', cost: 60, unlocks: ['mine'] },
    sailing: { era: 0, name: 'Sailing', cost: 80, unlocks: ['fishing_boats'] },
    archery: { era: 0, name: 'Archery', cost: 70, unlocks: ['archers'] },
    bronzeWorking: { era: 0, name: 'Bronze Working', cost: 100, unlocks: ['spearmen'] },
    writing: { era: 0, name: 'Writing', cost: 100, unlocks: ['library'] },

    // Classical Era
    ironWorking: { era: 1, name: 'Iron Working', cost: 150, unlocks: ['swordsmen'] },
    mathematics: { era: 1, name: 'Mathematics', cost: 150, unlocks: ['catapult'] },
    currency: { era: 1, name: 'Currency', cost: 180, unlocks: ['market'] },
    construction: { era: 1, name: 'Construction', cost: 200, unlocks: ['walls'] },
    engineering: { era: 1, name: 'Engineering', cost: 220, unlocks: ['aqueduct'] },
    philosophy: { era: 1, name: 'Philosophy', cost: 180, unlocks: ['temple'] },

    // Medieval Era
    feudalism: { era: 2, name: 'Feudalism', cost: 300, unlocks: ['castle'] },
    machinery: { era: 2, name: 'Machinery', cost: 350, unlocks: ['crossbowmen'] },
    steelWorking: { era: 2, name: 'Steel Working', cost: 400, unlocks: ['knights'] },
    compass: { era: 2, name: 'Compass', cost: 350, unlocks: ['harbor'] },
    education: { era: 2, name: 'Education', cost: 450, unlocks: ['university'] },

    // Renaissance  
    printing: { era: 3, name: 'Printing Press', cost: 500, unlocks: ['printing_house'] },
    gunpowder: { era: 3, name: 'Gunpowder', cost: 550, unlocks: ['musketmen'] },
    banking: { era: 3, name: 'Banking', cost: 500, unlocks: ['bank'] },
    astronomy: { era: 3, name: 'Astronomy', cost: 600, unlocks: ['observatory'] },

    // Industrial Era
    industrialization: { era: 4, name: 'Industrialization', cost: 800, unlocks: ['factory'] },
    railroads: { era: 4, name: 'Railroads', cost: 800, unlocks: ['railroad'] },
    rifling: { era: 4, name: 'Rifling', cost: 750, unlocks: ['riflemen'] },
    electricity: { era: 4, name: 'Electricity', cost: 1000, unlocks: ['power_plant'] },

    // Modern Era
    radio: { era: 5, name: 'Radio', cost: 1200, unlocks: ['broadcast_tower'] },
    flight: { era: 5, name: 'Flight', cost: 1300, unlocks: ['airport'] },
    plastics: { era: 5, name: 'Plastics', cost: 1400, unlocks: ['research_lab'] },
    nuclear: { era: 5, name: 'Nuclear Fission', cost: 1800, unlocks: ['nuclear_plant'] },

    // Information Era
    computers: { era: 6, name: 'Computers', cost: 2000, unlocks: ['data_center'] },
    internet: { era: 6, name: 'Internet', cost: 2500, unlocks: ['network_hub'] },
    robotics: { era: 6, name: 'Robotics', cost: 3000, unlocks: ['automation'] },
};

/**
 * Technology Manager for a civilization
 */
class TechManager {
    constructor(civ) {
        this.civ = civ;
        this.researched = new Set();
        this.currentResearch = null;
        this.researchProgress = 0;
    }

    /**
     * Get available technologies to research
     */
    getAvailable() {
        return Object.entries(Technologies)
            .filter(([key, tech]) => {
                if (this.researched.has(key)) return false;
                if (tech.era > this.civ.currentEra) return false;
                return true;
            })
            .map(([key, tech]) => ({ key, ...tech }));
    }

    /**
     * Start researching a technology
     */
    startResearch(techKey) {
        if (this.researched.has(techKey)) return false;
        this.currentResearch = techKey;
        this.researchProgress = 0;
        return true;
    }

    /**
     * Add science toward current research
     */
    addScience(amount) {
        if (!this.currentResearch) {
            // Auto-select next tech
            const available = this.getAvailable();
            if (available.length > 0) {
                this.currentResearch = Utils.randomChoice(available).key;
            } else {
                return null;
            }
        }

        this.researchProgress += amount;
        const tech = Technologies[this.currentResearch];

        if (this.researchProgress >= tech.cost) {
            this.researched.add(this.currentResearch);
            const completed = this.currentResearch;
            this.currentResearch = null;
            this.researchProgress = 0;
            return { completed, tech };
        }

        return null;
    }

    /**
     * Check if a technology is researched
     */
    hasResearched(techKey) {
        return this.researched.has(techKey);
    }

    /**
     * Get progress toward current research
     */
    getProgress() {
        if (!this.currentResearch) return { tech: null, progress: 0, total: 0 };
        const tech = Technologies[this.currentResearch];
        return {
            tech: { key: this.currentResearch, ...tech },
            progress: this.researchProgress,
            total: tech.cost,
        };
    }
}

// Make globally available
window.Technologies = Technologies;
window.TechManager = TechManager;
