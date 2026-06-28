import * as THREE from 'three';

export class ThrusterParticles {
    constructor(scene) {
        this.scene = scene;
        this.count = 200;
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.count * 3);
        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
        
        this.material = new THREE.PointsMaterial({
            color: 0x00d4ff,
            size: 0.2,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);
    }

    update(playerPos, isMoving) {
        if (!isMoving) {
            this.particles.visible = false;
            return;
        }
        this.particles.visible = true;

        const positions = this.particles.geometry.attributes.position.array;
        for (let i = 0; i < this.count; i++) {
            const i3 = i * 3;
            // Particles trail behind the player
            positions[i3] = playerPos.x + (Math.random() - 0.5) * 1.5;
            positions[i3 + 1] = playerPos.y + (Math.random() - 0.5) * 1.5;
            positions[i3 + 2] = playerPos.z + 1 + (Math.random() * 5);
        }
        this.particles.geometry.attributes.position.needsUpdate = true;
    }
}