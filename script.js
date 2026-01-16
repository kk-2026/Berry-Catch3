// Berry Catch Game - Enhanced Version
// Game constants
const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;
const PLAYER_SPEED = 8;
const BERRY_BASE_SPEED = 3;
const PINECONE_BASE_SPEED = 4;
const ITEM_SIZE = 30;
const FAIRY_SIZE = 45; // Larger size for fairy
const MAX_ITEMS = 100;
const COMBO_THRESHOLD = 3;
const COMBO_DURATION = 5000;
const DIZZY_THRESHOLD = 2;
const DIZZY_DURATION = 1500;
const GOLDEN_BERRY_CHANCE = 0.05;
// Removed ENERGY_REQUIRED - replaced by MAGIC_REQUIREMENT
const SLOW_TIME_DURATION = 5000;
const SHIELD_DURATION = 5000;
const BERRIES_PER_LEVEL = 10;

// Game state
let gameState = {
    isPlaying: false,
    isPaused: false,
    score: 0,
    life: 9,
    level: 1,
    comboCount: 0,
    comboActive: false,
    comboTimer: 0,
    dizzyActive: false,
    dizzyTimer: 0,
    magicPower: 0,
    shieldActive: false,
    shieldTimer: 0,
    slowTimeActive: false,
    slowTimeTimer: 0,
    lastPineconeHit: 0,
    berryRainActive: false,
    berryRainTimer: 0,
    debug: false,
    fps: 0,
    lastFpsUpdate: 0,
    frameCount: 0
};

// Magic system constants
const MAGIC_REQUIREMENT = 50;

// Magic spells
const MAGIC_SPELLS = [
    {
        name: '流星火雨',
        effect: '从天空落下火雨，清除所有松果并使浆果暂时固定',
        duration: 3000,
        color: '#ff6b6b'
    },
    {
        name: '时间冻结',
        effect: '所有物品停止移动5秒，可轻松收集浆果',
        duration: 5000,
        color: '#4ecdc4'
    },
    {
        name: '浆果风暴',
        effect: '屏幕上突然出现大量金色浆果',
        duration: 4000,
        color: '#ffd93d'
    }
];

// Magic effects state
let magicEffects = {
    freezeActive: false,
    freezeTimer: 0,
    berryStormActive: false,
    berryStormTimer: 0
};

// Game objects
let items = [];
let particles = [];
let fairies = [];
let preRenderedItems = {};

// Asset cache
let assets = {
    images: {},
    sounds: {}
};

// Canvas and context
let canvas, ctx;

// Off-screen canvas for pre-rendering
let offscreenCanvas, offscreenCtx;
let backgroundCanvas, backgroundCtx;

// Input handling
let keys = {};
let touchLeft = false;
let touchRight = false;
let touchUp = false;
let touchDown = false;

// DOM elements
let gameElements = {};

// Magic spell cooldowns
let spellCooldowns = {
    fireRain: 0,
    freeze: 0,
    berryStorm: 0
};

// Initialize the game when page loads
window.onload = function() {
    init();
};

