import * as THREE from 'three';

export default class HazardSystem {
    constructor(scene) {
        this.scene = scene;
        this.hazards = [];

        this.hazardMaterial = new THREE.MeshStandardMaterial({
            color: 0xff0044,
            emissive: 0xff0044,
            emissiveIntensity: 4,
            metalness: 0.3,
            roughness: 0.4,
        });

        this.hazardWireMaterial = new THREE.MeshBasicMaterial({
            color: 0xff0044,
            wireframe: true,
            transparent: true,
            opacity: 0.55,
        });
    }

    spawn(zPos) {
        const group = new THREE.Group();

        // Ring spawn — keep a clear central corridor for dodging
        const minRadius = 8;
        const maxRadius = 15;
        const angle = Math.random() * Math.PI * 2;
        const radius = minRadius + Math.random() * (maxRadius - minRadius);
        group.position.set(
            Math.cos(angle) * radius,
            Math.sin(angle) * radius * 0.75,
            zPos
        );

        const isAngular = Math.random() > 0.5;
        const geo = isAngular
            ? new THREE.TetrahedronGeometry(2, 0)
            : new THREE.IcosahedronGeometry(2 + Math.random() * 2, 0);

        const solid = new THREE.Mesh(geo, this.hazardMaterial);
        group.add(solid);

        const wireframe = new THREE.Mesh(geo.clone(), this.hazardWireMaterial);
        wireframe.scale.set(1.15, 1.15, 1.15);
        group.add(wireframe);

        group.userData.type = 'hazard';
        
        this.scene.add(group);
        this.hazards.push(group);
    }

    update(deltaTime, playerPosition) {
        let hit = false;
        const pulse = 0.88 + Math.sin(performance.now() * 0.008) * 0.12;
        this.hazardMaterial.emissiveIntensity = 4 * pulse;
        this.hazardWireMaterial.opacity = 0.45 + pulse * 0.12;

        this.hazards = this.hazards.filter(hazard => {
            hazard.rotation.x += 2 * deltaTime;
            hazard.rotation.y += 2.5 * deltaTime;

            const scale = 1 + Math.sin(performance.now() * 0.008 + hazard.position.z) * 0.08;
            hazard.scale.set(scale, scale, scale);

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