function hideAllPages() {
    const cover = document.getElementById('coverPage');
    if (cover) cover.style.display = 'none';

    const main = document.getElementById('mainPage');
    if (main) {
        main.classList.remove('active');
        main.style.display = 'none';
    }

    const custom = document.getElementById('customPage');
    if (custom) {
        custom.classList.remove('active');
        custom.style.display = 'none';
    }

    const game = document.getElementById('gamePage');
    if (game) {
        game.classList.remove('active');
        game.style.display = 'none';
    }
}

function showMainPage() {
    hideAllPages();
    const main = document.getElementById('mainPage');
    if (main) {
        main.style.display = 'block';
        main.classList.add('active');
    }
    window.scrollTo(0, 0);
}

function showProjectsPage() {
    hideAllPages();
    const custom = document.getElementById('customPage');
    if (custom) {
        custom.style.display = 'block';
        custom.classList.add('active');
    }
    window.scrollTo(0, 0);
}

function showGamePage() {
    hideAllPages();
    const game = document.getElementById('gamePage');
    if (game) {
        game.style.display = 'block';
        game.classList.add('active');
    }
    window.scrollTo(0, 0);
}

function backToCoverPage() {
    hideAllPages();
    const cover = document.getElementById('coverPage');
    if (cover) {
        cover.style.display = 'flex';
    }
    window.scrollTo(0, 0);
}

/* ===== GOLD RIM BASKETBALL SHOOTOUT ENGINE ===== */
const canvas = document.getElementById('basketballCanvas');
const ctx = canvas ? canvas.getContext('2d') : null;

