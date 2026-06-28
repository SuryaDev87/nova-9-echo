import * as THREE from 'three';

export class LevelGenerator {
    constructor(scene) {
        this.scene = scene;
        this.chunks = new Map();
        this.chunkSize = 60;
        this.renderDistance = 3;

        this.difficulty = 1;
        this.baseSpawnRate = 0.03; // Slightly increased for combat focus

        // --- VISUAL STYLE: muted tunnel, hazards read as foreground ---
        this.hullMaterial = new THREE.MeshStandardMaterial({
            color: 0x0a0c12,
            metalness: 0.9,
            roughness: 0.35,
            side: THREE.BackSide,
        });

        this.ribMaterial = new THREE.MeshPhongMaterial({
            color: 0x151a22,
            specular: 0x00d4ff,
            shininess: 90,
        });

        this.wallGridMaterial = new THREE.MeshBasicMaterial({
            color: 0x00d4ff,
            wireframe: true,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide,
            depthWrite: false,
        });

        this.debrisMaterial = new THREE.MeshStandardMaterial({
            color: 0x333338,
            metalness: 0.8,
            roughness: 0.7,
        });

        this.panelMaterial = new THREE.MeshStandardMaterial({
            color: 0x1a2230,
            metalness: 0.9,
            roughness: 0.2,
        });

        this.beamMaterial = new THREE.MeshStandardMaterial({
            color: 0x222830,
            metalness: 0.85,
            roughness: 0.2,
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

    getNearestRibAnchor(playerPosition) {
        const ribRadius = 18.2;
        let nearestAnchor = null;
        let minDist = Infinity;

        for (const group of this.chunks.values()) {
            group.traverse((obj) => {
                if (!obj.userData.isRib) return;

                const ribZ = obj.getWorldPosition(new THREE.Vector3()).z;
                const dx = playerPosition.x;
                const dy = playerPosition.y;
                const dist2d = Math.hypot(dx, dy) || 0.001;

                const anchor = new THREE.Vector3(
                    (dx / dist2d) * ribRadius,
                    (dy / dist2d) * ribRadius,
                    ribZ
                );

                const dist = playerPosition.distanceTo(anchor);
                if (dist < minDist) {
                    minDist = dist;
                    nearestAnchor = anchor;
                }
            });
        }

        return nearestAnchor;
    }

    _createStationSegment(index) {
        const group = new THREE.Group();
        const zOffset = index * -this.chunkSize;

        // 1. Structural Hull + wireframe grid overlay for depth/scale
        const hullGeo = new THREE.CylinderGeometry(18, 18, this.chunkSize, 24, 1, true);
        const hull = new THREE.Mesh(hullGeo, this.hullMaterial);
        hull.rotation.x = Math.PI / 2;
        hull.position.z = zOffset - (this.chunkSize / 2);
        group.add(hull);

        const gridGeo = new THREE.CylinderGeometry(17.92, 17.92, this.chunkSize, 24, 12, true);
        const grid = new THREE.Mesh(gridGeo, this.wallGridMaterial);
        grid.rotation.x = Math.PI / 2;
        grid.position.z = zOffset - (this.chunkSize / 2);
        group.add(grid);

        // 2. Structural Ribs — Phong specular catches player headlight on edges
        for (let i = 0; i < 3; i++) {
            const zPos = zOffset - (i * (this.chunkSize / 3) + 10);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(18.2, 0.55, 8, 32), this.ribMaterial);
            ring.position.set(0, 0, zPos);
            ring.userData.isRib = true;
            group.add(ring);
        }

        // 3. Cables and Pipes (matte structural, no glow)
        for (let j = 0; j < 6; j++) {
            const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, this.chunkSize, 4), this.ribMaterial);
            const angle = (j / 6) * Math.PI * 2;
            pipe.position.set(Math.cos(angle) * 17.5, Math.sin(angle) * 17.5, zOffset - (this.chunkSize / 2));
            pipe.rotation.x = Math.PI / 2;
            group.add(pipe);
        }

        // 4. Support beams — radial struts that catch the player headlight
        for (let b = 0; b < 8; b++) {
            const beamZ = zOffset - b * 7.5;
            for (let a = 0; a < 4; a++) {
                const angle = (a / 4) * Math.PI * 2 + (b % 2) * 0.35;
                const beam = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.35, 4.5), this.beamMaterial);
                beam.position.set(Math.cos(angle) * 15.5, Math.sin(angle) * 15.5, beamZ);
                beam.lookAt(0, 0, beamZ);
                group.add(beam);
            }
        }

        // 5. Console panels — reflective wall-mounted detail for depth read
        for (let p = 0; p < 10; p++) {
            const angle = (p / 10) * Math.PI * 2;
            const panelZ = zOffset - p * 6 - 3;
            const panel = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.0, 0.2), this.panelMaterial);
            panel.position.set(Math.cos(angle) * 17.3, Math.sin(angle) * 17.3, panelZ);
            panel.lookAt(0, panel.position.y, panel.position.z);
            group.add(panel);
        }

        // 6. Static wreckage (decorative, non-lethal — no hazard color)
        for (let k = 0; k < 6; k++) {
            const debrisGeo = new THREE.OctahedronGeometry(1.2 + Math.random());
            const debris = new THREE.Mesh(debrisGeo, this.debrisMaterial);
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