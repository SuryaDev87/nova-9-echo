import * as THREE from 'three';

/**
 * ENVIRONMENT BUILDER: HIGH-TECH SPACE STATION CORRIDOR
 * Full structural cage with longitudinal beams, repeating greeble, and scanline textures.
 */
export class EnvironmentBuilder {
    constructor(scene) {
        this.scene = scene;

        // Bright glowing materials — all MeshBasicMaterial, no shadows
        this.greebleMat = new THREE.MeshBasicMaterial({
            color: 0x00d4ff,
        });
        this.greebleMatDim = new THREE.MeshBasicMaterial({
            color: 0x0088bb,
        });
        this.ringMat = new THREE.MeshBasicMaterial({
            color: 0x00d4ff,
            transparent: true,
            opacity: 0.55,
        });
        this.ringMatBright = new THREE.MeshBasicMaterial({
            color: 0x66eeff,
            transparent: true,
            opacity: 0.7,
        });
        this.panelMat = new THREE.MeshBasicMaterial({
            color: 0x004466,
            transparent: true,
            opacity: 0.3,
        });

        // Blue-grey greeble material for surface detail
        this.greebleSurfaceMat = new THREE.MeshBasicMaterial({
            color: 0x1a2a3a,
            transparent: true,
            opacity: 0.5,
        });
        this.greebleVentMat = new THREE.MeshBasicMaterial({
            color: 0x0d1a24,
            transparent: true,
            opacity: 0.4,
        });

        // Scanline texture for wall surfaces
        this.scanlineTexture = this._createScanlineTexture();

        this.config = {
            tunnelRadius: 17.5,
            greebleCount: 400,
            pipeCount: 24,
            ringSpacing: 12,
            ringCount: 50,
            beamCount: 8,
            greebleRepeatInterval: 3,
        };

        this.init();
    }

    init() {
        this.buildHullPanels();
        this.buildInteriorRings();
        this.buildLongitudinalBeams();
        this.buildRepeatingGreeble();
        this.buildWallGreeble();
        this.buildGlowingConduits();
        this.buildPanelGreeble();
        this.buildEchoEntity();
    }

    /**
     * Creates a subtle scanline / fine grid texture for the "display/metallic surface" look.
     */
    _createScanlineTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        // Dark base
        ctx.fillStyle = '#060a12';
        ctx.fillRect(0, 0, 64, 64);