if (canvas && ctx) {
    let score = 0;
    let highScore = localStorage.getItem('gregorioBballHigh') || 0;
    const scoreEl = document.getElementById('bballScore');
    const highEl = document.getElementById('bballHigh');
    if (highEl) highEl.innerText = highScore;

    const gravity = 0.45;
    let isDragging = false;
    let dragStart = { x: 0, y: 0 };
    let dragCurrent = { x: 0, y: 0 };
    let message = "";
    let messageTimer = 0;

    const ball = {
        x: 180,
        y: 310,
        radius: 18,
        vx: 0,
        vy: 0,
        isShot: false,
        scoredThisShot: false
    };

    const hoop = {
        x: 630,
        y: 180,
        rimWidth: 75,
        rimThickness: 6,
        boardX: 705,
        boardY: 105,
        boardHeight: 110,
        dir: 1,
        speed: 0
    };

    function resetBall() {
        ball.x = 160 + Math.random() * 60;
        ball.y = 300 + Math.random() * 30;
        ball.vx = 0;
        ball.vy = 0;
        ball.isShot = false;
        ball.scoredThisShot = false;
    }

    window.resetBasketballGame = function () {
        score = 0;
        hoop.speed = 0;
        hoop.x = 630;
        hoop.boardX = 705;
        if (scoreEl) scoreEl.innerText = score;
        message = "GAME RESET!";
        messageTimer = 60;
        resetBall();
    };

    function getMousePos(e) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        return {
            x: (clientX - rect.left) * scaleX,
            y: (clientY - rect.top) * scaleY
        };
    }

    function startDrag(e) {
        if (ball.isShot) return;
        const pos = getMousePos(e);
        const dist = Math.hypot(pos.x - ball.x, pos.y - ball.y);
        if (dist <= ball.radius * 2.5) {
            isDragging = true;
            dragStart = { x: ball.x, y: ball.y };
            dragCurrent = pos;
        }
    }

    function moveDrag(e) {
        if (!isDragging) return;
        dragCurrent = getMousePos(e);
    }

    function endDrag() {
        if (!isDragging) return;
        isDragging = false;

        const dx = dragStart.x - dragCurrent.x;
        const dy = dragStart.y - dragCurrent.y;

        if (Math.hypot(dx, dy) > 15) {
            ball.vx = Math.max(-22, Math.min(22, dx * 0.14));
            ball.vy = Math.max(-24, Math.min(24, dy * 0.14));
            ball.isShot = true;
        }
    }

    canvas.addEventListener('mousedown', startDrag);
    canvas.addEventListener('mousemove', moveDrag);
    window.addEventListener('mouseup', endDrag);

    canvas.addEventListener('touchstart', startDrag, { passive: true });
    canvas.addEventListener('touchmove', moveDrag, { passive: true });
    window.addEventListener('touchend', endDrag);

    function update() {
        if (score >= 3) {
            hoop.speed = Math.min(2.8, 1.2 + (score - 3) * 0.25);
            hoop.x += hoop.dir * hoop.speed;
            hoop.boardX = hoop.x + hoop.rimWidth;
            if (hoop.x < 480 || hoop.boardX > 760) {
                hoop.dir *= -1;
            }
        }

        if (ball.isShot) {
            const prevY = ball.y;
            ball.vy += gravity;
            ball.x += ball.vx;
            ball.y += ball.vy;

            if (
                ball.x + ball.radius > hoop.boardX &&
                ball.x - ball.radius < hoop.boardX + 10 &&
                ball.y + ball.radius > hoop.boardY &&
                ball.y - ball.radius < hoop.boardY + hoop.boardHeight
            ) {
                ball.x = hoop.boardX - ball.radius;
                ball.vx *= -0.65;
            }

            const frontRimDist = Math.hypot(ball.x - hoop.x, ball.y - hoop.y);
            if (frontRimDist < ball.radius + 5) {
                const angle = Math.atan2(ball.y - hoop.y, ball.x - hoop.x);
                ball.vx = Math.cos(angle) * 6;
                ball.vy = Math.sin(angle) * 6;
            }

            if (
                !ball.scoredThisShot &&
                prevY <= hoop.y &&
                ball.y > hoop.y &&
                ball.x > hoop.x + 6 &&
                ball.x < hoop.x + hoop.rimWidth - 6
            ) {
                ball.scoredThisShot = true;
                score++;
                if (scoreEl) scoreEl.innerText = score;
                if (score > highScore) {
                    highScore = score;
                    localStorage.setItem('gregorioBballHigh', highScore);
                    if (highEl) highEl.innerText = highScore;
                }
                message = score === 3 ? "MOVING HOOP UNLOCKED!" : "SWISH! +1";
                messageTimer = 70;
            }

            if (ball.y > canvas.height + 40 || ball.x > canvas.width + 40 || ball.x < -40) {
                if (!ball.scoredThisShot) {
                    message = "MISSED!";
                    messageTimer = 45;
                }
                resetBall();
            }
        }

        if (messageTimer > 0) messageTimer--;
    }

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.strokeStyle = "#2a3343";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 385);
        ctx.lineTo(canvas.width, 385);
        ctx.stroke();

        ctx.fillStyle = "#1a2330";
        ctx.fillRect(hoop.boardX + 4, hoop.boardY + 40, 12, 385 - (hoop.boardY + 40));

        ctx.fillStyle = "#121821";
        ctx.strokeStyle = "#fff4b3";
        ctx.lineWidth = 3;
        ctx.fillRect(hoop.boardX, hoop.boardY, 10, hoop.boardHeight);
        ctx.strokeRect(hoop.boardX, hoop.boardY, 10, hoop.boardHeight);

        ctx.strokeStyle = "rgba(255, 244, 179, 0.45)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hoop.x + 5, hoop.y);
        ctx.lineTo(hoop.x + 18, hoop.y + 45);
        ctx.lineTo(hoop.x + hoop.rimWidth - 18, hoop.y + 45);
        ctx.lineTo(hoop.x + hoop.rimWidth - 5, hoop.y);
        ctx.stroke();

        ctx.strokeStyle = "#fff4b3";
        ctx.lineWidth = hoop.rimThickness;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(hoop.x, hoop.y);
        ctx.lineTo(hoop.x + hoop.rimWidth, hoop.y);
        ctx.stroke();

        if (isDragging) {
            const dx = dragStart.x - dragCurrent.x;
            const dy = dragStart.y - dragCurrent.y;
            const simVx = Math.max(-22, Math.min(22, dx * 0.14));
            const simVy = Math.max(-24, Math.min(24, dy * 0.14));

            ctx.fillStyle = "#fff4b3";
            for (let t = 2; t <= 26; t += 3) {
                const px = ball.x + simVx * t;
                const py = ball.y + simVy * t + 0.5 * gravity * t * t;
                ctx.beginPath();
                ctx.arc(px, py, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.beginPath();
        ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#e67e22";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#fff4b3";
        ctx.stroke();

        ctx.strokeStyle = "#121821";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(ball.x - ball.radius, ball.y);
        ctx.lineTo(ball.x + ball.radius, ball.y);
        ctx.moveTo(ball.x, ball.y - ball.radius);
        ctx.lineTo(ball.x, ball.y + ball.radius);
        ctx.stroke();

        if (messageTimer > 0) {
            ctx.font = "bold 24px 'Times New Roman', serif";
            ctx.fillStyle = "#fff4b3";
            ctx.textAlign = "center";
            ctx.fillText(message, canvas.width / 2, 70);
        }
    }

    function gameLoop() {
        update();
        draw();
        requestAnimationFrame(gameLoop);
    }

    gameLoop();
}