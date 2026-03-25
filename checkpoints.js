// ===================================
// DRONE-X Checkpoint System
// Navigation and Objectives
// ===================================

class CheckpointSystem {
    constructor(scene) {
        this.scene = scene;
        this.checkpoints = [];
        this.currentCheckpoint = 0;
        this.totalCheckpoints = 10;
        this.checkpointRadius = 5;
        this.score = 0;

        this.onCheckpointReached = null;
        this.onAllCheckpointsComplete = null;

        this.generateCheckpoints();
    }

    generateCheckpoints() {
        console.log('Generating checkpoints...');

        // Generate checkpoints in a path through the city
        const cityRadius = 80;

        for (let i = 0; i < this.totalCheckpoints; i++) {
            // Spiral pattern through city
            const angle = (i / this.totalCheckpoints) * Math.PI * 4;
            const radius = cityRadius * (0.3 + (i / this.totalCheckpoints) * 0.7);

            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const y = 20 + Math.random() * 40; // Varying heights

            this.createCheckpoint(x, y, z, i);
        }

        // Make first checkpoint visible
        if (this.checkpoints.length > 0) {
            this.checkpoints[0].group.visible = true;
        }
    }

    createCheckpoint(x, y, z, index) {
        const group = new THREE.Group();
        group.position.set(x, y, z);

        // === RING ===
        const ringGeometry = new THREE.TorusGeometry(this.checkpointRadius, 0.3, 16, 32);
        const ringMaterial = new THREE.MeshStandardMaterial({
            color: 0x00ff88,
            emissive: 0x00ff88,
            emissiveIntensity: 0.8,
            metalness: 0.5,
            roughness: 0.3,
            transparent: true,
            opacity: 0.8
        });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2;
        group.add(ring);

        // === INNER GLOW ===
        const glowGeometry = new THREE.CircleGeometry(this.checkpointRadius - 0.5, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ff88,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        glow.rotation.x = Math.PI / 2;
        group.add(glow);

        // === PARTICLES ===
        const particleCount = 20;
        const particleGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            const angle = (i / particleCount) * Math.PI * 2;
            const radius = this.checkpointRadius + 1;
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = 0;
            positions[i * 3 + 2] = Math.sin(angle) * radius;
        }

        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const particleMaterial = new THREE.PointsMaterial({
            color: 0x00ff88,
            size: 0.5,
            transparent: true,
            opacity: 0.8
        });

        const particles = new THREE.Points(particleGeometry, particleMaterial);
        particles.rotation.x = Math.PI / 2;
        group.add(particles);

        // === CHECKPOINT NUMBER ===
        // (Using a simple sphere as placeholder for number)
        const numberGeometry = new THREE.SphereGeometry(0.8, 16, 16);
        const numberMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.9
        });
        const numberSphere = new THREE.Mesh(numberGeometry, numberMaterial);
        numberSphere.position.y = this.checkpointRadius + 2;
        group.add(numberSphere);

        // Hide checkpoint initially (except first one)
        group.visible = index === 0;

        this.scene.add(group);

        this.checkpoints.push({
            group: group,
            position: { x, y, z },
            ring: ring,
            glow: glow,
            particles: particles,
            collected: false,
            index: index
        });
    }

    update(deltaTime, dronePosition) {
        if (this.currentCheckpoint >= this.checkpoints.length) {
            return;
        }

        const checkpoint = this.checkpoints[this.currentCheckpoint];

        // Animate checkpoint
        checkpoint.ring.rotation.z += deltaTime * 2;
        checkpoint.particles.rotation.z -= deltaTime;

        // Pulse effect
        const pulse = Math.sin(Date.now() * 0.003) * 0.5 + 0.5;
        checkpoint.glow.material.opacity = 0.2 + pulse * 0.3;
        checkpoint.ring.material.emissiveIntensity = 0.5 + pulse * 0.5;

        // Check if drone passed through checkpoint
        const distance = Math.sqrt(
            Math.pow(dronePosition.x - checkpoint.position.x, 2) +
            Math.pow(dronePosition.y - checkpoint.position.y, 2) +
            Math.pow(dronePosition.z - checkpoint.position.z, 2)
        );

        if (distance < this.checkpointRadius && !checkpoint.collected) {
            this.collectCheckpoint(checkpoint);
        }
    }

    collectCheckpoint(checkpoint) {
        checkpoint.collected = true;

        // Celebration animation
        this.animateCollection(checkpoint);

        // Update score
        this.score += 100;

        // Move to next checkpoint
        this.currentCheckpoint++;

        // Show next checkpoint
        if (this.currentCheckpoint < this.checkpoints.length) {
            this.checkpoints[this.currentCheckpoint].group.visible = true;
        }

        // Callback
        if (this.onCheckpointReached) {
            this.onCheckpointReached(this.currentCheckpoint, this.score);
        }

        // Check if all checkpoints collected
        if (this.currentCheckpoint >= this.checkpoints.length) {
            if (this.onAllCheckpointsComplete) {
                this.onAllCheckpointsComplete(this.score);
            }
        }
    }

    animateCollection(checkpoint) {
        // Expand and fade out animation
        const startScale = 1;
        const endScale = 2;
        const duration = 0.5;
        let elapsed = 0;

        const animate = () => {
            elapsed += 0.016; // ~60fps
            const progress = Math.min(elapsed / duration, 1);

            const scale = Utils.lerp(startScale, endScale, progress);
            checkpoint.group.scale.set(scale, scale, scale);

            checkpoint.ring.material.opacity = 1 - progress;
            checkpoint.glow.material.opacity = (0.5 - progress * 0.5);

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                checkpoint.group.visible = false;
            }
        };

        animate();
    }

    getCurrentCheckpoint() {
        if (this.currentCheckpoint < this.checkpoints.length) {
            return this.checkpoints[this.currentCheckpoint];
        }
        return null;
    }

    getProgress() {
        return {
            current: this.currentCheckpoint,
            total: this.totalCheckpoints,
            score: this.score
        };
    }

    reset() {
        // Remove all checkpoints
        this.checkpoints.forEach(cp => {
            this.scene.remove(cp.group);
        });

        this.checkpoints = [];
        this.currentCheckpoint = 0;
        this.score = 0;

        // Regenerate
        this.generateCheckpoints();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CheckpointSystem;
}
