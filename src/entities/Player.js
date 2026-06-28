import * as THREE from 'three';

export class Player {
    constructor(scene) {
        this.scene = scene;

        // --- Physics Properties ---
        this.position = new THREE.Vector3(0, 0, 0);
        this.velocity = new THREE.Vector3(0, 0, 0);
        this.acceleration = 120.0;
        this.friction = 0.92;
        this.brakeFriction = 0.45;
        this.isInputActive = false;

        // --- Dash ---
        this.dashCooldown = 0;
        this.dashForwardBoost = 28;
        this.motionBlurTimer = 0;

        // --- Magnetic tether (click-to-rib) ---
        this.magneticTetherDuration = 0;
        this.magneticTetherTarget = new THREE.Vector3();

        // --- Legacy ODM tether ---
        this.isTethering = false;
        this.tetherTarget = new THREE.Vector3();

        // --- Visual Assembly ---
        this.group = new THREE.Group();

        const bodyMat = new THREE.MeshStandardMaterial({
            color: 0x4a4a52,
            metalness: 0.92,
            roughness: 0.28,
        });
        const bodyGeo = new THREE.CapsuleGeometry(0.4, 0.8, 4, 8);
        this.body = new THREE.Mesh(bodyGeo, bodyMat);
        this.group.add(this.body);

        const gearGeo = new THREE.BoxGeometry(0.3, 0.6, 0.5);
        const gearMat = new THREE.MeshStandardMaterial({
            color: 0x3d3d44,
            metalness: 0.9,
            roughness: 0.32,
        });

        this.leftGear = new THREE.Mesh(gearGeo, gearMat);
        this.leftGear.position.set(-0.5, 0, 0);
        this.group.add(this.leftGear);

        this.rightGear = new THREE.Mesh(gearGeo, gearMat);
        this.rightGear.position.set(0.5, 0, 0);
        this.group.add(this.rightGear);

        const coreGeo = new THREE.SphereGeometry(0.2, 16, 16);
        this.coreMat = new THREE.MeshStandardMaterial({
            color: 0x00d4ff,
            emissive: 0x00d4ff,
            emissiveIntensity: 2.5,
        });
        this.core = new THREE.Mesh(coreGeo, this.coreMat);
        this.core.position.set(0, 0.2, 0.3);
        this.group.add(this.core);

        this.headlight = new THREE.PointLight(0x00d4ff, 10, 40);
        this.group.add(this.headlight);

        this.scene.add(this.group);

        const tetherMat = new THREE.LineBasicMaterial({
            color: 0x00d4ff,
            transparent: true,
            opacity: 0.8,
        });
        this.tetherLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
            tetherMat
        );
        this.tetherLine.visible = false;
        this.scene.add(this.tetherLine);

        const magneticMat = new THREE.LineBasicMaterial({
            color: 0x00d4ff,
            transparent: true,
            opacity: 1,
        });
        this.magneticTetherLine = new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
            magneticMat
        );
        this.magneticTetherLine.visible = false;
        this.scene.add(this.magneticTetherLine);
    }

    handleInput(inputManager) {
        this.isInputActive = false;

        if (inputManager.isActionActive('LEFT')) {
            this.velocity.x -= this.acceleration * 0.01;
            this.isInputActive = true;
        }
        if (inputManager.isActionActive('RIGHT')) {
            this.velocity.x += this.acceleration * 0.01;
            this.isInputActive = true;
        }
        if (inputManager.isActionActive('FORWARD')) {
            this.velocity.z -= this.acceleration * 0.01;
            this.isInputActive = true;
        }
        if (inputManager.isActionActive('BACKWARD')) {
            this.velocity.z += this.acceleration * 0.01;
            this.isInputActive = true;
        }
        if (inputManager.isActionActive('UP')) {
            this.velocity.y += this.acceleration * 0.01;
            this.isInputActive = true;
        }
        if (inputManager.isActionActive('DOWN')) {
            this.velocity.y -= this.acceleration * 0.01;
            this.isInputActive = true;
        }

        if (inputManager.consumeActionPressed('DASH') && this.dashCooldown <= 0) {
            this.velocity.z -= this.dashForwardBoost;
            this.motionBlurTimer = 0.35;
            this.dashCooldown = 0.45;
        }
    }

    fireMagneticTether(ribAnchor) {
        if (!ribAnchor) return;

        this.magneticTetherTarget.copy(ribAnchor);
        this.magneticTetherDuration = 0.5;
        this.magneticTetherLine.visible = true;
        this.magneticTetherLine.geometry.setFromPoints([this.position, this.magneticTetherTarget]);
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
        if (this.dashCooldown > 0) this.dashCooldown -= deltaTime;
        if (this.motionBlurTimer > 0) this.motionBlurTimer -= deltaTime;

        if (this.magneticTetherDuration > 0) {
            this.magneticTetherDuration -= deltaTime;
            this.magneticTetherLine.visible = true;
            this.magneticTetherLine.geometry.setFromPoints([this.position, this.magneticTetherTarget]);

            const pull = new THREE.Vector3().subVectors(this.magneticTetherTarget, this.position);
            this.velocity.add(pull.normalize().multiplyScalar(0.8));

            if (this.magneticTetherDuration <= 0) {
                this.magneticTetherLine.visible = false;
            }
        }

        if (this.isTethering) {
            const direction = new THREE.Vector3().subVectors(this.tetherTarget, this.position);
            const distance = direction.length();
            this.velocity.add(direction.normalize().multiplyScalar(Math.min(distance * 0.1, 2.5)));
        }

        this.position.add(this.velocity.clone().multiplyScalar(deltaTime));
        this.velocity.multiplyScalar(this.isInputActive ? this.friction : this.brakeFriction);

        this.group.rotation.z = THREE.MathUtils.lerp(this.group.rotation.z, -this.velocity.x * 0.08, 0.15);
        this.group.rotation.x = THREE.MathUtils.lerp(this.group.rotation.x, -this.velocity.y * 0.08, 0.15);

        const pulse = 1 + Math.sin(performance.now() * 0.02) * 0.2;
        this.coreMat.emissiveIntensity = 2.5 * pulse;

        this.group.position.copy(this.position);

        if (this.isTethering) {
            this.tetherLine.visible = true;
            this.tetherLine.geometry.setFromPoints([this.position, this.tetherTarget]);
        }
    }
}
