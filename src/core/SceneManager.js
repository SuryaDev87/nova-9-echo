// src/core/SceneManager.js
import * as THREE from 'three';

export class SceneManager {
    constructor() {
        this.scene = new THREE.Scene();
        // Add atmospheric fog (Blueish tint to match your aesthetic)
        this.scene.fog = new THREE.FogExp2(0x050510, 0.02);
        
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x050510); // Dark space background
        document.body.appendChild(this.renderer.domElement);

        // --- LIGHTING ---
        // 1. Ambient: Soft light everywhere
        const ambientLight = new THREE.AmbientLight(0x404040, 2); 
        this.scene.add(ambientLight);

        // 2. Directional: Creates highlights on the geometry (like the station walls)
        const dirLight = new THREE.DirectionalLight(0x00d4ff, 1.5);
        dirLight.position.set(0, 10, 10);
        this.scene.add(dirLight);

        // 3. Point: Adds intensity where the player flies
        this.pointLight = new THREE.PointLight(0xffffff, 2, 50);
        this.scene.add(this.pointLight);

        window.addEventListener('resize', () => {
            this.camera.aspect = window.innerWidth / window.innerHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(window.innerWidth, window.innerHeight);
        });
    }

    render(scene, camera) {
        this.renderer.render(scene, camera);
    }
}