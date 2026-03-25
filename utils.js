// ===================================
// DRONE-X Utility Functions
// ===================================

const Utils = {
    // Vector operations
    vector: {
        add: (v1, v2) => ({
            x: v1.x + v2.x,
            y: v1.y + v2.y,
            z: v1.z + v2.z
        }),
        
        subtract: (v1, v2) => ({
            x: v1.x - v2.x,
            y: v1.y - v2.y,
            z: v1.z - v2.z
        }),
        
        multiply: (v, scalar) => ({
            x: v.x * scalar,
            y: v.y * scalar,
            z: v.z * scalar
        }),
        
        magnitude: (v) => Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z),
        
        normalize: (v) => {
            const mag = Utils.vector.magnitude(v);
            return mag > 0 ? Utils.vector.multiply(v, 1 / mag) : { x: 0, y: 0, z: 0 };
        },
        
        distance: (v1, v2) => {
            const diff = Utils.vector.subtract(v1, v2);
            return Utils.vector.magnitude(diff);
        },
        
        dot: (v1, v2) => v1.x * v2.x + v1.y * v2.y + v1.z * v2.z,
        
        cross: (v1, v2) => ({
            x: v1.y * v2.z - v1.z * v2.y,
            y: v1.z * v2.x - v1.x * v2.z,
            z: v1.x * v2.y - v1.y * v2.x
        })
    },
    
    // Interpolation functions
    lerp: (start, end, t) => start + (end - start) * t,
    
    smoothStep: (t) => t * t * (3 - 2 * t),
    
    clamp: (value, min, max) => Math.max(min, Math.min(max, value)),
    
    // Map value from one range to another
    map: (value, inMin, inMax, outMin, outMax) => {
        return outMin + (outMax - outMin) * ((value - inMin) / (inMax - inMin));
    },
    
    // Random number generation
    random: {
        float: (min, max) => min + Math.random() * (max - min),
        
        int: (min, max) => Math.floor(Utils.random.float(min, max + 1)),
        
        choice: (array) => array[Math.floor(Math.random() * array.length)],
        
        gaussian: (mean = 0, stdev = 1) => {
            const u = 1 - Math.random();
            const v = Math.random();
            const z = Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
            return z * stdev + mean;
        }
    },
    
    // Smoothing filter for noisy input
    createSmoothingFilter: (smoothingFactor = 0.7) => {
        let previousValue = null;
        
        return (newValue) => {
            if (previousValue === null) {
                previousValue = newValue;
                return newValue;
            }
            
            const smoothed = previousValue * smoothingFactor + newValue * (1 - smoothingFactor);
            previousValue = smoothed;
            return smoothed;
        };
    },
    
    // Create multiple smoothing filters for vector data
    createVectorSmoothingFilter: (smoothingFactor = 0.7) => ({
        x: Utils.createSmoothingFilter(smoothingFactor),
        y: Utils.createSmoothingFilter(smoothingFactor),
        z: Utils.createSmoothingFilter(smoothingFactor)
    }),
    
    // Performance monitoring
    performance: {
        fps: 0,
        frameCount: 0,
        lastTime: performance.now(),
        
        update: () => {
            Utils.performance.frameCount++;
            const currentTime = performance.now();
            const deltaTime = currentTime - Utils.performance.lastTime;
            
            if (deltaTime >= 1000) {
                Utils.performance.fps = Math.round((Utils.performance.frameCount * 1000) / deltaTime);
                Utils.performance.frameCount = 0;
                Utils.performance.lastTime = currentTime;
            }
            
            return Utils.performance.fps;
        }
    },
    
    // Local storage helpers
    storage: {
        save: (key, value) => {
            try {
                localStorage.setItem(key, JSON.stringify(value));
                return true;
            } catch (e) {
                console.error('Error saving to localStorage:', e);
                return false;
            }
        },
        
        load: (key, defaultValue = null) => {
            try {
                const item = localStorage.getItem(key);
                return item ? JSON.parse(item) : defaultValue;
            } catch (e) {
                console.error('Error loading from localStorage:', e);
                return defaultValue;
            }
        },
        
        remove: (key) => {
            try {
                localStorage.removeItem(key);
                return true;
            } catch (e) {
                console.error('Error removing from localStorage:', e);
                return false;
            }
        }
    },
    
    // Color utilities
    color: {
        hexToRgb: (hex) => {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : null;
        },
        
        rgbToHex: (r, g, b) => {
            return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
        },
        
        hslToRgb: (h, s, l) => {
            let r, g, b;
            
            if (s === 0) {
                r = g = b = l;
            } else {
                const hue2rgb = (p, q, t) => {
                    if (t < 0) t += 1;
                    if (t > 1) t -= 1;
                    if (t < 1/6) return p + (q - p) * 6 * t;
                    if (t < 1/2) return q;
                    if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                    return p;
                };
                
                const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
                const p = 2 * l - q;
                r = hue2rgb(p, q, h + 1/3);
                g = hue2rgb(p, q, h);
                b = hue2rgb(p, q, h - 1/3);
            }
            
            return {
                r: Math.round(r * 255),
                g: Math.round(g * 255),
                b: Math.round(b * 255)
            };
        }
    },
    
    // Angle utilities
    angle: {
        toDegrees: (radians) => radians * (180 / Math.PI),
        toRadians: (degrees) => degrees * (Math.PI / 180),
        normalize: (angle) => {
            while (angle > Math.PI) angle -= 2 * Math.PI;
            while (angle < -Math.PI) angle += 2 * Math.PI;
            return angle;
        }
    },
    
    // Timing utilities
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    throttle: (func, limit) => {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Format time in MM:SS format
    formatTime: (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    },
    
    // Format number with commas
    formatNumber: (num) => {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },
    
    // Easing functions
    easing: {
        linear: t => t,
        easeInQuad: t => t * t,
        easeOutQuad: t => t * (2 - t),
        easeInOutQuad: t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
        easeInCubic: t => t * t * t,
        easeOutCubic: t => (--t) * t * t + 1,
        easeInOutCubic: t => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Utils;
}
