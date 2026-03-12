/**
 * Diplomacy System
 */

class DiplomacyManager {
    constructor(game) {
        this.game = game;
        this.treatiesLog = [];
    }

    /**
     * Get relationship status between two civs
     */
    getStatus(civ1, civ2) {
        if (civ1.atWarWith.has(civ2.id)) {
            return 'war';
        }
        if (civ1.alliances.has(civ2.id)) {
            return 'alliance';
        }

        const relation = civ1.getRelation(civ2.id);

        if (relation >= 50) return 'friendly';
        if (relation >= 10) return 'warm';
        if (relation >= -10) return 'neutral';
        if (relation >= -50) return 'cold';
        return 'hostile';
    }

    /**
     * Get status color for UI
     */
    getStatusColor(status) {
        const colors = {
            war: '#ef4444',
            hostile: '#f97316',
            cold: '#eab308',
            neutral: '#6b7280',
            warm: '#84cc16',
            friendly: '#22c55e',
            alliance: '#3b82f6',
        };
        return colors[status] || '#6b7280';
    }

    /**
     * Process automatic diplomacy between all civs
     */
    processAutoDiplomacy() {
        const civs = this.game.civilizations.filter(c => !c.isEliminated);

        for (let i = 0; i < civs.length; i++) {
            for (let j = i + 1; j < civs.length; j++) {
                const civ1 = civs[i];
                const civ2 = civs[j];

                // Check for border conflicts
                if (civ1.sharesBorderWith(civ2, this.game.terrain)) {
                    // Tensions can arise
                    const tension = Math.random() < 0.1;
                    if (tension) {
                        civ1.modifyRelation(civ2.id, -5);
                        civ2.modifyRelation(civ1.id, -5);
                    }
                }

                // Check for trade opportunities
                if (!civ1.atWarWith.has(civ2.id) && !civ2.atWarWith.has(civ1.id)) {
                    // Random trade event
                    if (Math.random() < 0.05) {
                        this.setupTrade(civ1, civ2);
                    }
                }
            }
        }
    }

    /**
     * Setup trade between two civs
     */
    setupTrade(civ1, civ2) {
        // Simple trade: exchange gold for relationship boost
        if (civ1.treasury > 20 && civ2.treasury > 20) {
            civ1.modifyRelation(civ2.id, Config.diplomacy.tradeBonus * 100);
            civ2.modifyRelation(civ1.id, Config.diplomacy.tradeBonus * 100);

            this.game.logEvent(
                `💰 ${civ1.name} and ${civ2.name} established trade!`,
                'trade'
            );
        }
    }

    /**
     * Form alliance between two civs
     */
    formAlliance(civ1, civ2) {
        if (civ1.atWarWith.has(civ2.id)) return false;

        civ1.alliances.add(civ2.id);
        civ2.alliances.add(civ1.id);

        civ1.modifyRelation(civ2.id, 30);
        civ2.modifyRelation(civ1.id, 30);

        this.game.logEvent(
            `🤝 ${civ1.name} and ${civ2.name} formed an alliance!`,
            'peace'
        );

        return true;
    }

    /**
     * Count active wars
     */
    countWars() {
        const pairs = new Set();

        for (const civ of this.game.civilizations) {
            for (const warId of civ.atWarWith) {
                const key = [civ.id, warId].sort().join('-');
                pairs.add(key);
            }
        }

        return pairs.size;
    }

    /**
     * Count active alliances
     */
    countAlliances() {
        const pairs = new Set();

        for (const civ of this.game.civilizations) {
            for (const allyId of civ.alliances) {
                const key = [civ.id, allyId].sort().join('-');
                pairs.add(key);
            }
        }

        return pairs.size;
    }

    /**
     * Get diplomacy summary for a civ
     */
    getDiplomacySummary(civ) {
        const summary = [];

        for (const other of this.game.civilizations) {
            if (other.id === civ.id || other.isEliminated) continue;

            const status = this.getStatus(civ, other);
            const relation = civ.getRelation(other.id);

            summary.push({
                civ: other,
                status,
                relation: Math.round(relation),
                color: this.getStatusColor(status),
            });
        }

        return summary;
    }
}

// Make globally available
window.DiplomacyManager = DiplomacyManager;
