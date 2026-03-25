// ===================================
// DRONE-X Hand Tracking System
// Uses TensorFlow.js and HandPose model
// ===================================

class HandTracker {
    constructor() {
        this.model = null;
        this.video = document.getElementById('webcam');
        this.canvas = document.getElementById('handCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.isInitialized = false;
        this.isHandDetected = false;
        this.lastPredictions = null;
        this.animationFrameId = null;

        // Gesture state
        this.gestures = {
            altitude: 0.5,    // 0-1 (hand height)
            pitch: 0.5,       // 0-1 (forward/back)
            roll: 0.5,        // 0-1 (left/right tilt)
            yaw: 0.5,         // 0-1 (rotation)
            throttle: 0.5,    // 0-1 (open/close fist)
            boost: false,     // peace sign
            stabilize: false  // thumbs up
        };

        this.init();
    }

    async init() {
        try {
            console.log('Initializing hand tracking...');

            // Load the HandPose model
            this.model = await handpose.load();
            console.log('HandPose model loaded');

            // Start webcam
            await this.startWebcam();

            this.isInitialized = true;
            console.log('Hand tracking initialized');

        } catch (error) {
            console.error('Failed to initialize hand tracking:', error);
            // Fallback to mock tracking for development
            this.startMockTracking();
        }
    }

    async startWebcam() {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: 640, height: 480, facingMode: 'user' }
        });

        this.video.srcObject = stream;
        this.video.play();

        // Set canvas size
        this.canvas.width = 640;
        this.canvas.height = 480;

        // Start detection loop
        this.detectHands();
    }

    async detectHands() {
        if (!this.model) return;

        try {
            const predictions = await this.model.estimateHands(this.video);

            if (predictions.length > 0) {
                this.isHandDetected = true;
                this.lastPredictions = predictions[0];
                this.analyzeGestures(predictions[0]);
            } else {
                this.isHandDetected = false;
                this.resetGestures();
            }

            // Draw hand landmarks
            this.drawHand(predictions);

        } catch (error) {
            console.error('Hand detection error:', error);
        }

        // Continue detection
        this.animationFrameId = requestAnimationFrame(() => this.detectHands());
    }

    analyzeGestures(prediction) {
        const landmarks = prediction.landmarks;

        // === ALTITUDE (hand height) ===
        const palmBase = landmarks[0]; // Wrist
        this.gestures.altitude = Utils.clamp(1 - (palmBase[1] / 480), 0, 1);

        // === PITCH (forward/back tilt) ===
        const middleFinger = landmarks[12]; // Middle finger tip
        const wrist = landmarks[0];
        const verticalDiff = middleFinger[1] - wrist[1];
        this.gestures.pitch = Utils.clamp(0.5 + (verticalDiff / 200), 0, 1);

        // === ROLL (left/right tilt) ===
        const pinky = landmarks[20]; // Pinky tip
        const index = landmarks[8];  // Index tip
        const horizontalDiff = pinky[0] - index[0];
        this.gestures.roll = Utils.clamp(0.5 + (horizontalDiff / 300), 0, 1);

        // === YAW (rotation) ===
        const thumb = landmarks[4];  // Thumb tip
        const pinkyBase = landmarks[17]; // Pinky base
        const rotationDiff = thumb[0] - pinkyBase[0];
        this.gestures.yaw = Utils.clamp(0.5 + (rotationDiff / 200), 0, 1);

        // === THROTTLE (fist openness) ===
        const fingerTips = [landmarks[8], landmarks[12], landmarks[16], landmarks[20]]; // Index, middle, ring, pinky
        const fingerBases = [landmarks[5], landmarks[9], landmarks[13], landmarks[17]];
        let totalOpenness = 0;

        fingerTips.forEach((tip, i) => {
            const base = fingerBases[i];
            const distance = Math.sqrt(
                Math.pow(tip[0] - base[0], 2) + Math.pow(tip[1] - base[1], 2)
            );
            totalOpenness += Math.min(distance / 100, 1);
        });

        this.gestures.throttle = totalOpenness / 4;

        // === GESTURES ===
        this.detectSpecialGestures(landmarks);
    }

    detectSpecialGestures(landmarks) {
        // Peace sign (index and middle extended, others curled)
        const indexExtended = this.isFingerExtended(landmarks, 8, 6);   // Index
        const middleExtended = this.isFingerExtended(landmarks, 12, 10); // Middle
        const ringCurled = !this.isFingerExtended(landmarks, 16, 14);   // Ring
        const pinkyCurled = !this.isFingerExtended(landmarks, 20, 18);  // Pinky

        this.gestures.boost = indexExtended && middleExtended && ringCurled && pinkyCurled;

        // Thumbs up (thumb extended up, others curled)
        const thumbTip = landmarks[4];
        const thumbBase = landmarks[2];
        const thumbUp = thumbTip[1] < thumbBase[1] - 20; // Thumb pointing up
        const otherFingersCurled = !indexExtended && !middleExtended && !this.isFingerExtended(landmarks, 16, 14) && !this.isFingerExtended(landmarks, 20, 18);

        this.gestures.stabilize = thumbUp && otherFingersCurled;
    }

    isFingerExtended(landmarks, tipIndex, pipIndex) {
        const tip = landmarks[tipIndex];
        const pip = landmarks[pipIndex];
        const dip = landmarks[pipIndex - 1];
        const mcp = landmarks[pipIndex - 2];

        // Check if finger is extended (tip is above PIP joint)
        return tip[1] < pip[1] - 20;
    }

    resetGestures() {
        this.gestures.altitude = 0.5;
        this.gestures.pitch = 0.5;
        this.gestures.roll = 0.5;
        this.gestures.yaw = 0.5;
        this.gestures.throttle = 0.5;
        this.gestures.boost = false;
        this.gestures.stabilize = false;
    }

    drawHand(predictions) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        if (predictions.length > 0) {
            const prediction = predictions[0];

            // Draw landmarks
            this.ctx.fillStyle = '#00ff00';
            prediction.landmarks.forEach(landmark => {
                this.ctx.beginPath();
                this.ctx.arc(landmark[0], landmark[1], 3, 0, 2 * Math.PI);
                this.ctx.fill();
            });

            // Draw connections
            this.ctx.strokeStyle = '#00ff00';
            this.ctx.lineWidth = 2;
            const connections = [
                [0, 1], [1, 2], [2, 3], [3, 4],     // Thumb
                [0, 5], [5, 6], [6, 7], [7, 8],     // Index
                [0, 9], [9, 10], [10, 11], [11, 12], // Middle
                [0, 13], [13, 14], [14, 15], [15, 16], // Ring
                [0, 17], [17, 18], [18, 19], [19, 20], // Pinky
                [5, 9], [9, 13], [13, 17]            // Palm
            ];

            connections.forEach(([start, end]) => {
                const startPoint = prediction.landmarks[start];
                const endPoint = prediction.landmarks[end];
                this.ctx.beginPath();
                this.ctx.moveTo(startPoint[0], startPoint[1]);
                this.ctx.lineTo(endPoint[0], endPoint[1]);
                this.ctx.stroke();
            });
        }
    }

    // Mock tracking for development/fallback
    startMockTracking() {
        console.log('Starting mock hand tracking');
        this.isInitialized = true;

        setInterval(() => {
            // Simulate random hand movements
            this.isHandDetected = Math.random() > 0.3; // 70% chance of detection

            if (this.isHandDetected) {
                this.gestures.altitude = 0.3 + Math.random() * 0.4;
                this.gestures.pitch = 0.2 + Math.random() * 0.6;
                this.gestures.roll = 0.2 + Math.random() * 0.6;
                this.gestures.yaw = 0.2 + Math.random() * 0.6;
                this.gestures.throttle = Math.random();

                // Random gestures
                this.gestures.boost = Math.random() > 0.95;
                this.gestures.stabilize = Math.random() > 0.95;
            } else {
                this.resetGestures();
            }
        }, 100);
    }

    // Public API
    startTracking() {
        if (!this.animationFrameId) {
            console.log('Starting hand tracking...');
            this.detectHands();
        }
    }

    stopTracking() {
        if (this.animationFrameId) {
            console.log('Stopping hand tracking...');
            cancelAnimationFrame(this.animationFrameId);
            this.animationFrameId = null;
            this.isHandDetected = false;
        }
    }

    isHandDetected() {
        return this.isHandDetected;
    }

    getGestures() {
        return { ...this.gestures };
    }

    getVideoElement() {
        return this.video;
    }

    getCanvasElement() {
        return this.canvas;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HandTracker;
}