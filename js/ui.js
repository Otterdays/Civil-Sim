/**
 * UI Manager
 */

class UI {
    constructor(game) {
        this.game = game;

        // Cache DOM elements
        this.elements = {
            gameYear: document.getElementById('game-year'),
            currentEra: document.getElementById('current-era'),
            speedLabel: document.getElementById('speed-label'),
            civList: document.getElementById('civ-list'),
            detailPanel: document.getElementById('detail-panel'),
            detailTitle: document.getElementById('detail-title'),
            detailContent: document.getElementById('detail-content'),
            logContent: document.getElementById('log-content'),
            statTotalCities: document.getElementById('stat-total-cities'),
            statWorldPop: document.getElementById('stat-world-pop'),
            statWars: document.getElementById('stat-wars'),
            statAlliances: document.getElementById('stat-alliances'),
        };

        this.setupEventListeners();
    }

    /**
     * Setup UI event listeners
     */
    setupEventListeners() {
        // Time controls
        document.getElementById('btn-pause').addEventListener('click', () => {
            this.game.setSpeed('paused');
            this.updateSpeedButtons();
        });

        document.getElementById('btn-play').addEventListener('click', () => {
            this.game.setSpeed('normal');
            this.updateSpeedButtons();
        });

        document.getElementById('btn-fast').addEventListener('click', () => {
            this.game.setSpeed('fast');
            this.updateSpeedButtons();
        });

        document.getElementById('btn-ultra').addEventListener('click', () => {
            this.game.setSpeed('ultra');
            this.updateSpeedButtons();
        });

        // Map controls
        document.getElementById('btn-zoom-in').addEventListener('click', () => {
            this.game.renderer.zoomIn();
        });

        document.getElementById('btn-zoom-out').addEventListener('click', () => {
            this.game.renderer.zoomOut();
        });

        document.getElementById('btn-reset-view').addEventListener('click', () => {
            this.game.renderer.resetView();
        });

        // Detail panel close
        document.getElementById('close-detail').addEventListener('click', () => {
            this.hideDetailPanel();
        });

        // Event log toggle
        document.getElementById('toggle-log').addEventListener('click', (e) => {
            const content = document.getElementById('log-content');
            const isHidden = content.style.display === 'none';
            content.style.display = isHidden ? 'block' : 'none';
            e.target.textContent = isHidden ? '−' : '+';
        });
    }

    /**
     * Update speed control buttons
     */
    updateSpeedButtons() {
        const speed = this.game.currentSpeed;
        const buttons = {
            'btn-pause': 'paused',
            'btn-play': 'normal',
            'btn-fast': 'fast',
            'btn-ultra': 'ultra',
        };

        for (const [id, spd] of Object.entries(buttons)) {
            const btn = document.getElementById(id);
            btn.classList.toggle('active', speed === spd);
        }

        // Update speed label
        const labels = { paused: '⏸', normal: '1x', fast: '2x', ultra: '5x' };
        this.elements.speedLabel.textContent = labels[speed] || '1x';
    }

    /**
     * Update all UI elements
     */
    update() {
        this.updateYearDisplay();
        this.updateCivList();
        this.updateStats();
    }

    /**
     * Update year and era display
     */
    updateYearDisplay() {
        this.elements.gameYear.textContent = Utils.formatYear(this.game.year);

        // Determine current era from any active civ
        const activeCiv = this.game.civilizations.find(c => !c.isEliminated);
        if (activeCiv) {
            const era = activeCiv.getEra();
            this.elements.currentEra.textContent = era.name;
        }
    }

    /**
     * Update civilization list in sidebar
     */
    updateCivList() {
        const container = this.elements.civList;
        container.innerHTML = '';

        // Sort civs by population
        const sortedCivs = [...this.game.civilizations]
            .sort((a, b) => b.totalPopulation - a.totalPopulation);

        for (const civ of sortedCivs) {
            const card = this.createCivCard(civ);
            container.appendChild(card);
        }
    }

