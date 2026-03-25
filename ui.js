// ===================================
// DRONE-X UI Management
// Menu and screen transitions
// ===================================

class UI {
    constructor() {
        this.screens = {
            loading: document.getElementById('loadingScreen'),
            startMenu: document.getElementById('startMenu'),
            tutorial: document.getElementById('tutorialScreen'),
            calibration: document.getElementById('calibrationScreen'),
            pause: document.getElementById('pauseMenu'),
            gameOver: document.getElementById('gameOverScreen'),
            settings: document.getElementById('settingsPanel')
        };

        this.buttons = {
            start: document.getElementById('startButton'),
            tutorial: document.getElementById('tutorialButton'),
            settings: document.getElementById('settingsButton'),
            startCalibration: document.getElementById('startCalibration'),
            backToMenu: document.getElementById('backToMenu'),
            startGame: document.getElementById('startGame'),
            resume: document.getElementById('resumeButton'),
            restart: document.getElementById('restartButton'),
            quit: document.getElementById('quitButton'),
            playAgain: document.getElementById('playAgainButton'),
            mainMenu: document.getElementById('mainMenuButton'),
            saveSettings: document.getElementById('saveSettings')
        };

        this.callbacks = {
            onStartGame: null,
            onShowTutorial: null,
            onShowCalibration: null,
            onResume: null,
            onRestart: null,
            onQuit: null,
            onSaveSettings: null
        };

        this.setupEventListeners();
    }

    setupEventListeners() {
        // Start menu
        this.buttons.start.addEventListener('click', () => {
            if (this.callbacks.onShowCalibration) {
                this.callbacks.onShowCalibration();
            }
        });

        this.buttons.tutorial.addEventListener('click', () => {
            if (this.callbacks.onShowTutorial) {
                this.callbacks.onShowTutorial();
            }
        });

        this.buttons.settings.addEventListener('click', () => {
            this.showSettings();
        });

        // Tutorial
        this.buttons.startCalibration.addEventListener('click', () => {
            if (this.callbacks.onShowCalibration) {
                this.callbacks.onShowCalibration();
            }
        });

        this.buttons.backToMenu.addEventListener('click', () => {
            this.showStartMenu();
        });

        // Calibration
        this.buttons.startGame.addEventListener('click', () => {
            if (this.callbacks.onStartGame) {
                this.callbacks.onStartGame();
            }
        });

        // Pause menu
        this.buttons.resume.addEventListener('click', () => {
            if (this.callbacks.onResume) {
                this.callbacks.onResume();
            }
        });

        this.buttons.restart.addEventListener('click', () => {
            if (this.callbacks.onRestart) {
                this.callbacks.onRestart();
            }
        });

        this.buttons.quit.addEventListener('click', () => {
            if (this.callbacks.onQuit) {
                this.callbacks.onQuit();
            }
        });

        // Game over
        this.buttons.playAgain.addEventListener('click', () => {
            if (this.callbacks.onRestart) {
                this.callbacks.onRestart();
            }
        });

        this.buttons.mainMenu.addEventListener('click', () => {
            if (this.callbacks.onQuit) {
                this.callbacks.onQuit();
            }
        });

        // Settings
        this.buttons.saveSettings.addEventListener('click', () => {
            if (this.callbacks.onSaveSettings) {
                this.callbacks.onSaveSettings();
            }
            this.hideSettings();
        });

        // Settings sliders
        const sensitivitySlider = document.getElementById('sensitivitySlider');
        const sensitivityValue = document.getElementById('sensitivityValue');
        sensitivitySlider.addEventListener('input', (e) => {
            sensitivityValue.textContent = `${e.target.value}x`;
        });

        const volumeSlider = document.getElementById('volumeSlider');
        const volumeValue = document.getElementById('volumeValue');
        volumeSlider.addEventListener('input', (e) => {
            volumeValue.textContent = `${e.target.value}%`;
        });
    }

    hideAllScreens() {
        Object.values(this.screens).forEach(screen => {
            screen.classList.remove('active');
        });
    }

    showLoading() {
        this.hideAllScreens();
        this.screens.loading.classList.add('active');
    }

    updateLoadingProgress(progress, text) {
        const progressBar = document.getElementById('loadingProgress');
        const loadingText = document.getElementById('loadingText');

        progressBar.style.width = `${progress}%`;
        if (text) loadingText.textContent = text;
    }

    showStartMenu() {
        this.hideAllScreens();
        this.screens.startMenu.classList.add('active');

        // Update high score
        const highScore = Utils.storage.load('highScore', 0);
        document.getElementById('highScoreDisplay').textContent = Utils.formatNumber(highScore);
    }

    showTutorial() {
        this.hideAllScreens();
        this.screens.tutorial.classList.add('active');
    }

    showCalibration() {
        this.hideAllScreens();
        this.screens.calibration.classList.add('active');
    }

    enableStartButton() {
        this.buttons.startGame.disabled = false;
    }

    showPauseMenu() {
        this.screens.pause.classList.add('active');
    }

    hidePauseMenu() {
        this.screens.pause.classList.remove('active');
    }

    showGameOver(stats) {
        this.hideAllScreens();
        this.screens.gameOver.classList.add('active');

        // Update stats
        document.getElementById('finalScore').textContent = Utils.formatNumber(stats.score);
        document.getElementById('finalCheckpoints').textContent = `${stats.checkpoints}/${stats.totalCheckpoints}`;
        document.getElementById('finalTime').textContent = Utils.formatTime(stats.time);
        document.getElementById('maxSpeed').textContent = `${Math.round(stats.maxSpeed)} km/h`;

        // Check for new high score
        const highScore = Utils.storage.load('highScore', 0);
        if (stats.score > highScore) {
            Utils.storage.save('highScore', stats.score);
            document.getElementById('newHighScore').style.display = 'flex';
        } else {
            document.getElementById('newHighScore').style.display = 'none';
        }
    }

    showSettings() {
        this.screens.settings.classList.add('active');
    }

    hideSettings() {
        this.screens.settings.classList.remove('active');
    }

    getSettings() {
        return {
            sensitivity: parseFloat(document.getElementById('sensitivitySlider').value),
            quality: document.getElementById('qualitySelect').value,
            volume: parseInt(document.getElementById('volumeSlider').value),
            showFPS: document.getElementById('fpsToggle').checked
        };
    }

    showNotification(message, type = 'info') {
        const container = document.getElementById('notifications');

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        container.appendChild(notification);

        // Auto-remove after 3 seconds
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => {
                container.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UI;
}
