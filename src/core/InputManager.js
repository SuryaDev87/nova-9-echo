// src/core/InputManager.js
export class InputManager {
    constructor() {
        this.keys = new Map();
        this.prevKeys = new Map();
        this.bindings = new Map();
        this.clickQueued = false;
        
        // Track specific mouse buttons
        this.mouse = { 
            x: 0, y: 0, 
            isLeftDown: false, 
            isRightDown: false 
        };

        // Listeners
        window.addEventListener('keydown', (e) => this.keys.set(e.code, true));
        window.addEventListener('keyup', (e) => this.keys.set(e.code, false));
        
        // Distinguish between Mouse Buttons
        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.mouse.isLeftDown = true;
                this.clickQueued = true;
            }
            if (e.button === 2) this.mouse.isRightDown = true;
        });
        
        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.mouse.isLeftDown = false;
            if (e.button === 2) this.mouse.isRightDown = false;
        });

        // Prevent Right-Click Menu
        window.addEventListener('contextmenu', (e) => e.preventDefault());

        window.addEventListener('mousemove', (e) => {
            this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
            this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
        });
    }

    bindAction(action, codes) {
        if (Array.isArray(codes)) {
            codes.forEach(code => this.bindings.set(code, action));
        } else {
            this.bindings.set(codes, action);
        }
    }

    isActionActive(action) {
        for (let [code, boundAction] of this.bindings) {
            if (boundAction === action && this.keys.get(code)) return true;
        }
        return false;
    }

    consumeActionPressed(action) {
        for (let [code, boundAction] of this.bindings) {
            if (boundAction === action && this.keys.get(code) && !this.prevKeys.get(code)) {
                return true;
            }
        }
        return false;
    }

    consumeClick() {
        if (!this.clickQueued) return false;
        this.clickQueued = false;
        return true;
    }

    endFrame() {
        this.prevKeys = new Map(this.keys);
    }

    getMouseState() {
        return this.mouse;
    }
}