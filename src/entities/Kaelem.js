import * as THREE from 'three';

export class Kaelen {
    constructor() {
        this.mesh = new THREE.Group();
        this.buildModel();
    }

    buildModel() {
        const suitMat = new THREE.MeshStandardMaterial({ 
            color: 0x1a1a1a, 
            metalness: 0.7, 
            roughness: 0.3 
        });

        // Torso
        const torso = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.1, 0.4), suitMat);
        this.mesh.add(torso);

        // GAG Gear (Backpack Module)
        const gagBackpack = new THREE.Mesh(
            new THREE.BoxGeometry(0.5, 0.6, 0.3), 
            new THREE.MeshStandardMaterial({ color: 0x00ffff, emissive: 0x004444 })
        );
        gagBackpack.position.set(0, 0, -0.35);
        this.mesh.add(gagBackpack);

        // Arms
        const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.5);
        const leftArm = new THREE.Mesh(armGeo, suitMat);
        leftArm.position.set(0.4, 0.2, 0);
        leftArm.rotation.z = -Math.PI / 6;
        this.mesh.add(leftArm);

        // Helmet (Visor)
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 32, 32), suitMat);
        head.position.y = 0.8;
        this.mesh.add(head);
    }
}