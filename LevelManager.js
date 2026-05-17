export const LevelManager = {
    levels: [
        // Level 1: The Straight (Learn to drive)
        {
            timeLimit: 12,
            startLine: { x: 512, y: 650, angle: -Math.PI / 2 },
            finishLine: { x: 412, y: 50, w: 200, h: 50 },
            walls: [
                { x1: 350, y1: 0, x2: 350, y2: 768 },
                { x1: 674, y1: 0, x2: 674, y2: 768 }
            ]
        },
        // Level 2: The L-Curve (Learn to drift)
        {
            timeLimit: 15,
            startLine: { x: 200, y: 650, angle: -Math.PI / 2 },
            finishLine: { x: 750, y: 150, w: 50, h: 200 },
            walls: [
                // Outer wall
                { x1: 100, y1: 768, x2: 100, y2: 100 },
                { x1: 100, y1: 100, x2: 900, y2: 100 },
                { x1: 900, y1: 100, x2: 900, y2: 400 },
                // Inner wall
                { x1: 300, y1: 768, x2: 300, y2: 300 },
                { x1: 300, y1: 300, x2: 600, y2: 300 },
                { x1: 600, y1: 300, x2: 600, y2: 400 }
            ]
        },
        // Level 3: The U-Turn (Advanced drifting)
        {
            timeLimit: 20,
            startLine: { x: 200, y: 200, angle: Math.PI / 2 }, // Facing down
            finishLine: { x: 750, y: 150, w: 100, h: 50 },
            walls: [
                // Outer wall
                { x1: 100, y1: 100, x2: 100, y2: 700 },
                { x1: 100, y1: 700, x2: 900, y2: 700 },
                { x1: 900, y1: 700, x2: 900, y2: 100 },
                { x1: 900, y1: 100, x2: 700, y2: 100 },
                // Inner wall
                { x1: 300, y1: 100, x2: 300, y2: 500 },
                { x1: 300, y1: 500, x2: 700, y2: 500 },
                { x1: 700, y1: 500, x2: 700, y2: 100 }
            ]
        }
    ],

    getLevel(index) {
        if (index < this.levels.length) {
            return this.levels[index];
        } else {
            // Placeholder for levels 4-20
            return {
                timeLimit: 10,
                startLine: { x: 512, y: 650, angle: -Math.PI / 2 },
                finishLine: { x: 412, y: 50, w: 200, h: 50 },
                walls: [
                    { x1: 350, y1: 0, x2: 350, y2: 768 },
                    { x1: 674, y1: 0, x2: 674, y2: 768 }
                ]
            };
        }
    }
};

// Generate placeholders for levels 4 to 20
for (let i = 4; i <= 20; i++) {
    LevelManager.levels.push({
        timeLimit: Math.max(5, 15 - Math.floor(i/3)), // Gets harder
        startLine: { x: 512, y: 650, angle: -Math.PI / 2 },
        finishLine: { x: 462, y: 50, w: 100, h: 50 },
        walls: [
            { x1: 400, y1: 0, x2: 400, y2: 768 },
            { x1: 624, y1: 0, x2: 624, y2: 768 }
        ]
    });
}
