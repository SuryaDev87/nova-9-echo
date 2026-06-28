const NEON_CYAN = '#00d4ff';

export class UIManager {
    constructor() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'ui-overlay';
        document.body.appendChild(this.overlay);

        const hudStyle = {
            position: 'absolute',
            left: '20px',
            fontFamily: 'monospace',
            color: NEON_CYAN,
            letterSpacing: '0.08em',
            textShadow: '0 0 8px rgba(0, 212, 255, 0.5)',
            pointerEvents: 'none',
            userSelect: 'none',
        };

        this.scoreElement = document.createElement('div');
        Object.assign(this.scoreElement.style, hudStyle, { top: '20px', fontSize: '18px' });
        this.scoreElement.innerText = 'SCORE 0';
        this.overlay.appendChild(this.scoreElement);

        this.multiplierElement = document.createElement('div');
        Object.assign(this.multiplierElement.style, hudStyle, {
            top: '48px',
            fontSize: '14px',
            opacity: '0.75',
        });
        this.multiplierElement.innerText = 'x1.0';
        this.overlay.appendChild(this.multiplierElement);
    }

    updateScore(score) {
        this.scoreElement.innerText = `SCORE ${score}`;
    }

    updateMultiplier(multiplier) {
        const clamped = Math.max(1, multiplier);
        this.multiplierElement.innerText = `x${clamped.toFixed(1)}`;

        const intensity = Math.min((clamped - 1) / 3, 1);
        const glow = 6 + intensity * 14;
        const alpha = 0.4 + intensity * 0.6;

        this.multiplierElement.style.textShadow = `0 0 ${glow}px rgba(0, 212, 255, ${alpha})`;
        this.multiplierElement.style.opacity = clamped > 1.05 ? '1' : '0.75';
        this.multiplierElement.style.fontSize = clamped > 2 ? '16px' : '14px';
    }

    showMenu(onStart) {
        const menu = document.createElement('div');
        menu.className = 'ui-terminal';
        menu.innerHTML = `<h1>NOVA-9</h1><button id="start-btn">START MISSION</button>`;
        this.overlay.appendChild(menu);
        
        document.getElementById('start-btn').addEventListener('click', () => {
            menu.remove();
            onStart();
        });
    }
}