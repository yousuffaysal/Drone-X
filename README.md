# 🚁 Drone-X: Hand Gesture Flight Simulator

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Three.js](https://img.shields.io/badge/Three.js-r128-black)](https://threejs.org/)
[![TensorFlow.js](https://img.shields.io/badge/TensorFlow.js-3.11.0-orange)](https://www.tensorflow.org/js)

**Drone-X** is a cutting-edge, browser-based flight simulator that allows you to pilot a high-performance drone using nothing but your hand gestures. Powered by **Three.js** for stunning 3D graphics and **TensorFlow.js (MediaPipe Handpose)** for real-time computer vision, Drone-X offers an immersive and intuitive flying experience.

---

## 🌟 Key Features

- **🖐️ Hand-Free Control:** Navigate a complex city environment using natural hand gestures.
- **🏙️ Immersive 3D World:** Explore a procedurally-inspired cityscape with dynamic lighting and obstacles.
- **⚙️ Advanced Physics:** Realistic drone flight dynamics, including inertia, lift, and collision response.
- **📊 Real-time HUD:** Monitor altitude, speed, hull integrity, and mission progress via a futuristic Heads-Up Display.
- **🎯 Mission System:** Complete checkpoints and achieve high scores to become the ultimate pilot.
- **🛠️ Calibration System:** Easy-to-use hand tracking calibration for optimal performance in any environment.

---

## 🎮 How to Play

### Getting Started
1. Allow camera access when prompted.
2. Follow the on-screen tutorial to understand the gesture controls.
3. Calibrate your hand tracking for the best experience.
4. Click **Start Flight** to begin!

### Hand Gesture Controls

| Gesture | Action | Description |
| :--- | :--- | :--- |
| **✋ Open Palm (Up/Down)** | **Altitude** | Raise or lower your hand to ascend/descend. |
| **👆 Pointing (Tilt)** | **Pitch** | Tilt your hand forward or back to fly forward/backward. |
| **👈 Left/Right** | **Yaw** | Move your hand left or right to rotate the drone. |
| **🤚 Palm Open/Closed** | **Throttle** | Open palm for high speed, closed fist to slow down. |
| **✌️ Peace Sign** | **Boost** | Activate emergency speed boosters. |
| **👍 Thumbs Up** | **Stabilize** | Toggle the drone's auto-stabilization system. |

---

## 🛠️ Technology Stack

- **Graphics:** [Three.js](https://threejs.org/) (WebGL)
- **Machine Learning:** [TensorFlow.js](https://www.tensorflow.org/js) & [Handpose](https://github.com/tensorflow/tfjs-models/tree/master/handpose)
- **Core Logic:** Vanilla JavaScript (ES6+)
- **Styling:** Custom CSS3 with Glassmorphism and Neon aesthetics.

---

## 🚀 Installation & Local Development

No installation is required! Drone-X runs entirely in your modern web browser. 

To run a local development server:

1. Clone the repository:
   ```bash
   git clone https://github.com/yousuffaysal/Drone-X.git
   ```
2. Navigate to the project directory:
   ```bash
   cd Drone-X
   ```
3. Serving the files:
   You can use any local server. For example, using Python:
   ```bash
   python -m http.server 8000
   ```
   Or using Node.js `serve` package:
   ```bash
   npx serve .
   ```
4. Open your browser and navigate to `http://localhost:8000` (or the port specified).

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

Developed with ❤️ by [Yusuf Faysal](https://github.com/yousuffaysal)
