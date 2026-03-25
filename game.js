// ===================================
// DRONE-X Main Game Engine
// Integrates all systems
// ===================================

class Game {
    constructor() {
        // Game state
        this.state = 'LOADING'; // LOADING, MENU, CALIBRATING, PLAYING, PAUSED, GAME_OVER

        // Three.js components
        this.scene = null;
        this.camera = null;
        this.renderer = null;

        // Game systems
        this.handTracker = null;
        this.physics = null;
        this.controls = null;
        this.drone = null;
        this.city = null;
        this.environment = null;
        this.checkpoints = null;
        this.obstacles = null;
        this.collision = null;
        this.hud = null;
        this.ui = null;
        this.audio = null;

        // Game stats
        this.stats = {
            score: 0,
            checkpointsCollected: 0,
            totalCheckpoints: 10,
            time: 0,
            maxSpeed: 0
        };

        // Timing
        this.lastTime = 0;
        this.deltaTime = 0;

        // FPS counter
        this.fpsCounter = document.getElementById('fpsCounter');
        this.showFPS = false;

        this.init();
    }

    async init() {
        console.log('Initializing Drone-X...');

        // Initialize UI
        this.ui = new UI();
        this.ui.showLoading();
        this.setupUICallbacks();

        // Initialize audio
        this.audio = new AudioSystem();

        // Initialize HUD
        this.hud = new HUD();

        // Initialize Three.js
        this.ui.updateLoadingProgress(10, 'Setting up 3D engine...');
        await this.initThreeJS();

        // Initialize hand tracking
        this.ui.updateLoadingProgress(30, 'Loading hand tracking model...');
        await this.initHandTracking();

        // Initialize physics
        this.ui.updateLoadingProgress(50, 'Initializing physics...');
        this.physics = new PhysicsEngine();

        // Initialize controls
        this.controls = new FlightControls(this.physics, this.handTracker);

        // Create drone
        this.ui.updateLoadingProgress(60, 'Building drone...');
        this.drone = new Drone(this.scene);

        // Generate city
        this.ui.updateLoadingProgress(70, 'Generating city...');
        this.city = new City(this.scene);

        // Setup environment
        this.ui.updateLoadingProgress(80, 'Setting up environment...');
        this.environment = new Environment(this.scene);

        // Create checkpoints
        this.ui.updateLoadingProgress(90, 'Creating checkpoints...');
        this.checkpoints = new CheckpointSystem(this.scene);
        this.setupCheckpointCallbacks();

        // Create obstacles
        this.obstacles = new ObstacleSystem(this.scene);

        // Initialize collision system
        this.collision = new CollisionSystem(this.city, this.obstacles);
        this.setupCollisionCallbacks();

        // Complete
        this.ui.updateLoadingProgress(100, 'Ready to fly!');

        setTimeout(() => {
            this.state = 'MENU';
            this.ui.showStartMenu();
        }, 500);

        // Start render loop
        this.animate();

        console.log('Drone-X initialized successfully!');
    }