function init() {
    // Get DOM elements
    gameElements.loadingScreen = document.getElementById('loadingScreen');
    gameElements.startScreen = document.getElementById('startScreen');
    gameElements.tutorialScreen = document.getElementById('tutorialScreen');
    gameElements.gameScreen = document.getElementById('gameScreen');
    gameElements.gameOverScreen = document.getElementById('gameOverScreen');
    gameElements.pauseScreen = document.getElementById('pauseScreen');
    gameElements.scoreDisplay = document.getElementById('score');
    gameElements.lifeDisplay = document.getElementById('life');
    gameElements.levelDisplay = document.getElementById('level');
    gameElements.comboCount = document.getElementById('comboCount');
    gameElements.comboDisplay = document.getElementById('comboDisplay');
    gameElements.powerupDisplay = document.getElementById('powerupDisplay');
    gameElements.dizzyDisplay = document.getElementById('dizzyDisplay');
    gameElements.energyBar = document.getElementById('energyBar');
    gameElements.startButton = document.getElementById('startButton');
    gameElements.tutorialButton = document.getElementById('tutorialButton');
    gameElements.startFromTutorial = document.getElementById('startFromTutorial');
    gameElements.restartButton = document.getElementById('restartButton');
    gameElements.resumeButton = document.getElementById('resumeButton');
    gameElements.pauseRestartButton = document.getElementById('pauseRestartButton');
    gameElements.loadingBar = document.getElementById('loadingBar');
    gameElements.loadingText = document.getElementById('loadingText');
    gameElements.finalScore = document.getElementById('finalScore');
    gameElements.finalLevel = document.getElementById('finalLevel');
    gameElements.finalBerries = document.getElementById('finalBerries');
    gameElements.finalPinecones = document.getElementById('finalPinecones');
    gameElements.gameOverTitle = document.getElementById('gameOverTitle');
    gameElements.touchControls = document.getElementById('touchControls');
    gameElements.leftButton = document.getElementById('leftButton');
    gameElements.rightButton = document.getElementById('rightButton');
    gameElements.upButton = document.getElementById('upButton');
    gameElements.downButton = document.getElementById('downButton');
    
    // Setup main canvas
    canvas = document.getElementById('gameCanvas');
    ctx = canvas.getContext('2d');
    
    // Setup off-screen canvases for pre-rendering
    offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = CANVAS_WIDTH;
    offscreenCanvas.height = CANVAS_HEIGHT;
    offscreenCtx = offscreenCanvas.getContext('2d');
    
    // Setup background canvas
    backgroundCanvas = document.createElement('canvas');
    backgroundCanvas.width = CANVAS_WIDTH;
    backgroundCanvas.height = CANVAS_HEIGHT;
    backgroundCtx = backgroundCanvas.getContext('2d');
    
    // Check for mobile devices
    checkMobile();
    
    // Add event listeners
    gameElements.startButton.addEventListener('click', startGame);
    gameElements.tutorialButton.addEventListener('click', showTutorial);
    gameElements.startFromTutorial.addEventListener('click', startGame);
    gameElements.restartButton.addEventListener('click', restartGame);
    gameElements.resumeButton.addEventListener('click', resumeGame);
    gameElements.pauseRestartButton.addEventListener('click', restartGame);
    
    // Keyboard controls
    document.addEventListener('keydown', keyDown);
    document.addEventListener('keyup', keyUp);
    
    // Touch controls
    gameElements.leftButton.addEventListener('touchstart', () => { touchLeft = true; });
    gameElements.leftButton.addEventListener('touchend', () => { touchLeft = false; });
    gameElements.leftButton.addEventListener('mousedown', () => { touchLeft = true; });
    gameElements.leftButton.addEventListener('mouseup', () => { touchLeft = false; });
    gameElements.rightButton.addEventListener('touchstart', () => { touchRight = true; });
    gameElements.rightButton.addEventListener('touchend', () => { touchRight = false; });
    gameElements.rightButton.addEventListener('mousedown', () => { touchRight = true; });
    gameElements.rightButton.addEventListener('mouseup', () => { touchRight = false; });
    gameElements.upButton.addEventListener('touchstart', () => { touchUp = true; });
    gameElements.upButton.addEventListener('touchend', () => { touchUp = false; });
    gameElements.upButton.addEventListener('mousedown', () => { touchUp = true; });
    gameElements.upButton.addEventListener('mouseup', () => { touchUp = false; });
    gameElements.downButton.addEventListener('touchstart', () => { touchDown = true; });
    gameElements.downButton.addEventListener('touchend', () => { touchDown = false; });
    gameElements.downButton.addEventListener('mousedown', () => { touchDown = true; });
    gameElements.downButton.addEventListener('mouseup', () => { touchDown = false; });
    
    // Prevent scrolling on touch devices
    document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    
    // Load assets
    loadAssets();
}

// Check if device is mobile
function checkMobile() {
    if (window.innerWidth < 768) {
        gameElements.touchControls.style.display = 'flex';
    }
}

// Load game assets
function loadAssets() {
    const assetList = [
        { type: 'image', id: 'background', src: 'images/background.jpg' },
        { type: 'image', id: 'character', src: 'images/character.png' },
        { type: 'image', id: 'berry', src: 'images/berry.png' },
        { type: 'image', id: 'pinecone', src: 'images/pinecone.png' },
        { type: 'sound', id: 'collect', src: 'sounds/collect.mp3' },
        { type: 'sound', id: 'hit', src: 'sounds/hit.mp3' }
    ];
    
    let loadedCount = 0;
    const totalAssets = assetList.length;
    
    assetList.forEach(asset => {
        if (asset.type === 'image') {
            const img = new Image();
            img.onload = () => {
                loadedCount++;
                updateLoadingProgress(loadedCount, totalAssets);
            };
            img.onerror = () => {
                console.error('Failed to load image:', asset.src);
                loadedCount++;
                updateLoadingProgress(loadedCount, totalAssets);
            };
            img.src = asset.src;
            assets.images[asset.id] = img;
        } else if (asset.type === 'sound') {
            const audio = new Audio();
            audio.oncanplaythrough = () => {
                loadedCount++;
                updateLoadingProgress(loadedCount, totalAssets);
            };
            audio.onerror = () => {
                console.error('Failed to load sound:', asset.src);
                loadedCount++;
                updateLoadingProgress(loadedCount, totalAssets);
            };
            audio.src = asset.src;
            assets.sounds[asset.id] = audio;
        }
    });
}

