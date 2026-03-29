const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const startButton = document.getElementById('startButton');

const gridSize = 20;
let snake;
let food = {};
let dx;
let dy;
let score;
let changingDirection = false;
let gameInterval;
let gameSpeed = 100; // 游戏速度，毫秒

function resetGame() {
    snake = [
        { x: 10 * gridSize, y: 10 * gridSize }
    ];
    dx = gridSize;
    dy = 0;
    score = 0;
    scoreDisplay.textContent = score;
    changingDirection = false;
    generateFood();
    draw(); // 首次绘制游戏界面
}

// 生成食物
function generateFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / gridSize)) * gridSize,
        y: Math.floor(Math.random() * (canvas.height / gridSize)) * gridSize
    };

    // 确保食物不生成在蛇身上
    snake.forEach(segment => {
        if (segment.x === food.x && segment.y === food.y) {
            generateFood();
        }
    });
}

// 绘制蛇段
function drawSnakeSegment(segment) {
    ctx.fillStyle = 'green';
    ctx.strokeStyle = 'darkgreen';
    ctx.fillRect(segment.x, segment.y, gridSize, gridSize);
    ctx.strokeRect(segment.x, segment.y, gridSize, gridSize);
}

// 绘制食物
function drawFood() {
    ctx.fillStyle = 'red';
    ctx.strokeStyle = 'darkred';
    ctx.fillRect(food.x, food.y, gridSize, gridSize);
    ctx.strokeRect(food.x, food.y, gridSize, gridSize);
}

// 绘制游戏所有元素
function draw() {
    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawFood();
    snake.forEach(drawSnakeSegment);
}

// 更新蛇的位置
function advanceSnake() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    snake.unshift(head); // 添加新头部

    // 检查是否吃到食物
    const didEatFood = head.x === food.x && head.y === food.y;
    if (didEatFood) {
        score += 10;
        scoreDisplay.textContent = score;
        generateFood(); // 重新生成食物
        // 增加游戏难度 (可选)
        // clearInterval(gameInterval);
        // gameSpeed = Math.max(50, gameSpeed - 5); // 最快50ms
        // gameInterval = setInterval(gameTick, gameSpeed);
    } else {
        snake.pop(); // 移除尾巴
    }
}

// 检查游戏是否结束
function checkCollision() {
    // 检查是否撞到自己
    for (let i = 4; i < snake.length; i++) {
        if (snake[i].x === snake[0].x && snake[i].y === snake[0].y) return true;
    }

    // 检查是否撞到墙壁
    const hitLeftWall = snake[0].x < 0;
    const hitRightWall = snake[0].x >= canvas.width;
    const hitTopWall = snake[0].y < 0;
    const hitBottomWall = snake[0].y >= canvas.height;

    return hitLeftWall || hitRightWall || hitTopWall || hitBottomWall;
}

// 游戏主循环
function gameTick() {
    changingDirection = false;
    if (checkCollision()) {
        clearInterval(gameInterval);
        alert(`游戏结束！得分：${score}`);
        startButton.disabled = false; // 游戏结束时启用开始按钮
        return;
    }

    advanceSnake();
    draw();
}

// 处理键盘事件
function changeDirection(event) {
    const LEFT_KEY = 37;
    const RIGHT_KEY = 39;
    const UP_KEY = 38;
    const DOWN_KEY = 40;

    if (changingDirection) return;
    changingDirection = true;

    const keyPressed = event.keyCode;
    const goingUp = dy === -gridSize;
    const goingDown = dy === gridSize;
    const goingRight = dx === gridSize;
    const goingLeft = dx === -gridSize;

    if (keyPressed === LEFT_KEY && !goingRight) {
        dx = -gridSize;
        dy = 0;
    }
    if (keyPressed === UP_KEY && !goingDown) {
        dx = 0;
        dy = -gridSize;
    }
    if (keyPressed === RIGHT_KEY && !goingLeft) {
        dx = gridSize;
        dy = 0;
    }
    if (keyPressed === DOWN_KEY && !goingUp) {
        dx = 0;
        dy = gridSize;
    }
}

// 启动游戏
function startGame() {
    // 游戏开始时移除键盘监听器以避免重复添加
    document.removeEventListener('keydown', changeDirection);
    document.addEventListener('keydown', changeDirection);
    gameInterval = setInterval(gameTick, gameSpeed);
}

// 初始设置，等待开始按钮点击
resetGame();

startButton.addEventListener('click', () => {
    if (gameInterval) {
        clearInterval(gameInterval); // 确保没有旧的游戏循环在运行
    }
    resetGame();
    startGame();
    startButton.disabled = true; // 游戏开始时禁用开始按钮
});