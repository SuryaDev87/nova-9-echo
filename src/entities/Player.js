import * as THREE from 'three';

export class Player {
    constructor(scene) {
        this.scene = scene;
        
        // --- Physics Properties ---
        this.position = new THREE.Vector3(0, 0, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.acceleration = 120.0; // Higher for snappy traversal
        this.friction = 0.88;      // Lower for more slide
        
        // --- Tether State ---
        this.isTethering = false;
        this.tetherTarget = new THREE.Vector3();

        // --- Visual Assembly: Kaelen Syntax ---
        this.group = new THREE.Group();
        
        // Body (Slender Operator Suit)
        const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, metalness: 0.9, roughness: 0.1 });
        const bodyGeo = new THREE.CapsuleGeometry(0.4, 0.8, 4, 8);
        this.body = new THREE.Mesh(bodyGeo, bodyMat);
        this.group.add(this.body);

        // ODM Gear Packs (Side Gear)
        const gearGeo = new THREE.BoxGeometry(0.3, 0.6, 0.5);
        const gearMat = new THREE.MeshStandardMaterial({ color: 0x333333, metalness: 0.8 });
        
        this.leftGear = new THREE.Mesh(gearGeo, gearMat);
        this.leftGear.position.set(-0.5, 0, 0);
        this.group.add(this.leftGear);

        this.rightGear = new THREE.Mesh(gearGeo, gearMat);
        this.rightGear.position.set(0.5, 0, 0);
        this.group.add(this.rightGear);

        // Emissive Core (Power Source)
        const coreGeo = new THREE.SphereGeometry(0.2, 16, 16);
        this.coreMat = new THREE.MeshStandardMaterial({ 
            color: 0x00d4ff, emissive: 0x00d4ff, emissiveIntensity: 8 
        });
        this.core = new THREE.Mesh(coreGeo, this.coreMat);
        this.core.position.set(0, 0.2, 0.3);
        this.group.add(this.core);

        this.scene.add(this.group);

        // Lighting & Effects
        this.light = new THREE.PointLight(0x00d4ff, 10, 30);
        this.scene.add(this.light);

        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x00d4ff, transparent: true, opacity: 0.8 });
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
        this.tetherLine = new THREE.Line(lineGeometry, lineMaterial);
        this.tetherLine.visible = false;
        this.scene.add(this.tetherLine);
    }

    handleInput(inputManager) {
        // Acceleration instead of fixed velocity
        if (inputManager.isActionActive('LEFT'))  this.velocity.x -= this.acceleration * 0.01;
        if (inputManager.isActionActive('RIGHT')) this.velocity.x += this.acceleration * 0.01;
        if (inputManager.isActionActive('FORWARD'))  this.velocity.z -= this.acceleration * 0.01;
        if (inputManager.isActionActive('BACKWARD')) this.velocity.z += this.acceleration * 0.01;
        if (inputManager.isActionActive('UP'))   this.velocity.y += this.acceleration * 0.01;
        if (inputManager.isActionActive('DOWN')) this.velocity.y -= this.acceleration * 0.01;
    }

    fireHook(point) {
        if (!point) return; 
        this.isTethering = true;
        this.tetherTarget.copy(point);
    }

    releaseHook() {
        this.isTethering = false;
        this.tetherLine.visible = false;
    }

    update(deltaTime) {
        // Gravity Anchor / ODM Pull (More aggressive)
        if (this.isTethering) {
            const direction = new THREE.Vector3().subVectors(this.tetherTarget, this.position);
            const distance = direction.length();
            // Pull harder if further away (slingshot)
            this.velocity.add(direction.normalize().multiplyScalar(Math.min(distance * 0.1, 2.5))); 
        }

        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
        this.velocity.multiplyScalar(this.friction);

        // Fluid Banking
        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, -this.velocity.x * 0.08, 0.15);
        this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, -this.velocity.y * 0.08, 0.15);

        // Visual Pulse
        const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.2;
        this.coreMat.emissiveIntensity = 8 * pulse;

        this.group.position.copy(this.position);
        this.light.position.copy(this.position);

        if (this.isTethering) {
            this.tetherLine.visible = true;
            this.tetherLine.geometry.setFromPoints([this.position, this.tetherTarget]);
        }
    }
}