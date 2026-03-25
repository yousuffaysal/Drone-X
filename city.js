// ===================================
// DRONE-X City Generator
// Procedural city with buildings and collision detection
// ===================================

class City {
    constructor(scene) {
        this.scene = scene;
        this.buildings = [];
        this.citySize = 160; // Total city diameter
        this.buildingCount = 50;

        this.generateCity();
    }

    generateCity() {
        console.log('Generating city...');

        // Create ground plane
        this.createGround();

        // Generate buildings
        for (let i = 0; i < this.buildingCount; i++) {
            this.createBuilding();
        }

        console.log(`Generated ${this.buildings.length} buildings`);
    }

    createGround() {
        const groundGeometry = new THREE.PlaneGeometry(this.citySize * 2, this.citySize * 2);
        const groundMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c3e50,
            roughness: 0.8,
            metalness: 0.1
        });

        const ground = new THREE.Mesh(groundGeometry, groundMaterial);
        ground.rotation.x = -Math.PI / 2;
        ground.receiveShadow = true;
        this.scene.add(ground);
    }

    createBuilding() {
        // Random position within city bounds
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() * (this.citySize * 0.8);
        const x = Math.cos(angle) * distance;
        const z = Math.sin(angle) * distance;

        // Random building properties
        const width = 4 + Math.random() * 8;
        const depth = 4 + Math.random() * 8;
        const height = 10 + Math.random() * 40;

        // Building geometry
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshStandardMaterial({
            color: this.getRandomBuildingColor(),
            roughness: 0.7,
            metalness: 0.1
        });

        const building = new THREE.Mesh(geometry, material);
        building.position.set(x, height / 2, z);
        building.castShadow = true;
        building.receiveShadow = true;

        // Add windows
        this.addWindows(building, width, height, depth);

        this.scene.add(building);

        // Store building data for collision detection
        this.buildings.push({
            mesh: building,
            position: { x, y: height / 2, z },
            size: { width, height, depth },
            bounds: {
                minX: x - width / 2,
                maxX: x + width / 2,
                minY: 0,
                maxY: height,
                minZ: z - depth / 2,
                maxZ: z + depth / 2
            }
        });
    }

    getRandomBuildingColor() {
        const colors = [
            0x34495e, // Dark blue-gray
            0x2c3e50, // Darker blue-gray
            0x7f8c8d, // Gray
            0x95a5a6, // Light gray
            0xbdc3c7, // Lighter gray
            0x1a1a1a, // Very dark
            0x2d3436  // Dark slate
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    addWindows(building, width, height, depth) {
        const windowGeometry = new THREE.PlaneGeometry(0.8, 1.2);
        const windowMaterial = new THREE.MeshStandardMaterial({
            color: 0x87ceeb,
            emissive: 0x444444,
            emissiveIntensity: 0.2,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });

        // Windows on front and back faces
        const faces = [
            { position: [0, 0, depth / 2 + 0.01], rotation: [0, 0, 0] }, // Front
            { position: [0, 0, -depth / 2 - 0.01], rotation: [0, Math.PI, 0] } // Back
        ];

        faces.forEach(face => {
            const windowCountX = Math.floor(width / 2);
            const windowCountY = Math.floor(height / 4);

            for (let wx = 0; wx < windowCountX; wx++) {
                for (let wy = 0; wy < windowCountY; wy++) {
                    const window = new THREE.Mesh(windowGeometry, windowMaterial);

                    const offsetX = (wx - (windowCountX - 1) / 2) * 1.5;
                    const offsetY = (wy - (windowCountY - 1) / 2) * 2 + 2;

                    window.position.set(
                        building.position.x + offsetX,
                        building.position.y + offsetY,
                        building.position.z + face.position[2]
                    );
                    window.rotation.set(face.rotation[0], face.rotation[1], face.rotation[2]);

                    this.scene.add(window);
                }
            }
        });
    }

    checkCollision(position, radius) {
        for (const building of this.buildings) {
            const bounds = building.bounds;

            // Check if drone sphere intersects building AABB
            const closestX = Math.max(bounds.minX, Math.min(position.x, bounds.maxX));
            const closestY = Math.max(bounds.minY, Math.min(position.y, bounds.maxY));
            const closestZ = Math.max(bounds.minZ, Math.min(position.z, bounds.maxZ));

            const distanceX = position.x - closestX;
            const distanceY = position.y - closestY;
            const distanceZ = position.z - closestZ;

            const distanceSquared = distanceX * distanceX + distanceY * distanceY + distanceZ * distanceZ;

            if (distanceSquared < radius * radius) {
                // Collision detected
                return {
                    building: building,
                    point: { x: closestX, y: closestY, z: closestZ },
                    distance: Math.sqrt(distanceSquared)
                };
            }
        }

        return null; // No collision
    }

    getBuildings() {
        return this.buildings;
    }

    getCitySize() {
        return this.citySize;
    }

    // Get random safe position (not inside buildings)
    getRandomSafePosition(minHeight = 5, maxHeight = 30) {
        let attempts = 0;
        const maxAttempts = 100;

        while (attempts < maxAttempts) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * (this.citySize * 0.6);
            const x = Math.cos(angle) * distance;
            const z = Math.sin(angle) * distance;
            const y = minHeight + Math.random() * (maxHeight - minHeight);

            // Check if position is safe
            if (!this.checkCollision({ x, y, z }, 3)) {
                return { x, y, z };
            }

            attempts++;
        }

        // Fallback to center if no safe position found
        return { x: 0, y: 20, z: 0 };
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = City;
}