// Update loading progress
function updateLoadingProgress(loaded, total) {
    const progress = Math.floor((loaded / total) * 100);
    gameElements.loadingBar.style.width = progress + '%';
    gameElements.loadingText.textContent = `Loading ${progress}%...`;
    
    if (loaded === total) {
        // Pre-render background image to off-screen canvas
        backgroundCtx.drawImage(assets.images.background, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Pre-render game items for performance optimization
        preRenderGameItems();
        
        setTimeout(() => {
            gameElements.loadingScreen.classList.add('hidden');
            gameElements.startScreen.classList.remove('hidden');
        }, 500);
    }
}

// Pre-render game items to improve performance
function preRenderGameItems() {
    // Create object to store pre-rendered items
    preRenderedItems = {
        regularBerry: null,
        fastBerry: null,
        goldenBerry: null,
        regularPinecone: null,
        fastPinecone: null
    };
    
    // Create a canvas for each item type
    Object.keys(preRenderedItems).forEach(itemType => {
        const itemCanvas = document.createElement('canvas');
        itemCanvas.width = ITEM_SIZE;
        itemCanvas.height = ITEM_SIZE;
        const itemCtx = itemCanvas.getContext('2d');
        
        // Draw the appropriate image with filters
        switch(itemType) {
            case 'regularBerry':
                itemCtx.drawImage(assets.images.berry, 0, 0, ITEM_SIZE, ITEM_SIZE);
                break;
            case 'fastBerry':
                itemCtx.filter = 'brightness(150%)';
                itemCtx.drawImage(assets.images.berry, 0, 0, ITEM_SIZE, ITEM_SIZE);
                itemCtx.filter = 'none';
                break;
            case 'goldenBerry':
                itemCtx.filter = 'hue-rotate(60deg)';
                itemCtx.drawImage(assets.images.berry, 0, 0, ITEM_SIZE, ITEM_SIZE);
                itemCtx.filter = 'none';
                break;
            case 'regularPinecone':
                itemCtx.drawImage(assets.images.pinecone, 0, 0, ITEM_SIZE, ITEM_SIZE);
                break;
            case 'fastPinecone':
                itemCtx.filter = 'brightness(80%)';
                itemCtx.drawImage(assets.images.pinecone, 0, 0, ITEM_SIZE, ITEM_SIZE);
                itemCtx.filter = 'none';
                break;
        }
        
        preRenderedItems[itemType] = itemCanvas;
    });
}

// Start the game
function startGame() {
    gameElements.startScreen.classList.add('hidden');
    gameElements.tutorialScreen.classList.add('hidden');
    gameElements.gameScreen.classList.remove('hidden');
    
    // Reset game state
    resetGameState();
    
    // Initialize items
    items = [];
    particles = [];
    fairies = [];
    
    // Create single fairy as the player character with larger size
    const fairy = {
        x: CANVAS_WIDTH / 2 - FAIRY_SIZE / 2,
        y: CANVAS_HEIGHT - FAIRY_SIZE - 20,
        width: FAIRY_SIZE,
        height: FAIRY_SIZE,
        rotation: 0,
        jumpOffset: 0, // For vertical jumping effect
        jumpAmplitude: 5, // Default jump amplitude
        jumpSpeed: 0.2, // Speed of jumping animation
        jumpDirection: 1 // Direction of jump (1 = up, -1 = down)
    };
    fairies.push(fairy);
    
    // Start game loop
    gameState.isPlaying = true;
    gameState.isPaused = false;
    
    // Start animation loop
    gameLoop();
}

// Show tutorial
function showTutorial() {
    gameElements.startScreen.classList.add('hidden');
    gameElements.tutorialScreen.classList.remove('hidden');
}

// Reset game state
function resetGameState() {
    gameState.score = 0;
    gameState.life = 9;
    gameState.level = 1;
    gameState.comboCount = 0;
    gameState.comboActive = false;
    gameState.comboTimer = 0;
    gameState.dizzyActive = false;
    gameState.dizzyTimer = 0;
    gameState.magicPower = 0;
    gameState.shieldActive = false;
    gameState.shieldTimer = 0;
    gameState.slowTimeActive = false;
    gameState.slowTimeTimer = 0;
    gameState.lastPineconeHit = 0;
    gameState.berryRainActive = false;
    gameState.berryRainTimer = 0;
    gameState.debug = false;
    gameState.fps = 0;
    gameState.lastFpsUpdate = 0;
    gameState.frameCount = 0;
    
    // Reset magic effects
    magicEffects.freezeActive = false;
    magicEffects.freezeTimer = 0;
    magicEffects.berryStormActive = false;
    magicEffects.berryStormTimer = 0;
    
    // Reset spell cooldowns
    spellCooldowns.fireRain = 0;
    spellCooldowns.freeze = 0;
    spellCooldowns.berryStorm = 0;
    
    // Update UI
    updateUI();
}

// Game loop
function gameLoop(timestamp) {
    if (!gameState.isPlaying) return;
    
    // Calculate FPS
    calculateFPS(timestamp);
    
    // Update game logic
    if (!gameState.isPaused) {
        update();
    }
    
    // Render
    render();
    
    // Continue loop
    requestAnimationFrame(gameLoop);
}

// Calculate FPS
function calculateFPS(timestamp) {
    gameState.frameCount++;
    
    if (timestamp - gameState.lastFpsUpdate >= 1000) {
        gameState.fps = Math.round((gameState.frameCount * 1000) / (timestamp - gameState.lastFpsUpdate));
        gameState.frameCount = 0;
        gameState.lastFpsUpdate = timestamp;
    }
}

// Update game logic
function update() {
    // Update fairy (player) movement
    updateFairies();
    
    // Update items
    updateItems();
    
    // Update particles
    updateParticles();
    
    // Update combo
    updateCombo();
    
    // Update dizzy state
    updateDizzy();
    
    // Update power-ups
    updatePowerUps();
    
    // Update berry rain
    updateBerryRain();
    
    // Check collisions
    checkCollisions();
    
    // Spawn items
    spawnItems();
    
    // Check game over
    checkGameOver();
}

// Update items
function updateItems() {
    for (let i = items.length - 1; i >= 0; i--) {
        let item = items[i];
        
        // Apply magic effects
        let speedMultiplier = 1;
        if (gameState.slowTimeActive) speedMultiplier = 0.5;
        if (magicEffects.freezeActive) speedMultiplier = 0;
        
        // Update position
        item.y += item.speed * speedMultiplier;
        
        // Apply tracking for higher levels (only if not frozen)
        if (!magicEffects.freezeActive && gameState.level >= 5 && item.type === 'pinecone' && fairies.length > 0) {
            const fairy = fairies[0];
            // Use actual visual position of fairy for tracking
            const fairyVisualY = fairy.y - fairy.jumpOffset;
            let dx = fairy.x + fairy.width / 2 - (item.x + item.width / 2);
            let dy = fairyVisualY + fairy.height / 2 - (item.y + item.height / 2);
            
            // Pinecone tracks fairy's visual position
            item.x += dx * 0.02 * speedMultiplier;
            item.y += dy * 0.01 * speedMultiplier;
        }
        
        // Remove items that are off screen
        if (item.y > CANVAS_HEIGHT) {
            items.splice(i, 1);
            
            // Reset combo if berry missed
            if (item.type === 'berry') {
                gameState.comboCount = 0;
                gameState.comboActive = false;
                updateUI();
            }
        }
    }
}

// Update fairies with enhanced movement and dancing
function updateFairies() {
    fairies.forEach(fairy => {
        // Handle keyboard input for fairy movement (increased speed)
        const moveSpeed = gameState.dizzyActive ? 5 : 8; // 8px per frame, reduced if dizzy
        
        if (keys['ArrowUp'] || touchUp) {
            fairy.y -= moveSpeed;
        }
        if (keys['ArrowDown'] || touchDown) {
            fairy.y += moveSpeed;
        }
        if (keys['ArrowLeft'] || touchLeft) {
            fairy.x -= moveSpeed;
        }
        if (keys['ArrowRight'] || touchRight) {
            fairy.x += moveSpeed;
        }
        
        // Apply dancing logic
        updateFairyDance(fairy);
        
        // Keep fairy within bounds
        if (fairy.x < 0) fairy.x = 0;
        if (fairy.x + fairy.width > CANVAS_WIDTH) {
            fairy.x = CANVAS_WIDTH - fairy.width;
        }
        if (fairy.y - fairy.jumpOffset < 100) fairy.y = 100 + fairy.jumpOffset;
        if (fairy.y + fairy.height + fairy.jumpOffset > CANVAS_HEIGHT - 100) {
            fairy.y = CANVAS_HEIGHT - 100 - fairy.height - fairy.jumpOffset;
        }
    });
}

// Fairy dance system - controls the fairy's dancing behavior based on game state
function updateFairyDance(fairy) {
    // Basic dance (small amplitude) - low energy
    if (!gameState.comboActive && gameState.magicPower < MAGIC_REQUIREMENT / 2) {
        fairy.jumpAmplitude = 5;
        fairy.jumpSpeed = 0.2;
        // Reset rotation
        fairy.rotation = 0;
    }
    // Excited dance (medium amplitude) - sufficient energy
    else if (gameState.magicPower >= MAGIC_REQUIREMENT / 2 && !gameState.comboActive) {
        fairy.jumpAmplitude = 15;
        fairy.jumpSpeed = 0.5;
        // Add rotation
        fairy.rotation += 0.1;
        // Generate particles for excited dance
        if (Math.random() < 0.1) {
            createDanceParticles(fairy, '#ff6b6b', 3);
        }
    }
    // Celebration dance (large amplitude) - combo or magic activated
    else if (gameState.comboActive) {
        fairy.jumpAmplitude = 25;
        fairy.jumpSpeed = 0.8;
        // Fast rotation
        fairy.rotation += 0.5;
        // Add left-right sway
        fairy.x += Math.sin(Date.now() * 0.01) * 3;
        // Generate more particles for celebration dance
        if (Math.random() < 0.3) {
            createDanceParticles(fairy, '#4ecdc4', 8);
        }
    }
    
    // Update jumping animation
    fairy.jumpOffset += fairy.jumpSpeed * fairy.jumpDirection;
    
    // Reverse direction when reaching jump limits
    if (fairy.jumpOffset > fairy.jumpAmplitude) {
        fairy.jumpDirection = -1;
    } else if (fairy.jumpOffset < -fairy.jumpAmplitude) {
        fairy.jumpDirection = 1;
    }
}

// Update particles
function updateParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
        let particle = particles[i];
        
        // Update position
        particle.x += particle.dx;
        particle.y += particle.dy;
        
        // Apply gravity
        particle.dy += particle.gravity;
        
        // Update alpha
        particle.alpha -= particle.fadeRate;
        
        // Remove dead particles
        if (particle.alpha <= 0) {
            particles.splice(i, 1);
        }
    }
}