        // Horizontal scanlines
        ctx.strokeStyle = 'rgba(0, 190, 255, 0.12)';
        ctx.lineWidth = 1;
        for (let y = 0; y < 64; y += 3) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(64, y);
            ctx.stroke();
        }

        // Vertical grid lines
        ctx.strokeStyle = 'rgba(0, 160, 255, 0.08)';
        for (let x = 0; x < 64; x += 4) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, 64);
            ctx.stroke();
        }

        // Brighter center cross-hair dots at intersections
        ctx.fillStyle = 'rgba(0, 200, 255, 0.15)';
        for (let y = 0; y < 64; y += 6) {
            for (let x = 0; x < 64; x += 6) {
                ctx.fillRect(x, y, 1, 1);
            }
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(12, 6);
        return texture;
    }

    buildInteriorRings() {
        // Thick neon-cyan cylindrical rings forming a corridor through the tunnel
        const ringGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.5;

        for (let i = 0; i < this.config.ringCount; i++) {
            const z = -i * this.config.ringSpacing;

            // Alternate between brighter and slightly dimmer rings for depth
            const mat = i % 3 === 0 ? this.ringMatBright : this.ringMat;

            // Thick torus ring — creates the corridor feel
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(R, 0.5, 8, 32),
                mat
            );
            ring.position.set(0, 0, z);
            ring.rotation.y = Math.PI / 2;
            ringGroup.add(ring);

            // Every 3rd ring gets an inner glowing rim for extra depth
            if (i % 3 === 1) {
                const innerRim = new THREE.Mesh(
                    new THREE.TorusGeometry(R - 1.0, 0.15, 6, 24),
                    new THREE.MeshBasicMaterial({
                        color: 0x00ffff,
                        transparent: true,
                        opacity: 0.4,
                    })
                );
                innerRim.position.set(0, 0, z);
                innerRim.rotation.y = Math.PI / 2;
                ringGroup.add(innerRim);
            }
        }

        this.scene.add(ringGroup);
    }

    buildLongitudinalBeams() {
        // 8 longitudinal beams connecting the rings — creates the 'cage' corridor structure
        const beamGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.4;
        const tunnelLen = this.config.ringCount * this.config.ringSpacing;

        for (let b = 0; b < this.config.beamCount; b++) {
            const angle = (b / this.config.beamCount) * Math.PI * 2;
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R;

            // Vary beam thickness for depth perspective: thicker near camera, thinner far away
            // Create the beam as multiple segments with varying widths
            const segments = 10;
            for (let s = 0; s < segments; s++) {
                const zStart = -s * (tunnelLen / segments);
                const zEnd = -(s + 1) * (tunnelLen / segments);
                const len = tunnelLen / segments;

                // Depth factor: 1 at camera (z=0), 0 at far end (z=-600)
                const depthFactor = 1 - (s / segments);

                // Beam width tapers: 0.65 at near end, 0.2 at far end
                const beamWidth = 0.2 + depthFactor * 0.45;

                const beam = new THREE.Mesh(
                    new THREE.BoxGeometry(beamWidth, beamWidth, len),
                    new THREE.MeshBasicMaterial({
                        color: 0x00bbee,
                        transparent: true,
                        opacity: 0.35 + depthFactor * 0.4,
                    })
                );
                beam.position.set(x, y, (zStart + zEnd) / 2);

                // Orient the beam to face toward the tunnel center
                beam.lookAt(0, 0, (zStart + zEnd) / 2);

                beamGroup.add(beam);

                // Add glowing edge strip on the inward-facing side of thicker beams
                if (depthFactor > 0.4) {
                    const edgeStrip = new THREE.Mesh(
                        new THREE.BoxGeometry(beamWidth * 0.15, beamWidth * 0.15, len),
                        new THREE.MeshBasicMaterial({
                            color: 0x44ddff,
                            transparent: true,
                            opacity: 0.5 * depthFactor,
                        })
                    );
                    edgeStrip.position.set(
                        x * 0.98,
                        y * 0.98,
                        (zStart + zEnd) / 2
                    );
                    edgeStrip.lookAt(0, 0, (zStart + zEnd) / 2);
                    beamGroup.add(edgeStrip);
                }
            }
        }

        this.scene.add(beamGroup);
    }

    buildRepeatingGreeble() {
        // Repeating rectangular panels/vents between the rings — machine interior detail
        const greebleGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.4;

        // Place greeble at regular intervals along each panel section between rings
        for (let ringIdx = 0; ringIdx < this.config.ringCount - 1; ringIdx++) {
            const zBase = -ringIdx * this.config.ringSpacing;

            // 3 greeble positions between each pair of rings
            for (let gz = 0; gz < 3; gz++) {
                const zOffset = 2 + gz * 3.5;
                if (zOffset >= this.config.ringSpacing - 1) continue;
                const z = zBase - zOffset;

                // 4 greeble around the circumference (cardinal + intercardinal)
                for (let ga = 0; ga < 6; ga++) {
                    const angle = (ga / 6) * Math.PI * 2 + Math.random() * 0.2;
                    const x = Math.cos(angle) * R;
                    const y = Math.sin(angle) * R;

                    // Alternate between panel blocks and vent slits
                    if (ga % 2 === 0) {
                        // Rectangular panel box
                        const box = new THREE.Mesh(
                            new THREE.BoxGeometry(
                                0.6 + Math.random() * 0.4,
                                0.4 + Math.random() * 0.3,
                                0.3
                            ),
                            this.greebleSurfaceMat
                        );
                        box.position.set(x, y, z);
                        box.lookAt(0, 0, z);
                        // Randomize rotation slightly
                        box.rotateZ(Math.random() * 0.2);
                        greebleGroup.add(box);
                    } else {
                        // Vent slit (thin long box)
                        const vent = new THREE.Mesh(
                            new THREE.BoxGeometry(1.0, 0.12, 0.15),
                            this.greebleVentMat
                        );
                        vent.position.set(x, y, z);
                        vent.lookAt(0, 0, z);
                        greebleGroup.add(vent);

                        // Very dim cyan glow strip along vent
                        const glowStrip = new THREE.Mesh(
                            new THREE.BoxGeometry(0.8, 0.04, 0.02),
                            new THREE.MeshBasicMaterial({
                                color: 0x003355,
                                transparent: true,
                                opacity: 0.25,
                            })
                        );
                        glowStrip.position.set(x, y, z);
                        glowStrip.lookAt(0, 0, z);
                        greebleGroup.add(glowStrip);
                    }
                }
            }
        }

        this.scene.add(greebleGroup);
    }

    buildWallGreeble() {
        // Glowing cyan geometric shapes scattered on tunnel wall surface — smaller count, more targeted
        const greebleGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.3;

        for (let i = 0; i < 200; i++) {
            const angle = Math.random() * Math.PI * 2;
            const z = -Math.random() * this.config.ringCount * this.config.ringSpacing;
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R;

            // Randomly pick a small geometric shape
            const choice = Math.random();
            let geo;
            if (choice < 0.33) {
                geo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
            } else if (choice < 0.66) {
                geo = new THREE.TetrahedronGeometry(0.16, 0);
            } else {
                geo = new THREE.OctahedronGeometry(0.14, 0);
            }

            const mat = Math.random() > 0.3 ? this.greebleMat : this.greebleMatDim;
            const mesh = new THREE.Mesh(geo, mat);
            mesh.position.set(x, y, z);
            mesh.lookAt(0, 0, z);
            mesh.rotateZ(Math.random() * Math.PI);
            greebleGroup.add(mesh);

            if (Math.random() < 0.15) {
                const glowRing = new THREE.Mesh(
                    new THREE.RingGeometry(0.2, 0.26, 12),
                    new THREE.MeshBasicMaterial({
                        color: 0x00d4ff,
                        transparent: true,
                        opacity: 0.5,
                        side: THREE.DoubleSide,
                    })
                );
                glowRing.position.set(x, y, z);
                glowRing.lookAt(0, 0, z);
                greebleGroup.add(glowRing);
            }
        }

        this.scene.add(greebleGroup);
    }

    buildHullPanels() {
        // Curved solid panels between the interior rings — scanline texture for machine interior feel
        const panelGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.3;

        const hullPanelMat = new THREE.MeshBasicMaterial({
            color: 0x081218,
            map: this.scanlineTexture,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide,
        });

        for (let i = 0; i < this.config.ringCount - 1; i++) {
            const zCenter = -i * this.config.ringSpacing - this.config.ringSpacing / 2;
            const panelHeight = this.config.ringSpacing - 1.0;

            const panel = new THREE.Mesh(
                new THREE.CylinderGeometry(R, R, panelHeight, 24, 1, true),
                hullPanelMat
            );
            panel.position.set(0, 0, zCenter);
            panel.rotation.x = Math.PI / 2;
            panelGroup.add(panel);
        }

        this.scene.add(panelGroup);
    }

    buildGlowingConduits() {
        // Thick glowing cyan conduits running along the tunnel — CylinderGeometry for solid beams
        const conduitGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.8;

        // Bright emissive cyan material for conduits
        const conduitMat = new THREE.MeshBasicMaterial({
            color: 0x00ddff,
            transparent: true,
            opacity: 0.85,
        });
        const conduitMatDim = new THREE.MeshBasicMaterial({
            color: 0x0088cc,
            transparent: true,
            opacity: 0.55,
        });

        for (let i = 0; i < this.config.pipeCount; i++) {
            const angle = (i / this.config.pipeCount) * Math.PI * 2;
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R * 0.6; // slightly elliptical for depth

            // Thick conduit — 3× the previous radius
            const mat = i % 2 === 0 ? conduitMat : conduitMatDim;
            const conduit = new THREE.Mesh(
                new THREE.CylinderGeometry(0.18, 0.18, 600, 8),
                mat
            );
            conduit.position.set(x, y, -300);
            conduit.rotation.x = Math.PI / 2;
            conduitGroup.add(conduit);
        }

        this.scene.add(conduitGroup);
    }

    buildPanelGreeble() {
        // Large semi-transparent panel sheets along the tunnel with glowing borders
        const panelGroup = new THREE.Group();
        const R = this.config.tunnelRadius - 0.5;

        for (let i = 0; i < 20; i++) {
            const angle = Math.random() * Math.PI * 2;
            const z = -Math.random() * 550;
            const x = Math.cos(angle) * R;
            const y = Math.sin(angle) * R;

            // Panel background
            const panel = new THREE.Mesh(
                new THREE.PlaneGeometry(3, 2.5),
                this.panelMat
            );
            panel.position.set(x, y, z);
            panel.lookAt(0, 0, z);
            panelGroup.add(panel);

            // Glowing border frame
            const borderMat = new THREE.MeshBasicMaterial({
                color: 0x00d4ff,
                transparent: true,
                opacity: 0.6,
                side: THREE.DoubleSide,
            });
            const border = new THREE.Mesh(
                new THREE.EdgesGeometry(new THREE.PlaneGeometry(3, 2.5)),
                borderMat
            );
            border.position.copy(panel.position);
            border.quaternion.copy(panel.quaternion);
            panelGroup.add(border);
        }

        this.scene.add(panelGroup);
    }

    buildEchoEntity() {
        const echoGroup = new THREE.Group();

        // Vibrant magenta core crystal — highest-brightness object in the scene
        const coreMat = new THREE.MeshStandardMaterial({
            color: 0xff00aa,
            emissive: 0xff00aa,
            emissiveIntensity: 4.0,
            metalness: 0.2,
            roughness: 0.15,
        });

        // Bright glow shell (unlit for extra punch)
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xff00aa,
            transparent: true,
            opacity: 0.35,
        });

        // Larger scale — draws the eye to center of tunnel
        const scale = 1.5;

        // Main crystal core — complex geometric shape
        const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.2 * scale, 2), coreMat);
        echoGroup.add(core);

        // Outer glow shell
        const glowShell = new THREE.Mesh(new THREE.IcosahedronGeometry(2.8 * scale, 1), glowMat);
        echoGroup.add(glowShell);

        // Fractal-like magenta shards orbiting the core
        const shardMat = new THREE.MeshStandardMaterial({
            color: 0xff44cc,
            emissive: 0xff44cc,
            emissiveIntensity: 3.0,
            metalness: 0.15,
            roughness: 0.25,
        });

        for (let i = 0; i < 30; i++) {
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.3, 3.0, 6), shardMat);
            const theta = (i / 30) * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const radius = (3.5 + Math.random() * 2.0) * scale;
            spike.position.set(
                Math.sin(phi) * Math.cos(theta) * radius,
                Math.sin(phi) * Math.sin(theta) * radius,
                Math.cos(phi) * radius
            );
            spike.lookAt(0, 0, 0);
            echoGroup.add(spike);

            // Inner glow spike (unlit)
            const glowSpike = new THREE.Mesh(
                new THREE.ConeGeometry(0.4, 3.3, 6),
                new THREE.MeshBasicMaterial({
                    color: 0xff00aa,
                    transparent: true,
                    opacity: 0.2,
                })
            );
            glowSpike.position.copy(spike.position);
            glowSpike.quaternion.copy(spike.quaternion);
            echoGroup.add(glowSpike);
        }

        // Magenta point light — stronger to illuminate surroundings
        const crystalLight = new THREE.PointLight(0xff00aa, 4.0, 40);
        echoGroup.add(crystalLight);

        echoGroup.position.set(0, 0, -40);
        this.scene.add(echoGroup);
    }
}