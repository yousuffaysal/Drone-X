// ===================================
// DRONE-X Environment & Lighting
// Skybox, Lighting, and Effects
// ===================================

class Environment {
    constructor(scene) {
        this.scene = scene;
        this.lights = [];

        this.setupLighting();
        this.setupSkybox();
        this.setupFog();
    }

    setupLighting() {
        // === AMBIENT LIGHT ===
        const ambientLight = new THREE.AmbientLight(0x404060, 0.4);
        this.scene.add(ambientLight);
        this.lights.push(ambientLight);

        // === DIRECTIONAL LIGHT (Sun) ===
        const sunLight = new THREE.DirectionalLight(0xffffff, 0.8);
        sunLight.position.set(50, 100, 50);
        sunLight.castShadow = true;

        // Configure shadow properties
        sunLight.shadow.mapSize.width = 2048;
        sunLight.shadow.mapSize.height = 2048;
        sunLight.shadow.camera.near = 0.5;
        sunLight.shadow.camera.far = 500;
        sunLight.shadow.camera.left = -150;
        sunLight.shadow.camera.right = 150;
        sunLight.shadow.camera.top = 150;
        sunLight.shadow.camera.bottom = -150;
        sunLight.shadow.bias = -0.0001;

        this.scene.add(sunLight);
        this.lights.push(sunLight);

        // === HEMISPHERE LIGHT (Sky/Ground) ===
        const hemiLight = new THREE.HemisphereLight(0x87ceeb, 0x1a1a1a, 0.3);
        this.scene.add(hemiLight);
        this.lights.push(hemiLight);

        // === POINT LIGHTS (City glow) ===
        const cityLights = [
            { x: 50, y: 20, z: 50, color: 0xff8800, intensity: 0.5 },
            { x: -50, y: 20, z: 50, color: 0x00ff88, intensity: 0.5 },
            { x: 50, y: 20, z: -50, color: 0x8800ff, intensity: 0.5 },
            { x: -50, y: 20, z: -50, color: 0xff0088, intensity: 0.5 }
        ];

        cityLights.forEach(light => {
            const pointLight = new THREE.PointLight(light.color, light.intensity, 100);
            pointLight.position.set(light.x, light.y, light.z);
            this.scene.add(pointLight);
            this.lights.push(pointLight);
        });
    }

    setupSkybox() {
        // Create gradient skybox
        const vertexShader = `
            varying vec3 vWorldPosition;
            void main() {
                vec4 worldPosition = modelMatrix * vec4(position, 1.0);
                vWorldPosition = worldPosition.xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            uniform vec3 topColor;
            uniform vec3 bottomColor;
            uniform float offset;
            uniform float exponent;
            varying vec3 vWorldPosition;
            
            void main() {
                float h = normalize(vWorldPosition + offset).y;
                gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
            }
        `;

        const uniforms = {
            topColor: { value: new THREE.Color(0x4a90e2) },      // Bright blue sky
            bottomColor: { value: new THREE.Color(0x87ceeb) },   // Light sky blue
            offset: { value: 400 },
            exponent: { value: 0.6 }
        };

        const skyGeo = new THREE.SphereGeometry(1000, 32, 15);
        const skyMat = new THREE.ShaderMaterial({
            uniforms: uniforms,
            vertexShader: vertexShader,
            fragmentShader: fragmentShader,
            side: THREE.BackSide
        });

        const sky = new THREE.Mesh(skyGeo, skyMat);
        this.scene.add(sky);

        // Add stars
        this.createStars();
    }

    createStars() {
        const starGeometry = new THREE.BufferGeometry();
        const starCount = 1000;
        const positions = new Float32Array(starCount * 3);

        for (let i = 0; i < starCount; i++) {
            const i3 = i * 3;
            const radius = 500 + Math.random() * 500;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;

            positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i3 + 1] = radius * Math.cos(phi);
            positions[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }

        starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2,
            transparent: true,
            opacity: 0.8
        });

        const stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(stars);
    }

    setupFog() {
        // Add atmospheric fog for depth - daylight blue
        this.scene.fog = new THREE.Fog(0x87ceeb, 100, 400);
    }

    update(deltaTime) {
        // Subtle light pulsing for atmosphere
        const time = Date.now() * 0.0001;

        // Pulse city lights
        for (let i = 3; i < this.lights.length; i++) {
            const light = this.lights[i];
            if (light instanceof THREE.PointLight) {
                light.intensity = 0.3 + Math.sin(time + i) * 0.2;
            }
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Environment;
}
