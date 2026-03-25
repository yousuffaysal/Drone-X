// ===================================
// DRONE-X 3D Drone Model
// Regular quadcopter with realistic graphics
// ===================================

class Drone {
    constructor(scene) {
        this.scene = scene;
        this.group = new THREE.Group();

        // Rotor groups for animation
        this.rotors = [];

        this.createDrone();
        this.scene.add(this.group);
    }

    createDrone() {
        // Main body - sleek racing drone style
        const bodyGeometry = new THREE.BoxGeometry(2.5, 0.8, 2.5);
        const bodyMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c3e50,
            metalness: 0.8,
            roughness: 0.3,
            emissive: 0x1a1a2e,
            emissiveIntensity: 0.1
        });
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.castShadow = true;
        body.receiveShadow = true;
        this.group.add(body);

        // Top plate (carbon fiber look)
        const topPlateGeometry = new THREE.BoxGeometry(2.8, 0.15, 2.8);
        const carbonMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.9,
            roughness: 0.2,
            emissive: 0x0a0a0a,
            emissiveIntensity: 0.05
        });
        const topPlate = new THREE.Mesh(topPlateGeometry, carbonMaterial);
        topPlate.position.y = 0.5;
        topPlate.castShadow = true;
        this.group.add(topPlate);

        // Bottom plate
        const bottomPlate = new THREE.Mesh(topPlateGeometry, carbonMaterial);
        bottomPlate.position.y = -0.5;
        bottomPlate.castShadow = true;
        this.group.add(bottomPlate);

        // Arms (4 arms extending to rotors)
        const armPositions = [
            { x: 1.5, z: 1.5, rotation: Math.PI / 4 },
            { x: -1.5, z: 1.5, rotation: -Math.PI / 4 },
            { x: -1.5, z: -1.5, rotation: Math.PI / 4 },
            { x: 1.5, z: -1.5, rotation: -Math.PI / 4 }
        ];

        armPositions.forEach(pos => {
            const armGeometry = new THREE.CylinderGeometry(0.15, 0.15, 2.5, 8);
            const armMaterial = new THREE.MeshStandardMaterial({
                color: 0x34495e,
                metalness: 0.7,
                roughness: 0.4
            });
            const arm = new THREE.Mesh(armGeometry, armMaterial);
            arm.rotation.z = Math.PI / 2;
            arm.rotation.y = pos.rotation;
            arm.position.set(pos.x * 0.6, 0, pos.z * 0.6);
            arm.castShadow = true;
            this.group.add(arm);
        });

        // Motors and rotors
        const motorPositions = [
            { x: 3, z: 3, color: 0xff0000 },   // Front-right (red)
            { x: -3, z: 3, color: 0x00ff00 },  // Front-left (green)
            { x: -3, z: -3, color: 0xff0000 }, // Back-left (red)
            { x: 3, z: -3, color: 0x00ff00 }   // Back-right (green)
        ];

        motorPositions.forEach((pos, index) => {
            // Motor housing
            const motorGeometry = new THREE.CylinderGeometry(0.4, 0.5, 0.8, 16);
            const motorMaterial = new THREE.MeshStandardMaterial({
                color: 0x2c3e50,
                metalness: 0.9,
                roughness: 0.2
            });
            const motor = new THREE.Mesh(motorGeometry, motorMaterial);
            motor.position.set(pos.x, 0.6, pos.z);
            motor.castShadow = true;
            this.group.add(motor);

            // Motor shaft
            const shaftGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.5, 8);
            const shaftMaterial = new THREE.MeshStandardMaterial({
                color: 0x7f8c8d,
                metalness: 1.0,
                roughness: 0.1
            });
            const shaft = new THREE.Mesh(shaftGeometry, shaftMaterial);
            shaft.position.set(pos.x, 1.2, pos.z);
            this.group.add(shaft);

            // Rotor group (for spinning animation)
            const rotorGroup = new THREE.Group();
            rotorGroup.position.set(pos.x, 1.5, pos.z);

            // Propeller blades (2 blades per rotor)
            const bladeGeometry = new THREE.BoxGeometry(3.5, 0.08, 0.4);
            const bladeMaterial = new THREE.MeshStandardMaterial({
                color: 0x1a1a1a,
                metalness: 0.3,
                roughness: 0.7,
                transparent: true,
                opacity: 0.85,
                side: THREE.DoubleSide
            });

            // Blade 1
            const blade1 = new THREE.Mesh(bladeGeometry, bladeMaterial);
            blade1.castShadow = true;
            rotorGroup.add(blade1);

            // Blade 2 (perpendicular)
            const blade2 = new THREE.Mesh(bladeGeometry, bladeMaterial);
            blade2.rotation.y = Math.PI / 2;
            blade2.castShadow = true;
            rotorGroup.add(blade2);

            // Rotor center hub
            const hubGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.15, 16);
            const hubMaterial = new THREE.MeshStandardMaterial({
                color: 0x34495e,
                metalness: 0.8,
                roughness: 0.3
            });
            const hub = new THREE.Mesh(hubGeometry, hubMaterial);
            hub.rotation.x = Math.PI / 2;
            rotorGroup.add(hub);

            this.group.add(rotorGroup);
            this.rotors.push({
                group: rotorGroup,
                direction: index % 2 === 0 ? 1 : -1 // Alternate spin directions
            });

            // LED lights on motor
            const ledGeometry = new THREE.SphereGeometry(0.15, 8, 8);
            const ledMaterial = new THREE.MeshStandardMaterial({
                color: pos.color,
                emissive: pos.color,
                emissiveIntensity: 1.0,
                metalness: 0.1,
                roughness: 0.5
            });
            const led = new THREE.Mesh(ledGeometry, ledMaterial);
            led.position.set(pos.x, 0.3, pos.z);

            // Add point light for LED glow
            const ledLight = new THREE.PointLight(pos.color, 0.5, 5);
            ledLight.position.copy(led.position);
            this.group.add(ledLight);
            this.group.add(led);
        });

        // Camera gimbal (bottom center)
        const gimbalGeometry = new THREE.SphereGeometry(0.4, 16, 16);
        const gimbalMaterial = new THREE.MeshStandardMaterial({
            color: 0x2c3e50,
            metalness: 0.8,
            roughness: 0.3
        });
        const gimbal = new THREE.Mesh(gimbalGeometry, gimbalMaterial);
        gimbal.position.y = -0.9;
        gimbal.castShadow = true;
        this.group.add(gimbal);

        // Camera lens
        const lensGeometry = new THREE.CylinderGeometry(0.25, 0.25, 0.3, 16);
        const lensMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a1a1a,
            metalness: 0.9,
            roughness: 0.1,
            emissive: 0x0066ff,
            emissiveIntensity: 0.2
        });
        const lens = new THREE.Mesh(lensGeometry, lensMaterial);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(0, -0.9, 0.4);
        lens.castShadow = true;
        this.group.add(lens);

        // Battery pack (bottom)
        const batteryGeometry = new THREE.BoxGeometry(1.5, 0.4, 0.8);
        const batteryMaterial = new THREE.MeshStandardMaterial({
            color: 0xffaa00,
            metalness: 0.4,
            roughness: 0.6,
            emissive: 0xff6600,
            emissiveIntensity: 0.1
        });
        const battery = new THREE.Mesh(batteryGeometry, batteryMaterial);
        battery.position.y = -0.7;
        battery.castShadow = true;
        this.group.add(battery);

        // Antenna
        const antennaGeometry = new THREE.CylinderGeometry(0.05, 0.05, 2, 8);
        const antennaMaterial = new THREE.MeshStandardMaterial({
            color: 0xff3366,
            metalness: 0.6,
            roughness: 0.4
        });
        const antenna = new THREE.Mesh(antennaGeometry, antennaMaterial);
        antenna.position.set(-1, 1.5, -1);
        antenna.rotation.z = 0.2;
        this.group.add(antenna);

        // Antenna tip (LED)
        const antennaTipGeometry = new THREE.SphereGeometry(0.1, 8, 8);
        const antennaTipMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 1.5
        });
        const antennaTip = new THREE.Mesh(antennaTipGeometry, antennaTipMaterial);
        antennaTip.position.set(-1.15, 2.5, -1.15);
        this.group.add(antennaTip);
    }

    setPosition(x, y, z) {
        this.group.position.set(x, y, z);
    }

    setRotation(pitch, yaw, roll) {
        this.group.rotation.set(pitch, yaw, roll);
    }

    update(deltaTime, thrust) {
        // Spin rotors based on thrust
        const baseSpeed = 10;
        const thrustMultiplier = 1 + (thrust * 2);
        const rotorSpeed = baseSpeed * thrustMultiplier * deltaTime;

        this.rotors.forEach(rotor => {
            rotor.group.rotation.y += rotorSpeed * rotor.direction;
        });
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Drone;
}
