class CanvasRain {
    constructor() {
        this.canvas = document.getElementById('rain-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.drops = [];
        this.wind = 0; // 风力
        this.isRaining = true;
        this.fps = 0;
        this.lastTime = 0;
        this.dropCountElement = document.getElementById('drop-count');
        this.fpsElement = document.getElementById('fps');
        
        this.init();
    }
    
    init() {
        // 设置Canvas尺寸
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // 创建初始雨滴
        this.createDrops(150);
        
        // 开始动画
        this.animate();
        
        // 添加鼠标互动
        this.setupMouseInteraction();
        
        // 自动变化风力
        this.randomizeWind();
    }
    
    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createDrops(count) {
        for (let i = 0; i < count; i++) {
            this.drops.push(this.createDrop());
        }
    }
    
    createDrop() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height * -1, // 从屏幕上方开始
            length: Math.random() * 20 + 10,
            speed: Math.random() * 5 + 5,
            width: Math.random() * 1.5 + 0.5,
            opacity: Math.random() * 0.4 + 0.2,
            windInfluence: Math.random() * 0.5 - 0.25 // 每个雨滴受风力影响不同
        };
    }
    
    createSplash(x, y) {
        // 创建溅起的水花
        const splashCount = Math.floor(Math.random() * 5) + 3;
        
        for (let i = 0; i < splashCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2 + 1;
            const size = Math.random() * 2 + 1;
            
            this.drops.push({
                x: x,
                y: y,
                length: size,
                speed: speed,
                width: size / 2,
                opacity: Math.random() * 0.3 + 0.1,
                angle: angle,
                isSplash: true,
                life: 20 // 水花存在时间
            });
        }
    }
    
    drawDrop(drop) {
        this.ctx.beginPath();
        
        if (drop.isSplash) {
            // 绘制水花
            const endX = drop.x + Math.cos(drop.angle) * drop.length;
            const endY = drop.y + Math.sin(drop.angle) * drop.length;
            
            this.ctx.moveTo(drop.x, drop.y);
            this.ctx.lineTo(endX, endY);
        } else {
            // 绘制普通雨滴
            const endX = drop.x + this.wind * drop.windInfluence * 10;
            const endY = drop.y + drop.length;
            
            this.ctx.moveTo(drop.x, drop.y);
            this.ctx.lineTo(endX, endY);
        }
        
        // 设置样式
        this.ctx.strokeStyle = `rgba(174, 213, 255, ${drop.opacity})`;
        this.ctx.lineWidth = drop.width;
        this.ctx.lineCap = 'round';
        this.ctx.stroke();
    }
    
    updateDrop(drop) {
        if (drop.isSplash) {
            // 更新水花
            drop.x += Math.cos(drop.angle) * drop.speed;
            drop.y += Math.sin(drop.angle) * drop.speed;
            drop.life--;
            
            // 水花消失
            if (drop.life <= 0) {
                return false;
            }
        } else {
            // 更新普通雨滴
            drop.x += this.wind * drop.windInfluence;
            drop.y += drop.speed;
            
            // 雨滴落地
            if (drop.y > this.canvas.height) {
                // 创建溅起效果
                this.createSplash(drop.x, this.canvas.height);
                return false;
            }
            
            // 雨滴移出屏幕左侧或右侧
            if (drop.x < -50 || drop.x > this.canvas.width + 50) {
                return false;
            }
        }
        
        return true;
    }
    
    animate(currentTime = 0) {
        // 计算FPS
        if (this.lastTime) {
            this.fps = Math.round(1000 / (currentTime - this.lastTime));
        }
        this.lastTime = currentTime;
        
        // 清空Canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 更新统计数据
        if (this.dropCountElement && this.fpsElement) {
            this.dropCountElement.textContent = this.drops.length;
            this.fpsElement.textContent = this.fps;
        }
        
        // 更新和绘制雨滴
        const activeDrops = [];
        
        for (const drop of this.drops) {
            if (this.updateDrop(drop)) {
                this.drawDrop(drop);
                activeDrops.push(drop);
            }
        }
        
        this.drops = activeDrops;
        
        // 补充雨滴
        if (this.isRaining && this.drops.length < 200) {
            for (let i = 0; i < 5; i++) {
                this.drops.push(this.createDrop());
            }
        }
        
        // 继续动画循环
        requestAnimationFrame((time) => this.animate(time));
    }
    
    setupMouseInteraction() {
        let mouseX = 0;
        let mouseY = 0;
        let mouseRadius = 100;
        
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // 鼠标周围的雨滴加速
            for (const drop of this.drops) {
                const dx = drop.x - mouseX;
                const dy = drop.y - mouseY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouseRadius) {
                    const force = (mouseRadius - distance) / mouseRadius;
                    drop.x += dx * force * 0.05;
                    drop.y += dy * force * 0.05;
                }
            }
        });
    }
    
    randomizeWind() {
        // 随机变化风力
        setInterval(() => {
            this.wind = Math.random() * 2 - 1; // -1 到 1
        }, 5000);
    }
    
    setIntensity(level) {
        const intensities = {
            light: 50,
            medium: 150,
            heavy: 300
        };
        
        // 调整雨滴数量
        const targetCount = intensities[level];
        const difference = targetCount - this.drops.length;
        
        if (difference > 0) {
            // 增加雨滴
            for (let i = 0; i < difference; i++) {
                this.drops.push(this.createDrop());
            }
        } else if (difference < 0) {
            // 减少雨滴（移除一些）
            this.drops = this.drops.slice(0, targetCount);
        }
    }
    
    toggle() {
        this.isRaining = !this.isRaining;
    }
}

// 初始化Canvas雨效果
let canvasRain;

window.addEventListener('DOMContentLoaded', () => {
    canvasRain = new CanvasRain();
});