export class Car {
    constructor(x, y, angle) {
        this.reset(x, y, angle);
        
        this.width = 24;
        this.length = 44;
        
        // Specs
        this.acceleration = 500; // px/s^2
        this.braking = 800;
        this.maxSpeed = 500;
        this.turnSpeed = 3.5; // rad/s
        
        // Friction factors (0 to 1)
        this.forwardFriction = 0.98;
        this.lateralFrictionDefault = 0.92;
        this.lateralFrictionDrift = 0.98; // closer to 1 means more sliding
        
        this.skidMarks = [];
        this.particles = [];
        
        this.color = '#00ffff'; // Neon cyan
    }

    reset(x, y, angle) {
        this.x = x;
        this.y = y;
        this.angle = angle;
        this.vx = 0;
        this.vy = 0;
        this.isDrifting = false;
        this.skidMarks = [];
        this.particles = [];
    }

    update(dt, input) {
        // Calculate forward and lateral unit vectors
        const forwardX = Math.cos(this.angle);
        const forwardY = Math.sin(this.angle);
        const rightX = Math.cos(this.angle + Math.PI / 2);
        const rightY = Math.sin(this.angle + Math.PI / 2);

        // Current velocity projected onto forward and lateral axes
        const forwardVel = this.vx * forwardX + this.vy * forwardY;
        const lateralVel = this.vx * rightX + this.vy * rightY;

        // Input
        let engineForce = 0;
        if (input.up) {
            engineForce = this.acceleration;
        } else if (input.down) {
            engineForce = -this.braking; // Braking / Reverse
        }

        // Steering (only if moving)
        const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        const speedFactor = Math.min(speed / 100, 1); // Less turning at very low speeds
        
        if (speed > 10) {
            if (input.left) this.angle -= this.turnSpeed * speedFactor * dt * (forwardVel > 0 ? 1 : -1);
            if (input.right) this.angle += this.turnSpeed * speedFactor * dt * (forwardVel > 0 ? 1 : -1);
        }

        // Drifting logic
        this.isDrifting = false;
        let currentLatFriction = this.lateralFrictionDefault;

        // If handbrake is pressed or high lateral velocity, trigger drift
        if (input.handbrake) {
            this.isDrifting = true;
            currentLatFriction = this.lateralFrictionDrift;
            engineForce = 0; // Cut throttle when handbrake
            
            // Add brake force
            if (forwardVel > 0) {
                engineForce = -this.braking * 0.5;
            }
        } else if (Math.abs(lateralVel) > 100 && speed > 200) {
            // High speed cornering causes slight drift
            this.isDrifting = true;
            currentLatFriction = 0.95;
        }

        // Apply forces
        // 1. Engine
        this.vx += forwardX * engineForce * dt;
        this.vy += forwardY * engineForce * dt;

        // 2. Friction
        // Forward friction
        this.vx *= this.forwardFriction;
        this.vy *= this.forwardFriction;
        
        // Lateral friction (Kill sideways momentum)
        // By multiplying the lateral component by a factor < 1 and recombining
        const newForwardVel = this.vx * forwardX + this.vy * forwardY;
        const newLateralVel = (this.vx * rightX + this.vy * rightY) * currentLatFriction;

        this.vx = newForwardVel * forwardX + newLateralVel * rightX;
        this.vy = newForwardVel * forwardY + newLateralVel * rightY;

        // Speed limit cap
        const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
        if (currentSpeed > this.maxSpeed) {
            const ratio = this.maxSpeed / currentSpeed;
            this.vx *= ratio;
            this.vy *= ratio;
        }

        // Move
        this.x += this.vx * dt;
        this.y += this.vy * dt;

        // Skid marks
        if (this.isDrifting && speed > 50) {
            // Add skid marks from rear wheels
            const rearX = this.x - forwardX * (this.length / 2);
            const rearY = this.y - forwardY * (this.length / 2);
            
            this.skidMarks.push({
                x1: rearX - rightX * (this.width / 2.5),
                y1: rearY - rightY * (this.width / 2.5),
                x2: rearX + rightX * (this.width / 2.5),
                y2: rearY + rightY * (this.width / 2.5),
                life: 1.0
            });
            
            // Add smoke particles randomly
            if (Math.random() > 0.5) {
                this.particles.push({
                    x: rearX + (Math.random() - 0.5) * 10,
                    y: rearY + (Math.random() - 0.5) * 10,
                    vx: -forwardX * 50 + (Math.random() - 0.5) * 20,
                    vy: -forwardY * 50 + (Math.random() - 0.5) * 20,
                    life: 1.0,
                    size: Math.random() * 5 + 5
                });
            }
        }
        
        // Exhaust particles when accelerating
        if (input.up && !this.isDrifting && speed < this.maxSpeed) {
             if (Math.random() > 0.7) {
                const rearX = this.x - forwardX * (this.length / 2);
                const rearY = this.y - forwardY * (this.length / 2);
                this.particles.push({
                    x: rearX,
                    y: rearY,
                    vx: -forwardX * 100 + (Math.random() - 0.5) * 10,
                    vy: -forwardY * 100 + (Math.random() - 0.5) * 10,
                    life: 0.5,
                    size: Math.random() * 3 + 2
                });
            }
        }

        this.updateEffects(dt);
    }

    updateEffects(dt) {
        for (let i = this.skidMarks.length - 1; i >= 0; i--) {
            this.skidMarks[i].life -= dt * 0.2; // Fade out over 5 seconds
            if (this.skidMarks[i].life <= 0) {
                this.skidMarks.splice(i, 1);
            }
        }

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.size += dt * 10;
            p.life -= dt;
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        // Draw Skid Marks
        ctx.lineWidth = 4;
        for (const mark of this.skidMarks) {
            ctx.strokeStyle = `rgba(10, 10, 10, ${mark.life})`;
            ctx.beginPath();
            ctx.moveTo(mark.x1, mark.y1);
            ctx.lineTo(mark.x1 + 1, mark.y1 + 1); // Draw small dot for left wheel
            ctx.moveTo(mark.x2, mark.y2);
            ctx.lineTo(mark.x2 + 1, mark.y2 + 1); // Right wheel
            ctx.stroke();
        }

        // Draw Car
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);

        // Body glow/shadow
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 15;

        // Car Body
        ctx.fillStyle = '#222';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-this.length / 2, -this.width / 2, this.length, this.width, 5);
        ctx.fill();
        ctx.stroke();

        // Windshield
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.rect(0, -this.width / 2 + 2, 8, this.width - 4);
        ctx.fill();
        
        // Headlights
        ctx.fillStyle = '#fff';
        ctx.shadowColor = '#fff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.length / 2 - 2, -this.width / 2 + 4, 2, 0, Math.PI * 2);
        ctx.arc(this.length / 2 - 2, this.width / 2 - 4, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();

        // Draw Particles (Smoke)
        ctx.shadowBlur = 0;
        for (const p of this.particles) {
            ctx.fillStyle = `rgba(200, 200, 200, ${p.life * 0.3})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
