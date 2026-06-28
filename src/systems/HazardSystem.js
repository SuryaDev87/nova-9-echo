import * as THREE from 'three';

export default class HazardSystem {
    constructor(scene) {
        this.scene = scene;
        this.hazards = [];
        
        // 1. Wreckage Material: Dull, industrial, oxidized metal
        this.debrisMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x444444, 
            metalness: 0.9, 
            roughness: 0.8,
            flatShading: true 
        });
        
        // 2. Echo Material: Pulsating, neon-glowing, aggressive
        this.echoMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xff0055, 
            emissive: 0xff0055, 
            emissiveIntensity: 4,
            wireframe: false
        });
    }

    spawn(zPos) {
        const group = new THREE.Group();
        group.position.set(
            (Math.random() - 0.5) * 30, // Wider spread to match station size
            (Math.random() - 0.5) * 20, 
            zPos
        );

        // Randomize: 70% Debris, 30% Echo Entities
        const isEcho = Math.random() > 0.7;

        if (isEcho) {
            // Aggressive Echo Entity
            const geo = new THREE.TetrahedronGeometry(2, 0);
            const mesh = new THREE.Mesh(geo, this.echoMaterial);
            group.add(mesh);
            group.userData.type = 'echo';
        } else {
            // Biomechanical Wreckage
            const geo = new THREE.IcosahedronGeometry(2 + Math.random() * 2, 0);
            const mesh = new THREE.Mesh(geo, this.debrisMaterial);
            group.add(mesh);
            group.userData.type = 'debris';
        }
        
        this.scene.add(group);
        this.hazards.push(group);
    }

    update(deltaTime, playerPosition) {
        let hit = false;

        this.hazards = this.hazards.filter(hazard => {
            // Animation: Wreckage rotates slowly, Echoes pulsate/jitter
            if (hazard.userData.type === 'echo') {
                hazard.rotation.set(
                    hazard.rotation.x + 3 * deltaTime,
                    hazard.rotation.y + 3 * deltaTime,
                    hazard.rotation.z + 3 * deltaTime
                );
                // Pulse effect for Echoes
                const scale = 1 + Math.sin(performance.now() * 0.01) * 0.2;
                hazard.scale.set(scale, scale, scale);
            } else {
                hazard.rotation.y += 0.5 * deltaTime;
            }

            // Collision Detection
            const dist = hazard.position.distanceTo(playerPosition);
            if (dist < 3.5) {
                hit = true;
            }

            // Cleanup
            if (hazard.position.z > playerPosition.z + 20) {
                this._disposeHazard(hazard);
                return false;
            }

            return true;
        });

        return hit;
    }

    _disposeHazard(hazard) {
        hazard.traverse(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
        });
        this.scene.remove(hazard);
    }
}