    /**
     * Create a civilization card element
     */
    createCivCard(civ) {
        const card = document.createElement('div');
        card.className = `civ-card${civ.isEliminated ? ' eliminated' : ''}`;
        card.style.setProperty('--civ-color', civ.color);

        const info = civ.getInfo();

        card.innerHTML = `
            <div class="civ-name">
                <span class="civ-icon">${civ.icon}</span>
                ${civ.name}
            </div>
            <div class="civ-stats">
                <div class="civ-stat">
                    <span class="civ-stat-icon">🏙️</span>
                    <span>${info.cities}</span>
                </div>
                <div class="civ-stat">
                    <span class="civ-stat-icon">👥</span>
                    <span>${Utils.formatNumber(info.population)}</span>
                </div>
                <div class="civ-stat">
                    <span class="civ-stat-icon">💰</span>
                    <span>${Math.floor(info.treasury)}</span>
                </div>
                <div class="civ-stat">
                    <span class="civ-stat-icon">📊</span>
                    <span>${info.era.split(' ')[0]}</span>
                </div>
            </div>
            ${this.createRelationDots(civ)}
        `;

        card.addEventListener('click', () => {
            this.showCivDetails(civ);
        });

        return card;
    }

    /**
     * Create relationship indicator dots
     */
    createRelationDots(civ) {
        if (civ.isEliminated) return '';

        let dots = '<div class="civ-relations">';

        for (const other of this.game.civilizations) {
            if (other.id === civ.id || other.isEliminated) continue;

            let status = 'neutral';
            if (civ.atWarWith.has(other.id)) {
                status = 'war';
            } else if (civ.alliances.has(other.id)) {
                status = 'ally';
            } else if (civ.getRelation(other.id) < -30) {
                status = 'hostile';
            }

            dots += `<div class="relation-dot ${status}" title="${other.name}: ${status}"></div>`;
        }

        dots += '</div>';
        return dots;
    }

    /**
     * Show civilization details in side panel
     */
    showCivDetails(civ) {
        const panel = this.elements.detailPanel;
        panel.classList.remove('hidden');

        this.elements.detailTitle.innerHTML = `${civ.icon} ${civ.name}`;

        const info = civ.getInfo();
        let content = `
            <div class="detail-section">
                <h3 class="detail-section-title">Overview</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <div class="detail-item-label">Era</div>
                        <div class="detail-item-value">${info.era}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">Population</div>
                        <div class="detail-item-value">${Utils.formatNumber(info.population)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">Treasury</div>
                        <div class="detail-item-value">💰 ${Math.floor(info.treasury)}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">Focus</div>
                        <div class="detail-item-value">${info.focus}</div>
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <h3 class="detail-section-title">Cities (${civ.cities.length})</h3>
                <div class="city-list">
        `;

        for (const city of civ.cities) {
            const cityInfo = city.getInfo();
            content += `
                <div class="city-list-item${city.isCapital ? ' capital' : ''}" 
                     data-x="${city.x}" data-y="${city.y}">
                    <span class="city-name">
                        ${city.isCapital ? '⭐' : '🏠'} ${city.name}
                    </span>
                    <span class="city-pop">Pop: ${cityInfo.population}</span>
                </div>
            `;
        }

        content += `
                </div>
            </div>
            
            <div class="detail-section">
                <h3 class="detail-section-title">Diplomacy</h3>
        `;

        const diplomacy = this.game.diplomacy.getDiplomacySummary(civ);
        for (const rel of diplomacy) {
            content += `
                <div class="detail-item" style="margin-bottom: 8px;">
                    <div class="detail-item-label" style="display: flex; justify-content: space-between;">
                        <span>${rel.civ.icon} ${rel.civ.name}</span>
                        <span style="color: ${rel.color}">${rel.status}</span>
                    </div>
                </div>
            `;
        }

        content += '</div>';
        this.elements.detailContent.innerHTML = content;

        // Add click handlers for city items
        const cityItems = this.elements.detailContent.querySelectorAll('.city-list-item');
        for (const item of cityItems) {
            item.addEventListener('click', () => {
                const x = parseInt(item.dataset.x);
                const y = parseInt(item.dataset.y);
                this.game.renderer.centerOn(x, y);
            });
        }
    }

