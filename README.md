# Space Dodge

A responsive, 16-bit retro arcade space shooter built with HTML5 Canvas, vanilla JavaScript, and the Web Audio API. 

Dodge infinite waves of meteorites, collect power-ups, manage your ship's energy, and compete for the top spot on the local leaderboard!

## Features
- **Pure Vanilla JS & Canvas API**: No game engines, no Webpack, no dependencies. Runs directly from your file system.
- **Procedural Pixel-Art**: All sprites are drawn procedurally via Canvas `fillRect` — no external sprite sheets!
- **Procedural 16-bit Audio**: Original chiptune background music and sound effects generated entirely with the Web Audio API. 
- **Responsive Design**: Playable on desktop (keyboard) and mobile (touch controls overlay).
- **Parallax Background**: 3-layer parallax starfield with 5 dynamic landscape zones that change as you progress.
- **Local Leaderboard**: Top 100 high scores persisted via your browser's `localStorage`.

## Setup & Local Execution

This game has been configured to run locally without the need for a web server. 

1. **Download/Clone the repo**
   Save the folder to your computer.
2. **Open the Game**
   Simply click or double-click the `index.html` file to open it in your browser (Chrome, Firefox, Edge, Safari).

## Controls

### Desktop
- **Arrow Keys** or **WASD**: Move and Accel/Brake
- **Space**: Activate Turbo
- **P**: Pause/Resume

### Mobile
- **D-Pad (bottom-left)**: Touch to move
- **TURBO (bottom-right)**: Tap to activate Turbo charge
- **Pause button**: Top-right of screen

## Manual GitHub Deployment

Since the game is composed purely of standard static files (`index.html`, CSS, and JS), it can easily be hosted online using GitHub Pages.

1. Create a new personal repository on GitHub.
2. Upload all the files inside this folder directly to the new repository.
3. In your repository settings, navigate to **Pages**.
4. Select the `main` branch (or `master`) as the source in the "Build and deployment" section. 
5. Save, and your game will be broadcasted online!

## License
MIT License. Feel free to use this code for learning or adaptation.
