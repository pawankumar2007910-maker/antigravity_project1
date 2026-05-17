export const Physics = {
    distance(x1, y1, x2, y2) {
        return Math.hypot(x2 - x1, y2 - y1);
    },

    // Circle vs Line segment collision
    // Returns closest point on line segment and distance squared
    circleLineSegmentDistanceSq(cx, cy, radius, ax, ay, bx, by) {
        const abx = bx - ax;
        const aby = by - ay;
        const acx = cx - ax;
        const acy = cy - ay;

        let t = (acx * abx + acy * aby) / (abx * abx + aby * aby);
        t = Math.max(0, Math.min(1, t));

        const closestX = ax + t * abx;
        const closestY = ay + t * aby;

        const dx = cx - closestX;
        const dy = cy - closestY;

        return {
            distSq: dx * dx + dy * dy,
            closestX,
            closestY,
            nx: dx, // normal vector components
            ny: dy
        };
    },

    // Point in polygon (for finish line or checkpoints if they are polys, but we can use rects)
    pointInRect(px, py, rx, ry, rw, rh) {
        return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh;
    }
};