    /**
     * Show tile details
     */
    showTileDetails(tile) {
        const panel = this.elements.detailPanel;
        panel.classList.remove('hidden');

        const typeName = tile.type.charAt(0).toUpperCase() + tile.type.slice(1);
        this.elements.detailTitle.textContent = typeName;

        let content = `
            <div class="detail-section">
                <h3 class="detail-section-title">Terrain</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <div class="detail-item-label">Position</div>
                        <div class="detail-item-value">(${tile.x}, ${tile.y})</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">Height</div>
                        <div class="detail-item-value">${Math.floor(tile.height * 100)}m</div>
                    </div>
                </div>
            </div>
            
            <div class="detail-section">
                <h3 class="detail-section-title">Yields</h3>
                <div class="detail-grid">
                    <div class="detail-item">
                        <div class="detail-item-label">🌾 Food</div>
                        <div class="detail-item-value">${tile.yields.food}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">⚙️ Production</div>
                        <div class="detail-item-value">${tile.yields.production}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-item-label">💰 Gold</div>
                        <div class="detail-item-value">${tile.yields.gold}</div>
                    </div>
                </div>
            </div>
        `;

        // Features
        const features = [];
        if (tile.hasForest) features.push('🌲 Forest');
        if (tile.hasRiver) features.push('🌊 River');
        if (tile.resource) features.push(`${Resources.getIcon(tile.resource.name)} ${tile.resource.name}`);

        if (features.length > 0) {
            content += `
                <div class="detail-section">
                    <h3 class="detail-section-title">Features</h3>
                    <div class="detail-item" style="margin-bottom: 8px;">
                        ${features.join('<br>')}
                    </div>
                </div>
            `;
        }

        // Owner info
        if (tile.owner) {
            const owner = this.game.civilizations.find(c => c.id === tile.owner);
            if (owner) {
                content += `
                    <div class="detail-section">
                        <h3 class="detail-section-title">Territory</h3>
                        <div class="detail-item">
                            <div class="detail-item-label">Owner</div>
                            <div class="detail-item-value">${owner.icon} ${owner.name}</div>
                        </div>
                    </div>
                `;
            }
        }

        // City info
        if (tile.city) {
            const cityInfo = tile.city.getInfo();
            content += `
                <div class="detail-section">
                    <h3 class="detail-section-title">City: ${tile.city.name}</h3>
                    <div class="detail-grid">
                        <div class="detail-item">
                            <div class="detail-item-label">Population</div>
                            <div class="detail-item-value">${cityInfo.population}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-item-label">Growth</div>
                            <div class="detail-item-value ${cityInfo.netFood >= 0 ? 'text-green' : 'text-red'}">
                                ${cityInfo.netFood >= 0 ? '+' : ''}${cityInfo.netFood.toFixed(1)}
                            </div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-item-label">Production</div>
                            <div class="detail-item-value">⚙️ ${cityInfo.production}</div>
                        </div>
                        <div class="detail-item">
                            <div class="detail-item-label">Territory</div>
                            <div class="detail-item-value">${cityInfo.territory} tiles</div>
                        </div>
                    </div>
                </div>
            `;
        }

        this.elements.detailContent.innerHTML = content;
    }

    /**
     * Hide detail panel
     */
    hideDetailPanel() {
        this.elements.detailPanel.classList.add('hidden');
    }

    /**
     * Update global stats
     */
    updateStats() {
        let totalCities = 0;
        let totalPop = 0;

        for (const civ of this.game.civilizations) {
            if (!civ.isEliminated) {
                totalCities += civ.cities.length;
                totalPop += civ.totalPopulation;
            }
        }

        this.elements.statTotalCities.textContent = totalCities;
        this.elements.statWorldPop.textContent = Utils.formatNumber(totalPop);
        this.elements.statWars.textContent = this.game.diplomacy.countWars();
        this.elements.statAlliances.textContent = this.game.diplomacy.countAlliances();
    }

    /**
     * Add event to log
     */
    addLogEntry(message, type = 'info') {
        const container = this.elements.logContent;
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `
            <span class="log-year">${Utils.formatYear(this.game.year)}</span>
            ${message}
        `;

        container.insertBefore(entry, container.firstChild);

        // Limit log entries
        while (container.children.length > Config.ui.maxLogEntries) {
            container.removeChild(container.lastChild);
        }
    }
}

// Make globally available
window.UI = UI;
