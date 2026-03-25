// ===================================
// DRONE-X Flight Controls
// Maps hand gestures to drone physics
// ===================================

class FlightControls {
    constructor(physicsEngine, handTracker) {
        this.physics = physicsEngine;
        this.handTracker = handTracker;

        // Control modes
        this.autoStabilize = false;
        this.boostActive = false;
        this.boostMultiplier = 2.0;

        // Control sensitivity - Increased yaw for easier left/right movement
        this.sensitivity = {
            altitude: 1.0,
            pitch: 0.8,
            roll: 0.8,
            yaw: 1.2,  // Increased from 0.6 for easier left/right control
            throttle: 1.0
        };

        // Dead zones (to prevent drift) - Reduced yaw dead zone
        this.deadZone = {
            pitch: 0.1,
            roll: 0.1,
            yaw: 0.05  // Reduced from 0.15 for more responsive left/right
        };

        // Boost cooldown
        this.boostCooldown = 0;
        this.boostCooldownTime = 3.0; // seconds

        // Previous gesture state for edge detection
        this.prevGestures = {
            boost: false,
            stabilize: false
        };
    }

    update(deltaTime) {
        if (!this.handTracker.isHandDetected()) {
            // No hand detected - apply auto-stabilization
            this.applyAutoStabilization();
            return;
        }

        const gestures = this.handTracker.getGestures();

        // Check for gesture toggles
        this.checkGestureToggles(gestures);

        // Map gestures to controls
        const thrust = this.mapAltitudeToThrust(gestures.altitude);
        const pitch = this.applyDeadZone(gestures.pitch, this.deadZone.pitch) * this.sensitivity.pitch;
        const roll = this.applyDeadZone(gestures.roll, this.deadZone.roll) * this.sensitivity.roll;
        const yaw = this.applyDeadZone(gestures.yaw, this.deadZone.yaw) * this.sensitivity.yaw;

        // Apply boost if active
        let finalThrust = thrust;
        if (this.boostActive && this.boostCooldown <= 0) {
            finalThrust *= this.boostMultiplier;
        }

        // Apply throttle modifier
        finalThrust *= (0.5 + gestures.throttle * 0.5);

        // Auto-stabilization mode
        if (this.autoStabilize) {
            this.physics.setControls(
                finalThrust,
                pitch * 0.3,  // Reduced sensitivity
                roll * 0.3,
                yaw * 0.5
            );
        } else {
            this.physics.setControls(finalThrust, pitch, roll, yaw);
        }

        // Update boost cooldown
        if (this.boostCooldown > 0) {
            this.boostCooldown -= deltaTime;
        }

        // Store current gestures for next frame
        this.prevGestures.boost = gestures.boost;
        this.prevGestures.stabilize = gestures.stabilize;
    }

    mapAltitudeToThrust(altitude) {
        // Map altitude (0-1) to thrust (0-1)
        // 0.5 = hover, <0.5 = descend, >0.5 = ascend
        return altitude * this.sensitivity.altitude;
    }

    applyDeadZone(value, deadZone) {
        if (Math.abs(value) < deadZone) {
            return 0;
        }

        // Scale the value to maintain smooth transition
        const sign = value > 0 ? 1 : -1;
        const magnitude = Math.abs(value);
        return sign * ((magnitude - deadZone) / (1 - deadZone));
    }

    checkGestureToggles(gestures) {
        // Boost gesture (peace sign)
        if (gestures.boost && !this.prevGestures.boost) {
            // Rising edge - activate boost
            if (this.boostCooldown <= 0) {
                this.boostActive = true;
                this.boostCooldown = this.boostCooldownTime;
                console.log('Boost activated!');
            }
        } else if (!gestures.boost && this.prevGestures.boost) {
            // Falling edge - deactivate boost
            this.boostActive = false;
        }

        // Stabilize gesture (thumbs up)
        if (gestures.stabilize && !this.prevGestures.stabilize) {
            // Toggle stabilization
            this.autoStabilize = !this.autoStabilize;
            console.log('Auto-stabilize:', this.autoStabilize ? 'ON' : 'OFF');
        }
    }

    applyAutoStabilization() {
        // Gradually return to neutral position
        const currentRotation = this.physics.getRotation();
        const stabilizationSpeed = 0.05;

        this.physics.setControls(
            0.5, // Hover thrust
            -currentRotation.x * stabilizationSpeed,
            -currentRotation.z * stabilizationSpeed,
            0
        );
    }

    setSensitivity(type, value) {
        if (this.sensitivity.hasOwnProperty(type)) {
            this.sensitivity[type] = Utils.clamp(value, 0.1, 2.0);
        }
    }

    setGlobalSensitivity(value) {
        const multiplier = Utils.clamp(value, 0.5, 2.0);
        this.sensitivity.altitude = 1.0 * multiplier;
        this.sensitivity.pitch = 0.8 * multiplier;
        this.sensitivity.roll = 0.8 * multiplier;
        this.sensitivity.yaw = 1.2 * multiplier;  // Updated base value
        this.sensitivity.throttle = 1.0 * multiplier;
    }

    isBoostActive() {
        return this.boostActive;
    }

    getBoostCooldown() {
        return Math.max(0, this.boostCooldown);
    }

    isAutoStabilizeActive() {
        return this.autoStabilize;
    }

    reset() {
        this.autoStabilize = false;
        this.boostActive = false;
        this.boostCooldown = 0;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FlightControls;
}
