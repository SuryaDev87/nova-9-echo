# NOVA-9: The Echo Protocol

**A neon-lit 3D space survival game built for the browser.**

NOVA-9 is a Three.js game prototype set inside a deep-space environment. It combines a first-person-style flight experience, modular player and combat systems, procedural tunnel sections, hazards, and a HUD designed around a high-contrast sci-fi aesthetic.

## Built with

- **Three.js** — 3D scene, camera, geometry, materials, and rendering
- **JavaScript** — game systems and interaction logic
- **Vite** — local development and production bundling
- **WebGL post-processing** — bloom and optional afterimage effects

## Game systems

- Scene and renderer management.
- Player entity and thruster particle effects.
- Chunk-based tunnel generation with reusable environment segments.
- Hazard spawning and combat systems.
- Keyboard and mouse input handling.
- Score, sector, multiplier, and game-state UI.
- Starfield and nebula particle environment.
- Bloom post-processing for the neon visual style.

## Architecture

```text
src/
├── main.js
├── core/
│   ├── SceneManager.js
│   ├── InputManager.js
│   └── UIManager.js
├── entities/
│   ├── Player.js
│   ├── Kaelem.js
│   ├── Tunnel.js
│   └── ThrusterParticles.js
├── systems/
│   ├── LevelGenerator.js
│   ├── HazardSystem.js
│   ├── CombatSystem.js
│   └── Physics.js
└── visuals/
    └── EnvironmentBuilder.js
```

The game loop coordinates the player, level generator, hazards, combat, and visual effects. Scene setup, input handling, and HUD construction are kept in separate modules to make the prototype easier to extend.

## Run locally

### Requirements

- Node.js
- npm
- A browser with WebGL support

### Install dependencies

```bash
git clone https://github.com/SuryaDev87/nova-9-echo.git
cd nova-9-echo
npm install
```

### Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite.

### Build

```bash
npm run build
```

## Development status

This repository is an evolving game prototype. The codebase contains the core scene, player, environment, hazard, combat, and HUD modules; gameplay balance, polish, and broader browser/device testing remain iterative work.

## Next improvements

- Add a dedicated controls and onboarding screen.
- Improve collision and movement tuning.
- Add persistent high scores and progression.
- Profile rendering and optimize geometry/material reuse.
- Add gameplay screenshots or a short recorded demo.

---

**NOVA-9: The Echo Protocol**