// Update combo system
function updateCombo() {
    if (gameState.comboActive) {
        gameState.comboTimer -= 16; // Assume 60fps
        
        if (gameState.comboTimer <= 0) {
            gameState.comboActive = false;
            gameState.comboCount = 0;
            updateUI();
        }
    }
}

// Update dizzy state
function updateDizzy() {
    if (gameState.dizzyActive) {
        gameState.dizzyTimer -= 16;
        
        if (gameState.dizzyTimer <= 0) {
            gameState.dizzyActive = false;
            gameElements.dizzyDisplay.classList.add('hidden');
        }
    }
}

// Update power-ups and magic effects
function updatePowerUps() {
    // Update shield
    if (gameState.shieldActive) {
        gameState.shieldTimer -= 16;
        
        if (gameState.shieldTimer <= 0) {
            gameState.shieldActive = false;
        }
    }
    
    // Update slow time
    if (gameState.slowTimeActive) {
        gameState.slowTimeTimer -= 16;
        
        if (gameState.slowTimeTimer <= 0) {
            gameState.slowTimeActive = false;
        }
    }
    
    // Update magic effects
    if (magicEffects.freezeActive) {
        magicEffects.freezeTimer -= 16;
        
        if (magicEffects.freezeTimer <= 0) {
            magicEffects.freezeActive = false;
        }
    }
    
    if (magicEffects.berryStormActive) {
        magicEffects.berryStormTimer -= 16;
        
        if (magicEffects.berryStormTimer <= 0) {
            magicEffects.berryStormActive = false;
        }
    }
    
    // Update spell cooldowns
    for (let spell in spellCooldowns) {
        if (spellCooldowns[spell] > 0) {
            spellCooldowns[spell] -= 16;
        }
    }
}

