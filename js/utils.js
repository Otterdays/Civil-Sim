/**
 * Utility functions for Civil-Sim
 */

const Utils = {
    /**
     * Generate a random integer between min and max (inclusive)
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Generate a random float between min and max
     */
    randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Pick a random element from an array
     */
    randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Shuffle an array in place (Fisher-Yates)
     */
    shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    },

    /**
     * Clamp a value between min and max
     */
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    /**
     * Linear interpolation
     */
    lerp(a, b, t) {
        return a + (b - a) * t;
    },

    /**
     * Calculate distance between two points
     */
    distance(x1, y1, x2, y2) {
        return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
    },

    /**
     * Manhattan distance (grid-based)
     */
    manhattanDistance(x1, y1, x2, y2) {
        return Math.abs(x2 - x1) + Math.abs(y2 - y1);
    },

    /**
     * Simple Perlin-like noise (using multiple sine waves)
     */
    noise2D(x, y, seed = 0) {
        const dot = (x * 12.9898 + y * 78.233 + seed) * 43758.5453;
        return (Math.sin(dot) * 43758.5453) % 1;
    },

    /**
     * Smooth noise with interpolation
     */
    smoothNoise2D(x, y, scale = 1, octaves = 4, persistence = 0.5) {
        let total = 0;
        let frequency = 1;
        let amplitude = 1;
        let maxValue = 0;

        for (let i = 0; i < octaves; i++) {
            const sx = x * frequency / scale;
            const sy = y * frequency / scale;
            
            const x0 = Math.floor(sx);
            const y0 = Math.floor(sy);
            const x1 = x0 + 1;
            const y1 = y0 + 1;
            
            const xf = sx - x0;
            const yf = sy - y0;
            
            const smoothX = xf * xf * (3 - 2 * xf);
            const smoothY = yf * yf * (3 - 2 * yf);
            
            const n00 = this.noise2D(x0, y0, i);
            const n10 = this.noise2D(x1, y0, i);
            const n01 = this.noise2D(x0, y1, i);
            const n11 = this.noise2D(x1, y1, i);
            
            const nx0 = this.lerp(n00, n10, smoothX);
            const nx1 = this.lerp(n01, n11, smoothX);
            const n = this.lerp(nx0, nx1, smoothY);
            
            total += n * amplitude;
            maxValue += amplitude;
            
            amplitude *= persistence;
            frequency *= 2;
        }

        return total / maxValue;
    },

    /**
     * Format a large number with K, M, B suffixes
     */
    formatNumber(num) {
        if (num >= 1e9) return (num / 1e9).toFixed(1) + 'B';
        if (num >= 1e6) return (num / 1e6).toFixed(1) + 'M';
        if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
        return Math.floor(num).toString();
    },

    /**
     * Format year as BC/AD string
     */
    formatYear(year) {
        if (year < 0) {
            return Math.abs(year) + ' BC';
        }
        return year + ' AD';
    },

    /**
     * Deep clone an object
     */
    deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    },

    /**
     * Generate a unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    /**
     * Calculate hex color from HSL
     */
    hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
            const k = (n + h / 30) % 12;
            const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
            return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
    },

    /**
     * Adjust color brightness
     */
    adjustBrightness(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = this.clamp((num >> 16) + amt, 0, 255);
        const G = this.clamp((num >> 8 & 0x00FF) + amt, 0, 255);
        const B = this.clamp((num & 0x0000FF) + amt, 0, 255);
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    },

    /**
     * Weighted random selection
     */
    weightedRandom(items, weights) {
        const totalWeight = weights.reduce((a, b) => a + b, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < items.length; i++) {
            random -= weights[i];
            if (random <= 0) return items[i];
        }
        
        return items[items.length - 1];
    },

    /**
     * A* Pathfinding helper
     */
    findPath(start, end, isWalkable, getNeighbors) {
        const openSet = [start];
        const cameFrom = new Map();
        const gScore = new Map();
        const fScore = new Map();
        
        const key = (p) => `${p.x},${p.y}`;
        
        gScore.set(key(start), 0);
        fScore.set(key(start), this.manhattanDistance(start.x, start.y, end.x, end.y));
        
        while (openSet.length > 0) {
            // Get node with lowest fScore
            openSet.sort((a, b) => (fScore.get(key(a)) || Infinity) - (fScore.get(key(b)) || Infinity));
            const current = openSet.shift();
            
            if (current.x === end.x && current.y === end.y) {
                // Reconstruct path
                const path = [current];
                let node = current;
                while (cameFrom.has(key(node))) {
                    node = cameFrom.get(key(node));
                    path.unshift(node);
                }
                return path;
            }
            
            for (const neighbor of getNeighbors(current)) {
                if (!isWalkable(neighbor)) continue;
                
                const tentativeG = (gScore.get(key(current)) || Infinity) + 1;
                
                if (tentativeG < (gScore.get(key(neighbor)) || Infinity)) {
                    cameFrom.set(key(neighbor), current);
                    gScore.set(key(neighbor), tentativeG);
                    fScore.set(key(neighbor), tentativeG + this.manhattanDistance(neighbor.x, neighbor.y, end.x, end.y));
                    
                    if (!openSet.find(n => n.x === neighbor.x && n.y === neighbor.y)) {
                        openSet.push(neighbor);
                    }
                }
            }
        }
        
        return null; // No path found
    }
};

// Make globally available
window.Utils = Utils;
