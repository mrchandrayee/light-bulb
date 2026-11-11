const canvas = document.getElementById('ropeCanvas');
const ctx = canvas.getContext('2d');
const body = document.body;

// Physics Variables
const points = [];
const numPoints = 12;
const restLength = 12;
const gravity = 0.8;
const friction = 0.90;

let isDragging = false;
let isLightOn = false;
let hasTriggered = false;
const triggerY = 250; // How far to pull to trigger the light

// Initialize rope straight down
for (let i = 0; i < numPoints; i++) {
    points.push({
        x: canvas.width / 2,
        y: i * restLength,
        oldX: canvas.width / 2,
        oldY: i * restLength
    });
}

function updatePhysics() {
    for (let i = 1; i < numPoints; i++) {
        let p = points[i];
        if (isDragging && i === numPoints - 1) continue;

        let vx = (p.x - p.oldX) * friction;
        let vy = (p.y - p.oldY) * friction;

        p.oldX = p.x;
        p.oldY = p.y;

        p.x += vx;
        p.y += vy + gravity;
    }

    // Constraints (Spring tension)
    for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < numPoints - 1; i++) {
            let p1 = points[i];
            let p2 = points[i + 1];

            let dx = p2.x - p1.x;
            let dy = p2.y - p1.y;
            let distance = Math.sqrt(dx * dx + dy * dy);

            let diff = restLength - distance;
            let percent = diff / distance / 2;
            let offsetX = dx * percent;
            let offsetY = dy * percent;

            if (i !== 0) {
                p1.x -= offsetX;
                p1.y -= offsetY;
            }
            if (!(isDragging && i + 1 === numPoints - 1)) {
                p2.x += offsetX;
                p2.y += offsetY;
            }
        }
    }
}

function drawRope() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Rope String
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < numPoints; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#a39274"; // Thread color
    ctx.lineCap = "round";
    ctx.stroke();

    // Draw Brass Knob
    let lastPoint = points[numPoints - 1];
    ctx.beginPath();
    ctx.arc(lastPoint.x, lastPoint.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#c5a059";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#5c4722";
    ctx.stroke();
}

function animate() {
    updatePhysics();

    // Switch Logic
    let lastPoint = points[numPoints - 1];
    if (lastPoint.y > triggerY && !hasTriggered) {
        isLightOn = !isLightOn;
        body.className = isLightOn ? 'light-on' : '';
        hasTriggered = true;
    }

    drawRope();
    requestAnimationFrame(animate);
}

// --- Interaction Handlers ---
function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
}

function startDrag(e) {
    const pos = getPointerPos(e);
    let lastPoint = points[numPoints - 1];

    let dx = pos.x - lastPoint.x;
    let dy = pos.y - lastPoint.y;
    if (Math.sqrt(dx * dx + dy * dy) < 40) { // Grab radius
        isDragging = true;
        hasTriggered = false;
    }
}

function drag(e) {
    if (!isDragging) return;
    e.preventDefault();
    const pos = getPointerPos(e);
    let lastPoint = points[numPoints - 1];

    lastPoint.x = pos.x;
    lastPoint.y = Math.min(pos.y, triggerY + 25); // Max stretch limit
}

function endDrag() {
    isDragging = false;
    hasTriggered = false;
}

canvas.addEventListener('mousedown', startDrag);
window.addEventListener('mousemove', drag);
window.addEventListener('mouseup', endDrag);

canvas.addEventListener('touchstart', startDrag, { passive: false });
window.addEventListener('touchmove', drag, { passive: false });
window.addEventListener('touchend', endDrag);

animate();