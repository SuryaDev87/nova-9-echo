const NEON_CYAN = '#00d4ff';

export class UIManager {
    constructor() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'ui-overlay';
        document.body.appendChild(this.overlay);

        // --- Large Bold HUD: Score & Multiplier (top-left) ---
        this.scoreElement = document.createElement('div');
        Object.assign(this.scoreElement.style, {
            position: 'absolute',
            left: '24px',
            top: '20px',
            fontFamily: '"Courier New", monospace',
            fontSize: '28px',
            fontWeight: 'bold',
            color: NEON_CYAN,
            letterSpacing: '0.12em',
            textShadow: '0 0 16px rgba(0, 212, 255, 0.8)',
            pointerEvents: 'none',
            userSelect: 'none',
        });
        this.scoreElement.innerText = 'SCORE 0';
        this.overlay.appendChild(this.scoreElement);

        this.levelElement = document.createElement('div');
        Object.assign(this.levelElement.style, {
            position: 'absolute',
            left: '24px',
            top: '56px',
            fontFamily: '"Courier New", monospace',
            fontSize: '14px',
            fontWeight: 'bold',
            color: NEON_CYAN,
            letterSpacing: '0.12em',
            textShadow: '0 0 10px rgba(0, 212, 255, 0.6)',
            pointerEvents: 'none',
            userSelect: 'none',
            opacity: '0.8',
        });
        this.levelElement.innerText = 'SECTOR 1';
        this.overlay.appendChild(this.levelElement);

        this.multiplierElement = document.createElement('div');
        Object.assign(this.multiplierElement.style, {
            position: 'absolute',
            left: '24px',
            top: '78px',
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            fontWeight: 'bold',
            color: NEON_CYAN,
            letterSpacing: '0.15em',
            textShadow: '0 0 12px rgba(0, 212, 255, 0.6)',
            pointerEvents: 'none',
            userSelect: 'none',
            opacity: '0.85',
        });
        this.multiplierElement.innerText = 'x1.0';

        // --- Modal Screens (menu, level-complete) ---
        this.menuScreen = null;
        this.levelCompleteScreen = null;

