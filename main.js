import { Input } from './Input.js';
import { Car } from './Car.js';
import { Track } from './Track.js';
import { LevelManager } from './LevelManager.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const UI = {
    mainMenu: document.getElementById('ui-main-menu'),
    hud: document.getElementById('ui-hud'),
    levelComplete: document.getElementById('ui-level-complete'),
    gameOver: document.getElementById('ui-game-over'),
    gameWon: document.getElementById('ui-game-won'),
    
    hudLevel: document.getElementById('hud-level'),
    hudTime: document.getElementById('hud-time'),
    hudSpeed: document.getElementById('hud-speed'),
    levelStats: document.getElementById('level-stats'),
    
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        if(screenId) {
            document.getElementById(screenId).classList.add('active');
        }
    }
};

let currentState = 'MENU'; // MENU, PLAYING, LEVEL_COMPLETE, GAME_OVER, GAME_WON
let currentLevelIndex = 0;
let timeRemaining = 0;
let lastTime = 0;

const input = new Input();
const car = new Car(0, 0, 0);
const track = new Track();

function startLevel(index) {
    currentLevelIndex = index;
    const levelData = LevelManager.getLevel(index);
    track.loadLevel(levelData);
    
    car.reset(levelData.startLine.x, levelData.startLine.y, levelData.startLine.angle);
    timeRemaining = levelData.timeLimit;
    
    UI.showScreen('ui-hud');
    UI.hudLevel.innerText = `Level: ${index + 1}`;
    
    currentState = 'PLAYING';
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
}

document.getElementById('btn-start').addEventListener('click', () => startLevel(0));
document.getElementById('btn-next-level').addEventListener('click', () => startLevel(currentLevelIndex + 1));
document.getElementById('btn-restart').addEventListener('click', () => startLevel(currentLevelIndex));
document.getElementById('btn-play-again').addEventListener('click', () => startLevel(0));

function gameLoop(timestamp) {
    if (currentState !== 'PLAYING') return;

    let dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;
    
    // Cap dt to prevent massive jumps if tab is inactive
    if (dt > 0.1) dt = 0.1;

    update(dt);
    draw();

    if (currentState === 'PLAYING') {
        requestAnimationFrame(gameLoop);
    }
}

function update(dt) {
    // Update time
    timeRemaining -= dt;
    if (timeRemaining <= 0) {
        timeRemaining = 0;
        currentState = 'GAME_OVER';
        UI.showScreen('ui-game-over');
        return;
    }

    // Update Car
    car.update(dt, input);

    // Check Track Collisions
    track.checkCollisions(car);

    // Check Finish Line
    if (track.checkFinish(car)) {
        currentState = 'LEVEL_COMPLETE';
        UI.levelStats.innerText = `Time left: ${timeRemaining.toFixed(2)}s`;
        
        if (currentLevelIndex >= 19) { // Level 20 is index 19
            currentState = 'GAME_WON';
            UI.showScreen('ui-game-won');
        } else {
            UI.showScreen('ui-level-complete');
        }
    }

    // Update HUD
    UI.hudTime.innerText = `Time: ${Math.ceil(timeRemaining)}`;
    
    // Fake MPH conversion for coolness
    const speedMPH = Math.floor(Math.sqrt(car.vx*car.vx + car.vy*car.vy) * 0.3);
    UI.hudSpeed.innerText = `${speedMPH} MPH`;
    
    // Color speed text based on drifting
    if (car.isDrifting && speedMPH > 20) {
        UI.hudSpeed.style.color = '#ffaa00';
        UI.hudSpeed.style.textShadow = '0 0 10px #ffaa00';
    } else {
        UI.hudSpeed.style.color = '#ff00ff';
        UI.hudSpeed.style.textShadow = '0 0 10px #ff00ff';
    }
}

function draw() {
    // Clear background
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw faint grid lines
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for(let i = 0; i < canvas.width; i += 50) {
        ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height);
    }
    for(let i = 0; i < canvas.height; i += 50) {
        ctx.moveTo(0, i); ctx.lineTo(canvas.width, i);
    }
    ctx.stroke();

    track.draw(ctx);
    car.draw(ctx);
}
