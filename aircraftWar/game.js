
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 设置画布尺寸
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

// 玩家飞机
const player = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    width: 50,
    height: 50,
    speed: 5,
    color: 'blue' // 暂时用颜色代替图片
};

// 敌机
const enemies = [];
const enemyWidth = 40;
const enemyHeight = 40;
const enemySpeed = 2;
const enemySpawnRate = 100; // 每 100 帧生成一个敌机
let enemyFrameCount = 0;

// 子弹
const bullets = [];
const bulletWidth = 5;
const bulletHeight = 15;
const bulletSpeed = 7;

// 游戏状态
let score = 0;
let lives = 3; // 新增：玩家生命值
let gameOver = false;

// 绘制玩家飞机
function drawPlayer() {
    ctx.fillStyle = player.color;
    // 绘制时考虑中心点
    ctx.fillRect(player.x - player.width / 2, player.y - player.height / 2, player.width, player.height);
}

// 绘制敌机
function drawEnemies() {
    ctx.fillStyle = 'red'; // 敌机颜色
    enemies.forEach(enemy => {
        // 绘制时考虑中心点
        ctx.fillRect(enemy.x - enemy.width / 2, enemy.y - enemy.height / 2, enemy.width, enemy.height);
    });
}

// 绘制子弹
function drawBullets() {
    ctx.fillStyle = 'yellow'; // 子弹颜色
    bullets.forEach(bullet => {
        // 绘制时考虑中心点
        ctx.fillRect(bullet.x - bullet.width / 2, bullet.y - bullet.height / 2, bullet.width, bullet.height);
    });
}

// 绘制分数和生命值
function drawGameInfo() {
    ctx.fillStyle = 'white';
    ctx.font = '20px Arial';

    // 绘制分数
    const scoreText = 'Score: ' + score;
    ctx.textAlign = 'right'; // 右对齐
    ctx.fillText(scoreText, canvas.width - 10, 30); // 距离右边缘 10px，顶部 30px

    // 绘制生命值
    const livesText = 'Lives: ' + lives;
    ctx.fillText(livesText, canvas.width - 10, 60); // 距离右边缘 10px，顶部 60px (在分数下方)
}

// 碰撞检测：子弹和敌机
function checkBulletEnemyCollision() {
    for (let i = bullets.length - 1; i >= 0; i--) {
        for (let j = enemies.length - 1; j >= 0; j--) {
            const bullet = bullets[i];
            const enemy = enemies[j];

            // 简单的矩形碰撞检测
            if (bullet.x - bullet.width / 2 < enemy.x + enemy.width / 2 &&
                bullet.x + bullet.width / 2 > enemy.x - enemy.width / 2 &&
                bullet.y - bullet.height / 2 < enemy.y + enemy.height / 2 &&
                bullet.y + bullet.height / 2 > enemy.y - enemy.height / 2) {

                // 击中，移除子弹和敌机
                bullets.splice(i, 1);
                enemies.splice(j, 1);
                score += 10; // 增加分数
                // 只要子弹击中一个敌机就跳出内层循环，避免一颗子弹击中多个敌机
                // 并且也从外层循环中移除该子弹
                break;
            }
        }
    }
}

// 碰撞检测：玩家和敌机
function checkPlayerEnemyCollision() {
    for (let i = enemies.length - 1; i >= 0; i--) {
        const enemy = enemies[i];

        if (player.x - player.width / 2 < enemy.x + enemy.width / 2 &&
            player.x + player.width / 2 > enemy.x - enemy.width / 2 &&
            player.y - player.height / 2 < enemy.y + enemy.height / 2 &&
            player.y + player.height / 2 > enemy.y - enemy.height / 2) {

            // 碰撞发生，移除敌机
            enemies.splice(i, 1);
            lives--; // 玩家生命值减少
            if (lives <= 0) {
                gameOver = true; // 生命值耗尽，游戏结束
            }
            return; // 碰撞后退出函数，避免重复扣血或影响其他敌机检测
        }
    }
}

