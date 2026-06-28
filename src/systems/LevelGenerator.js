import * as THREE from 'three';

export class LevelGenerator {
    constructor(scene) {
        this.scene = scene;
        this.chunks = new Map();
        this.chunkSize = 60;
        this.renderDistance = 3;

        this.difficulty = 1;
        this.baseSpawnRate = 0.03; // Slightly increased for combat focus

        // --- VISUAL STYLE: HIGH-CONTRAST NEON ---
        this.hullMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x050508, 
            metalness: 0.9, 
            roughness: 0.1,
            emissive: 0x000000, 
            side: THREE.BackSide 
        });

        // Accent material: Designed to POP against the dark hull
        this.accentMaterial = new THREE.MeshStandardMaterial({ 
            color: 0x00d4ff, 
            emissive: 0x00d4ff, 
            emissiveIntensity: 2.0 
        });

        // Hazard material: Brighter red for visibility while dashing
        this.hazardMaterial = new THREE.MeshStandardMaterial({ 
            color: 0xff0000,
            emissive: 0xff0000,
            emissiveIntensity: 3.0,
            metalness: 0.2,
            roughness: 0.5
        });
    }

    update(playerZ) {
        this.difficulty = 1 + (Math.abs(playerZ) / 1000);
        const currentChunkIndex = Math.floor(-playerZ / this.chunkSize);
        
        for (const [index, group] of this.chunks) {
            if (Math.abs(index - currentChunkIndex) > this.renderDistance) {
                this._disposeChunk(index);
            }
        }
        
        for (let i = currentChunkIndex - 1; i <= currentChunkIndex + this.renderDistance; i++) {
            if (!this.chunks.has(i)) {
                this._createStationSegment(i);
            }
        }
    }

    getSpawnChance() {
        return Math.min(this.baseSpawnRate * this.difficulty, 0.15);
    }

    _createStationSegment(index) {
        const group = new THREE.Group();
        const zOffset = index * -this.chunkSize;

        // 1. Structural Hull
        const hullGeo = new THREE.CylinderGeometry(18, 18, this.chunkSize, 24, 1, true);
        const hull = new THREE.Mesh(hullGeo, this.hullMaterial);
        hull.rotation.x = Math.PI / 2;
        hull.position.z = zOffset - (this.chunkSize / 2);
        group.add(hull);

        // 2. Structural Ribs (Neon Accents)
        for (let i = 0; i < 3; i++) {
            const zPos = zOffset - (i * (this.chunkSize / 3) + 10);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(18.2, 0.6, 8, 32), this.accentMaterial);
            ring.position.set(0, 0, zPos);
            group.add(ring);
        }

        // 3. Cables and Pipes (Neon Accents)
        for (let j = 0; j < 6; j++) {
            const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, this.chunkSize, 4), this.accentMaterial);
            const angle = (j / 6) * Math.PI * 2;
            pipe.position.set(Math.cos(angle) * 17.5, Math.sin(angle) * 17.5, zOffset - (this.chunkSize / 2));
            pipe.rotation.x = Math.PI / 2;
            group.add(pipe);
        }

        // 4. Biomechanical/Wreckage Debris (Glowing Hazards)
        for (let k = 0; k < 6; k++) {
            const debrisGeo = new THREE.OctahedronGeometry(1.2 + Math.random());
            const debris = new THREE.Mesh(debrisGeo, this.hazardMaterial);
            const angle = Math.random() * Math.PI * 2;
            const dist = 16.0;
            debris.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, zOffset - (Math.random() * this.chunkSize));
            group.add(debris);
        }

        this.scene.add(group);
        this.chunks.set(index, group);
    }
    
    _disposeChunk(index) {
        const group = this.chunks.get(index);
        if (!group) return;
        
        group.traverse(obj => {
            if (obj.geometry) obj.geometry.dispose();
            if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
                else obj.material.dispose();
            }
        });
        
        this.scene.remove(group);
        this.chunks.delete(index);
    }
}