// Canvas setup
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Animation control
let animationId;
let isRunning = false;

// Ball class
class Ball {
    constructor(x, y, radius, color, dx, dy) {
        this.x = x;
        this.y = y;
        this.radius = radius;
        this.color = color;
        this.dx = dx;
        this.dy = dy;
        this.originalDx = dx;
        this.originalDy = dy;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.closePath();
        
        // Add a subtle glow effect
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
    }

    update() {
        // Bounce off walls
        if (this.x + this.radius > canvas.width || this.x - this.radius < 0) {
            this.dx = -this.dx;
        }
        if (this.y + this.radius > canvas.height || this.y - this.radius < 0) {
            this.dy = -this.dy;
        }

        // Keep balls within bounds
        if (this.x + this.radius > canvas.width) {
            this.x = canvas.width - this.radius;
        }
        if (this.x - this.radius < 0) {
            this.x = this.radius;
        }
        if (this.y + this.radius > canvas.height) {
            this.y = canvas.height - this.radius;
        }
        if (this.y - this.radius < 0) {
            this.y = this.radius;
        }

        // Update position
        this.x += this.dx;
        this.y += this.dy;
    }

    reset() {
        this.x = Math.random() * (canvas.width - 2 * this.radius) + this.radius;
        this.y = Math.random() * (canvas.height - 2 * this.radius) + this.radius;
        this.dx = this.originalDx;
        this.dy = this.originalDy;
    }
}

// Create balls with specified colors
const balls = [
    new Ball(100, 100, 20, '#ff0000', 3, 2),    // Red
    new Ball(200, 150, 25, '#0000ff', -2, 4),   // Blue
    new Ball(300, 200, 22, '#00ff00', 4, -3),   // Green
    new Ball(400, 250, 28, '#ff8800', -3, -2),  // Orange
    new Ball(500, 300, 24, '#ffffff', 2, 3)     // White
];

// Animation loop
function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw and update all balls
    balls.forEach(ball => {
        ball.update();
        ball.draw();
    });
    
    // Check for ball collisions
    checkCollisions();
    
    if (isRunning) {
        animationId = requestAnimationFrame(animate);
    }
}

// Simple collision detection between balls
function checkCollisions() {
    for (let i = 0; i < balls.length; i++) {
        for (let j = i + 1; j < balls.length; j++) {
            const ball1 = balls[i];
            const ball2 = balls[j];
            
            const dx = ball2.x - ball1.x;
            const dy = ball2.y - ball1.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < ball1.radius + ball2.radius) {
                // Collision detected - reverse velocities
                const tempDx = ball1.dx;
                const tempDy = ball1.dy;
                
                ball1.dx = ball2.dx;
                ball1.dy = ball2.dy;
                
                ball2.dx = tempDx;
                ball2.dy = tempDy;
                
                // Move balls apart to prevent sticking
                const overlap = (ball1.radius + ball2.radius - distance) / 2;
                const moveX = (overlap * dx) / distance;
                const moveY = (overlap * dy) / distance;
                
                ball1.x -= moveX;
                ball1.y -= moveY;
                ball2.x += moveX;
                ball2.y += moveY;
            }
        }
    }
}

// Control functions
function startAnimation() {
    if (!isRunning) {
        isRunning = true;
        document.getElementById('startBtn').disabled = true;
        document.getElementById('stopBtn').disabled = false;
        animate();
    }
}

function stopAnimation() {
    if (isRunning) {
        isRunning = false;
        cancelAnimationFrame(animationId);
        document.getElementById('startBtn').disabled = false;
        document.getElementById('stopBtn').disabled = true;
    }
}

function resetAnimation() {
    stopAnimation();
    balls.forEach(ball => ball.reset());
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    balls.forEach(ball => ball.draw());
}

// Event listeners
document.getElementById('startBtn').addEventListener('click', startAnimation);
document.getElementById('stopBtn').addEventListener('click', stopAnimation);
document.getElementById('resetBtn').addEventListener('click', resetAnimation);

// Initialize the animation
resetAnimation();

// Add some interactivity - click to add a new ball
canvas.addEventListener('click', (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Random color from the specified palette
    const colors = ['#ff0000', '#0000ff', '#00ff00', '#ff8800', '#ffffff'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    // Random size and velocity
    const radius = Math.random() * 15 + 15;
    const dx = (Math.random() - 0.5) * 6;
    const dy = (Math.random() - 0.5) * 6;
    
    const newBall = new Ball(x, y, radius, randomColor, dx, dy);
    balls.push(newBall);
});

// Add keyboard controls
document.addEventListener('keydown', (event) => {
    switch(event.key) {
        case ' ':
            event.preventDefault();
            if (isRunning) {
                stopAnimation();
            } else {
                startAnimation();
            }
            break;
        case 'r':
        case 'R':
            resetAnimation();
            break;
    }
});

// Display instructions
console.log('Controls:');
console.log('Spacebar: Start/Stop animation');
console.log('R: Reset animation');
console.log('Click on canvas: Add new ball');