        // --- Floating HUD Panels ---
        this.buildPanelBottomLeft();
        this.buildPanelBottomRight();
    }

    buildPanelBottomLeft() {
        const panel = document.createElement('div');
        panel.id = 'hud-panel-left';
        Object.assign(panel.style, {
            position: 'absolute',
            bottom: '20px',
            left: '20px',
            width: '230px',
            fontFamily: 'monospace',
            background: 'rgba(5, 8, 15, 0.85)',
            border: '1px solid ' + NEON_CYAN,
            borderRadius: '4px',
            padding: '12px 16px',
            boxShadow: '0 0 18px rgba(0, 212, 255, 0.35), inset 0 0 14px rgba(0, 212, 255, 0.12)',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: '50',
        });

        // Title
        const title = document.createElement('div');
        title.innerText = 'MECHANICS/PROPS';
        Object.assign(title.style, {
            color: NEON_CYAN,
            fontSize: '12px',
            fontWeight: 'bold',
            letterSpacing: '0.15em',
            marginBottom: '8px',
            textShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
            borderBottom: '1px solid rgba(0, 212, 255, 0.5)',
            paddingBottom: '4px',
        });
        panel.appendChild(title);

        // List items
        const items = ['Thruster', 'ODM Gear', 'Navigation', 'Magnetic', 'Combat', 'Shield'];
        const list = document.createElement('div');
        list.style.display = 'flex';
        list.style.flexDirection = 'column';
        list.style.gap = '4px';

        items.forEach((item, idx) => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '8px';

            // Bullet indicator
            const dot = document.createElement('span');
            dot.innerText = '▸';
            Object.assign(dot.style, {
                color: NEON_CYAN,
                fontSize: '10px',
                opacity: '0.9',
                textShadow: '0 0 4px rgba(0, 212, 255, 0.5)',
            });
            row.appendChild(dot);

            const text = document.createElement('span');
            text.innerText = item;
            Object.assign(text.style, {
                color: NEON_CYAN,
                fontSize: '11px',
                opacity: idx === 0 ? '1' : '0.75',
                letterSpacing: '0.08em',
                textShadow: idx === 0 ? '0 0 6px rgba(0, 212, 255, 0.6)' : '0 0 3px rgba(0, 212, 255, 0.2)',
            });
            row.appendChild(text);

            list.appendChild(row);
        });

        panel.appendChild(list);
        this.overlay.appendChild(panel);
    }

    buildPanelBottomRight() {
        const panel = document.createElement('div');
        panel.id = 'hud-panel-right';
        Object.assign(panel.style, {
            position: 'absolute',
            bottom: '20px',
            right: '20px',
            width: '230px',
            fontFamily: 'monospace',
            background: 'rgba(5, 8, 15, 0.85)',
            border: '1px solid ' + NEON_CYAN,
            borderRadius: '4px',
            padding: '12px 16px',
            boxShadow: '0 0 18px rgba(0, 212, 255, 0.35), inset 0 0 14px rgba(0, 212, 255, 0.12)',
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: '50',
        });

        // Title
        const title = document.createElement('div');
        title.innerText = 'SYSTEMS';
        Object.assign(title.style, {
            color: NEON_CYAN,
            fontSize: '12px',
            fontWeight: 'bold',
            letterSpacing: '0.15em',
            marginBottom: '8px',
            textShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
            borderBottom: '1px solid rgba(0, 212, 255, 0.5)',
            paddingBottom: '4px',
        });
        panel.appendChild(title);

        // List items
        const items = ['Life Support', 'Navigation', 'Power', 'Weapons', 'Comms', 'Shields'];
        const list = document.createElement('div');
        list.style.display = 'flex';
        list.style.flexDirection = 'column';
        list.style.gap = '4px';

        items.forEach((item, idx) => {
            const row = document.createElement('div');
            row.style.display = 'flex';
            row.style.alignItems = 'center';
            row.style.gap = '8px';

            // Bullet indicator
            const dot = document.createElement('span');
            dot.innerText = '▸';
            Object.assign(dot.style, {
                color: NEON_CYAN,
                fontSize: '10px',
                opacity: '0.9',
                textShadow: '0 0 4px rgba(0, 212, 255, 0.5)',
            });
            row.appendChild(dot);

            const text = document.createElement('span');
            text.innerText = item;
            Object.assign(text.style, {
                color: NEON_CYAN,
                fontSize: '11px',
                opacity: idx === 0 ? '1' : '0.75',
                letterSpacing: '0.08em',
                textShadow: idx === 0 ? '0 0 6px rgba(0, 212, 255, 0.6)' : '0 0 3px rgba(0, 212, 255, 0.2)',
            });
            row.appendChild(text);

            list.appendChild(row);
        });

        panel.appendChild(list);
        this.overlay.appendChild(panel);
    }

    updateLevel(level) {
        this.levelElement.innerText = `SECTOR ${level}`;
    }

    updateScore(score) {
        this.scoreElement.innerText = `SCORE ${score}`;
    }

    updateMultiplier(multiplier) {
        const clamped = Math.max(1, multiplier);
        this.multiplierElement.innerText = `x${clamped.toFixed(1)}`;

        const intensity = Math.min((clamped - 1) / 3, 1);
        const glow = 8 + intensity * 20;
        const alpha = 0.5 + intensity * 0.5;

        this.multiplierElement.style.textShadow = `0 0 ${glow}px rgba(0, 212, 255, ${alpha})`;
        this.multiplierElement.style.opacity = clamped > 1.05 ? '1' : '0.85';
        this.multiplierElement.style.fontSize = clamped > 2 ? '20px' : '18px';
    }

    /**
     * Builds and shows the start screen menu. Callback fires when START MISSION is clicked.
     */
    createMenuScreen(onStart) {
        if (this.menuScreen) this.hideMenuScreen();

        const container = document.createElement('div');
        Object.assign(container.style, {
            position: 'absolute',
            top: '0', left: '0', width: '100%', height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2, 4, 10, 0.85)',
            zIndex: '200',
            pointerEvents: 'auto',
        });

        // Title
        const title = document.createElement('div');
        title.innerText = 'NOVA-9';
        Object.assign(title.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '52px',
            fontWeight: 'bold',
            color: NEON_CYAN,
            letterSpacing: '0.2em',
            textShadow: '0 0 30px rgba(0, 212, 255, 0.8), 0 0 60px rgba(0, 212, 255, 0.4)',
            marginBottom: '8px',
        });
        container.appendChild(title);

        // Subtitle
        const subtitle = document.createElement('div');
        subtitle.innerText = 'GRAVITY BREAKER';
        Object.assign(subtitle.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '20px',
            color: '#0088cc',
            letterSpacing: '0.3em',
            textShadow: '0 0 12px rgba(0, 136, 204, 0.5)',
            marginBottom: '50px',
        });
        container.appendChild(subtitle);

        // Start button
        const startBtn = document.createElement('button');
        startBtn.innerText = 'START MISSION';
        Object.assign(startBtn.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            fontWeight: 'bold',
            color: '#000a14',
            background: NEON_CYAN,
            border: 'none',
            padding: '16px 40px',
            cursor: 'pointer',
            letterSpacing: '0.15em',
            boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
            transition: 'all 0.2s',
        });
        startBtn.addEventListener('mouseenter', () => {
            startBtn.style.boxShadow = '0 0 35px rgba(0, 212, 255, 0.8)';
            startBtn.style.background = '#66eeff';
        });
        startBtn.addEventListener('mouseleave', () => {
            startBtn.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.5)';
            startBtn.style.background = NEON_CYAN;
        });
        startBtn.addEventListener('click', () => {
            this.hideMenuScreen();
            if (onStart) onStart();
        });
        container.appendChild(startBtn);

        this.overlay.appendChild(container);
        this.menuScreen = container;
    }

    hideMenuScreen() {
        if (this.menuScreen) {
            this.menuScreen.remove();
            this.menuScreen = null;
        }
    }

    /**
     * Shows the level-complete overlay with score and next-level button.
     */
    createLevelCompleteScreen(level, score, onNext) {
        if (this.levelCompleteScreen) this.hideLevelCompleteScreen();

        const container = document.createElement('div');
        Object.assign(container.style, {
            position: 'absolute',
            top: '0', left: '0', width: '100%', height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(2, 4, 10, 0.8)',
            zIndex: '200',
            pointerEvents: 'auto',
        });

        // Success header
        const header = document.createElement('div');
        header.innerText = 'MISSION SUCCESS';
        Object.assign(header.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '40px',
            fontWeight: 'bold',
            color: '#00ffcc',
            letterSpacing: '0.15em',
            textShadow: '0 0 30px rgba(0, 255, 204, 0.7), 0 0 60px rgba(0, 255, 204, 0.3)',
            marginBottom: '12px',
        });
        container.appendChild(header);

        // Sector complete
        const sectorText = document.createElement('div');
        sectorText.innerText = `SECTOR ${level} CLEARED`;
        Object.assign(sectorText.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '18px',
            color: NEON_CYAN,
            letterSpacing: '0.15em',
            textShadow: '0 0 10px rgba(0, 212, 255, 0.5)',
            marginBottom: '8px',
        });
        container.appendChild(sectorText);

        // Final score
        const scoreText = document.createElement('div');
        scoreText.innerText = `SCORE: ${score}`;
        Object.assign(scoreText.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '24px',
            fontWeight: 'bold',
            color: NEON_CYAN,
            letterSpacing: '0.1em',
            textShadow: '0 0 16px rgba(0, 212, 255, 0.6)',
            marginBottom: '40px',
        });
        container.appendChild(scoreText);

        // Next level button
        const nextBtn = document.createElement('button');
        nextBtn.innerText = 'PROCEED TO NEXT SECTOR';
        Object.assign(nextBtn.style, {
            fontFamily: '"Courier New", monospace',
            fontSize: '16px',
            fontWeight: 'bold',
            color: '#000a14',
            background: NEON_CYAN,
            border: 'none',
            padding: '14px 36px',
            cursor: 'pointer',
            letterSpacing: '0.12em',
            boxShadow: '0 0 20px rgba(0, 212, 255, 0.5)',
            transition: 'all 0.2s',
        });
        nextBtn.addEventListener('mouseenter', () => {
            nextBtn.style.boxShadow = '0 0 35px rgba(0, 212, 255, 0.8)';
            nextBtn.style.background = '#66eeff';
        });
        nextBtn.addEventListener('mouseleave', () => {
            nextBtn.style.boxShadow = '0 0 20px rgba(0, 212, 255, 0.5)';
            nextBtn.style.background = NEON_CYAN;
        });
        nextBtn.addEventListener('click', () => {
            this.hideLevelCompleteScreen();
            if (onNext) onNext();
        });
        container.appendChild(nextBtn);

        this.overlay.appendChild(container);
        this.levelCompleteScreen = container;
    }

    hideLevelCompleteScreen() {
        if (this.levelCompleteScreen) {
            this.levelCompleteScreen.remove();
            this.levelCompleteScreen = null;
        }
    }
}