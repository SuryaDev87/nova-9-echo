export class UIManager {
    constructor() {
        this.overlay = document.createElement('div');
        this.overlay.className = 'ui-overlay';
        document.body.appendChild(this.overlay);

        this.scoreElement = document.createElement('div');
        this.scoreElement.style.position = 'absolute';
        this.scoreElement.style.top = '20px';
        this.scoreElement.style.left = '20px';
        this.scoreElement.style.color = '#00ffcc';
        this.scoreElement.innerText = 'Score: 0';
        this.overlay.appendChild(this.scoreElement);
    }

    updateScore(score) {
        this.scoreElement.innerText = `Score: ${score}`;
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