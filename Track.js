import { Physics } from './Physics.js';

export class Track {
    constructor() {
        this.walls = [];
        this.startLine = null; // {x, y, angle}
        this.finishLine = null; // {x, y, w, h}
        
        // Aesthetic
        this.wallColor = '#ff00ff'; // Neon pink
        this.trackColor = '#111';
    }

    loadLevel(levelData) {
        this.walls = levelData.walls;
        this.startLine = levelData.startLine;
        this.finishLine = levelData.finishLine;
    }

    draw(ctx) {
        // Draw Track base (Optional, could be background color)
        
        // Draw Walls with Neon Effect
        ctx.strokeStyle = this.wallColor;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        ctx.shadowColor = this.wallColor;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        for (const wall of this.walls) {
            ctx.moveTo(wall.x1, wall.y1);
            ctx.lineTo(wall.x2, wall.y2);
        }
        ctx.stroke();
        
        // Draw another pass for core brightness
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 0;
        ctx.beginPath();
        for (const wall of this.walls) {
            ctx.moveTo(wall.x1, wall.y1);
            ctx.lineTo(wall.x2, wall.y2);
        }
        ctx.stroke();

        // Draw Start Line (Grid pattern or simple line)
        if (this.startLine) {
            ctx.strokeStyle = '#fff';
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 10]);
            ctx.beginPath();
            const cos = Math.cos(this.startLine.angle + Math.PI/2);
            const sin = Math.sin(this.startLine.angle + Math.PI/2);
            const w = 100; // width of start line
            ctx.moveTo(this.startLine.x - cos * w/2, this.startLine.y - sin * w/2);
            ctx.lineTo(this.startLine.x + cos * w/2, this.startLine.y + sin * w/2);
            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw Finish Line
        if (this.finishLine) {
            ctx.fillStyle = 'rgba(0, 255, 0, 0.3)';
            ctx.strokeStyle = '#0f0';
            ctx.lineWidth = 2;
            ctx.shadowColor = '#0f0';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.rect(this.finishLine.x, this.finishLine.y, this.finishLine.w, this.finishLine.h);
            ctx.fill();
            ctx.stroke();
            ctx.shadowBlur = 0;
        }
    }

    // Check collision between car and track walls
    // Returns true if collision happened
    checkCollisions(car) {
        let collided = false;
        const carRadius = car.width / 2; // Approximate car as circle for simple collision
        
        for (const wall of this.walls) {
            const result = Physics.circleLineSegmentDistanceSq(
                car.x, car.y, carRadius,
                wall.x1, wall.y1, wall.x2, wall.y2
            );

            if (result.distSq < carRadius * carRadius) {
                // Collision occurred!
                collided = true;
                
                const dist = Math.sqrt(result.distSq);
                const overlap = carRadius - dist;
                
                // Resolve position
                if (dist > 0) {
                    const nx = result.nx / dist;
                    const ny = result.ny / dist;
                    car.x += nx * overlap;
                    car.y += ny * overlap;
                    
                    // Bounce / slow down
                    // Simple inelastic bounce
                    const dot = car.vx * nx + car.vy * ny;
                    if (dot < 0) { // moving towards wall
                        car.vx -= dot * nx * 1.5; // 0.5 bounce factor
                        car.vy -= dot * ny * 1.5;
                        car.vx *= 0.8; // Friction from wall hit
                        car.vy *= 0.8;
                    }
                }
            }
        }
        
        return collided;
    }

    // Check if car is in finish zone
    checkFinish(car) {
        if (!this.finishLine) return false;
        return Physics.pointInRect(car.x, car.y, 
            this.finishLine.x, this.finishLine.y, 
            this.finishLine.w, this.finishLine.h);
    }
}
