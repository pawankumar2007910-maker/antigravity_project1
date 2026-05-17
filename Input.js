export class Input {
    constructor() {
        this.keys = {
            ArrowUp: false,
            ArrowDown: false,
            ArrowLeft: false,
            ArrowRight: false,
            w: false,
            a: false,
            s: false,
            d: false,
            ' ': false
        };

        window.addEventListener('keydown', (e) => this.onKeyDown(e));
        window.addEventListener('keyup', (e) => this.onKeyUp(e));
    }

    onKeyDown(e) {
        if (this.keys.hasOwnProperty(e.key)) {
            this.keys[e.key] = true;
        }
        if (this.keys.hasOwnProperty(e.key.toLowerCase())) {
            this.keys[e.key.toLowerCase()] = true;
        }
    }

    onKeyUp(e) {
        if (this.keys.hasOwnProperty(e.key)) {
            this.keys[e.key] = false;
        }
        if (this.keys.hasOwnProperty(e.key.toLowerCase())) {
            this.keys[e.key.toLowerCase()] = false;
        }
    }

    get up() { return this.keys.ArrowUp || this.keys.w; }
    get down() { return this.keys.ArrowDown || this.keys.s; }
    get left() { return this.keys.ArrowLeft || this.keys.a; }
    get right() { return this.keys.ArrowRight || this.keys.d; }
    get handbrake() { return this.keys[' ']; }
}
