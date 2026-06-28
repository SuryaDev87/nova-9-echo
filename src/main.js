// src/main.js
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

// Core Imports
import { SceneManager } from './core/SceneManager.js';
import { InputManager } from './core/InputManager.js';
import { UIManager } from './core/UIManager.js';
import { Player } from './entities/Player.js';
import { ThrusterParticles } from './entities/ThrusterParticles.js';

// System Imports
import { LevelGenerator } from './systems/LevelGenerator.js';
import HazardSystem from './systems/HazardSystem.js';
import { CombatSystem } from './systems/CombatSystem.js';

// --- 0. Game Constants ---
const GAME_SPEED = 3.0; 

// --- 1. Core Initialization ---
const sceneManager = new SceneManager();
const inputManager = new InputManager();
const uiManager = new UIManager();
const player = new Player(sceneManager.scene);
const levelGenerator = new LevelGenerator(sceneManager.scene);
const hazardSystem = new HazardSystem(sceneManager.scene);
const combatSystem = new CombatSystem(sceneManager.scene, player, hazardSystem, sceneManager.camera);
const thrusterParticles = new ThrusterParticles(sceneManager.scene);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0x00ffff, 0.8); 
sceneManager.scene.add(ambientLight);

const playerLight = new THREE.PointLight(0xff0055, 2.0, 50);
sceneManager.camera.add(playerLight); 
sceneManager.scene.add(sceneManager.camera); 

// --- 2. Audio Setup ---
const listener = new THREE.AudioListener();
sceneManager.camera.add(listener);
const music = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

audioLoader.load('/sounds/gravity-breaker.mp3', (buffer) => {
    music.setBuffer(buffer);
    music.setLoop(true);
    music.setVolume(0.4);
});

async function startAudio() {
    if (listener.context.state === 'suspended') await listener.context.resume();
    if (music.buffer && !music.isPlaying) music.play();
}

// --- 3. Post-Processing (Tuned for Neon Vibrancy) ---
const composer = new EffectComposer(sceneManager.renderer);
composer.addPass(new RenderPass(sceneManager.scene, sceneManager.camera));

// Threshold 0.85 ensures only bright neon accents bloom, preventing full-screen washout
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.6, 0.4, 0.85);
composer.addPass(bloomPass);

// --- 4. Game Logic & UI ---
let gameState = 'MENU';
let cameraShake = 0;

function resetGame() {
    player.position.set(0, 0, 0);
    player.velocity.set(0, 0, 0);
    hazardSystem.hazards.forEach(h => hazardSystem._disposeHazard(h));
    hazardSystem.hazards = [];
    gameState = 'PLAYING';
    if (window.gameOverScreen) window.gameOverScreen.style.display = 'none';
    cameraShake = 0;
}

function createUI() {
    let uiLayer = document.getElementById('ui-layer') || document.body;
    const menu = document.createElement('div');
    Object.assign(menu.style, {
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        textAlign: 'center', color: '#00ffcc', fontFamily: 'monospace',
        background: 'rgba(10, 10, 12, 0.8)', padding: '40px', border: '2px solid #004433', pointerEvents: 'auto'
    });
    menu.innerHTML = `<h1>NOVA-9: THE ECHO PROTOCOL</h1>`;
    const startBtn = document.createElement('button');
    startBtn.innerText = "SYNC NEURAL MAP";
    Object.assign(startBtn.style, { padding: '15px 30px', cursor: 'pointer', background: '#00ffcc', border: 'none', fontWeight: 'bold' });
    startBtn.addEventListener('click', async () => { await startAudio(); gameState = 'PLAYING'; menu.style.display = 'none'; });
    menu.appendChild(startBtn);
    uiLayer.appendChild(menu);

    window.gameOverScreen = document.createElement('div');
    window.gameOverScreen.style.display = 'none';
    const gameOverInner = document.createElement('div');
    Object.assign(gameOverInner.style, {
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
        textAlign: 'center', color: '#ff0044', fontFamily: 'monospace',
        background: 'rgba(10, 10, 12, 0.9)', padding: '40px', border: '2px solid #ff0044'
    });
    gameOverInner.innerHTML = `<h1>OVERWRITE COMPLETE</h1><p id="final-score" style="color: #00ffcc;">Final Score: 0</p>`;
    const rebootBtn = document.createElement('button');
    rebootBtn.innerText = "REBOOT";
    Object.assign(rebootBtn.style, { padding: '15px 30px', cursor: 'pointer', background: '#ff0044', color: 'white', border: 'none' });
    rebootBtn.addEventListener('click', () => { resetGame(); startAudio(); });
    gameOverInner.appendChild(rebootBtn);
    window.gameOverScreen.appendChild(gameOverInner);
    uiLayer.appendChild(window.gameOverScreen);
}

// --- 5. Input Bindings ---
inputManager.bindAction('FORWARD', 'KeyW');
inputManager.bindAction('BACKWARD', 'KeyS');
inputManager.bindAction('LEFT', 'KeyA');
inputManager.bindAction('RIGHT', 'KeyD');
inputManager.bindAction('UP', ['Space']);
inputManager.bindAction('DOWN', ['ShiftLeft', 'ShiftRight']);
inputManager.bindAction('COMBAT_PULSE', 'KeyE');
inputManager.bindAction('ODM_DASH', 'KeyQ');

// --- 6. Game Loop ---
let lastTime = performance.now();
function animate(currentTime) {
    requestAnimationFrame(animate);
    let rawDelta = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;
    let deltaTime = rawDelta * GAME_SPEED;

    if (gameState === 'PLAYING') {
        player.handleInput(inputManager);
        combatSystem.update(inputManager);
        player.update(deltaTime);
        levelGenerator.update(player.position.z);
        
        const didCollide = hazardSystem.update(deltaTime, player.position);
        if (didCollide) {
            cameraShake = 3.0; 
            gameState = 'GAME_OVER';
            window.gameOverScreen.style.display = 'block';
            document.getElementById('final-score').innerText = `Final Score: ${Math.floor(Math.abs(player.position.z))}`;
            if (music.isPlaying) music.stop();
        }
        
        if (Math.random() < (levelGenerator.getSpawnChance() * GAME_SPEED)) {
            hazardSystem.spawn(player.position.z - 100);
        }

        const targetCamPos = new THREE.Vector3(player.position.x * 0.3, player.position.y + 2, player.position.z + 15);
        sceneManager.camera.position.lerp(targetCamPos, 0.1 * GAME_SPEED);
        
        if (cameraShake > 0) {
            sceneManager.camera.position.x += (Math.random() - 0.5) * cameraShake;
            sceneManager.camera.position.y += (Math.random() - 0.5) * cameraShake;
            cameraShake *= 0.85; 
        }
        sceneManager.camera.lookAt(player.position);

        uiManager.updateScore(Math.floor(Math.abs(player.position.z)));
        thrusterParticles.update(player.position, player.velocity.length() > 0.1);
    }
    composer.render();
}

window.addEventListener('DOMContentLoaded', () => { createUI(); animate(performance.now()); });