class SpaceFlappyBird {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Audio context for sound effects
        this.audioContext = null;
        this.sounds = {};
        this.initAudio();
        
        // Game state
        this.gameState = 'start'; // start, playing, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem('spaceFlappyHighScore') || 0;
        
        // Spaceship properties
        this.spaceship = {
            x: 100,
            y: this.height / 2,
            width: 40,
            height: 30,
            velocity: 0,
            gravity: 0.3, // Reduced gravity for easier control
            jumpPower: -6, // Reduced jump power for gentler movement
            angle: 0
        };
        
        // Pillars
        this.pillars = [];
        this.pillarWidth = 80;
        this.pillarGap = 250; // Increased gap for easier navigation
        this.pillarSpeed = 1.5; // Slower initial speed
        this.pillarSpawnTimer = 0;
        this.pillarSpawnInterval = 200; // More time between pillars initially
        
        // Progressive difficulty
        this.difficultyLevel = 0;
        this.maxDifficultyLevel = 20;
        this.lastDifficultyLevel = 0;
        
        // Stars for collection
        this.stars = [];
        this.starSpawnTimer = 0;
        this.starSpawnInterval = 200;
        
        // Background stars
        this.backgroundStars = [];
        this.generateBackgroundStars();
        
        // Animation
        this.animationId = null;
        this.lastTime = 0;
        
