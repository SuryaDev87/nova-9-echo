import * as THREE from 'three';

/**
 * ENVIRONMENT BUILDER: THE EVENT HORIZON CATHEDRAL
 * This class constructs the high-fidelity station environment.
 * It is expanded for maximum visual density.
 */
export class EnvironmentBuilder {
    constructor(scene) {
        this.scene = scene;
        
        // Muted tunnel palette — emissive kept well below player core (8) and hazards (~4)
        this.tunnelMat = new THREE.MeshStandardMaterial({
            color: 0x151a22,
            metalness: 0.85,
            roughness: 0.45,
            emissive: 0x080a10,
            emissiveIntensity: 0.12,
        });

        this.config = {
            segmentCount: 60,
            segmentSpacing: 10,
            tunnelRadius: 9,
            metallicRoughness: 0.45,
        };

        this.init();
    }

    init() {
        this.buildFloorGrid();
        this.buildStructuralRibs();
        this.buildDataConduits();
        this.buildCeilingPanels();
        this.buildAtmosphericLighting();
        this.buildEchoEntity();
    }

    buildFloorGrid() {
        const floorGroup = new THREE.Group();
        const mat = new THREE.MeshStandardMaterial({ 
            color: 0x050505, 
            metalness: 0.8, 
            roughness: 0.2 
        });

        // Building an industrial floor plate
        const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 600), mat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.set(0, -this.config.tunnelRadius, -300);
        floorGroup.add(floor);
        
        this.scene.add(floorGroup);
    }

    buildStructuralRibs() {
        const ribGroup = new THREE.Group();

        for (let i = 0; i < this.config.segmentCount; i++) {
            const rib = new THREE.Mesh(
                new THREE.TorusGeometry(this.config.tunnelRadius, 0.4, 16, 64),
                this.tunnelMat
            );
            rib.rotation.y = Math.PI / 2;
            rib.position.z = i * -this.config.segmentSpacing;
            ribGroup.add(rib);
        }
        this.scene.add(ribGroup);
    }

    buildDataConduits() {
        const conduitGroup = new THREE.Group();

        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 600), this.tunnelMat);
            cable.position.set(
                Math.cos(angle) * (this.config.tunnelRadius - 0.5), 
                Math.sin(angle) * (this.config.tunnelRadius - 0.5), 
                -300
            );
            cable.rotation.x = Math.PI / 2;
            conduitGroup.add(cable);
        }
        this.scene.add(conduitGroup);
    }

    buildCeilingPanels() {
        const panelGroup = new THREE.Group();
        const panelMat = new THREE.MeshStandardMaterial({ color: 0x080808, side: THREE.DoubleSide });

        // Geometric detailing on the ceiling
        for(let i = 0; i < 20; i++) {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(4, 0.2, 8), panelMat);
            panel.position.set(Math.random() * 4 - 2, 8, i * -30);
            panelGroup.add(panel);
        }
        this.scene.add(panelGroup);
    }

    buildAtmosphericLighting() {
        const lightGroup = new THREE.Group();
        for (let i = 0; i < 5; i++) {
            const light = new THREE.PointLight(0x334455, 1.2, 40);
            light.position.set(0, 0, i * -100);
            lightGroup.add(light);
        }
        this.scene.add(lightGroup);
    }

    buildEchoEntity() {
        const echoGroup = new THREE.Group();
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0x1a2030,
            metalness: 0.85,
            roughness: 0.5,
        });
        
        // Complex geometric core
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2, 2), coreMat);
        echoGroup.add(core);

        // Fractal-like shards orbiting the core
        for(let i = 0; i < 18; i++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.3, 3, 4), coreMat);
            const angle = (i / 18) * Math.PI * 2;
            spike.position.set(Math.cos(angle) * 3, Math.sin(angle) * 3, 0);
            spike.rotation.set(Math.random(), Math.random(), Math.random());
            echoGroup.add(spike);
        }
        
        echoGroup.position.set(0, 0, -40);
        this.scene.add(echoGroup);
    }
}