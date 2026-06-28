import * as THREE from 'three';

export class Tunnel {
    constructor(scene, zPosition) {
        this.scene = scene;
        this.length = 100; // Define length as a property
        
        const geometry = new THREE.CylinderGeometry(10, 10, this.length, 32, 1, true);
        const material = new THREE.MeshStandardMaterial({ 
            color: 0x1a1a1a, 
            side: THREE.BackSide,
            metalness: 0.5,
            roughness: 0.1
        });
        
        this.mesh = new THREE.Mesh(geometry, material);
        this.mesh.rotation.x = Math.PI / 2;
        this.mesh.position.z = zPosition; // Set starting position
        
        this.scene.add(this.mesh);
    }

    setPosition(z) {
        this.mesh.position.z = z;
    }

    getPosition() {
        return this.mesh.position.z;
    }
}