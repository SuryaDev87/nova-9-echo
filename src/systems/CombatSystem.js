import * as THREE from 'three';

export class CombatSystem {
    constructor(scene, player, hazardSystem, camera) {
        this.scene = scene;
        this.player = player;
        this.hazardSystem = hazardSystem;
        this.camera = camera;
        
        // Stats
        this.pulseCharge = 100;
        this.maxPulseCharge = 100;
        this.pulseRange = 50; 
        
        // Visual Feedback
        this.pulseRing = new THREE.Mesh(
            new THREE.RingGeometry(0, 12, 32),
            new THREE.MeshBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0, side: THREE.DoubleSide })
        );
        this.scene.add(this.pulseRing);
    }

    update(inputManager) {
        // Recharge pulse
        if (this.pulseCharge < this.maxPulseCharge) this.pulseCharge += 0.3;

        // Combat Key: E
        if (inputManager.isActionActive('COMBAT_PULSE')) {
            this.triggerPulse();
        }

        // Mobility Key: Q (ODM Dash)
        if (inputManager.isActionActive('ODM_DASH')) {
            this.triggerDash();
        }

        // Ring follows player
        this.pulseRing.position.set(this.player.position.x, this.player.position.y, this.player.position.z - 5);
    }

    triggerPulse() {
        if (this.pulseCharge < 40) return;
        this.pulseCharge -= 40;

        // Visual animation
        this.pulseRing.material.opacity = 0.6;
        const animate = (s) => {
            this.pulseRing.scale.set(s, s, s);
            this.pulseRing.material.opacity -= 0.03;
            if (this.pulseRing.material.opacity > 0) requestAnimationFrame(() => animate(s + 0.5));
        };
        animate(1);

        // Logic
        for (let i = this.hazardSystem.hazards.length - 1; i >= 0; i--) {
            const h = this.hazardSystem.hazards[i];
            if (h.position.distanceTo(this.player.position) < this.pulseRange) {
                this.destroyHazard(h, i);
            }
        }
    }

    triggerDash() {
        // High speed burst forward
        this.player.velocity.z -= 15; 
        console.log("ODM DASH ENGAGED");
    }

    destroyHazard(hazard, index) {
        this.scene.remove(hazard);
        this.hazardSystem.hazards.splice(index, 1);
        hazard.traverse(obj => { if (obj.geometry) obj.geometry.dispose(); if (obj.material) obj.material.dispose(); });
    }
}