// ===================================
// DRONE-X HUD (Heads-Up Display)
// Real-time game information display
// ===================================

class HUD {
    constructor() {
        this.elements = {
            hud: document.getElementById('hud'),
            score: document.getElementById('scoreDisplay'),
            checkpointCount: document.getElementById('checkpointCount'),
            time: document.getElementById('timeDisplay'),
            altitude: document.getElementById('altitudeDisplay'),
            altitudeBar: document.getElementById('altitudeBar'),
            speed: document.getElementById('speedDisplay'),
            speedBar: document.getElementById('speedBar'),
            health: document.getElementById('healthDisplay'),
            healthBar: document.getElementById('healthBar'),
            trackingStatus: document.getElementById('trackingStatus'),
            navArrow: document.getElementById('navArrow'),
            arrowDistance: document.getElementById('arrowDistance'),
            compass: document.getElementById('compass'),
            minimapCanvas: document.getElementById('minimapCanvas')
        };

        this.minimapCtx = this.elements.minimapCanvas.getContext('2d');
        this.startTime = 0;
        this.isVisible = false;
    }

    show() {
        this.elements.hud.classList.remove('hidden');
        this.isVisible = true;
        this.startTime = Date.now();
    }

    hide() {
        this.elements.hud.classList.add('hidden');
        this.isVisible = false;
    }

    updateScore(score) {
        this.elements.score.textContent = Utils.formatNumber(score);
    }

    updateCheckpoints(current, total) {
        this.elements.checkpointCount.textContent = `${current}/${total}`;
    }

    updateTime() {
        if (!this.isVisible) return;

        const elapsed = (Date.now() - this.startTime) / 1000;
        this.elements.time.textContent = Utils.formatTime(elapsed);
        return elapsed;
    }

    updateAltitude(altitude) {
        const altitudeMeters = Math.round(altitude);
        this.elements.altitude.textContent = `${altitudeMeters}m`;

        // Update altitude bar (0-100m range)
        const percentage = Math.min((altitude / 100) * 100, 100);
        this.elements.altitudeBar.style.width = `${percentage}%`;
    }

    updateSpeed(speed) {
        // Convert m/s to km/h
        const speedKmh = Math.round(speed * 3.6);
        this.elements.speed.textContent = `${speedKmh} km/h`;

        // Update speed bar (0-100 km/h range)
        const percentage = Math.min((speedKmh / 100) * 100, 100);
        this.elements.speedBar.style.width = `${percentage}%`;
    }

    updateHealth(health) {
        const healthPercent = Math.round(health);
        this.elements.health.textContent = `${healthPercent}%`;
        this.elements.healthBar.style.width = `${healthPercent}%`;

        // Change color based on health
        if (health > 60) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #00ff88, #ffcc00)';
        } else if (health > 30) {
            this.elements.healthBar.style.background = 'linear-gradient(90deg, #ffcc00, #ff3366)';
        } else {
            this.elements.healthBar.style.background = '#ff3366';
        }
    }

    updateHandTracking(isDetected) {
        const statusText = this.elements.trackingStatus.querySelector('.status-text');

        if (isDetected) {
            this.elements.trackingStatus.classList.remove('disconnected');
            statusText.textContent = 'Hand Detected';
        } else {
            this.elements.trackingStatus.classList.add('disconnected');
            statusText.textContent = 'No Hand Detected';
        }
    }

    updateNavArrow(dronePos, targetPos) {
        if (!targetPos) {
            this.elements.navArrow.style.display = 'none';
            return;
        }

        this.elements.navArrow.style.display = 'block';

        // Calculate direction to target
        const dx = targetPos.x - dronePos.x;
        const dz = targetPos.z - dronePos.z;
        const angle = Math.atan2(dz, dx);

        // Rotate arrow
        const arrowIcon = this.elements.navArrow.querySelector('.arrow-icon');
        arrowIcon.style.transform = `rotate(${angle}rad)`;

        // Calculate distance
        const distance = Math.sqrt(dx * dx + dz * dz);
        this.elements.arrowDistance.textContent = `${Math.round(distance)}m`;
    }

    updateCompass(yaw) {
        const needle = this.elements.compass.querySelector('.compass-needle');
        needle.style.transform = `translate(-50%, -100%) rotate(${yaw}rad)`;
    }

    updateMinimap(dronePos, checkpointPos, citySize = 200) {
        const canvas = this.elements.minimapCanvas;
        const ctx = this.minimapCtx;
        const size = canvas.width;
        const scale = size / citySize;

        // Clear canvas
        ctx.clearRect(0, 0, size, size);

        // Draw background
        ctx.fillStyle = 'rgba(10, 14, 26, 0.8)';
        ctx.fillRect(0, 0, size, size);

        // Draw grid
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.2)';
        ctx.lineWidth = 1;
        const gridSize = 20;
        for (let i = 0; i <= citySize; i += gridSize) {
            const pos = i * scale;
            ctx.beginPath();
            ctx.moveTo(pos, 0);
            ctx.lineTo(pos, size);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, pos);
            ctx.lineTo(size, pos);
            ctx.stroke();
        }

        // Draw checkpoint
        if (checkpointPos) {
            const cpX = (checkpointPos.x + citySize / 2) * scale;
            const cpZ = (checkpointPos.z + citySize / 2) * scale;

            ctx.fillStyle = '#00ff88';
            ctx.beginPath();
            ctx.arc(cpX, cpZ, 5, 0, Math.PI * 2);
            ctx.fill();
        }

        // Draw drone
        const droneX = (dronePos.x + citySize / 2) * scale;
        const droneZ = (dronePos.z + citySize / 2) * scale;

        ctx.fillStyle = '#00f0ff';
        ctx.beginPath();
        ctx.arc(droneX, droneZ, 4, 0, Math.PI * 2);
        ctx.fill();

        // Draw direction indicator
        ctx.strokeStyle = '#00f0ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(droneX, droneZ);
        ctx.lineTo(droneX, droneZ - 8);
        ctx.stroke();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HUD;
}