        this.setupEventListeners();
        this.updateDisplay();
        this.gameLoop();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.createSounds();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }
    
    createSounds() {
        if (!this.audioContext) return;
        
        // Create jump sound (laser-like)
        this.sounds.jump = () => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
            
            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.1);
        };
        
        // Create star collection sound
        this.sounds.star = () => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(1500, this.audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        };
        
        // Create crash sound
        this.sounds.crash = () => {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.5);
            
            gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.5);
        };
    }
    
    playSound(soundName) {
        if (this.sounds[soundName] && this.audioContext) {
            // Resume audio context if suspended (required for user interaction)
            if (this.audioContext.state === 'suspended') {
                this.audioContext.resume();
            }
            this.sounds[soundName]();
        }
    }
    
    updateDifficulty() {
        // Calculate difficulty level based on score
        this.difficultyLevel = Math.min(this.maxDifficultyLevel, Math.floor(this.score / 5));
        
        // Check if difficulty level increased
        if (this.difficultyLevel > this.lastDifficultyLevel) {
            this.lastDifficultyLevel = this.difficultyLevel;
            // Visual feedback for level up
            this.showLevelUpEffect();
        }
        
        // Progressive difficulty scaling
        const difficultyFactor = 1 + (this.difficultyLevel * 0.1);
        
        // Increase pillar speed gradually
        this.pillarSpeed = 1.5 + (this.difficultyLevel * 0.15);
        
        // Decrease pillar gap gradually (but not too much)
        this.pillarGap = Math.max(180, 250 - (this.difficultyLevel * 3));
        
        // Decrease spawn interval gradually
        this.pillarSpawnInterval = Math.max(120, 200 - (this.difficultyLevel * 4));
        
        // Slightly increase gravity for more challenge
        this.spaceship.gravity = 0.3 + (this.difficultyLevel * 0.02);
        
        // Slightly increase jump power to compensate for increased gravity
        this.spaceship.jumpPower = -6 - (this.difficultyLevel * 0.1);
    }
    
    showLevelUpEffect() {
        // Create a temporary level up indicator
        const levelUpDiv = document.createElement('div');
        levelUpDiv.textContent = `Level ${this.difficultyLevel + 1}!`;
        levelUpDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 255, 255, 0.9);
            color: #000;
            padding: 20px 40px;
            border-radius: 10px;
            font-size: 2em;
            font-weight: bold;
            z-index: 1000;
            animation: levelUpFade 2s ease-out forwards;
        `;
        
        // Add CSS animation
        if (!document.getElementById('levelUpStyle')) {
            const style = document.createElement('style');
            style.id = 'levelUpStyle';
            style.textContent = `
                @keyframes levelUpFade {
                    0% { opacity: 0; transform: translate(-50%, -50%) scale(0.5); }
                    50% { opacity: 1; transform: translate(-50%, -50%) scale(1.2); }
                    100% { opacity: 0; transform: translate(-50%, -50%) scale(1); }
                }
            `;
            document.head.appendChild(style);
        }
        
        document.body.appendChild(levelUpDiv);
        
        // Remove after animation
        setTimeout(() => {
            if (levelUpDiv.parentNode) {
                levelUpDiv.parentNode.removeChild(levelUpDiv);
            }
        }, 2000);
    }
    
    generateBackgroundStars() {
        for (let i = 0; i < 100; i++) {
            this.backgroundStars.push({
                x: Math.random() * this.width,
                y: Math.random() * this.height,
                size: Math.random() * 2 + 1,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                this.handleInput();
            }
        });
        
        // Mouse/touch controls
        this.canvas.addEventListener('click', () => {
            this.handleInput();
        });
        
        // Button controls
        document.getElementById('startButton').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restartButton').addEventListener('click', () => {
            this.restartGame();
        });
    }
    
    handleInput() {
        if (this.gameState === 'start') {
            this.startGame();
        } else if (this.gameState === 'playing') {
            this.spaceship.velocity = this.spaceship.jumpPower;
            this.spaceship.angle = -0.3;
            this.playSound('jump');
        } else if (this.gameState === 'gameOver') {
            this.restartGame();
        }
    }
    
    startGame() {
        this.gameState = 'playing';
        this.score = 0;
        this.spaceship.y = this.height / 2;
        this.spaceship.velocity = 0;
        this.spaceship.angle = 0;
        this.pillars = [];
        this.stars = [];
        this.pillarSpawnTimer = 0;
        this.starSpawnTimer = 0;
        this.difficultyLevel = 0;
        this.lastDifficultyLevel = 0;
        
        // Reset difficulty parameters
        this.updateDifficulty();
        
        document.getElementById('startButton').style.display = 'none';
        document.getElementById('restartButton').style.display = 'none';
        document.getElementById('gameOver').style.display = 'none';
        
        this.updateDisplay();
    }
    
    restartGame() {
        this.startGame();
    }
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        this.update(deltaTime);
        this.draw();
        
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        // Update spaceship
        this.spaceship.velocity += this.spaceship.gravity;
        this.spaceship.y += this.spaceship.velocity;
        
        // Rotate spaceship based on velocity
        this.spaceship.angle = Math.max(-0.5, Math.min(0.5, this.spaceship.velocity * 0.05));
        
        // Spawn pillars
        this.pillarSpawnTimer += deltaTime;
        if (this.pillarSpawnTimer >= this.pillarSpawnInterval) {
            this.spawnPillar();
            this.pillarSpawnTimer = 0;
        }
        
        // Spawn stars
        this.starSpawnTimer += deltaTime;
        if (this.starSpawnTimer >= this.starSpawnInterval) {
            this.spawnStar();
            this.starSpawnTimer = 0;
        }
        
        // Update pillars
        this.pillars.forEach((pillar, index) => {
            pillar.x -= this.pillarSpeed;
            
            // Remove off-screen pillars
            if (pillar.x + this.pillarWidth < 0) {
                this.pillars.splice(index, 1);
                this.score++;
                this.updateDisplay();
                this.updateDifficulty(); // Update difficulty when score increases
            }
        });
        
        // Update stars
        this.stars.forEach((star, index) => {
            star.x -= this.pillarSpeed;
            star.rotation += 0.1;
            
            // Remove off-screen stars
            if (star.x + star.size < 0) {
                this.stars.splice(index, 1);
            }
        });
        
        // Check collisions
        this.checkCollisions();
        
        // Check if spaceship is out of bounds
        if (this.spaceship.y < 0 || this.spaceship.y > this.height) {
            this.gameOver();
        }
    }
    
    spawnPillar() {
        const minHeight = 100;
        const maxHeight = this.height - this.pillarGap - minHeight;
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        
        this.pillars.push({
            x: this.width,
            topHeight: topHeight,
            bottomY: topHeight + this.pillarGap
        });
    }
    
    spawnStar() {
        const pillar = this.pillars[this.pillars.length - 1];
        if (pillar) {
            this.stars.push({
                x: pillar.x + this.pillarWidth / 2,
                y: pillar.topHeight + this.pillarGap / 2,
                size: 15,
                rotation: 0,
                collected: false
            });
        }
    }
    
    checkCollisions() {
        const ship = this.spaceship;
        
        // Check pillar collisions
        for (let pillar of this.pillars) {
            if (ship.x < pillar.x + this.pillarWidth &&
                ship.x + ship.width > pillar.x) {
                
                if (ship.y < pillar.topHeight || 
                    ship.y + ship.height > pillar.bottomY) {
                    this.gameOver();
                    return;
                }
            }
        }
        
        // Check star collections
        this.stars.forEach((star, index) => {
            if (!star.collected &&
                ship.x < star.x + star.size &&
                ship.x + ship.width > star.x &&
                ship.y < star.y + star.size &&
                ship.y + ship.height > star.y) {
                
                star.collected = true;
                this.score += 5; // Bonus points for stars
                this.updateDisplay();
                this.playSound('star');
                this.stars.splice(index, 1);
            }
        });
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        this.playSound('crash');
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('spaceFlappyHighScore', this.highScore);
        }
        
        document.getElementById('restartButton').style.display = 'inline-block';
        document.getElementById('gameOver').style.display = 'block';
        document.getElementById('finalScore').textContent = this.score;
        
        this.updateDisplay();
    }
    
    updateDisplay() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('highScore').textContent = this.highScore;
        document.getElementById('difficultyLevel').textContent = this.difficultyLevel + 1;
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#000428';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw animated background stars
        this.drawBackgroundStars();
        
        if (this.gameState === 'playing') {
            // Draw pillars
            this.drawPillars();
            
            // Draw stars
            this.drawStars();
            
            // Draw spaceship
            this.drawSpaceship();
        } else if (this.gameState === 'start') {
            this.drawStartScreen();
        }
    }
    
    drawBackgroundStars() {
        this.backgroundStars.forEach(star => {
            star.twinkle += 0.02;
            const alpha = 0.5 + Math.sin(star.twinkle) * 0.3;
            
            this.ctx.save();
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = '#ffffff';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.restore();
        });
    }
    
    drawPillars() {
        this.pillars.forEach(pillar => {
            // Draw top pillar
            this.ctx.fillStyle = '#1a1a2e';
            this.ctx.fillRect(pillar.x, 0, this.pillarWidth, pillar.topHeight);
            
            // Draw bottom pillar
            this.ctx.fillRect(pillar.x, pillar.bottomY, this.pillarWidth, this.height - pillar.bottomY);
            
            // Add glowing edges
            this.ctx.strokeStyle = '#00ffff';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(pillar.x, 0, this.pillarWidth, pillar.topHeight);
            this.ctx.strokeRect(pillar.x, pillar.bottomY, this.pillarWidth, this.height - pillar.bottomY);
            
            // Add space-themed details
            this.drawPillarDetails(pillar);
        });
    }
    
    drawPillarDetails(pillar) {
        // Add some space-themed patterns to pillars
        this.ctx.fillStyle = '#004e92';
        
        // Top pillar details
        for (let i = 0; i < pillar.topHeight; i += 40) {
            this.ctx.fillRect(pillar.x + 10, i, 20, 5);
            this.ctx.fillRect(pillar.x + 50, i + 20, 20, 5);
        }
        
        // Bottom pillar details
        for (let i = pillar.bottomY; i < this.height; i += 40) {
            this.ctx.fillRect(pillar.x + 10, i, 20, 5);
            this.ctx.fillRect(pillar.x + 50, i + 20, 20, 5);
        }
    }
    
    drawStars() {
        this.stars.forEach(star => {
            if (!star.collected) {
                this.ctx.save();
                this.ctx.translate(star.x, star.y);
                this.ctx.rotate(star.rotation);
                
                // Draw glowing star
                this.ctx.fillStyle = '#ffff00';
                this.ctx.shadowColor = '#ffff00';
                this.ctx.shadowBlur = 10;
                
                this.ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i * Math.PI * 2) / 5;
                    const x = Math.cos(angle) * star.size;
                    const y = Math.sin(angle) * star.size;
                    
                    if (i === 0) {
                        this.ctx.moveTo(x, y);
                    } else {
                        this.ctx.lineTo(x, y);
                    }
                }
                this.ctx.closePath();
                this.ctx.fill();
                
                this.ctx.restore();
            }
        });
    }
    
    drawSpaceship() {
        this.ctx.save();
        this.ctx.translate(this.spaceship.x + this.spaceship.width / 2, this.spaceship.y + this.spaceship.height / 2);
        this.ctx.rotate(this.spaceship.angle);
        
        // Spaceship body
        this.ctx.fillStyle = '#00ffff';
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 15;
        
        // Main body
        this.ctx.fillRect(-this.spaceship.width / 2, -this.spaceship.height / 2, this.spaceship.width, this.spaceship.height);
        
        // Cockpit
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(-this.spaceship.width / 2 + 5, -this.spaceship.height / 2 + 5, this.spaceship.width - 10, this.spaceship.height - 10);
        
        // Engine glow
        this.ctx.fillStyle = '#ff4444';
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 20;
        this.ctx.fillRect(-this.spaceship.width / 2 - 10, -5, 10, 10);
        
        // Wings
        this.ctx.fillStyle = '#0080ff';
        this.ctx.shadowColor = '#0080ff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(-this.spaceship.width / 2 + 5, -this.spaceship.height / 2 - 5, 15, 5);
        this.ctx.fillRect(-this.spaceship.width / 2 + 5, this.spaceship.height / 2, 15, 5);
        
        this.ctx.restore();
    }
    
    drawStartScreen() {
        // Draw spaceship in center
        this.ctx.save();
        this.ctx.translate(this.width / 2, this.height / 2);
        
        // Draw a larger version of the spaceship
        this.ctx.fillStyle = '#00ffff';
        this.ctx.shadowColor = '#00ffff';
        this.ctx.shadowBlur = 20;
        
        this.ctx.fillRect(-30, -20, 60, 40);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.fillRect(-25, -15, 50, 30);
        
        this.ctx.fillStyle = '#ff4444';
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 25;
        this.ctx.fillRect(-40, -5, 15, 10);
        
        this.ctx.restore();
        
        // Draw some example pillars
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(this.width - 100, 0, 60, 150);
        this.ctx.fillRect(this.width - 100, 250, 60, 350);
        this.ctx.strokeStyle = '#00ffff';
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(this.width - 100, 0, 60, 150);
        this.ctx.strokeRect(this.width - 100, 250, 60, 350);
    }
}

// Initialize the game when the page loads
window.addEventListener('load', () => {
    new SpaceFlappyBird();
});
