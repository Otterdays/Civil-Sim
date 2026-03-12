/**
 * Map Renderer
 */

class Renderer {
    constructor(canvas, minimap) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.minimap = minimap;
        this.minimapCtx = minimap.getContext('2d');

        // View state
        this.offsetX = 0;
        this.offsetY = 0;
        this.zoom = 1;
        this.tileSize = Config.world.tileSize;

        // Dragging
        this.isDragging = false;
        this.lastMouseX = 0;
        this.lastMouseY = 0;

        // Selection
        this.selectedTile = null;
        this.hoveredTile = null;

        // Cached terrain
        this.terrainBuffer = null;
        this.needsTerrainRedraw = true;

        // Setup
        this.resize();
        this.setupEvents();
    }

    /**
     * Handle window resize
     */
    resize() {
        // Get the canvas's actual display size from CSS
        const rect = this.canvas.getBoundingClientRect();

        // Set canvas internal dimensions to match display size (prevents scaling issues)
        // This is critical for correct mouse coordinate calculation
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;

        // Minimap size
        this.minimap.width = 176;
        this.minimap.height = 176;

        this.needsTerrainRedraw = true;
    }

    /**
     * Setup mouse/touch events
     */
    setupEvents() {
        // Store mouse position for dragging
        let dragStartX = 0;
        let dragStartY = 0;

        // Pan with mouse drag
        this.canvas.addEventListener('mousedown', (e) => {
            this.isDragging = true;
            dragStartX = e.clientX;
            dragStartY = e.clientY;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            this.canvas.style.cursor = 'grabbing';
        });

        // Track mouse movement on canvas specifically
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isDragging) {
                const dx = e.clientX - this.lastMouseX;
                const dy = e.clientY - this.lastMouseY;
                this.offsetX += dx;
                this.offsetY += dy;
                this.lastMouseX = e.clientX;
                this.lastMouseY = e.clientY;
            }

            // Use offsetX/offsetY which are relative to the canvas element
            this.updateHoveredTileFromOffset(e.offsetX, e.offsetY);
        });

        window.addEventListener('mouseup', () => {
            this.isDragging = false;
            this.canvas.style.cursor = 'grab';
        });

        // Zoom with wheel
        this.canvas.addEventListener('wheel', (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            const newZoom = Utils.clamp(this.zoom * delta, 0.3, 3);

            // Use offsetX/offsetY for zoom center (already relative to canvas)
            const mx = e.offsetX;
            const my = e.offsetY;

            const worldX = (mx - this.offsetX) / this.zoom;
            const worldY = (my - this.offsetY) / this.zoom;

            this.zoom = newZoom;
            this.tileSize = Config.world.tileSize * this.zoom;

            this.offsetX = mx - worldX * this.zoom;
            this.offsetY = my - worldY * this.zoom;

            this.needsTerrainRedraw = true;
        });

        // Click to select - use offsetX/offsetY
        this.canvas.addEventListener('click', (e) => {
            const moved = Math.abs(e.clientX - dragStartX) > 5 || Math.abs(e.clientY - dragStartY) > 5;
            if (!moved) {
                this.selectTileFromOffset(e.offsetX, e.offsetY);
            }
        });

        // Window resize
        window.addEventListener('resize', () => this.resize());
    }

    /**
     * Update hovered tile using canvas-relative coordinates
     */
    updateHoveredTileFromOffset(canvasX, canvasY) {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        const tileX = Math.floor((canvasX - this.offsetX) / this.tileSize);
        const tileY = Math.floor((canvasY - this.offsetY) / this.tileSize);

        this.hoveredTile = terrain.getTile(tileX, tileY);
    }

    /**
     * Select tile using canvas-relative coordinates
     */
    selectTileFromOffset(canvasX, canvasY) {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        const tileX = Math.floor((canvasX - this.offsetX) / this.tileSize);
        const tileY = Math.floor((canvasY - this.offsetY) / this.tileSize);

        this.selectedTile = terrain.getTile(tileX, tileY);

        if (window.ui && this.selectedTile) {
            window.ui.showTileDetails(this.selectedTile);
        }
    }

    /**
     * Update hovered tile
     */
    updateHoveredTile(clientX, clientY) {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        // Always get fresh rect for accuracy
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const tileX = Math.floor((x - this.offsetX) / this.tileSize);
        const tileY = Math.floor((y - this.offsetY) / this.tileSize);

        this.hoveredTile = terrain.getTile(tileX, tileY);
    }

    /**
     * Select tile on click
     */
    selectTile(clientX, clientY) {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        // Always get fresh rect for accuracy
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        const tileX = Math.floor((x - this.offsetX) / this.tileSize);
        const tileY = Math.floor((y - this.offsetY) / this.tileSize);

        this.selectedTile = terrain.getTile(tileX, tileY);

        // Trigger UI update
        if (window.ui && this.selectedTile) {
            window.ui.showTileDetails(this.selectedTile);
        }
    }

    /**
     * Center view on coordinates
     */
    centerOn(x, y) {
        const screenX = this.canvas.width / 2;
        const screenY = this.canvas.height / 2;

        this.offsetX = screenX - (x * this.tileSize);
        this.offsetY = screenY - (y * this.tileSize);
    }

    /**
     * Reset view to center of map
     */
    resetView() {
        const terrain = window.game?.terrain;
        if (!terrain) return;

        this.zoom = 1;
        this.tileSize = Config.world.tileSize;
        this.centerOn(terrain.width / 2, terrain.height / 2);
        this.needsTerrainRedraw = true;
    }

    /**
     * Zoom controls
     */
    zoomIn() {
        this.zoom = Utils.clamp(this.zoom * 1.2, 0.3, 3);
        this.tileSize = Config.world.tileSize * this.zoom;
        this.needsTerrainRedraw = true;
    }

    zoomOut() {
        this.zoom = Utils.clamp(this.zoom * 0.8, 0.3, 3);
        this.tileSize = Config.world.tileSize * this.zoom;
        this.needsTerrainRedraw = true;
    }

    /**
     * Main render loop
     */
    render(game) {
        // Clear canvas with gradient background
        const bgGradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        bgGradient.addColorStop(0, '#0d1117');
        bgGradient.addColorStop(1, '#0a0e14');
        this.ctx.fillStyle = bgGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        if (!game.terrain) return;

        // Draw terrain
        this.drawTerrain(game.terrain);

        // Draw territory overlays
        this.drawTerritories(game);

        // Draw war connection lines between capitals at war
        this.drawWarLines(game);

        // Draw cities
        this.drawCities(game);

        // Draw units (peons walking around)
        this.drawUnits(game);

        // Draw selection/hover
        this.drawSelection();

        // Draw tooltip
        if (this.hoveredTile && !this.isDragging) {
            this.drawTooltip();
        }

        // Subtle vignette effect
        this.drawVignette();

        // Update minimap
        this.drawMinimap(game);
    }

    /**
     * Draw connection lines between capitals at war
     */
    drawWarLines(game) {
        const time = performance.now() * 0.001;
        const drawnPairs = new Set();

        for (const civ of game.civilizations) {
            if (civ.isEliminated || !civ.capital) continue;

            for (const enemyId of civ.atWarWith) {
                // Avoid drawing same line twice
                const pairKey = [civ.id, enemyId].sort().join('-');
                if (drawnPairs.has(pairKey)) continue;
                drawnPairs.add(pairKey);

                const enemy = game.civilizations.find(c => c.id === enemyId);
                if (!enemy || enemy.isEliminated || !enemy.capital) continue;

                const x1 = civ.capital.x * this.tileSize + this.offsetX + this.tileSize / 2;
                const y1 = civ.capital.y * this.tileSize + this.offsetY + this.tileSize / 2;
                const x2 = enemy.capital.x * this.tileSize + this.offsetX + this.tileSize / 2;
                const y2 = enemy.capital.y * this.tileSize + this.offsetY + this.tileSize / 2;

                // Animated dashed line
                this.ctx.save();
                this.ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + Math.sin(time * 3) * 0.2})`;
                this.ctx.lineWidth = 2;
                this.ctx.setLineDash([10, 5]);
                this.ctx.lineDashOffset = -time * 20;

                this.ctx.beginPath();
                this.ctx.moveTo(x1, y1);
                this.ctx.lineTo(x2, y2);
                this.ctx.stroke();

                // War icon at midpoint
                const midX = (x1 + x2) / 2;
                const midY = (y1 + y2) / 2;
                this.ctx.font = '16px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText('⚔️', midX, midY);

                this.ctx.restore();
            }
        }
    }

    /**
     * Draw subtle vignette effect around edges
     */
    drawVignette() {
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2,
            Math.min(this.canvas.width, this.canvas.height) * 0.3,
            this.canvas.width / 2, this.canvas.height / 2,
            Math.max(this.canvas.width, this.canvas.height) * 0.7
        );
        gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Draw terrain tiles with enhanced visuals
     */
    drawTerrain(terrain) {
        const startX = Math.max(0, Math.floor(-this.offsetX / this.tileSize));
        const startY = Math.max(0, Math.floor(-this.offsetY / this.tileSize));
        const endX = Math.min(terrain.width, Math.ceil((this.canvas.width - this.offsetX) / this.tileSize));
        const endY = Math.min(terrain.height, Math.ceil((this.canvas.height - this.offsetY) / this.tileSize));

        // Animation time for water shimmer
        const time = performance.now() * 0.001;

        for (let y = startY; y < endY; y++) {
            for (let x = startX; x < endX; x++) {
                const tile = terrain.tiles[y][x];
                const screenX = x * this.tileSize + this.offsetX;
                const screenY = y * this.tileSize + this.offsetY;

                // Enhanced base terrain color with gradients
                if (tile.type === 'ocean' || tile.type === 'coast') {
                    // Animated water effect
                    const waveOffset = Math.sin(time + x * 0.3 + y * 0.2) * 0.1;
                    const baseColor = tile.type === 'ocean' ? [26, 76, 124] : [45, 126, 181];
                    const shimmer = Math.sin(time * 2 + x * 0.5 + y * 0.7) * 15;

                    this.ctx.fillStyle = `rgb(${baseColor[0] + shimmer}, ${baseColor[1] + shimmer + waveOffset * 20}, ${baseColor[2] + shimmer})`;
                    this.ctx.fillRect(screenX, screenY, this.tileSize + 1, this.tileSize + 1);

                    // Wave highlights
                    if (this.tileSize > 12) {
                        const waveAlpha = (Math.sin(time * 3 + x * 0.8 + y * 0.4) + 1) * 0.08;
                        this.ctx.fillStyle = `rgba(255, 255, 255, ${waveAlpha})`;
                        this.ctx.fillRect(screenX, screenY, this.tileSize + 1, this.tileSize * 0.3);
                    }
                } else {
                    // Land terrain with enhanced colors
                    this.ctx.fillStyle = Config.terrainColors[tile.type];
                    this.ctx.fillRect(screenX, screenY, this.tileSize + 1, this.tileSize + 1);

                    // Height-based lighting (more dramatic)
                    const shade = (tile.height - 0.5) * 40;
                    if (shade > 0) {
                        // Sunlit side
                        this.ctx.fillStyle = `rgba(255, 248, 220, ${Math.abs(shade) / 120})`;
                    } else {
                        // Shadow side
                        this.ctx.fillStyle = `rgba(20, 20, 40, ${Math.abs(shade) / 80})`;
                    }
                    this.ctx.fillRect(screenX, screenY, this.tileSize + 1, this.tileSize + 1);

                    // Texture noise for larger tiles
                    if (this.tileSize > 20 && tile.type !== 'mountain') {
                        const noise = (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
                        this.ctx.fillStyle = `rgba(0, 0, 0, ${noise * 0.05})`;
                        this.ctx.fillRect(screenX, screenY, this.tileSize + 1, this.tileSize + 1);
                    }
                }

                // Enhanced mountain rendering
                if (tile.type === 'mountain' && this.tileSize > 8) {
                    const peakX = screenX + this.tileSize / 2;
                    const peakY = screenY + this.tileSize * 0.2;

                    // Mountain shadow
                    this.ctx.fillStyle = 'rgba(30, 30, 40, 0.4)';
                    this.ctx.beginPath();
                    this.ctx.moveTo(peakX, peakY);
                    this.ctx.lineTo(screenX + this.tileSize * 0.9, screenY + this.tileSize);
                    this.ctx.lineTo(screenX + this.tileSize * 0.5, screenY + this.tileSize);
                    this.ctx.closePath();
                    this.ctx.fill();

                    // Snow cap
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
                    this.ctx.beginPath();
                    this.ctx.moveTo(peakX, peakY);
                    this.ctx.lineTo(peakX - this.tileSize * 0.15, peakY + this.tileSize * 0.25);
                    this.ctx.lineTo(peakX + this.tileSize * 0.15, peakY + this.tileSize * 0.25);
                    this.ctx.closePath();
                    this.ctx.fill();
                }

                // Enhanced forest overlay with multiple trees
                if (tile.hasForest && this.tileSize > 10) {
                    const treeSize = this.tileSize / 4;
                    const positions = [
                        [0.3, 0.4], [0.7, 0.3], [0.5, 0.7], [0.25, 0.7], [0.75, 0.65]
                    ];

                    for (const [px, py] of positions) {
                        const tx = screenX + this.tileSize * px;
                        const ty = screenY + this.tileSize * py;

                        // Tree shadow
                        this.ctx.fillStyle = 'rgba(0, 30, 0, 0.3)';
                        this.ctx.beginPath();
                        this.ctx.ellipse(tx + 2, ty + treeSize * 0.8, treeSize * 0.6, treeSize * 0.3, 0, 0, Math.PI * 2);
                        this.ctx.fill();

                        // Tree canopy
                        const gradient = this.ctx.createRadialGradient(tx, ty, 0, tx, ty, treeSize);
                        gradient.addColorStop(0, '#2d6b2d');
                        gradient.addColorStop(0.7, '#1a4d1a');
                        gradient.addColorStop(1, 'rgba(26, 77, 26, 0)');
                        this.ctx.fillStyle = gradient;
                        this.ctx.beginPath();
                        this.ctx.arc(tx, ty, treeSize, 0, Math.PI * 2);
                        this.ctx.fill();
                    }
                }

                // Enhanced river with flow animation
                if (tile.hasRiver) {
                    const riverWidth = Math.max(3, this.tileSize / 6);
                    const flowOffset = (time * 50) % this.tileSize;

                    // River base
                    this.ctx.strokeStyle = '#2980b9';
                    this.ctx.lineWidth = riverWidth + 2;
                    this.ctx.lineCap = 'round';
                    this.ctx.beginPath();
                    this.ctx.moveTo(screenX, screenY + this.tileSize / 2);
                    this.ctx.lineTo(screenX + this.tileSize, screenY + this.tileSize / 2);
                    this.ctx.stroke();

                    // River highlight
                    this.ctx.strokeStyle = '#5dade2';
                    this.ctx.lineWidth = riverWidth;
                    this.ctx.beginPath();
                    this.ctx.moveTo(screenX, screenY + this.tileSize / 2 - 1);
                    this.ctx.lineTo(screenX + this.tileSize, screenY + this.tileSize / 2 - 1);
                    this.ctx.stroke();

                    // Flow sparkles
                    if (this.tileSize > 15) {
                        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                        const sparkleX = screenX + flowOffset;
                        this.ctx.fillRect(sparkleX, screenY + this.tileSize / 2 - 1, 3, 2);
                    }
                }

                // Enhanced resource icon with glow
                if (tile.resource && this.tileSize > 20) {
                    const icon = Resources.getIcon(tile.resource.name);
                    const iconSize = Math.floor(this.tileSize * 0.45);

                    // Icon glow
                    this.ctx.shadowColor = '#ffd700';
                    this.ctx.shadowBlur = 8;

                    this.ctx.font = `${iconSize}px Arial`;
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'middle';
                    this.ctx.fillText(
                        icon,
                        screenX + this.tileSize / 2,
                        screenY + this.tileSize / 2
                    );

                    this.ctx.shadowBlur = 0;
                }
            }
        }

        // Grid lines (only when zoomed in)
        if (this.tileSize > 15) {
            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            this.ctx.lineWidth = 1;

            for (let x = startX; x <= endX; x++) {
                const sx = x * this.tileSize + this.offsetX;
                this.ctx.beginPath();
                this.ctx.moveTo(sx, startY * this.tileSize + this.offsetY);
                this.ctx.lineTo(sx, endY * this.tileSize + this.offsetY);
                this.ctx.stroke();
            }

            for (let y = startY; y <= endY; y++) {
                const sy = y * this.tileSize + this.offsetY;
                this.ctx.beginPath();
                this.ctx.moveTo(startX * this.tileSize + this.offsetX, sy);
                this.ctx.lineTo(endX * this.tileSize + this.offsetX, sy);
                this.ctx.stroke();
            }
        }
    }

    /**
     * Draw civilization territories
     */
    drawTerritories(game) {
        const terrain = game.terrain;

        for (const civ of game.civilizations) {
            if (civ.isEliminated) continue;

            for (const city of civ.cities) {
                for (const tile of city.territory) {
                    const screenX = tile.x * this.tileSize + this.offsetX;
                    const screenY = tile.y * this.tileSize + this.offsetY;

                    // Skip if off screen
                    if (screenX + this.tileSize < 0 || screenX > this.canvas.width) continue;
                    if (screenY + this.tileSize < 0 || screenY > this.canvas.height) continue;

                    // Territory overlay
                    this.ctx.fillStyle = civ.color + '30'; // 30 = ~19% opacity
                    this.ctx.fillRect(screenX, screenY, this.tileSize, this.tileSize);

                    // Border edges
                    const neighbors = terrain.getNeighbors(tile.x, tile.y);
                    this.ctx.strokeStyle = civ.color + '80';
                    this.ctx.lineWidth = 2;

                    for (const neighbor of neighbors) {
                        if (neighbor.owner !== civ.id) {
                            // Draw border edge
                            const dx = neighbor.x - tile.x;
                            const dy = neighbor.y - tile.y;

                            this.ctx.beginPath();
                            if (dx === 1) { // Right edge
                                this.ctx.moveTo(screenX + this.tileSize, screenY);
                                this.ctx.lineTo(screenX + this.tileSize, screenY + this.tileSize);
                            } else if (dx === -1) { // Left edge
                                this.ctx.moveTo(screenX, screenY);
                                this.ctx.lineTo(screenX, screenY + this.tileSize);
                            } else if (dy === 1) { // Bottom edge
                                this.ctx.moveTo(screenX, screenY + this.tileSize);
                                this.ctx.lineTo(screenX + this.tileSize, screenY + this.tileSize);
                            } else if (dy === -1) { // Top edge
                                this.ctx.moveTo(screenX, screenY);
                                this.ctx.lineTo(screenX + this.tileSize, screenY);
                            }
                            this.ctx.stroke();
                        }
                    }
                }
            }
        }
    }

    /**
     * Draw city markers with enhanced visuals
     */
    drawCities(game) {
        const time = performance.now() * 0.001;

        for (const civ of game.civilizations) {
            if (civ.isEliminated) continue;

            for (const city of civ.cities) {
                const screenX = city.x * this.tileSize + this.offsetX;
                const screenY = city.y * this.tileSize + this.offsetY;

                // Skip if off screen
                if (screenX + this.tileSize < 0 || screenX > this.canvas.width) continue;
                if (screenY + this.tileSize < 0 || screenY > this.canvas.height) continue;

                const centerX = screenX + this.tileSize / 2;
                const centerY = screenY + this.tileSize / 2;
                const baseSize = Math.max(8, this.tileSize * 0.6);

                // Scale city size based on population
                const popScale = Math.min(2, 1 + city.population * 0.03);
                const size = baseSize * popScale;

                // Glow effect for capitals
                if (city.isCapital) {
                    const glowPulse = Math.sin(time * 2) * 0.3 + 0.7;
                    const glowSize = size * 1.5;

                    const glow = this.ctx.createRadialGradient(
                        centerX, centerY, size * 0.3,
                        centerX, centerY, glowSize
                    );
                    glow.addColorStop(0, civ.color + 'aa');
                    glow.addColorStop(0.5, civ.color + '44');
                    glow.addColorStop(1, civ.color + '00');

                    this.ctx.fillStyle = glow;
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, glowSize * glowPulse, 0, Math.PI * 2);
                    this.ctx.fill();
                }

                // War indicator - red pulsing ring
                if (civ.atWarWith && civ.atWarWith.size > 0) {
                    const warPulse = (Math.sin(time * 4) + 1) * 0.5;
                    this.ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + warPulse * 0.6})`;
                    this.ctx.lineWidth = 3;
                    this.ctx.beginPath();
                    this.ctx.arc(centerX, centerY, size * 0.8 + warPulse * 4, 0, Math.PI * 2);
                    this.ctx.stroke();
                }

                // City shadow
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
                this.ctx.beginPath();
                this.ctx.ellipse(centerX + 2, centerY + size * 0.4, size * 0.5, size * 0.2, 0, 0, Math.PI * 2);
                this.ctx.fill();

                // City marker with gradient
                const cityGradient = this.ctx.createRadialGradient(
                    centerX - size * 0.2, centerY - size * 0.2, 0,
                    centerX, centerY, size * 0.6
                );
                cityGradient.addColorStop(0, this.lightenColor(civ.color, 40));
                cityGradient.addColorStop(1, civ.color);

                this.ctx.fillStyle = cityGradient;
                this.ctx.strokeStyle = '#fff';
                this.ctx.lineWidth = 2;

                if (city.isCapital) {
                    // Draw capital as an elaborate palace/castle
                    this.drawCapitalCity(centerX, centerY, size, civ.color, city.population, time);
                } else {
                    // Draw city with growing buildings based on population
                    this.drawGrowingCity(centerX, centerY, size, civ.color, city.population);
                }

                // City name with enhanced styling (only when zoomed in)
                if (this.tileSize > 25) {
                    const fontSize = Math.floor(this.tileSize * 0.35);
                    this.ctx.font = `bold ${fontSize}px Inter`;
                    this.ctx.textAlign = 'center';
                    this.ctx.textBaseline = 'top';

                    const text = city.name;
                    const metrics = this.ctx.measureText(text);
                    const textY = centerY + size / 2 + 6;
                    const padding = 6;

                    // Rounded background
                    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
                    this.ctx.beginPath();
                    this.ctx.roundRect(
                        centerX - metrics.width / 2 - padding,
                        textY - 3,
                        metrics.width + padding * 2,
                        fontSize + 6,
                        4
                    );
                    this.ctx.fill();

                    // Left border accent
                    this.ctx.fillStyle = civ.color;
                    this.ctx.fillRect(
                        centerX - metrics.width / 2 - padding,
                        textY - 3,
                        3,
                        fontSize + 6
                    );

                    // City name
                    this.ctx.fillStyle = '#fff';
                    this.ctx.fillText(text, centerX, textY);

                    // Population badge
                    if (this.tileSize > 30) {
                        const popY = textY + fontSize + 4;
                        const popText = `👥 ${city.population}`;
                        this.ctx.font = `${Math.floor(fontSize * 0.7)}px Inter`;
                        this.ctx.fillStyle = '#9ca3af';
                        this.ctx.fillText(popText, centerX, popY);
                    }
                }
            }
        }
    }

    /**
     * Lighten a hex color
     */
    lightenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, (num >> 16) + amt);
        const G = Math.min(255, ((num >> 8) & 0x00FF) + amt);
        const B = Math.min(255, (num & 0x0000FF) + amt);
        return `rgb(${R}, ${G}, ${B})`;
    }

    /**
     * Draw a growing city based on population
     * Tiers: Village (1-3), Town (4-7), City (8-12), Metropolis (13+)
     */
    drawGrowingCity(cx, cy, size, color, population) {
        const tier = population < 4 ? 0 : population < 8 ? 1 : population < 13 ? 2 : 3;

        // Base platform/ground
        this.ctx.fillStyle = 'rgba(80, 70, 60, 0.8)';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy + size * 0.3, size * 0.6, size * 0.25, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Building configurations per tier
        const buildings = [];

        if (tier >= 0) { // Village - 1-2 huts
            buildings.push({ x: 0, y: 0, w: size * 0.35, h: size * 0.4, type: 'hut' });
            if (population >= 2) {
                buildings.push({ x: size * 0.25, y: size * 0.1, w: size * 0.25, h: size * 0.3, type: 'hut' });
            }
        }

        if (tier >= 1) { // Town - add market and houses
            buildings.push({ x: -size * 0.3, y: size * 0.05, w: size * 0.3, h: size * 0.35, type: 'house' });
            buildings.push({ x: size * 0.35, y: -size * 0.05, w: size * 0.25, h: size * 0.3, type: 'house' });
        }

        if (tier >= 2) { // City - taller buildings, maybe a tower
            buildings[0].h = size * 0.55; // Main building grows
            buildings.push({ x: -size * 0.15, y: -size * 0.2, w: size * 0.15, h: size * 0.5, type: 'tower' });
            buildings.push({ x: size * 0.2, y: -size * 0.15, w: size * 0.2, h: size * 0.45, type: 'building' });
        }

        if (tier >= 3) { // Metropolis - dense, tall skyline
            buildings.push({ x: -size * 0.4, y: -size * 0.25, w: size * 0.18, h: size * 0.6, type: 'tower' });
            buildings.push({ x: size * 0.35, y: -size * 0.3, w: size * 0.2, h: size * 0.55, type: 'tower' });
            buildings[0].h = size * 0.7; // Central building even taller
        }

        // Sort by y position for proper layering
        buildings.sort((a, b) => (b.y + b.h) - (a.y + a.h));

        // Draw each building
        for (const b of buildings) {
            const bx = cx + b.x;
            const by = cy + b.y;

            // Building shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            this.ctx.fillRect(bx - b.w / 2 + 2, by - b.h + 2, b.w, b.h);

            // Building body
            const gradient = this.ctx.createLinearGradient(bx - b.w / 2, 0, bx + b.w / 2, 0);
            gradient.addColorStop(0, this.lightenColor(color, 20));
            gradient.addColorStop(0.5, color);
            gradient.addColorStop(1, this.lightenColor(color, -20));
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(bx - b.w / 2, by - b.h, b.w, b.h);

            // Building outline
            this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(bx - b.w / 2, by - b.h, b.w, b.h);

            // Roof based on type
            this.ctx.fillStyle = this.lightenColor(color, -30);
            if (b.type === 'hut' || b.type === 'house') {
                // Triangular roof
                this.ctx.beginPath();
                this.ctx.moveTo(bx - b.w / 2 - 2, by - b.h);
                this.ctx.lineTo(bx, by - b.h - b.w * 0.4);
                this.ctx.lineTo(bx + b.w / 2 + 2, by - b.h);
                this.ctx.closePath();
                this.ctx.fill();
            } else if (b.type === 'tower') {
                // Pointed spire
                this.ctx.beginPath();
                this.ctx.moveTo(bx - b.w / 2, by - b.h);
                this.ctx.lineTo(bx, by - b.h - b.w * 0.6);
                this.ctx.lineTo(bx + b.w / 2, by - b.h);
                this.ctx.closePath();
                this.ctx.fill();
            } else {
                // Flat roof with detail
                this.ctx.fillRect(bx - b.w / 2 - 1, by - b.h - 2, b.w + 2, 3);
            }

            // Windows (only if zoomed in enough)
            if (this.tileSize > 25 && b.h > size * 0.35) {
                this.ctx.fillStyle = 'rgba(255, 220, 150, 0.6)';
                const windowRows = Math.min(3, Math.floor(b.h / (size * 0.15)));
                for (let r = 0; r < windowRows; r++) {
                    const wy = by - b.h + size * 0.1 + r * size * 0.12;
                    this.ctx.fillRect(bx - b.w * 0.2, wy, b.w * 0.15, size * 0.08);
                    this.ctx.fillRect(bx + b.w * 0.05, wy, b.w * 0.15, size * 0.08);
                }
            }
        }

        // City wall for tier 2+
        if (tier >= 2 && this.tileSize > 20) {
            this.ctx.strokeStyle = 'rgba(100, 90, 80, 0.6)';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.ellipse(cx, cy + size * 0.2, size * 0.7, size * 0.35, 0, 0.2, Math.PI - 0.2);
            this.ctx.stroke();
        }
    }

    /**
     * Draw an elaborate capital city (palace/castle style)
     */
    drawCapitalCity(cx, cy, size, color, population, time) {
        const tier = population < 5 ? 0 : population < 10 ? 1 : 2;
        const pulse = Math.sin(time * 2) * 0.05 + 1;

        // Base platform
        this.ctx.fillStyle = 'rgba(60, 50, 40, 0.9)';
        this.ctx.beginPath();
        this.ctx.ellipse(cx, cy + size * 0.35, size * 0.75 * pulse, size * 0.3 * pulse, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Central palace/castle
        const palaceWidth = size * 0.5;
        const palaceHeight = size * (0.6 + tier * 0.15);

        // Palace shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(cx - palaceWidth / 2 + 3, cy - palaceHeight + 3, palaceWidth, palaceHeight);

        // Palace body with gradient
        const gradient = this.ctx.createLinearGradient(cx - palaceWidth / 2, 0, cx + palaceWidth / 2, 0);
        gradient.addColorStop(0, this.lightenColor(color, 30));
        gradient.addColorStop(0.5, this.lightenColor(color, 10));
        gradient.addColorStop(1, color);
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(cx - palaceWidth / 2, cy - palaceHeight, palaceWidth, palaceHeight);

        // Castle crenellations
        this.ctx.fillStyle = this.lightenColor(color, -10);
        const crenelWidth = palaceWidth / 7;
        for (let i = 0; i < 4; i++) {
            this.ctx.fillRect(
                cx - palaceWidth / 2 + i * crenelWidth * 2,
                cy - palaceHeight - crenelWidth * 0.8,
                crenelWidth,
                crenelWidth * 0.8
            );
        }

        // Side towers
        const towerWidth = size * 0.2;
        const towerHeight = palaceHeight * 1.2;

        for (const side of [-1, 1]) {
            const tx = cx + side * palaceWidth * 0.55;

            // Tower body
            this.ctx.fillStyle = gradient;
            this.ctx.fillRect(tx - towerWidth / 2, cy - towerHeight, towerWidth, towerHeight);

            // Tower roof (conical)
            this.ctx.fillStyle = this.lightenColor(color, -40);
            this.ctx.beginPath();
            this.ctx.moveTo(tx - towerWidth / 2 - 2, cy - towerHeight);
            this.ctx.lineTo(tx, cy - towerHeight - towerWidth * 0.8);
            this.ctx.lineTo(tx + towerWidth / 2 + 2, cy - towerHeight);
            this.ctx.closePath();
            this.ctx.fill();

            // Tower flag
            if (this.tileSize > 30) {
                const flagY = cy - towerHeight - towerWidth * 0.8;
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 1;
                this.ctx.beginPath();
                this.ctx.moveTo(tx, flagY);
                this.ctx.lineTo(tx, flagY - size * 0.15);
                this.ctx.stroke();

                // Flag wave animation
                const flagWave = Math.sin(time * 3 + side) * 2;
                this.ctx.fillStyle = color;
                this.ctx.beginPath();
                this.ctx.moveTo(tx, flagY - size * 0.15);
                this.ctx.quadraticCurveTo(tx + side * 6 + flagWave, flagY - size * 0.12, tx + side * 8, flagY - size * 0.08);
                this.ctx.lineTo(tx, flagY - size * 0.05);
                this.ctx.closePath();
                this.ctx.fill();
            }
        }

        // Central gate/door
        this.ctx.fillStyle = 'rgba(40, 30, 20, 0.9)';
        const gateWidth = palaceWidth * 0.25;
        const gateHeight = palaceHeight * 0.4;
        this.ctx.beginPath();
        this.ctx.moveTo(cx - gateWidth / 2, cy);
        this.ctx.lineTo(cx - gateWidth / 2, cy - gateHeight);
        this.ctx.arc(cx, cy - gateHeight, gateWidth / 2, Math.PI, 0);
        this.ctx.lineTo(cx + gateWidth / 2, cy);
        this.ctx.closePath();
        this.ctx.fill();

        // Gate highlight
        this.ctx.fillStyle = 'rgba(255, 200, 100, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(cx, cy - gateHeight, gateWidth * 0.3, Math.PI, 0);
        this.ctx.fill();

        // Crown/star on top for capitals (pulsing)
        this.ctx.fillStyle = '#ffd700';
        this.ctx.shadowColor = '#ffd700';
        this.ctx.shadowBlur = 8 * pulse;
        const starY = cy - palaceHeight - size * 0.15;
        this.drawStar(cx, starY, 5, size * 0.12 * pulse, size * 0.05 * pulse);
        this.ctx.fill();
        this.ctx.shadowBlur = 0;

        // White outline
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(cx - palaceWidth / 2 - 1, cy - palaceHeight - 1, palaceWidth + 2, palaceHeight + 2);
    }

    /**
     * Draw units (peons walking around)
     */
    drawUnits(game) {
        if (!game.unitManager) return;

        for (const unit of game.unitManager.units) {
            if (unit.civ.isEliminated) continue;

            // Use visual position for smooth interpolation
            const screenX = unit.visualX * this.tileSize + this.offsetX;
            const screenY = unit.visualY * this.tileSize + this.offsetY;

            // Skip if off screen
            if (screenX + this.tileSize < 0 || screenX > this.canvas.width) continue;
            if (screenY + this.tileSize < 0 || screenY > this.canvas.height) continue;

            const centerX = screenX + this.tileSize / 2;
            const centerY = screenY + this.tileSize / 2;
            const size = Math.max(4, this.tileSize * 0.3);

            // Worker body - small circle
            this.ctx.fillStyle = unit.civ.color;
            this.ctx.strokeStyle = '#000';
            this.ctx.lineWidth = 1;

            // Bobbing animation when moving
            let yOffset = 0;
            if (unit.isMoving) {
                yOffset = Math.sin(unit.animTimer * Math.PI * 2) * 2;
            }

            // Draw a small person-like shape
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY + yOffset - size * 0.5, size * 0.5, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();

            // Body
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY + yOffset);
            this.ctx.lineTo(centerX, centerY + yOffset + size);
            this.ctx.stroke();

            // Legs - animate if moving
            const legSpread = unit.isMoving ? Math.sin(unit.animTimer * Math.PI * 4) * size * 0.4 : size * 0.3;
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY + yOffset + size);
            this.ctx.lineTo(centerX - legSpread, centerY + yOffset + size * 1.5);
            this.ctx.moveTo(centerX, centerY + yOffset + size);
            this.ctx.lineTo(centerX + legSpread, centerY + yOffset + size * 1.5);
            this.ctx.stroke();

            // Arms
            const armSpread = unit.isMoving ? Math.sin(unit.animTimer * Math.PI * 4) * size * 0.3 : 0;
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY + yOffset + size * 0.3);
            this.ctx.lineTo(centerX - size * 0.5 + armSpread, centerY + yOffset + size * 0.8);
            this.ctx.moveTo(centerX, centerY + yOffset + size * 0.3);
            this.ctx.lineTo(centerX + size * 0.5 - armSpread, centerY + yOffset + size * 0.8);
            this.ctx.stroke();

            // Shadow
            if (this.tileSize > 20) {
                this.ctx.fillStyle = 'rgba(0,0,0,0.2)';
                this.ctx.beginPath();
                this.ctx.ellipse(centerX, centerY + size * 1.8, size * 0.6, size * 0.2, 0, 0, Math.PI * 2);
                this.ctx.fill();
            }

            // Show carried resource indicator
            if (unit.carryingResource && this.tileSize > 16) {
                // Resource icon above head
                const resourceColors = {
                    wheat: '#FFD700',
                    cattle: '#8B4513',
                    fish: '#4169E1',
                    stone: '#808080',
                    iron: '#A0A0A0',
                    gold: '#FFD700',
                    gems: '#FF1493',
                    horses: '#8B4513',
                    ivory: '#FFFFF0',
                    furs: '#654321'
                };
                const resColor = resourceColors[unit.carryingResource] || '#FFF';

                this.ctx.fillStyle = resColor;
                this.ctx.beginPath();
                this.ctx.arc(centerX, centerY + yOffset - size * 1.2, size * 0.35, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.strokeStyle = '#000';
                this.ctx.lineWidth = 1;
                this.ctx.stroke();
            }
        }
    }

    /**
     * Draw a star shape
     */
    drawStar(cx, cy, spikes, outerRadius, innerRadius) {
        let rot = Math.PI / 2 * 3;
        const step = Math.PI / spikes;

        this.ctx.beginPath();
        this.ctx.moveTo(cx, cy - outerRadius);

        for (let i = 0; i < spikes; i++) {
            let x = cx + Math.cos(rot) * outerRadius;
            let y = cy + Math.sin(rot) * outerRadius;
            this.ctx.lineTo(x, y);
            rot += step;

            x = cx + Math.cos(rot) * innerRadius;
            y = cy + Math.sin(rot) * innerRadius;
            this.ctx.lineTo(x, y);
            rot += step;
        }

        this.ctx.lineTo(cx, cy - outerRadius);
        this.ctx.closePath();
    }

    /**
     * Draw selection/hover highlight
     */
    drawSelection() {
        // Hover highlight
        if (this.hoveredTile) {
            const screenX = this.hoveredTile.x * this.tileSize + this.offsetX;
            const screenY = this.hoveredTile.y * this.tileSize + this.offsetY;

            this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(screenX, screenY, this.tileSize, this.tileSize);
        }

        // Selection highlight
        if (this.selectedTile) {
            const screenX = this.selectedTile.x * this.tileSize + this.offsetX;
            const screenY = this.selectedTile.y * this.tileSize + this.offsetY;

            this.ctx.strokeStyle = '#d4a853';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(screenX - 1, screenY - 1, this.tileSize + 2, this.tileSize + 2);
        }
    }

    /**
     * Draw hover tooltip
     */
    drawTooltip() {
        if (!this.hoveredTile) return;

        const tile = this.hoveredTile;
        const screenX = tile.x * this.tileSize + this.offsetX + this.tileSize + 10;
        const screenY = tile.y * this.tileSize + this.offsetY;

        // Keep tooltip on screen
        const tooltipWidth = 160;
        const tooltipHeight = 100;
        let x = screenX;
        let y = screenY;

        if (x + tooltipWidth > this.canvas.width) {
            x = screenX - this.tileSize - tooltipWidth - 10;
        }
        if (y + tooltipHeight > this.canvas.height) {
            y = this.canvas.height - tooltipHeight - 10;
        }

        // Background
        this.ctx.fillStyle = 'rgba(26, 35, 50, 0.95)';
        this.ctx.strokeStyle = 'rgba(212, 168, 83, 0.5)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.roundRect(x, y, tooltipWidth, tooltipHeight, 6);
        this.ctx.fill();
        this.ctx.stroke();

        // Content
        this.ctx.fillStyle = '#d4a853';
        this.ctx.font = 'bold 12px Inter';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(tile.type.charAt(0).toUpperCase() + tile.type.slice(1), x + 10, y + 10);

        this.ctx.fillStyle = '#e8e6e3';
        this.ctx.font = '11px Inter';
        let yOffset = 30;

        // Yields
        const yields = tile.yields;
        this.ctx.fillText(
            `🌾 ${yields.food}  ⚙️ ${yields.production}  💰 ${yields.gold}`,
            x + 10, y + yOffset
        );
        yOffset += 18;

        // Features
        if (tile.hasForest) {
            this.ctx.fillText('🌲 Forest', x + 10, y + yOffset);
            yOffset += 16;
        }
        if (tile.hasRiver) {
            this.ctx.fillText('🌊 River', x + 10, y + yOffset);
            yOffset += 16;
        }
        if (tile.resource) {
            this.ctx.fillText(
                `${Resources.getIcon(tile.resource.name)} ${tile.resource.name}`,
                x + 10, y + yOffset
            );
        }
    }

    /**
     * Draw the minimap
     */
    drawMinimap(game) {
        const terrain = game.terrain;
        const scale = this.minimap.width / terrain.width;

        // Clear
        this.minimapCtx.fillStyle = '#0a0e14';
        this.minimapCtx.fillRect(0, 0, this.minimap.width, this.minimap.height);

        // Draw terrain
        for (let y = 0; y < terrain.height; y++) {
            for (let x = 0; x < terrain.width; x++) {
                const tile = terrain.tiles[y][x];

                // Use territory color if owned, otherwise terrain color
                if (tile.owner) {
                    const civ = game.civilizations.find(c => c.id === tile.owner);
                    if (civ) {
                        this.minimapCtx.fillStyle = civ.color;
                    } else {
                        this.minimapCtx.fillStyle = Config.terrainColors[tile.type];
                    }
                } else {
                    this.minimapCtx.fillStyle = Config.terrainColors[tile.type];
                }

                this.minimapCtx.fillRect(
                    x * scale,
                    y * scale,
                    Math.ceil(scale),
                    Math.ceil(scale)
                );
            }
        }

        // Draw city dots
        for (const civ of game.civilizations) {
            if (civ.isEliminated) continue;

            this.minimapCtx.fillStyle = '#fff';
            for (const city of civ.cities) {
                this.minimapCtx.beginPath();
                this.minimapCtx.arc(
                    city.x * scale,
                    city.y * scale,
                    city.isCapital ? 3 : 2,
                    0, Math.PI * 2
                );
                this.minimapCtx.fill();
            }
        }

        // Draw viewport rectangle
        const viewX = (-this.offsetX / this.tileSize) * scale;
        const viewY = (-this.offsetY / this.tileSize) * scale;
        const viewW = (this.canvas.width / this.tileSize) * scale;
        const viewH = (this.canvas.height / this.tileSize) * scale;

        this.minimapCtx.strokeStyle = '#d4a853';
        this.minimapCtx.lineWidth = 2;
        this.minimapCtx.strokeRect(viewX, viewY, viewW, viewH);
    }
}

// Make globally available
window.Renderer = Renderer;