// Update berry rain
function updateBerryRain() {
    if (gameState.berryRainActive) {
        gameState.berryRainTimer -= 16;
        
        if (gameState.berryRainTimer <= 0) {
            gameState.berryRainActive = false;
        }
    }
}

// Spawn items
function spawnItems() {
    // Determine spawn rate based on level
    const spawnRate = Math.max(1, Math.min(10, gameState.level * 0.5));
    
    // Spawn items - increased spawn rate for more items on screen
    if (items.length < MAX_ITEMS && Math.random() < 0.04 * spawnRate) {
        let item;
        
        // Spawn berry or pinecone
        if (Math.random() < 0.7 + (gameState.level >= 3 ? 0.2 : 0)) {
            // Determine if golden berry
            const isGolden = Math.random() < GOLDEN_BERRY_CHANCE;
            
            // Determine if fast berry
            const isFast = Math.random() < 0.3 + (gameState.level >= 4 ? 0.1 : 0);
            
            item = {
                type: 'berry',
                x: Math.random() * (CANVAS_WIDTH - ITEM_SIZE),
                y: -ITEM_SIZE,
                width: ITEM_SIZE,
                height: ITEM_SIZE,
                speed: isFast ? 6 : BERRY_BASE_SPEED,
                isFast: isFast,
                isGolden: isGolden
            };
        } else {
            // Determine if fast pinecone
            const isFast = Math.random() < 0.3 + (gameState.level >= 4 ? 0.1 : 0);
            
            item = {
                type: 'pinecone',
                x: Math.random() * (CANVAS_WIDTH - ITEM_SIZE),
                y: -ITEM_SIZE,
                width: ITEM_SIZE,
                height: ITEM_SIZE,
                speed: isFast ? 7 : PINECONE_BASE_SPEED,
                isFast: isFast
            };
        }
        
        // Apply level speed multiplier
        const speedMultiplier = 1 + (gameState.level - 1) * 0.1;
        item.speed *= speedMultiplier;
        
        items.push(item);
    }
}

// Spawn fairy
function spawnFairy() {
    const fairy = {
        x: Math.random() * (CANVAS_WIDTH - ITEM_SIZE),
        y: 100 + Math.random() * (CANVAS_HEIGHT - 200),
        width: ITEM_SIZE,
        height: ITEM_SIZE,
        // More dynamic movement with both horizontal and vertical components
        dx: (Math.random() - 0.5) * 3,
        dy: (Math.random() - 0.5) * 3,
        rotation: 0
    };
    
    fairies.push(fairy);
}

// Check collisions
function checkCollisions() {
    if (fairies.length > 0) {
        const player = fairies[0]; // Fairy is now the player character
        
        // Create a temporary object with adjusted y position for collision detection
        const playerForCollision = {
            x: player.x,
            y: player.y - player.jumpOffset, // Account for jumping offset
            width: player.width,
            height: player.height
        };
        
        items.forEach(item => {
            if (checkCollision(playerForCollision, item)) {
                handleCollision(item);
            }
        });
    }
}

// Check collision between two objects
function checkCollision(obj1, obj2) {
    return obj1.x < obj2.x + obj2.width &&
           obj1.x + obj1.width > obj2.x &&
           obj1.y < obj2.y + obj2.height &&
           obj1.y + obj1.height > obj2.y;
}

