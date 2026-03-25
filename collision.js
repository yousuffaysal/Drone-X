// ===================================
// DRONE-X Collision Detection System
// Handles all collision logic
// ===================================

class CollisionSystem {
    constructor(city, obstacles) {
        this.city = city;
        this.obstacles = obstacles;
        this.droneRadius = 1.5;

        this.onBuildingCollision = null;
        this.onBirdCollision = null;
        this.onGroundCollision = null;
    }

    checkCollisions(dronePosition) {
        const collisions = {
            building: null,
            bird: null,
            ground: false
        };

        // === BUILDING COLLISION ===
        const buildingHit = this.city.checkCollision(dronePosition, this.droneRadius);
        if (buildingHit) {
            collisions.building = buildingHit;
            if (this.onBuildingCollision) {
                this.onBuildingCollision(buildingHit);
            }
        }

        // === BIRD COLLISION ===
        const birdHit = this.obstacles.checkCollision(dronePosition, this.droneRadius);
        if (birdHit) {
            collisions.bird = birdHit;
            if (this.onBirdCollision) {
                this.onBirdCollision(birdHit);
            }
        }

        // === GROUND COLLISION ===
        if (dronePosition.y <= 0) {
            collisions.ground = true;
            if (this.onGroundCollision) {
                this.onGroundCollision();
            }
        }

        return collisions;
    }

    calculateCollisionResponse(dronePosition, droneVelocity, collision) {
        // Simple bounce response
        const response = {
            position: { ...dronePosition },
            velocity: { ...droneVelocity },
            damage: 0
        };

        if (collision.building) {
            // Calculate bounce direction (away from building)
            const building = collision.building.mesh.position;
            const dx = dronePosition.x - building.x;
            const dz = dronePosition.z - building.z;
            const distance = Math.sqrt(dx * dx + dz * dz);

            if (distance > 0) {
                // Push drone away from building
                const pushStrength = 2;
                response.velocity.x += (dx / distance) * pushStrength;
                response.velocity.z += (dz / distance) * pushStrength;
                response.velocity.y *= 0.5; // Reduce vertical velocity
            }

            // Calculate damage based on impact speed
            const speed = Math.sqrt(
                droneVelocity.x * droneVelocity.x +
                droneVelocity.y * droneVelocity.y +
                droneVelocity.z * droneVelocity.z
            );
            response.damage = Math.min(speed * 2, 20);
        }

        if (collision.bird) {
            // Minor collision with bird
            response.velocity.x *= 0.9;
            response.velocity.z *= 0.9;
            response.damage = 5;
        }

        if (collision.ground) {
            // Ground collision
            response.position.y = 0;
            response.velocity.y = 0;

            const horizontalSpeed = Math.sqrt(
                droneVelocity.x * droneVelocity.x +
                droneVelocity.z * droneVelocity.z
            );
            response.damage = Math.min(horizontalSpeed * 3, 30);
        }

        return response;
    }

    isPositionSafe(position, radius = null) {
        const checkRadius = radius || this.droneRadius;

        // Check if position would collide with anything
        const buildingHit = this.city.checkCollision(position, checkRadius);
        const birdHit = this.obstacles.checkCollision(position, checkRadius);
        const groundHit = position.y <= 0;

        return !buildingHit && !birdHit && !groundHit;
    }

    findNearestSafePosition(position, maxDistance = 10) {
        // Try to find a nearby safe position
        const steps = 8;

        for (let radius = 1; radius <= maxDistance; radius += 2) {
            for (let i = 0; i < steps; i++) {
                const angle = (i / steps) * Math.PI * 2;
                const testPos = {
                    x: position.x + Math.cos(angle) * radius,
                    y: position.y,
                    z: position.z + Math.sin(angle) * radius
                };

                if (this.isPositionSafe(testPos)) {
                    return testPos;
                }
            }
        }

        return null;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CollisionSystem;
}
