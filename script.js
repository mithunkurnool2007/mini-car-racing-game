const scoreDisplay = document.getElementById('score');
const startScreen = document.querySelector('.start-screen');
const gameArea = document.querySelector('.game-area');
const gameOverScreen = document.querySelector('.game-over');
const finalScoreDisplay = document.getElementById('final-score');

let keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
let player = { speed: 6, score: 0, start: false };

function start() {
    startScreen.classList.add('hide');
    gameOverScreen.classList.add('hide');
    gameArea.innerHTML = '';

    player.start = true;
    player.score = 0;
    window.requestAnimationFrame(gamePlay);

    // Add road lines
    for (let i = 0; i < 6; i++) {
        let roadLine = document.createElement('div');
        roadLine.setAttribute('class', 'line');
        roadLine.y = (i * 150);
        roadLine.style.top = roadLine.y + 'px';
        gameArea.appendChild(roadLine);
    }

    // Add player car
    let car = document.createElement('div');
    car.setAttribute('class', 'car player');

    let hlLeft = document.createElement('div');
    hlLeft.className = 'headlight left';
    let hlRight = document.createElement('div');
    hlRight.className = 'headlight right';

    let roof = document.createElement('div');
    roof.className = 'car-roof';

    car.appendChild(hlLeft);
    car.appendChild(hlRight);
    car.appendChild(roof);

    gameArea.appendChild(car);

    // Wait slightly to ensure it renders before getting offset values
    player.x = car.offsetLeft;
    player.y = car.offsetTop;

    // Add enemy cars
    for (let i = 0; i < 3; i++) {
        let enemyCar = document.createElement('div');
        enemyCar.setAttribute('class', 'car enemy');
        enemyCar.y = ((i + 1) * 350) * -1;
        enemyCar.style.top = enemyCar.y + 'px';
        // game container width is 450, enemy width is 56. Random left between 0 and 394
        enemyCar.style.left = Math.floor(Math.random() * 394) + 'px';
        enemyCar.style.background = randomColorGradient();

        let enemyRoof = document.createElement('div');
        enemyRoof.className = 'car-roof';
        enemyCar.appendChild(enemyRoof);

        gameArea.appendChild(enemyCar);
    }
}

function randomColorGradient() {
    let colors = [
        ['#ef4444', '#991b1b'], // Red
        ['#10b981', '#065f46'], // Green
        ['#3b82f6', '#1e3a8a'], // Blue
        ['#eab308', '#854d0e'], // Yellow
        ['#d946ef', '#701a75'], // Fuchsia
        ['#06b6d4', '#164e63'], // Cyan
        ['#f97316', '#9a3412']  // Orange
    ];
    let pick = colors[Math.floor(Math.random() * colors.length)];
    return `linear-gradient(to bottom, ${pick[0]}, ${pick[1]})`;
}

function onCollide(a, b) {
    let aRect = a.getBoundingClientRect();
    let bRect = b.getBoundingClientRect();

    // 5px margin allows for slightly closer calls (better gameplay feel)
    let margin = 5;

    return !(
        (aRect.top + margin > bRect.bottom - margin) ||
        (aRect.bottom - margin < bRect.top + margin) ||
        (aRect.right - margin < bRect.left + margin) ||
        (aRect.left + margin > bRect.right - margin)
    );
}

function moveLines() {
    let lines = document.querySelectorAll('.line');
    lines.forEach(function (item) {
        if (item.y >= 900) {
            item.y -= 900;
        }
        item.y += player.speed;
        item.style.top = item.y + 'px';
    });
}

function endGame() {
    player.start = false;
    gameOverScreen.classList.remove('hide');
    finalScoreDisplay.innerText = player.score;
}

function moveEnemy(car) {
    let enemies = document.querySelectorAll('.enemy');
    enemies.forEach(function (item) {
        if (onCollide(car, item)) {
            endGame();
        }

        if (item.y >= 1000) {
            item.y = -300;
            item.style.left = Math.floor(Math.random() * 394) + 'px';
            item.style.background = randomColorGradient();
        }
        // Enemy moves slightly slower than the road lines for relative pass speed
        item.y += player.speed - 2;
        item.style.top = item.y + 'px';
    });
}

function gamePlay() {
    let car = document.querySelector('.player');
    let road = gameArea.getBoundingClientRect();

    if (player.start) {
        moveLines();
        moveEnemy(car);

        if (keys.ArrowUp && player.y > (road.top + 70)) { player.y -= player.speed; }
        if (keys.ArrowDown && player.y < (road.bottom - 120)) { player.y += player.speed; }
        if (keys.ArrowLeft && player.x > 0) { player.x -= player.speed; }
        if (keys.ArrowRight && player.x < (road.width - 56)) { player.x += player.speed; }

        car.style.top = player.y + 'px';
        car.style.left = player.x + 'px';

        window.requestAnimationFrame(gamePlay);
        player.score++;

        // Increase speed progressively
        if (player.score % 500 === 0 && player.speed < 16) {
            player.speed += 1;
        }

        scoreDisplay.innerText = player.score;
    }
}

document.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        e.preventDefault();
        keys[e.key] = true;
    }
});

document.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key)) {
        e.preventDefault();
        keys[e.key] = false;
    }
});

startScreen.addEventListener('click', start);
gameOverScreen.addEventListener('click', start);
