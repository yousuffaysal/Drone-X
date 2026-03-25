// ===================================
// DRONE-X Physics Engine
// Realistic Flight Simulation
// ===================================

class PhysicsEngine {
    constructor() {
        // Physical constants
        this.GRAVITY = 9.81;
        this.AIR_DENSITY = 1.225;
        this.DRAG_COEFFICIENT = 0.5;

        // Drone properties
        this.mass = 1.5; // kg
        this.rotorCount = 4;
        this.maxThrust = 25.0; // Newtons per rotor
        this.maxTiltAngle = Math.PI / 4; // 45 degrees

        // State vectors
        this.position = { x: 0, y: 50, z: 0 };
        this.velocity = { x: 0, y: 0, z: 0 };
        this.acceleration = { x: 0, y: 0, z: 0 };
        this.rotation = { x: 0, y: 0, z: 0 }; // pitch, yaw, roll
        this.angularVelocity = { x: 0, y: 0, z: 0 };

        // Control inputs (0-1 range)
        this.controls = {
            thrust: 0.5,
            pitch: 0,
            roll: 0,
            yaw: 0
        };

        // Wind simulation
        this.wind = { x: 0, y: 0, z: 0 };
        this.turbulence = 0.1;

        // Ground effect
        this.groundEffectHeight = 10;

        // Collision state
        this.isGrounded = false;
        this.health = 100;
    }

    update(deltaTime) {
        // Clamp deltaTime to prevent physics explosions
        deltaTime = Math.min(deltaTime, 0.1);

        // Calculate forces
        const forces = this.calculateForces();

        // Update acceleration (F = ma)
        this.acceleration = {
            x: forces.x / this.mass,
            y: forces.y / this.mass,
            z: forces.z / this.mass
        };

        // Update velocity
        this.velocity.x += this.acceleration.x * deltaTime;
        this.velocity.y += this.acceleration.y * deltaTime;
        this.velocity.z += this.acceleration.z * deltaTime;

        // Apply damping to prevent infinite acceleration
        const damping = 0.98;
        this.velocity.x *= damping;
        this.velocity.y *= damping;
        this.velocity.z *= damping;

        // Update position
        this.position.x += this.velocity.x * deltaTime;
        this.position.y += this.velocity.y * deltaTime;
        this.position.z += this.velocity.z * deltaTime;

        // Ground collision
        if (this.position.y <= 0) {
            this.position.y = 0;
            this.velocity.y = Math.max(0, this.velocity.y);
            this.isGrounded = true;
        } else {
            this.isGrounded = false;
        }

        // Update rotation based on controls
        this.updateRotation(deltaTime);

        // Update wind (subtle turbulence)
        this.updateWind();
    }

    calculateForces() {
        const forces = { x: 0, y: 0, z: 0 };

        // === GRAVITY ===
        forces.y -= this.mass * this.GRAVITY;

        // === THRUST ===
        const totalThrust = this.controls.thrust * this.maxThrust * this.rotorCount;

        // Ground effect - increased lift near ground
        let thrustMultiplier = 1.0;
        if (this.position.y < this.groundEffectHeight) {
            thrustMultiplier = 1.0 + (0.2 * (1 - this.position.y / this.groundEffectHeight));
        }

        // Apply thrust in the up direction (modified by rotation)
        forces.y += totalThrust * thrustMultiplier * Math.cos(this.rotation.x) * Math.cos(this.rotation.z);
        forces.x += totalThrust * thrustMultiplier * Math.sin(this.rotation.z);
        forces.z += totalThrust * thrustMultiplier * Math.sin(this.rotation.x);

        // === DRAG ===
        const speed = Math.sqrt(
            this.velocity.x * this.velocity.x +
            this.velocity.y * this.velocity.y +
            this.velocity.z * this.velocity.z
        );

        if (speed > 0.01) {
            const dragMagnitude = 0.5 * this.AIR_DENSITY * this.DRAG_COEFFICIENT * speed * speed;
            const dragDirection = {
                x: -this.velocity.x / speed,
                y: -this.velocity.y / speed,
                z: -this.velocity.z / speed
            };

            forces.x += dragMagnitude * dragDirection.x;
            forces.y += dragMagnitude * dragDirection.y;
            forces.z += dragMagnitude * dragDirection.z;
        }

        // === WIND ===
        forces.x += this.wind.x;
        forces.y += this.wind.y;
        forces.z += this.wind.z;

        return forces;
    }

    updateRotation(deltaTime) {
        // Target rotation based on controls
        const targetPitch = this.controls.pitch * this.maxTiltAngle;
        const targetRoll = this.controls.roll * this.maxTiltAngle;
        const targetYawRate = this.controls.yaw * 2.0; // rad/s

        // Smooth rotation interpolation
        const rotationSpeed = 3.0;
        this.rotation.x = Utils.lerp(this.rotation.x, targetPitch, rotationSpeed * deltaTime);
        this.rotation.z = Utils.lerp(this.rotation.z, targetRoll, rotationSpeed * deltaTime);

        // Yaw is rate-based
        this.rotation.y += targetYawRate * deltaTime;
        this.rotation.y = Utils.angle.normalize(this.rotation.y);

        // Apply angular damping
        const angularDamping = 0.9;
        this.angularVelocity.x *= angularDamping;
        this.angularVelocity.y *= angularDamping;
        this.angularVelocity.z *= angularDamping;
    }

    updateWind() {
        // Subtle turbulence simulation
        this.wind.x = Utils.random.gaussian(0, this.turbulence);
        this.wind.y = Utils.random.gaussian(0, this.turbulence * 0.5);
        this.wind.z = Utils.random.gaussian(0, this.turbulence);
    }

    setControls(thrust, pitch, roll, yaw) {
        this.controls.thrust = Utils.clamp(thrust, 0, 1);
        this.controls.pitch = Utils.clamp(pitch, -1, 1);
        this.controls.roll = Utils.clamp(roll, -1, 1);
        this.controls.yaw = Utils.clamp(yaw, -1, 1);
    }

    getPosition() {
        return { ...this.position };
    }

    getRotation() {
        return { ...this.rotation };
    }

    getVelocity() {
        return { ...this.velocity };
    }

    getSpeed() {
        return Math.sqrt(
            this.velocity.x * this.velocity.x +
            this.velocity.y * this.velocity.y +
            this.velocity.z * this.velocity.z
        );
    }

    getAltitude() {
        return this.position.y;
    }

    applyImpulse(impulse) {
        this.velocity.x += impulse.x / this.mass;
        this.velocity.y += impulse.y / this.mass;
        this.velocity.z += impulse.z / this.mass;
    }

    takeDamage(amount) {
        this.health = Math.max(0, this.health - amount);
        return this.health;
    }

    reset(position = { x: 0, y: 50, z: 0 }) {
        this.position = { ...position };
        this.velocity = { x: 0, y: 0, z: 0 };
        this.acceleration = { x: 0, y: 0, z: 0 };
        this.rotation = { x: 0, y: 0, z: 0 };
        this.angularVelocity = { x: 0, y: 0, z: 0 };
        this.health = 100;
        this.isGrounded = false;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhysicsEngine;
}
