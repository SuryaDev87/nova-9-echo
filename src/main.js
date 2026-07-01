// src/main.js
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { AfterimagePass } from 'three/examples/jsm/postprocessing/AfterimagePass.js';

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

// --- Starfield ---
createStarfield(sceneManager.scene);

// --- Lighting ---
const ambientLight = new THREE.AmbientLight(0x202840, 0.3);
sceneManager.scene.add(ambientLight);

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

// --- Starfield Background with Nebula ---
function createStarfield(scene) {
    // Stars — bright white points in deep space
    const starCount = 3000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
        const radius = 200 + Math.random() * 500;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
        positions[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 800;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const starMat = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.6,
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
    });

    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Nebula — large diffuse purple/blue haze particles for depth
    const nebulaCount = 200;
    const nebulaPos = new Float32Array(nebulaCount * 3);
    const nebulaColors = new Float32Array(nebulaCount * 3);

    for (let i = 0; i < nebulaCount; i++) {
        const radius = 150 + Math.random() * 400;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        nebulaPos[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
        nebulaPos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * radius * 0.5; // flatten vertically
        nebulaPos[i * 3 + 2] = (Math.random() - 0.5) * 600;

        // Random hue between deep purple and dark blue
        const tint = Math.random();
        const r = tint < 0.5 ? 0.15 + Math.random() * 0.2 : 0.05 + Math.random() * 0.1;
        const g = 0.02 + Math.random() * 0.08;
        const b = 0.2 + Math.random() * 0.4;
        nebulaColors[i * 3] = r;
        nebulaColors[i * 3 + 1] = g;
        nebulaColors[i * 3 + 2] = b;
    }

    const nebulaGeo = new THREE.BufferGeometry();
    nebulaGeo.setAttribute('position', new THREE.BufferAttribute(nebulaPos, 3));
    nebulaGeo.setAttribute('color', new THREE.BufferAttribute(nebulaColors, 3));

    const nebulaMat = new THREE.PointsMaterial({
        size: 8.0 + Math.random() * 4.0,
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        vertexColors: true,
        depthWrite: false,
    });

    const nebula = new THREE.Points(nebulaGeo, nebulaMat);
    scene.add(nebula);

    return { stars, nebula };
}

// --- 3. Post-Processing (Tuned for Neon Vibrancy) ---
sceneManager.renderer.toneMapping = THREE.ReinhardToneMapping;
sceneManager.renderer.toneMappingExposure = 1.8;

const composer = new EffectComposer(sceneManager.renderer);
composer.addPass(new RenderPass(sceneManager.scene, sceneManager.camera));

// High bloom — neon light bleeds into open space for hazy high-tech atmosphere
const bloomPass = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 2.2, 0.45, 0.8);
composer.addPass(bloomPass);

const afterimagePass = new AfterimagePass(0.96);
afterimagePass.enabled = false;
composer.addPass(afterimagePass);

// --- 4. Game Logic & UI ---
let gameState = 'MENU';
let cameraShake = 0;
let score = 0;
let survivalTime = 0;

const SCORE_BASE_RATE = 12;
const SURVIVAL_RATE_GROWTH = 0.04;

function computeScoreMultiplier(player, hazardSystem) {
    const speedBonus = Math.min(player.velocity.length() / 25, 1) * 1.5;

    let hazardBonus = 0;
    for (const hazard of hazardSystem.hazards) {
        const dist = hazard.position.distanceTo(player.position);
        if (dist < 20) {
            hazardBonus = Math.max(hazardBonus, (1 - dist / 20) * 2);
        }
    }

    return 1 + speedBonus + hazardBonus;
}

function getNearestHazardDistance(playerPosition, hazardSystem) {
    let minDist = Infinity;
    for (const hazard of hazardSystem.hazards) {
        minDist = Math.min(minDist, hazard.position.distanceTo(playerPosition));
    }
    return minDist;
}