// Handle collision
function handleCollision(item) {
    const index = items.indexOf(item);
    if (index === -1) return;
    
    if (item.type === 'berry') {
        // Handle berry collection
        collectBerry(item);
    } else if (item.type === 'pinecone') {
        // Handle pinecone hit
        hitPinecone(item);
    }
    
    // Remove item
    items.splice(index, 1);
}

// Collect berry
function collectBerry(item) {
    // Calculate points
    let points = 1;
    if (item.isGolden) points = 5;
    if (gameState.comboActive) points *= 2;
    
    // Add points
    gameState.score += points;
    
    // Increment combo
    gameState.comboCount++;
    
    // Activate combo
    if (gameState.comboCount >= COMBO_THRESHOLD) {
        activateCombo();
    }
    
    // Fill magic power
    gameState.magicPower += item.isGolden ? 20 : 10;
    if (gameState.magicPower >= MAGIC_REQUIREMENT) {
        gameState.magicPower = MAGIC_REQUIREMENT;
    }
    
    // Play sound
    playSound('collect');
    
    // Create particles
    createParticles(item, '#4ecdc4');
    
    // Show message
    showPowerUpMessage(item.isGolden ? 'Golden Bonus! +5' : (item.isFast ? 'Fast Berry +1' : '+1'));
    
    // Clear pinecones if golden berry
    if (item.isGolden) {
        clearPinecones();
    }
    
    // Update level
    updateLevel();
    
    // Update UI
    updateUI();
}

// Hit pinecone
function hitPinecone(item) {
    // Check if shield is active
    if (gameState.shieldActive) {
        gameState.shieldActive = false;
        showPowerUpMessage('Shield Blocked!');
        createParticles(item, '#ff6b6b');
        return;
    }
    
    // Lose life
    gameState.life--;
    
    // Reset combo
    gameState.comboCount = 0;
    gameState.comboActive = false;
    
    // Record hit time
    const now = Date.now();
    if (now - gameState.lastPineconeHit < 30000) {
        // Check for dizzy state
        if (++gameState.dizzyCount >= DIZZY_THRESHOLD) {
            activateDizzy();
        }
    } else {
        gameState.dizzyCount = 1;
    }
    gameState.lastPineconeHit = now;
    
    // Play sound
    playSound('hit');
    
    // Create particles
    createParticles(item, '#ff6b6b');
    
    // Show message
    showPowerUpMessage(item.isFast ? 'Danger -1' : '-1 Life');
    
    // Update UI
    updateUI();
}

// Activate combo
function activateCombo() {
    gameState.comboActive = true;
    gameState.comboTimer = COMBO_DURATION;
    showPowerUpMessage('COMBO! 2x Points!');
}

// Activate dizzy state
function activateDizzy() {
    gameState.dizzyActive = true;
    gameState.dizzyTimer = DIZZY_DURATION;
    gameElements.dizzyDisplay.classList.remove('hidden');
}

// Clear pinecones
function clearPinecones() {
    items = items.filter(item => item.type !== 'pinecone');
    showPowerUpMessage('Pinecones Cleared!');
}

// Update level
function updateLevel() {
    const newLevel = Math.floor(gameState.score / BERRIES_PER_LEVEL) + 1;
    if (newLevel > gameState.level) {
        gameState.level = newLevel;
        
        // Trigger berry rain occasionally
        if (Math.random() < 0.3) {
            activateBerryRain();
        }
    }
}

// Activate berry rain
function activateBerryRain() {
    gameState.berryRainActive = true;
    gameState.berryRainTimer = 3000;
    showPowerUpMessage('Berry Rain!');
}

// Create particles
function createParticles(item, color) {
    const particleCount = 8;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = {
            x: item.x + item.width / 2,
            y: item.y + item.height / 2,
            dx: (Math.random() - 0.5) * 8,
            dy: (Math.random() - 0.5) * 8,
            gravity: 0.2,
            alpha: 1,
            fadeRate: 0.03,
            size: Math.random() * 8 + 2,
            color: color
        };
        
        particles.push(particle);
    }
}

// Create dance particles - generates colored particles based on dance intensity
function createDanceParticles(fairy, color, count) {
    for (let i = 0; i < count; i++) {
        const particle = {
            x: fairy.x + fairy.width / 2,
            y: fairy.y + fairy.height / 2 - fairy.jumpOffset,
            dx: (Math.random() - 0.5) * 6,
            dy: (Math.random() - 0.5) * 6,
            gravity: 0.1,
            alpha: 1,
            fadeRate: 0.02,
            size: Math.random() * 5 + 1,
            color: color
        };
        
        particles.push(particle);
    }
}

// Show power-up message
function showPowerUpMessage(message) {
    gameElements.powerupDisplay.textContent = message;
    gameElements.powerupDisplay.classList.remove('hidden');
    
    setTimeout(() => {
        gameElements.powerupDisplay.classList.add('hidden');
    }, 1500);
}

