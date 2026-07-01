import * as THREE from 'three';

/** Level target distances per sector */
const LEVEL_TARGETS = [0, 300, 550, 850, 1200, 1600];

export class LevelGenerator {
    constructor(scene) {
        this.scene = scene;
        this.chunks = new Map();
        this.chunkSize = 60;
        this.renderDistance = 3;

        this.currentLevel = 1;
        this.difficulty = 1;
        this.baseSpawnRate = 0.03;
        this.targetDistance = this._getTargetForLevel(1);

        // Scanline texture for wall detail
        this.scanlineTexture = this._createScanlineTexture();

        this.hullMaterial = new THREE.MeshBasicMaterial({
            color: 0x101828,
            transparent: true,
            opacity: 0.85,
            side: THREE.BackSide,
        });

        this.ribMaterial = new THREE.MeshBasicMaterial({
            color: 0x00aacc,
            transparent: true,
            opacity: 0.7,
        });

        // Solid hull panels with scanline grid texture
        this.panelSegmentMaterial = new THREE.MeshBasicMaterial({
            color: 0x0a1a2a,
            map: this.scanlineTexture,
            transparent: true,
            opacity: 0.5,
            side: THREE.DoubleSide,
        });

        this.debrisMaterial = new THREE.MeshBasicMaterial({
            color: 0x2a3a4a,
            transparent: true,
            opacity: 0.7,
        });

        this.panelMaterial = new THREE.MeshBasicMaterial({
            color: 0x1a3a5a,
            transparent: true,
            opacity: 0.6,
        });

        this.beamMaterial = new THREE.MeshBasicMaterial({
            color: 0x2a4a5a,
            transparent: true,
            opacity: 0.5,
        });
    }

    /**
     * Returns the target distance (in z units) for a given level.
     */
    _getTargetForLevel(level) {
        if (level < LEVEL_TARGETS.length) return LEVEL_TARGETS[level];
        // Beyond defined levels: scale linearly
        return LEVEL_TARGETS[LEVEL_TARGETS.length - 1] + (level - (LEVEL_TARGETS.length - 1)) * 500;
    }

    _createScanlineTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#060a12';
        ctx.fillRect(0, 0, 64, 64);

        ctx.strokeStyle = 'rgba(0, 190, 255, 0.10)';
        ctx.lineWidth = 1;
        for (let y = 0; y < 64; y += 3) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(64, y);
            ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(0, 160, 255, 0.06)';
        for (let x = 0; x < 64; x += 4) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 64);
            ctx.stroke();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(8, 4);
        return texture;
    }

    /**
     * Resets the generator for a new level, clearing all chunks and scaling difficulty.
     */
    resetForLevel(level) {
        // Dispose all existing chunks
        for (const [index, group] of this.chunks) {
            this._disposeChunk(index);
        }
        this.chunks.clear();

        this.currentLevel = level;
        this.targetDistance = this._getTargetForLevel(level);
        this.difficulty = 1 + (level - 1) * 0.4;
        this.baseSpawnRate = 0.03 + (level - 1) * 0.012;
    }

    update(playerZ) {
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

        // 1. Structural Hull (back wall)
        const hullGeo = new THREE.CylinderGeometry(18, 18, this.chunkSize, 24, 1, true);
        const hull = new THREE.Mesh(hullGeo, this.hullMaterial);
        hull.rotation.x = Math.PI / 2;
        hull.position.z = zOffset - (this.chunkSize / 2);
        group.add(hull);

        // 1b. Solid curved panel segments with scanline texture
        for (let s = 0; s < 3; s++) {
            const segStart = s * (this.chunkSize / 3) + 2;
            const segLen = (this.chunkSize / 3) - 4;
            if (segLen <= 0) continue;
            const panelSeg = new THREE.Mesh(
                new THREE.CylinderGeometry(17.9, 17.9, segLen, 24, 1, true),
                this.panelSegmentMaterial
            );
            panelSeg.rotation.x = Math.PI / 2;
            panelSeg.position.z = zOffset - segStart - segLen / 2;
            group.add(panelSeg);
        }

        // 1c. Longitudinal beams with depth taper (thicker toward player = higher z)
        for (let b = 0; b < 6; b++) {
            const angle = (b / 6) * Math.PI * 2;
            const beamRadius = 17.5;
            const bx = Math.cos(angle) * beamRadius;
            const by = Math.sin(angle) * beamRadius;

            // Segment the beam into 3 parts, tapering thickness toward far end
            const segments = 3;
            const segLen = this.chunkSize / segments;
            for (let s = 0; s < segments; s++) {
                const depthFactor = 1 - (s / segments);
                const beamWidth = 0.15 + depthFactor * 0.35;
                const segZ = zOffset - s * segLen - segLen / 2;

                const beam = new THREE.Mesh(
                    new THREE.BoxGeometry(beamWidth, beamWidth, segLen),
                    new THREE.MeshBasicMaterial({
                        color: 0x00bbee,
                        transparent: true,
                        opacity: 0.25 + depthFactor * 0.25,
                    })
                );
                beam.position.set(bx, by, segZ);
                beam.lookAt(0, 0, segZ);
                group.add(beam);
            }
        }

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