function applyDangerCameraShake(camera, playerPosition, hazardSystem) {
    const hazardDist = getNearestHazardDistance(playerPosition, hazardSystem);
    if (hazardDist >= 5) return;

    const danger = 1 - hazardDist / 5;
    const t = performance.now() * 0.001;
    camera.position.x += Math.sin(t * 47) * danger * 0.06;
    camera.position.y += Math.cos(t * 53) * danger * 0.06;
}

function applyCollisionCameraShake(camera, intensity) {
    camera.position.x += (Math.random() - 0.5) * intensity;
    camera.position.y += (Math.random() - 0.5) * intensity;
}

function resetGame() {
    player.position.set(0, 0, 0);
    player.velocity.set(0, 0, 0);
    hazardSystem.hazards.forEach(h => hazardSystem._disposeHazard(h));
    hazardSystem.hazards = [];
    score = 0;
    survivalTime = 0;
    gameState = 'PLAYING';
    if (window.gameOverScreen) window.gameOverScreen.style.display = 'none';
    cameraShake = 0;
    uiManager.updateScore(0);
    uiManager.updateMultiplier(1);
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
inputManager.bindAction('UP', 'ArrowUp');
inputManager.bindAction('DOWN', ['ShiftLeft', 'ShiftRight']);
inputManager.bindAction('DASH', 'Space');
inputManager.bindAction('COMBAT_PULSE', 'KeyE');

// --- 6. Game Loop ---
let lastTime = performance.now();
function animate(currentTime) {
    requestAnimationFrame(animate);
    let rawDelta = Math.min((currentTime - lastTime) / 1000, 0.1);
    lastTime = currentTime;
    let deltaTime = rawDelta * GAME_SPEED;

    if (gameState === 'PLAYING') {
        player.handleInput(inputManager);

        if (inputManager.consumeClick()) {
            const ribAnchor = levelGenerator.getNearestRibAnchor(player.position);
            player.fireMagneticTether(ribAnchor);
        }

        combatSystem.update(inputManager);
        player.update(deltaTime);
        levelGenerator.update(player.position.z);

        afterimagePass.enabled = player.motionBlurTimer > 0;
        if (afterimagePass.enabled) {
            afterimagePass.uniforms.damp.value = 0.78;
        }
        
        const didCollide = hazardSystem.update(deltaTime, player.position);
        if (didCollide) {
            cameraShake = 3.0; 
            gameState = 'GAME_OVER';
            window.gameOverScreen.style.display = 'block';
            document.getElementById('final-score').innerText = `Final Score: ${Math.floor(score)}`;
            if (music.isPlaying) music.stop();
        }
        
        if (Math.random() < (levelGenerator.getSpawnChance() * GAME_SPEED)) {
            hazardSystem.spawn(player.position.z - 100);
        }

        const targetCamPos = new THREE.Vector3(player.position.x * 0.3, player.position.y + 2, player.position.z + 15);
        sceneManager.camera.position.lerp(targetCamPos, 0.1 * GAME_SPEED);

        applyDangerCameraShake(sceneManager.camera, player.position, hazardSystem);

        if (cameraShake > 0) {
            applyCollisionCameraShake(sceneManager.camera, cameraShake);
            cameraShake *= 0.85;
        }
        sceneManager.camera.lookAt(player.position);

        survivalTime += rawDelta;
        const multiplier = computeScoreMultiplier(player, hazardSystem);
        const survivalRate = 1 + survivalTime * SURVIVAL_RATE_GROWTH;
        score += multiplier * survivalRate * rawDelta * SCORE_BASE_RATE;

        uiManager.updateScore(Math.floor(score));
        uiManager.updateMultiplier(multiplier);
        thrusterParticles.update(player.position, player.velocity.length() > 0.1);
    }

    inputManager.endFrame();
    composer.render();
}

window.addEventListener('DOMContentLoaded', () => { createUI(); animate(performance.now()); });