// Update UI
function updateUI() {
    gameElements.scoreDisplay.textContent = gameState.score;
    gameElements.lifeDisplay.textContent = gameState.life;
    gameElements.levelDisplay.textContent = gameState.level;
    gameElements.comboCount.textContent = gameState.comboCount;
    gameElements.energyBar.style.width = (gameState.magicPower / MAGIC_REQUIREMENT) * 100 + '%';
}

// Check game over
function checkGameOver() {
    if (gameState.life <= 0) {
        endGame();
    }
}

// End game
function endGame() {
    gameState.isPlaying = false;
    
    // Update final stats
    gameElements.finalScore.textContent = gameState.score;
    gameElements.finalLevel.textContent = gameState.level;
    gameElements.finalBerries.textContent = gameState.score;
    gameElements.finalPinecones.textContent = 9 - gameState.life;
    
    // Show game over screen
    gameElements.gameScreen.classList.add('hidden');
    gameElements.gameOverScreen.classList.remove('hidden');
}

// Restart game
function restartGame() {
    gameElements.gameOverScreen.classList.add('hidden');
    gameElements.pauseScreen.classList.add('hidden');
    startGame();
}

// Resume game
function resumeGame() {
    gameElements.pauseScreen.classList.add('hidden');
    gameState.isPaused = false;
}

// Render the game
function render() {
    // Clear canvas
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw background from pre-rendered off-screen canvas
    ctx.drawImage(backgroundCanvas, 0, 0);
    
    // Draw items
    renderItems();
    
    // Draw fairy (player)
    renderFairies();
    
    // Draw particles
    renderParticles();
    
    // Draw UI elements
    renderUI();
    
    // Draw debug info
    if (gameState.debug) {
        renderDebug();
    }
}

// Render items using pre-rendered assets for better performance
function renderItems() {
    items.forEach(item => {
        ctx.save();
        
        // Draw pre-rendered item based on type and properties
        if (item.type === 'berry') {
            if (item.isGolden) {
                ctx.drawImage(preRenderedItems.goldenBerry, item.x, item.y);
            } else if (item.isFast) {
                ctx.drawImage(preRenderedItems.fastBerry, item.x, item.y);
            } else {
                ctx.drawImage(preRenderedItems.regularBerry, item.x, item.y);
            }
        } else if (item.type === 'pinecone') {
            if (item.isFast) {
                ctx.drawImage(preRenderedItems.fastPinecone, item.x, item.y);
            } else {
                ctx.drawImage(preRenderedItems.regularPinecone, item.x, item.y);
            }
        }
        
        // Draw speed indicators
        if (item.isFast) {
            ctx.fillStyle = item.type === 'berry' ? '#ffd700' : '#ff6b6b';
            ctx.font = '12px Arial';
            ctx.fillText(item.type === 'berry' ? '⚡' : '⚠️', item.x + item.width / 2 - 6, item.y - 5);
        }
        
        ctx.restore();
    });
}

// Render fairies (player character) with jumping effect and light effects
function renderFairies() {
    fairies.forEach(fairy => {
        ctx.save();
        
        // Apply jumping offset for dancing effect
        const drawY = fairy.y - fairy.jumpOffset;
        
        // Apply rotation for combo or dancing effect
        ctx.translate(fairy.x + fairy.width / 2, drawY + fairy.height / 2);
        
        // Add light effect based on dance intensity
        if (fairy.jumpAmplitude > 20) { // Celebration dance
            ctx.shadowColor = '#ffd93d'; // Golden glow
            ctx.shadowBlur = 6; // Further reduced from 10
        } else if (fairy.jumpAmplitude > 10) { // Excited dance
            ctx.shadowColor = '#4ecdc4'; // Cyan glow
            ctx.shadowBlur = 5; // Further reduced from 8
        } else { // Basic dance
            ctx.shadowColor = '#ff6b6b'; // Pink glow
            ctx.shadowBlur = 3; // Further reduced from 5
        }
        
        // Draw light aura
        ctx.fillStyle = 'rgba(255, 217, 61, 0.15)'; // Further reduced opacity
        ctx.beginPath();
        ctx.arc(0, 0, fairy.width * (1 + fairy.jumpAmplitude / 200), 0, Math.PI * 2); // Further reduced from 150 to 200
        ctx.fill();
        
        ctx.rotate(fairy.rotation);
        
        // Draw fairy with correct scaling
        ctx.drawImage(assets.images.character, -fairy.width / 2, -fairy.height / 2, fairy.width, fairy.height);
        
        // Draw shield if active
        if (gameState.shieldActive) {
            ctx.strokeStyle = '#4ecdc4';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#4ecdc4';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, 0, fairy.width * 1.5, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.restore();
    });
}

// Render particles
function renderParticles() {
    particles.forEach(particle => {
        ctx.save();
        ctx.globalAlpha = particle.alpha;
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    });
}

// Render UI elements
function renderUI() {
    // Draw combo effect
    if (gameState.comboActive) {
        ctx.save();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ffd700';
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 50, 40, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
    
    // Draw dizzy effect
    if (gameState.dizzyActive) {
        ctx.save();
        ctx.strokeStyle = '#ff6b6b';
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 5]);
        ctx.shadowColor = '#ff6b6b';
        ctx.shadowBlur = 10;
        ctx.strokeRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
    }
    
    // Draw slow time effect
    if (gameState.slowTimeActive) {
        ctx.save();
        ctx.fillStyle = 'rgba(78, 205, 196, 0.1)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        ctx.restore();
    }
}

