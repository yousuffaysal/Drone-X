// ===================================
// DRONE-X Obstacles System
// Dynamic obstacles (birds, etc.)
// ===================================

class ObstacleSystem {
    constructor(scene) {
        this.scene = scene;
        this.birds = [];
        this.birdCount = 20;

        this.createBirds();
    }

    createBirds() {
        for (let i = 0; i < this.birdCount; i++) {
            this.createBird();
        }
    }

    createBird() {
        const bird = new THREE.Group();

        // Simple bird body
        const bodyGeometry = new THREE.SphereGeometry(0.3, 8, 8);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x333333,
            metalness: 0.2,
            roughness: 0.8
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        bird.add(body);

        // Wings
        const wingGeometry = new THREE.BoxGeometry(1.5, 0.1, 0.5);
        const wingMaterial = new THREE.MeshStandardMaterial({
            color: 0x222222,
            metalness: 0.1,
            roughness: 0.9
        });
        const wings = new THREE.Mesh(wingGeometry, wingMaterial);
        bird.add(wings);

        // Random starting position
        const angle = Math.random() * Math.PI * 2;
        const radius = Utils.random.float(30, 80);
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        const y = Utils.random.float(20, 60);

        bird.position.set(x, y, z);

        // Random flight parameters
        const flightData = {
            speed: Utils.random.float(5, 15),
            angle: Math.random() * Math.PI * 2,
            height: y,
            heightVariation: Utils.random.float(5, 15),
            wingSpeed: Utils.random.float(3, 6),
            radius: radius,
            angularSpeed: Utils.random.float(0.2, 0.5)
        };

        this.scene.add(bird);

        this.birds.push({
            group: bird,
            body: body,
            wings: wings,
            flight: flightData
        });
    }

    update(deltaTime) {
        this.birds.forEach(bird => {
            // Circular flight pattern
            bird.flight.angle += bird.flight.angularSpeed * deltaTime;

            const x = Math.cos(bird.flight.angle) * bird.flight.radius;
            const z = Math.sin(bird.flight.angle) * bird.flight.radius;
            const y = bird.flight.height + Math.sin(bird.flight.angle * 2) * bird.flight.heightVariation;

            bird.group.position.set(x, y, z);

            // Face direction of movement
            bird.group.rotation.y = bird.flight.angle + Math.PI / 2;

            // Wing flapping animation
            const wingAngle = Math.sin(Date.now() * 0.001 * bird.flight.wingSpeed) * 0.5;
            bird.wings.rotation.z = wingAngle;
        });
    }

    checkCollision(position, radius = 1.5) {
        for (let bird of this.birds) {
            const distance = Math.sqrt(
                Math.pow(position.x - bird.group.position.x, 2) +
                Math.pow(position.y - bird.group.position.y, 2) +
                Math.pow(position.z - bird.group.position.z, 2)
            );

            if (distance < radius + 0.5) {
                return bird;
            }
        }

        return null;
    }

    getBirds() {
        return this.birds;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ObstacleSystem;
}
