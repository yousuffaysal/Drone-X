// ===================================
// DRONE-X Audio System
// Sound effects and music
// ===================================

class AudioSystem {
    constructor() {
        this.sounds = {};
        this.volume = 0.7;
        this.enabled = true;

        // Audio context for advanced sound
        this.audioContext = null;
        this.rotorSound = null;
        this.rotorGain = null;

        this.initAudioContext();
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createRotorSound();
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
        }
    }

    createRotorSound() {
        if (!this.audioContext) return;

        // Create oscillator for rotor sound
        this.rotorSound = this.audioContext.createOscillator();
        this.rotorSound.type = 'sawtooth';
        this.rotorSound.frequency.value = 80; // Base frequency

        // Create gain node for volume control
        this.rotorGain = this.audioContext.createGain();
        this.rotorGain.gain.value = 0;

        // Create filter for more realistic sound
        const filter = this.audioContext.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 1000;

        // Connect nodes
        this.rotorSound.connect(filter);
        filter.connect(this.rotorGain);
        this.rotorGain.connect(this.audioContext.destination);

        // Start oscillator
        this.rotorSound.start();
    }

    updateRotorSound(thrust) {
        if (!this.rotorSound || !this.rotorGain || !this.enabled) return;

        // Map thrust (0-1) to frequency (80-200 Hz)
        const frequency = 80 + thrust * 120;
        this.rotorSound.frequency.setValueAtTime(
            frequency,
            this.audioContext.currentTime
        );

        // Map thrust to volume
        const volume = Math.min(thrust * this.volume * 0.3, 0.3);
        this.rotorGain.gain.setValueAtTime(
            volume,
            this.audioContext.currentTime
        );
    }

    playCollision(intensity = 1.0) {
        if (!this.enabled) return;

        // Create impact sound using noise
        if (this.audioContext) {
            const duration = 0.2;
            const bufferSize = this.audioContext.sampleRate * duration;
            const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
            const data = buffer.getChannelData(0);

            // Generate noise
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * intensity;
            }

            const source = this.audioContext.createBufferSource();
            source.buffer = buffer;

            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.volume * 0.5;
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + duration
            );

            source.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            source.start();
        }
    }

    playCheckpoint() {
        if (!this.enabled) return;

        // Create success sound
        if (this.audioContext) {
            const osc = this.audioContext.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = 523; // C5

            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.volume * 0.3;
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + 0.5
            );

            osc.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.5);

            // Add second harmonic
            setTimeout(() => {
                const osc2 = this.audioContext.createOscillator();
                osc2.type = 'sine';
                osc2.frequency.value = 659; // E5

                const gainNode2 = this.audioContext.createGain();
                gainNode2.gain.value = this.volume * 0.2;
                gainNode2.gain.exponentialRampToValueAtTime(
                    0.01,
                    this.audioContext.currentTime + 0.4
                );

                osc2.connect(gainNode2);
                gainNode2.connect(this.audioContext.destination);
                osc2.start();
                osc2.stop(this.audioContext.currentTime + 0.4);
            }, 100);
        }
    }

    playBoost() {
        if (!this.enabled) return;

        // Create boost sound
        if (this.audioContext) {
            const osc = this.audioContext.createOscillator();
            osc.type = 'sawtooth';
            osc.frequency.value = 100;
            osc.frequency.exponentialRampToValueAtTime(
                200,
                this.audioContext.currentTime + 0.3
            );

            const gainNode = this.audioContext.createGain();
            gainNode.gain.value = this.volume * 0.4;
            gainNode.gain.exponentialRampToValueAtTime(
                0.01,
                this.audioContext.currentTime + 0.3
            );

            osc.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            osc.start();
            osc.stop(this.audioContext.currentTime + 0.3);
        }
    }

    setVolume(volume) {
        this.volume = Utils.clamp(volume / 100, 0, 1);
    }

    setEnabled(enabled) {
        this.enabled = enabled;

        if (!enabled && this.rotorGain) {
            this.rotorGain.gain.value = 0;
        }
    }

    resume() {
        // Resume audio context (required after user interaction)
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AudioSystem;
}