// Render debug info
function renderDebug() {
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(10, 10, 250, 170);
    ctx.fillStyle = '#fff';
    ctx.font = '12px Arial';
    ctx.fillText(`FPS: ${gameState.fps}`, 20, 30);
    ctx.fillText(`Items: ${items.length}`, 20, 50);
    ctx.fillText(`Particles: ${particles.length}`, 20, 70);
    ctx.fillText(`Fairies: ${fairies.length}`, 20, 90);
    ctx.fillText(`Combo: ${gameState.comboCount}`, 20, 110);
    ctx.fillText(`Magic: ${gameState.magicPower}/${MAGIC_REQUIREMENT}`, 20, 130);
    ctx.fillText(`Level: ${gameState.level}`, 20, 150);
    ctx.fillText(`Freeze: ${magicEffects.freezeActive}`, 20, 170);
    ctx.restore();
}

// Cast magic spell
function castMagicSpell(spellIndex) {
    const spell = MAGIC_SPELLS[spellIndex];
    
    if (!spell) return;
    
    // Consume magic power
    gameState.magicPower = 0;
    
    // Apply spell effect
    switch(spellIndex) {
        case 0: // Fire Rain
            activateFireRain();
            break;
        case 1: // Time Freeze
            activateTimeFreeze();
            break;
        case 2: // Berry Storm
            activateBerryStorm();
            break;
    }
    
    // Show spell message
    showPowerUpMessage(`${spell.name} activated!`);
    
    // Update UI
    updateUI();
}

// Activate Fire Rain spell
function activateFireRain() {
    // Clear all pinecones
    items = items.filter(item => item.type !== 'pinecone');
    
    // Apply temporary freeze to berries
    magicEffects.freezeActive = true;
    magicEffects.freezeTimer = 3000;
    
    // Create fire rain particles
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const fireParticle = {
                x: Math.random() * CANVAS_WIDTH,
                y: -50,
                dx: (Math.random() - 0.5) * 4,
                dy: Math.random() * 8 + 5,
                gravity: 0.1,
                alpha: 1,
                fadeRate: 0.02,
                size: Math.random() * 15 + 5,
                color: '#ff6b6b'
            };
            particles.push(fireParticle);
        }, i * 100);
    }
}

// Activate Time Freeze spell
function activateTimeFreeze() {
    magicEffects.freezeActive = true;
    magicEffects.freezeTimer = 5000;
}

// Activate Berry Storm spell
function activateBerryStorm() {
    magicEffects.berryStormActive = true;
    magicEffects.berryStormTimer = 4000;
    
    // Spawn many golden berries
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const goldenBerry = {
                type: 'berry',
                x: Math.random() * (CANVAS_WIDTH - ITEM_SIZE),
                y: -ITEM_SIZE,
                width: ITEM_SIZE,
                height: ITEM_SIZE,
                speed: BERRY_BASE_SPEED,
                isFast: false,
                isGolden: true
            };
            items.push(goldenBerry);
        }, i * 100);
    }
}

// Play sound effect
function playSound(soundId) {
    const sound = assets.sounds[soundId];
    if (sound) {
        // Clone sound to allow overlapping plays
        const clone = sound.cloneNode();
        clone.play().catch(e => console.error('Sound play error:', e));
    }
}

// Keyboard event handlers
function keyDown(e) {
    keys[e.key] = true;
    
    // Toggle debug mode
    if (e.key === 'd' || e.key === 'D') {
        gameState.debug = !gameState.debug;
    }
    
    // Pause game
    if (e.key === 'p' || e.key === 'P' && gameState.isPlaying) {
        gameState.isPaused = !gameState.isPaused;
        if (gameState.isPaused) {
            gameElements.pauseScreen.classList.remove('hidden');
        } else {
            gameElements.pauseScreen.classList.add('hidden');
        }
    }
    
    // Activate Magic Spells
    // Fire Rain (1 key)
    if ((e.key === '1' || e.key === '1') && gameState.isPlaying && gameState.magicPower >= MAGIC_REQUIREMENT) {
        castMagicSpell(0); // Index of fire rain in MAGIC_SPELLS
    }
    
    // Time Freeze (2 key)
    if ((e.key === '2' || e.key === '2') && gameState.isPlaying && gameState.magicPower >= MAGIC_REQUIREMENT) {
        castMagicSpell(1); // Index of time freeze in MAGIC_SPELLS
    }
    
    // Berry Storm (3 key)
    if ((e.key === '3' || e.key === '3') && gameState.isPlaying && gameState.magicPower >= MAGIC_REQUIREMENT) {
        castMagicSpell(2); // Index of berry storm in MAGIC_SPELLS
    }
}

function keyUp(e) {
    keys[e.key] = false;
}

// Start the game when DOM is loaded
document.addEventListener('DOMContentLoaded', init);