// 玩家移动控制
let leftPressed = false;
let rightPressed = false;

document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
        leftPressed = true;
    } else if (e.key === 'ArrowRight') {
        rightPressed = true;
    } else if (e.key === ' ') { // 按空格键发射子弹
        // 只有在游戏未结束时才能发射子弹
        if (!gameOver) {
             fireBullet();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft') {
        leftPressed = false;
    } else if (e.key === 'ArrowRight') {
        rightPressed = false;
    }
});

// 发射子弹
function fireBullet() {
    const bullet = {
        x: player.x,
        y: player.y - player.height / 2,
        width: bulletWidth,
        height: bulletHeight,
        speed: bulletSpeed
    };
    bullets.push(bullet);
}

// 生成敌机
function spawnEnemy() {
    const enemy = {
        x: Math.random() * (canvas.width - enemyWidth) + enemyWidth / 2, // 随机 x 坐标
        y: -enemyHeight / 2, // 从屏幕顶部出现
        width: enemyWidth,
        height: enemyHeight,
        speed: enemySpeed
    };
    enemies.push(enemy);
}

// 游戏主循环
function gameLoop() {
    // 清除画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!gameOver) {
        // 更新玩家位置
        if (leftPressed && player.x - player.width / 2 > 0) {
            player.x -= player.speed;
        } else if (rightPressed && player.x + player.width / 2 < canvas.width) {
            player.x += player.speed;
        }

        // 生成敌机
        enemyFrameCount++;
        if (enemyFrameCount % enemySpawnRate === 0) {
            spawnEnemy();
        }

        // 更新敌机位置并移除屏幕外的敌机
        for (let i = enemies.length - 1; i >= 0; i--) {
            enemies[i].y += enemies[i].speed;
            if (enemies[i].y - enemies[i].height / 2 > canvas.height) {
                enemies.splice(i, 1); // 移除屏幕外的敌机
                // 敌机逃脱也扣生命值？暂时不扣
            }
        }

        // 更新子弹位置并移除屏幕外的子弹
        for (let i = bullets.length - 1; i >= 0; i--) {
            bullets[i].y -= bullets[i].speed;
            if (bullets[i].y + bullets[i].height / 2 < 0) {
                bullets.splice(i, 1); // 移除屏幕外的子弹
            }
        }

        // 碰撞检测
        checkBulletEnemyCollision();
        checkPlayerEnemyCollision();

        // 绘制所有元素
        drawPlayer();
        drawEnemies();
        drawBullets();
        drawGameInfo(); // 调用新的绘制游戏信息函数
    } else {
        // 游戏结束画面
        ctx.fillStyle = 'white';
        ctx.font = '50px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Game Over', canvas.width / 2, canvas.height / 2 - 30);
        ctx.font = '30px Arial';
        ctx.fillText('Score: ' + score, canvas.width / 2, canvas.height / 2 + 20);
        ctx.font = '20px Arial';
        ctx.fillText('Press Enter to Restart', canvas.width / 2, canvas.height / 2 + 60);
    }

    // 请求下一帧
    requestAnimationFrame(gameLoop);
}

// 游戏结束后的处理
document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && gameOver) {
        resetGame();
    }
});

// 重置游戏
function resetGame() {
    // 清空所有数组
    enemies.length = 0;
    bullets.length = 0;

    // 重置玩家位置
    player.x = canvas.width / 2;
    player.y = canvas.height - 50;

    // 重置分数、生命值和游戏状态
    score = 0;
    lives = 3; // 重置生命值
    gameOver = false;
    enemyFrameCount = 0; // 重置敌机生成计数器

    // 重新开始游戏循环
    // gameLoop(); // 不需要再次调用，requestAnimationFrame 会自动在下一帧开始
}

// 开始游戏
// 初始化游戏循环
gameLoop();