    async initThreeJS() {
        // Create scene
        this.scene = new THREE.Scene();

        // Create camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 60, 20);
        this.camera.lookAt(0, 50, 0);

        // Create renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: document.getElementById('gameCanvas'),
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // Handle window resize
        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // Handle keyboard input
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.state === 'PLAYING') {
                this.pauseGame();
            } else if (e.key === 'Escape' && this.state === 'PAUSED') {
                this.resumeGame();
            }
        });
    }

    async initHandTracking() {
        this.handTracker = new HandTracker();

        const video = document.getElementById('webcam');
        const canvas = document.getElementById('handCanvas');

        try {
            await this.handTracker.init(video, canvas);

            // Setup callbacks
            this.handTracker.onHandDetected = () => {
                console.log('Hand detected!');
                if (this.hud) this.hud.updateHandTracking(true);
            };

            this.handTracker.onHandLost = () => {
                console.log('Hand lost');
                if (this.hud) this.hud.updateHandTracking(false);
            };

            return true;
        } catch (error) {
            console.error('Failed to initialize hand tracking:', error);
            alert('Failed to access webcam. Please ensure camera permissions are granted.');
            return false;
        }
    }

    setupUICallbacks() {
        this.ui.callbacks.onShowTutorial = () => {
            this.ui.showTutorial();
        };

        this.ui.callbacks.onShowCalibration = () => {
            this.showCalibration();
        };

        this.ui.callbacks.onStartGame = () => {
            this.startGame();
        };

        this.ui.callbacks.onResume = () => {
            this.resumeGame();
        };

        this.ui.callbacks.onRestart = () => {
            this.restartGame();
        };

        this.ui.callbacks.onQuit = () => {
            this.quitToMenu();
        };

        this.ui.callbacks.onSaveSettings = () => {
            this.applySettings();
        };
    }

    setupCheckpointCallbacks() {
        this.checkpoints.onCheckpointReached = (current, score) => {
            console.log(`Checkpoint ${current} reached! Score: ${score}`);
            this.stats.checkpointsCollected = current;
            this.stats.score = score;
            this.audio.playCheckpoint();
            this.ui.showNotification(`Checkpoint ${current}/${this.stats.totalCheckpoints}!`, 'success');
        };

        this.checkpoints.onAllCheckpointsComplete = (score) => {
            console.log('All checkpoints complete!');
            this.endGame();
        };
    }

    setupCollisionCallbacks() {
        this.collision.onBuildingCollision = (building) => {
            const damage = 15;
            this.physics.takeDamage(damage);
            this.audio.playCollision(0.8);
            this.ui.showNotification('Building collision!', 'warning');

            if (this.physics.health <= 0) {
                this.endGame();
            }
        };

        this.collision.onBirdCollision = (bird) => {
            const damage = 5;
            this.physics.takeDamage(damage);
            this.audio.playCollision(0.3);
        };

        this.collision.onGroundCollision = () => {
            const damage = 20;
            this.physics.takeDamage(damage);
            this.audio.playCollision(1.0);
            this.ui.showNotification('Ground impact!', 'error');

            if (this.physics.health <= 0) {
                this.endGame();
            }
        };
    }

    showCalibration() {
        this.state = 'CALIBRATING';
        this.ui.showCalibration();

        // Show webcam feed
        const video = document.getElementById('webcam');
        const calibrationCanvas = document.getElementById('calibrationCanvas');
        const handStatus = document.getElementById('handStatus');

        video.style.display = 'none';

        // Setup calibration canvas
        calibrationCanvas.width = 640;
        calibrationCanvas.height = 480;
        const ctx = calibrationCanvas.getContext('2d');

        // Start hand tracking
        this.handTracker.startTracking();

        // Monitor hand detection
        const checkHand = setInterval(() => {
            // Draw video feed
            ctx.drawImage(video, 0, 0, calibrationCanvas.width, calibrationCanvas.height);

            if (this.handTracker.isHandDetected()) {
                handStatus.classList.add('detected');
                handStatus.querySelector('span').textContent = 'Hand detected!';
                this.ui.enableStartButton();
            } else {
                handStatus.classList.remove('detected');
                handStatus.querySelector('span').textContent = 'Searching for hand...';
            }

            if (this.state !== 'CALIBRATING') {
                clearInterval(checkHand);
            }
        }, 100);
    }

    startGame() {
        console.log('Starting game...');

        this.state = 'PLAYING';
        this.handTracker.startTracking();
        this.ui.hideAllScreens();
        this.hud.show();

        // Show webcam feed
        document.getElementById('webcam').style.display = 'block';
        document.getElementById('handCanvas').style.display = 'block';

        // Reset game state
        this.physics.reset({ x: 0, y: 50, z: 0 });
        this.checkpoints.reset();
        this.stats = {
            score: 0,
            checkpointsCollected: 0,
            totalCheckpoints: this.checkpoints.totalCheckpoints,
            time: 0,
            maxSpeed: 0
        };

        // Resume audio
        this.audio.resume();

        // Reset time
        this.lastTime = performance.now();
    }

    pauseGame() {
        if (this.state !== 'PLAYING') return;

        this.state = 'PAUSED';
        this.ui.showPauseMenu();
    }

    resumeGame() {
        if (this.state !== 'PAUSED') return;

        this.state = 'PLAYING';
        this.ui.hidePauseMenu();
        this.lastTime = performance.now();
    }

    restartGame() {
        this.startGame();
    }

    quitToMenu() {
        this.state = 'MENU';
        this.hud.hide();
        this.ui.showStartMenu();

        // Hide webcam
        document.getElementById('webcam').style.display = 'none';
        document.getElementById('handCanvas').style.display = 'none';

        // Stop hand tracking
        this.handTracker.stopTracking();
    }

    endGame() {
        console.log('Game over!');

        this.state = 'GAME_OVER';
        this.hud.hide();

        // Calculate final stats
        const finalStats = {
            score: this.stats.score,
            checkpoints: this.stats.checkpointsCollected,
            totalCheckpoints: this.stats.totalCheckpoints,
            time: this.stats.time,
            maxSpeed: this.stats.maxSpeed
        };

        this.ui.showGameOver(finalStats);
    }

    applySettings() {
        const settings = this.ui.getSettings();

        // Apply sensitivity
        this.controls.setGlobalSensitivity(settings.sensitivity);
        this.handTracker.setSensitivity(settings.sensitivity);

        // Apply volume
        this.audio.setVolume(settings.volume);

        // Apply FPS counter
        this.showFPS = settings.showFPS;
        if (this.showFPS) {
            this.fpsCounter.classList.remove('hidden');
        } else {
            this.fpsCounter.classList.add('hidden');
        }

        console.log('Settings applied:', settings);
    }

    update(deltaTime) {
        if (this.state !== 'PLAYING') return;

        // Update controls
        this.controls.update(deltaTime);

        // Update physics
        this.physics.update(deltaTime);

        // Get drone position and rotation
        const position = this.physics.getPosition();
        const rotation = this.physics.getRotation();
        const velocity = this.physics.getVelocity();
        const speed = this.physics.getSpeed();

        // Update drone model
        this.drone.setPosition(position.x, position.y, position.z);
        this.drone.setRotation(rotation.x, rotation.y, rotation.z);
        this.drone.update(deltaTime, this.physics.controls.thrust);

        // Update camera (follow drone)
        this.updateCamera(position, rotation);

        // Update environment
        this.environment.update(deltaTime);

        // Update checkpoints
        this.checkpoints.update(deltaTime, position);

        // Update obstacles
        this.obstacles.update(deltaTime);

        // Check collisions
        const collisions = this.collision.checkCollisions(position);
        if (collisions.building || collisions.bird || collisions.ground) {
            const response = this.collision.calculateCollisionResponse(position, velocity, collisions);
            if (response.damage > 0) {
                this.physics.takeDamage(response.damage);
            }
        }

        // Update HUD
        this.updateHUD(position, speed);

        // Update audio
        this.audio.updateRotorSound(this.physics.controls.thrust);

        // Update stats
        this.stats.time += deltaTime;
        this.stats.maxSpeed = Math.max(this.stats.maxSpeed, speed * 3.6); // Convert to km/h
    }

    updateCamera(dronePos, droneRot) {
        // Third-person camera following drone
        const distance = 20;
        const height = 8;

        const targetX = dronePos.x - Math.sin(droneRot.y) * distance;
        const targetY = dronePos.y + height;
        const targetZ = dronePos.z - Math.cos(droneRot.y) * distance;

        // Smooth camera movement
        this.camera.position.x = Utils.lerp(this.camera.position.x, targetX, 0.1);
        this.camera.position.y = Utils.lerp(this.camera.position.y, targetY, 0.1);
        this.camera.position.z = Utils.lerp(this.camera.position.z, targetZ, 0.1);

        // Look at drone
        this.camera.lookAt(dronePos.x, dronePos.y, dronePos.z);
    }

    updateHUD(position, speed) {
        this.hud.updateScore(this.stats.score);
        this.hud.updateCheckpoints(this.stats.checkpointsCollected, this.stats.totalCheckpoints);
        this.hud.updateTime();
        this.hud.updateAltitude(position.y);
        this.hud.updateSpeed(speed);
        this.hud.updateHealth(this.physics.health);
        this.hud.updateHandTracking(this.handTracker.isHandDetected());

        // Update navigation
        const currentCheckpoint = this.checkpoints.getCurrentCheckpoint();
        if (currentCheckpoint) {
            this.hud.updateNavArrow(position, currentCheckpoint.position);
        } else {
            this.hud.updateNavArrow(position, null);
        }

        // Update compass
        this.hud.updateCompass(this.physics.rotation.y);

        // Update minimap
        const checkpointPos = currentCheckpoint ? currentCheckpoint.position : null;
        this.hud.updateMinimap(position, checkpointPos);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        // Calculate delta time
        const currentTime = performance.now();
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        // Clamp delta time
        this.deltaTime = Math.min(this.deltaTime, 0.1);

        // Update game
        this.update(this.deltaTime);

        // Render scene
        this.renderer.render(this.scene, this.camera);

        // Update FPS counter
        if (this.showFPS) {
            const fps = Utils.performance.update();
            document.getElementById('fpsDisplay').textContent = `${fps} FPS`;
        }
    }
}

// Start the game when page loads
window.addEventListener('load', () => {
    new Game();
});
