// --- Game Variables ---
let ballX, ballY;        
let ballVX = 4, ballVY = 4;
let ballRadius = 20; // ⬅️ INCREASED: Made the ball radius larger
const BOUNCE_WEAKNESS = 0.95; 

let paddleX;             
let paddleW = 100;
let paddleH = 50;

let targetW = 60;      
let targetH = 30;      
let targetX, targetY;
let targetVX = 1.5;      

let score = 0;
let lives = 3;             
let gameSpeedMultiplier = 1.0;

// --- Gyroscope Variables ---
let permissionGranted = false;
let gyroGamma = 0;       
let gyroBeta = 0;        
let isBallInAir = false; 
const GYRO_SENSITIVITY = 0.15; // Influence strength

// =========================================================================

function setup() {
    createCanvas(windowWidth, windowHeight); 
    targetX = width / 2;
    targetY = height * 0.1; 
    
    resetGame();
    
    textAlign(CENTER, CENTER);
    textSize(32); 
    textFont('Arial', 32); 
    
    // --- Sensor Permission Request (iOS 13+ requirement) ---
    if (typeof(DeviceOrientationEvent) !== 'undefined' && typeof(DeviceOrientationEvent.requestPermission) === 'function') {
        let button = createButton('Allow Sensor Access');
        button.style('font-size', '24px'); 
        button.style('background-color', '#3D3D3D');
        button.style('color', 'white');
        button.style('border', 'none');
        button.style('padding', '10px 20px');
        button.position(windowWidth / 2 - button.width / 2, windowHeight / 2); 
        button.mousePressed(requestAccess);
    } else {
        permissionGranted = true;
    }
    
    window.addEventListener('deviceorientation', handleOrientation);
}

function requestAccess() {
    DeviceOrientationEvent.requestPermission()
        .then(response => {
            if (response == 'granted') {
                permissionGranted = true;
            }
            this.remove(); 
        })
        .catch(console.error);
}

function handleOrientation(event) {
    if (!permissionGranted) return;
    
    let influenceFactor = GYRO_SENSITIVITY / 90; 

    gyroGamma = event.gamma * influenceFactor;
    gyroBeta = event.beta * influenceFactor;
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    paddleX = width / 2;
}

// =========================================================================

function draw() {
    background(20, 20, 40); 
    
    if (permissionGranted) {
        moveTargetBasket(); 
        drawTargetBasket(); 
        movePaddle();
        moveBall();
        checkCollision();
        drawShapes();
        displayScore();
        drawGyroIndicator(); 
    } else {
        fill(255);
        text('Tap "Allow Sensor Access" to Start', width / 2, height / 2);
    }
}

// --- MOVEMENT AND LOGIC ---

function moveTargetBasket() {
    targetX += targetVX;
    if (targetX < targetW / 2 + 5 || targetX > width - targetW / 2 - 5) {
        targetVX *= -1;
    }
}

function movePaddle() {
    paddleX = constrain(mouseX, paddleW / 2, width - paddleW / 2);
}

function moveBall() {
    ballX += ballVX * gameSpeedMultiplier;
    ballY += ballVY * gameSpeedMultiplier;

    if (isBallInAir) {
        ballVX += gyroGamma;
        ballVY += gyroBeta;
        
        let maxSpeed = 10 * gameSpeedMultiplier;
        ballVX = constrain(ballVX, -maxSpeed, maxSpeed); 
        ballVY = constrain(ballVY, -maxSpeed, maxSpeed);
    }

    if (ballX < ballRadius || ballX > width - ballRadius) {
        ballVX *= -1;
    }

    if (ballY < ballRadius) {
        ballVY *= -1;
    } 
    
    else if (ballY > height) {
        lives -= 1; 
        
        if (lives <= 0) {
            gameOver(); 
        } else {
            resetBall(); 
        }
    }
}

function checkCollision() {
    let paddleTopY = height - paddleH; 
    
    // Adjusted collision check for larger ballRadius
    if (ballY + ballRadius > paddleTopY && ballY + ballRadius < paddleTopY + paddleH && 
        ballX > paddleX - paddleW / 2 - ballRadius / 2 && ballX < paddleX + paddleW / 2 + ballRadius / 2) { // ⬅️ Adjusted paddle collision
        
        ballVY *= -BOUNCE_WEAKNESS; 
        isBallInAir = true; 

        gameSpeedMultiplier += 0.05;
        score += 10;
    }

    // Adjusted collision check for larger ballRadius
    if (ballX > targetX - targetW / 2 - ballRadius / 2 && ballX < targetX + targetW / 2 + ballRadius / 2 && // ⬅️ Adjusted target collision
        ballY - ballRadius < targetY + targetH / 2 && ballY - ballRadius > targetY - targetH / 2) {
        
        score += 100; 
        ballVY *= -1; 
        isBallInAir = true; 
    }
}

// --- DRAWING AND GAME STATE ---

function drawShapes() {
    noStroke();
    
    // Draw Circle (Ball) - Glowing Green
    drawingContext.shadowBlur = 10;
    drawingContext.shadowColor = color(0, 255, 0);
    fill(0, 255, 0); 
    ellipse(ballX, ballY, ballRadius * 2);
    drawingContext.shadowBlur = 0;

    // Draw Triangle (Paddle) - Red with shadow
    drawingContext.shadowBlur = 15;
    drawingContext.shadowColor = color(255, 0, 0);
    fill(255, 50, 50); 
    triangle(
        paddleX - paddleW / 2, height, 
        paddleX + paddleW / 2, height, 
        paddleX, height - paddleH 
    );
    drawingContext.shadowBlur = 0; 
}

function drawTargetBasket() {
    fill(0, 150, 255); 
    stroke(255); 
    strokeWeight(3); 
    rectMode(CENTER);
    rect(targetX, targetY, targetW, targetH);
    noStroke(); 
}

function displayScore() {
    fill(200); 
    text(`Score: ${score}`, width * 0.15, 40); 
    text(`Lives: ${lives}`, width * 0.85, 40); 
}

function drawGyroIndicator() {
    let gyroMagnitude = abs(gyroGamma) + abs(gyroBeta);
    
    let indicatorColor = map(gyroMagnitude, 0, GYRO_SENSITIVITY * 2, 50, 255);
    
    let indicatorX = width / 2;
    let indicatorY = height - 100;

    fill(100);
    textSize(18); 
    text("GYRO INPUT", indicatorX, indicatorY - 35);
    
    noStroke();
    fill(255, indicatorColor, 0); 
    
    let indicatorSize = 10 + map(gyroMagnitude, 0, GYRO_SENSITIVITY * 2, 0, 15);
    
    if (isBallInAir) {
         ellipse(indicatorX, indicatorY, indicatorSize, indicatorSize);
    } else {
        fill(50, 50, 150);
        ellipse(indicatorX, indicatorY, 10, 10);
    }
}

function gameOver() {
    noLoop(); 
    fill(255, 50, 50);
    textSize(64); 
    text("GAME OVER", width / 2, height / 2);
    textSize(36); 
    text(`Final Score: ${score}`, width / 2, height / 2 + 80); 
    text("Click to Restart", width / 2, height / 2 + 130);
}

function resetBall() {
    ballX = width / 2;
    ballY = height / 2;
    gameSpeedMultiplier = 1.0; 
    ballVX = random([-4, 4]); 
    ballVY = 4;
    isBallInAir = false; 
}

function resetGame() {
    score = 0;
    lives = 3;
    paddleX = width / 2;
    resetBall();
}

function mouseClicked() {
    if (!isLooping()) {
        resetGame();
        loop();
    }
}
