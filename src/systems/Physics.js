import * as THREE from 'three';

export class PhysicsSystem {
    constructor() {
        this.gravity = new THREE.Vector3(0, -25, 0);
        this.tetherStiffness = 45.0;
        this.tetherDamping = 0.65;
        
        // Bounding box for the player (reused to avoid GC)
        this.playerBox = new THREE.Box3();
        this.objectBox = new THREE.Box3();
    }

    /**
     * Calculates physics and performs collision detection against world geometry.
     */
    calculateForces(player, deltaTime, levelGenerator) {
        // 1. Gravity
        player.velocity.add(this.gravity.clone().multiplyScalar(deltaTime));

        // 2. Tether Physics
        if (player.isTethering && player.tetherTarget) {
            const direction = new THREE.Vector3().subVectors(player.tetherTarget, player.position);
            const distance = direction.length();

            if (distance > 2.0) {
                const force = direction.normalize().multiplyScalar((distance - 2.0) * this.tetherStiffness);
                player.velocity.add(force.multiplyScalar(deltaTime));
            }
        }

        // 3. Collision Detection
        this._checkCollisions(player, levelGenerator);
        
        // 4. Apply velocity
        player.velocity.multiplyScalar(0.98); // Drag
        player.position.add(player.velocity.clone().multiplyScalar(deltaTime));
    }

    /**
     * Iterates through active chunks to find collisions.
     */
    _checkCollisions(player, levelGenerator) {
        // Create player bounding box
        const playerSize = 0.6;
        this.playerBox.setFromCenterAndSize(
            player.position, 
            new THREE.Vector3(playerSize, playerSize, playerSize)
        );

        // Iterate through all active chunks
        for (const [index, group] of levelGenerator.chunks) {
            group.traverse((object) => {
                if (object instanceof THREE.Mesh) {
                    this.objectBox.setFromObject(object);

                    if (this.playerBox.intersectsBox(this.objectBox)) {
                        this._resolveCollision(player, object);
                    }
                }
            });
        }
    }

    /**
     * Simple response: pushes player out of the geometry.
     */
    _resolveCollision(player, object) {
        // Find direction to object center
        const objectCenter = new THREE.Vector3();
        this.objectBox.getCenter(objectCenter);
        
        const normal = new THREE.Vector3().subVectors(player.position, objectCenter).normalize();
        
        // Push player out
        player.position.add(normal.multiplyScalar(0.5));
        
        // Cancel velocity in that direction
        player.velocity.set(0, 0, 0);
    }
}