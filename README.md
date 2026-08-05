# Cozy Comfort Bistro ☕

An immersive, interactive virtual culinary sanctuary built for the **DEV.to Frontend Challenge: Comfort Food Edition** (Perfect Landing prompt). 

This project showcases advanced front-end design, custom CSS art animations, and real-time audio synthesis to create a calming, responsive experience.

---

## 🌟 Key Features

### 1. Interactive CSS Art
The hero section showcases a steaming cup of hot chocolate on a wooden saucer, designed **entirely in CSS** using custom borders, gradients, and dropshadows.
- **Interaction:** Hovering over the cup heats it up (steam rises faster). Clicking inside the cup drops a fresh marshmallow at the exact click coordinates with a bouncy physics-like animation.

### 2. Procedural Audio Synthesis (Web Audio API)
Instead of loading heavy, external `.mp3` files, the background ambient loops are **synthesized procedurally in real-time** using the Web Audio API:
- **🌧️ Rainy Cafe:** Simulates heavy rain using filtered low-pass white noise overlayed with high-pass pattering water clicks.
- **🔥 Crackling Fireplace:** Employs low-frequency rumble accompanied by randomly scheduled crisp impulse snaps to replicate hot burning logs.

### 3. Soul Food Matcher Quiz
An interactive, state-based personality questionnaire that analyzes your current mood, weather, and cravings to recommend the perfect comfort food classic.

### 4. Virtual Plate Builder
A fun builder workspace where users select a foundation (e.g., fluffy mash, fresh pasta), a comfort main (e.g., hearty beef stew, mac & cheese), and toppings. The food renders dynamically on a plate canvas using absolute CSS positioning.

---

## 🎨 Theme Presets
The app features three warm HSL color palettes that transition smoothly:
- **Midnight Cocoa:** Deep warm chocolate tones with cocoa orange accents.
- **Teal Cabin:** Deep forest teals with golden candlelight yellow accents.
- **Golden Sunset:** Warm clay terracottas with sunset gold accents.

---

## 📂 Project Structure
- `index.html` - Semantic structure, accessibility parameters, and SEO meta tags.
- `style.css` - Theme custom variables, responsive grids, CSS art structure, and 3D card-flip animations.
- `app.js` - Web Audio API synthesizers, quiz state flow, and plate builder rendering.
- `assets/` - Clean food photography assets for the recipe cards.

---

## 🚀 How to Run Locally
1. Clone this repository:
   ```bash
   git clone https://github.com/batu-ta/cozy-comfort-bistro.git
   ```
2. Open the project folder and double-click `index.html` to run it in any browser!
