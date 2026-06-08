/**
 * 网页端体感互动切水果游戏 - 终极整合版
 * 整合：
 * 1. MediaPipe Hands 单手食指尖体感定位 (带镜面翻转)
 * 2. Web Audio API 纯算法合成音效 (《两只老虎》BGM + Q弹扫频切中 + 三和弦开始)
 * 3. 自动降级至鼠标/触屏传统控制 (高鲁棒性)
 * 4. 魔法发光旋转星星光标，为 4 岁儿童提供奇幻视觉反馈
 */

import audioManager from './audioManager.js';

// --- 1. 特效粒子系统 ---

// 溅射果汁粒子
class JuiceParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = Math.random() * 6 + 4; // 4px ~ 10px 适合小宝宝看清的果汁滴
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 8 + 4;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed - 2; // 带有一点向上的初速度
    this.gravity = 0.3; // 重力使果汁下落
    this.alpha = 1.0;
    this.decay = Math.random() * 0.03 + 0.03; // 持续约 0.5s 消失
  }

  update(dt) {
    this.x += this.vx;
    this.vy += this.gravity;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    // 绘制小高光
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(this.x - this.radius * 0.3, this.y - this.radius * 0.3, this.radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// 水果掉落底部的可爱气泡水花
class SplashBubble {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = Math.random() * 10 + 5;
    this.vx = (Math.random() - 0.5) * 4;
    this.vy = -Math.random() * 4 - 2; // 向上飘动
    this.alpha = 0.8;
    this.decay = 0.04;
  }

  update(dt) {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.stroke();
    // 气泡内部填充微量白色
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.fill();
    ctx.restore();
  }
}

// 渐隐刀芒粒子
class BladeTrailParticle {
  constructor(x, y, color, size = 10) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.size = size;
    this.alpha = 1.0;
    this.decay = 0.07; // 消失较快
  }

  update() {
    this.alpha -= this.decay;
    this.size = Math.max(0.1, this.size - 0.4);
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// 魔法星星微粒子（跟随星星光标散落，营造梦幻体感效果）
class SparkleParticle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.radius = Math.random() * 4 + 2;
    this.vx = (Math.random() - 0.5) * 2;
    this.vy = (Math.random() - 0.5) * 2 - 1; // 缓慢斜向上落
    this.alpha = 1.0;
    this.decay = 0.04;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.alpha -= this.decay;
  }

  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.fillStyle = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// --- 2. 飘空夸奖特效字 (Praise Text) ---
class PraiseText {
  constructor(x, y) {
    const phrases = ['棒！', '真棒！', '太厉害啦！', '哇！', '真聪明！', '太好玩啦！', '大胜利！', '好球！'];
    const colors = ['#FF5E7E', '#FF8E53', '#FFAA00', '#2EC4B6', '#6C5CE7', '#FF007F'];
    
    this.x = x;
    this.y = y;
    this.text = phrases[Math.floor(Math.random() * phrases.length)];
    this.color = colors[Math.floor(Math.random() * colors.length)];
    
    this.vy = -3; // 向上飘动速度
    this.scale = 0.5;
    this.alpha = 1.0;
    
    // Q弹动画时间
    this.life = 0;
  }

  update(dt) {
    this.y += this.vy;
    this.life += dt;
    
    // 先快速放大，然后缓慢消失
    if (this.scale < 1.3) {
      this.scale += 0.15;
    }
    
    if (this.life > 400) {
      this.alpha -= 0.04;
    }
  }

  draw(ctx) {
    if (this.alpha <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, this.scale);
    
    // 卡通艺术字描边效果
    ctx.font = '700 36px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // 绘制白底描边
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.lineJoin = 'round';
    ctx.strokeText(this.text, 0, 0);
    
    // 绘制彩色实体字
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    
    ctx.restore();
  }
}

// --- 3. 水果分裂半截实体类 ---
class SlicedHalf {
  constructor(type, x, y, size, angle, isLeft, color, fleshColor) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.size = size;
    this.color = color;
    this.fleshColor = fleshColor;
    
    // 物理参数：两半往不同方向旋开
    const speedX = Math.random() * 4 + 2;
    this.vx = isLeft ? -speedX : speedX;
    this.vy = -Math.random() * 5 - 2; // 被切开瞬间微向上蹦
    this.gravity = 0.35;
    
    this.angle = angle;
    this.spin = isLeft ? -0.1 : 0.1; // 旋转角速度
    
    this.alpha = 1.0;
    this.isLeft = isLeft;
  }

  update(dt) {
    this.x += this.vx;
    this.vy += this.gravity;
    this.y += this.vy;
    this.angle += this.spin;
    
    // 缓慢淡出
    this.alpha -= 0.025;
  }

  draw(ctx) {
    if (this.alpha <= 0) return;
    
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    // 切口裁剪：左半边和右半边分别绘制半圆
    ctx.beginPath();
    if (this.isLeft) {
      ctx.arc(0, 0, this.size, Math.PI * 0.5, Math.PI * 1.5, false);
    } else {
      ctx.arc(0, 0, this.size, Math.PI * 1.5, Math.PI * 0.5, false);
    }
    ctx.closePath();
    ctx.clip();

    // 绘制内层果肉结构
    this.drawFruitContent(ctx);
    
    ctx.restore();
  }

  drawFruitContent(ctx) {
    const r = this.size;

    if (this.type === 'watermelon') {
      ctx.fillStyle = '#2E7D32';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.fleshColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4A2E2B';
      const seedOffsets = [
        {x: -r * 0.4, y: -r * 0.2}, {x: -r * 0.3, y: r * 0.3},
        {x: r * 0.4, y: -r * 0.2}, {x: r * 0.3, y: r * 0.3},
        {x: 0, y: r * 0.5}, {x: 0, y: -r * 0.5}
      ];
      for (const p of seedOffsets) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.07, 0, Math.PI * 2);
        ctx.fill();
      }
    } 
    else if (this.type === 'apple') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.fleshColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8D5B4C';
      ctx.beginPath();
      ctx.arc(-r * 0.15, 0, r * 0.08, 0, Math.PI * 2);
      ctx.arc(r * 0.15, 0, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    } 
    else if (this.type === 'banana') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.fleshColor;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5D4037';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- 4. 水果主体类 (Fruit Class) ---
class Fruit {
  constructor(canvasWidth, canvasHeight) {
    const types = ['watermelon', 'apple', 'banana'];
    this.type = types[Math.floor(Math.random() * types.length)];
    
    // 初始化定位与物理速度 (慢速版，适合 4 岁儿童)
    this.initPhysics(canvasWidth, canvasHeight);
    
    // 眨眼属性
    this.eyeState = 'normal';
    this.blinkTimer = 0;
    
    if (this.type === 'watermelon') {
      this.radius = 65;
      this.color = '#388E3C';
      this.fleshColor = '#FF4D6D';
      this.stripeColor = '#1B5E20';
    } else if (this.type === 'apple') {
      this.radius = 55;
      this.color = '#FF3B30';
      this.fleshColor = '#FFFDE7';
    } else if (this.type === 'banana') {
      this.radius = 48;
      this.color = '#FFD54F';
      this.fleshColor = '#FFF9C4';
    }

    this.angle = Math.random() * Math.PI * 2;
    this.spinSpeed = (Math.random() - 0.5) * 0.04;
    this.isSliced = false;
  }

  initPhysics(canvasWidth, canvasHeight) {
    this.x = canvasWidth * (0.15 + Math.random() * 0.7);
    this.y = canvasHeight + 80;
    
    const scaleFactor = canvasHeight / 900;
    this.vy = -(Math.random() * 5 + 13) * scaleFactor; // 向上初速度
    const targetCenterX = canvasWidth / 2;
    this.vx = ((targetCenterX - this.x) / canvasWidth) * (Math.random() * 4 + 4);
    
    this.gravity = 0.22 * scaleFactor; // 较低的重力加速度，增加在空中的漂浮时间
  }

  update(dt) {
    if (this.isSliced) return;

    this.x += this.vx;
    this.vy += this.gravity;
    this.y += this.vy;
    this.angle += this.spinSpeed;

    this.blinkTimer += dt;
    if (this.blinkTimer > 3000) {
      this.eyeState = Math.random() > 0.5 ? 'blink' : 'normal';
      this.blinkTimer = 0;
    }
    if (this.eyeState === 'blink' && this.blinkTimer > 150) {
      this.eyeState = 'normal';
    }
  }

  slice() {
    this.isSliced = true;
    return [
      new SlicedHalf(this.type, this.x, this.y, this.radius, this.angle, true, this.color, this.fleshColor),
      new SlicedHalf(this.type, this.x, this.y, this.radius, this.angle, false, this.color, this.fleshColor)
    ];
  }

  draw(ctx) {
    if (this.isSliced) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const r = this.radius;

    if (this.type === 'watermelon') {
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = this.stripeColor;
      ctx.lineWidth = r * 0.12;
      ctx.lineCap = 'round';
      for (let offset = -0.5; offset <= 0.5; offset += 0.33) {
        ctx.beginPath();
        ctx.ellipse(offset * r, 0, r * 0.15, r * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (this.type === 'apple') {
      ctx.strokeStyle = '#8D5B4C';
      ctx.lineWidth = r * 0.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.7);
      ctx.quadraticCurveTo(r * 0.2, -r * 1.2, r * 0.4, -r * 1.1);
      ctx.stroke();

      ctx.fillStyle = '#4ECA64';
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.95);
      ctx.quadraticCurveTo(r * 0.7, -r * 1.4, r * 0.8, -r * 0.9);
      ctx.quadraticCurveTo(r * 0.4, -r * 0.7, r * 0.2, -r * 0.95);
      ctx.fill();

      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(-r * 0.3, 0, r * 0.75, Math.PI * 0.4, Math.PI * 1.5, false);
      ctx.arc(r * 0.3, 0, r * 0.75, Math.PI * 1.5, Math.PI * 0.6, false);
      ctx.quadraticCurveTo(0, r * 0.9, -r * 0.3, r * 0.68);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.3, -r * 0.3, r * 0.25, r * 0.12, -Math.PI / 6, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'banana') {
      ctx.save();
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(-r * 0.3, 0, r * 1.0, -Math.PI * 0.45, Math.PI * 0.45, false);
      ctx.arc(-r * 0.15, 0, r * 0.88, Math.PI * 0.4, -Math.PI * 0.4, true);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#5E4037';
      ctx.beginPath();
      ctx.arc(0.25 * r, -0.72 * r, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.24 * r, 0.73 * r, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 可爱面部绘制
    this.drawFace(ctx, r);
    ctx.restore();
  }

  drawFace(ctx, r) {
    const eyeR = r * 0.08;
    const eyeSpacing = r * 0.28;
    const eyeY = -r * 0.06;

    ctx.fillStyle = '#4A2E2B';

    if (this.eyeState === 'blink') {
      ctx.lineWidth = r * 0.05;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#4A2E2B';
      ctx.beginPath();
      ctx.moveTo(-eyeSpacing - eyeR, eyeY);
      ctx.lineTo(-eyeSpacing + eyeR, eyeY);
      ctx.moveTo(eyeSpacing - eyeR, eyeY);
      ctx.lineTo(eyeSpacing + eyeR, eyeY);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-eyeSpacing, eyeY, eyeR, 0, Math.PI * 2);
      ctx.arc(eyeSpacing, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-eyeSpacing - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
      ctx.arc(eyeSpacing - eyeR * 0.3, eyeY - eyeR * 0.3, eyeR * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(255, 139, 148, 0.6)';
    ctx.beginPath();
    ctx.arc(-eyeSpacing * 1.3, eyeY + eyeR * 1.3, eyeR * 1.2, 0, Math.PI * 2);
    ctx.arc(eyeSpacing * 1.3, eyeY + eyeR * 1.3, eyeR * 1.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#4A2E2B';
    ctx.lineWidth = r * 0.05;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, r * 0.1, r * 0.1, 0, Math.PI, false);
    ctx.stroke();
  }
}

// --- 5. 彩虹刀痕线条管理类 ---
class BladeTrail {
  constructor() {
    this.points = [];
    this.maxAge = 180;
    this.rainbowColors = ['#FF4D6D', '#FF9F1C', '#FFD166', '#06D6A0', '#118AB2', '#8338EC'];
    this.colorIndex = 0;
  }

  addPoint(x, y) {
    const time = performance.now();
    const color = this.rainbowColors[this.colorIndex];
    this.colorIndex = (this.colorIndex + 1) % this.rainbowColors.length;
    this.points.push({ x, y, time, color });
  }

  update(timestamp) {
    while (this.points.length > 0 && timestamp - this.points[0].time > this.maxAge) {
      this.points.shift();
    }
  }

  draw(ctx) {
    if (this.points.length < 2) return;

    ctx.save();
    for (let i = 1; i < this.points.length; i++) {
      const p1 = this.points[i - 1];
      const p2 = this.points[i];
      const agePercent = (performance.now() - p2.time) / this.maxAge;
      const alpha = Math.max(0, 1 - agePercent);

      ctx.lineWidth = (i / this.points.length) * 16 + 2; 
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = p2.color;
      ctx.shadowColor = p2.color;
      ctx.shadowBlur = 10;
      ctx.globalAlpha = alpha;

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// --- 6. 游戏总控制器 (整合版) ---
class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    
    this.isPlaying = false;
    this.lastTime = 0;
    
    // 渲染图层队列
    this.fruits = [];
    this.slicedHalves = [];
    this.particles = [];
    this.praises = [];
    this.trail = new BladeTrail();

    // 记分板属性
    this.score = 0;
    this.scoreScale = 1.0;

    // 水果抛出间隔计时器 (慢版)
    this.spawnTimer = 0;
    this.spawnInterval = 2000;

    // 体感状态属性
    this.cameraActive = false;
    this.handPointer = { x: 0, y: 0, active: false };
    this.starAngle = 0;
    this.starColors = ['#FFD166', '#FF6B6B', '#4D96FF', '#6BCB77', '#F473B9'];
    this.starColorIndex = 0;
    this.starColorTimer = 0;

    this.initResize();
    this.initEvents();
    
    // 异步加载 MediaPipe
    this.initMediaPipe();

    // 启动主渲染循环
    requestAnimationFrame((t) => this.loop(t));
  }

  // 高 DPI 屏幕缩放自适应
  initResize() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.devicePixelRatio = window.devicePixelRatio || 1;
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    
    this.canvas.width = this.width * this.devicePixelRatio;
    this.canvas.height = this.height * this.devicePixelRatio;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    
    this.ctx.scale(this.devicePixelRatio, this.devicePixelRatio);
  }

  // 设置界面右上角的模式指示器
  setControlMode(mode) {
    const badge = document.getElementById('mode-badge');
    const icon = document.getElementById('mode-icon');
    const text = document.getElementById('mode-text');
    const videoElement = document.getElementById('webcam');
    
    if (mode === 'camera') {
      this.cameraActive = true;
      icon.textContent = '📷';
      text.textContent = '体感互动模式已开启';
      badge.style.borderColor = '#4ECA64';
      badge.style.color = '#2E7D32';
      badge.style.boxShadow = '0 8px 16px rgba(78, 202, 100, 0.3)';
      if (videoElement) {
        videoElement.classList.remove('hidden');
      }
    } else {
      this.cameraActive = false;
      this.handPointer.active = false;
      icon.textContent = '🖱️';
      text.textContent = '鼠标/触摸模式';
      badge.style.borderColor = '#FF8B94';
      badge.style.color = '#D83F60';
      badge.style.boxShadow = '0 8px 16px rgba(255, 139, 148, 0.3)';
      if (videoElement) {
        videoElement.classList.add('hidden');
      }
    }
  }

  // 初始化 MediaPipe Hands 检测
  initMediaPipe() {
    const videoElement = document.getElementById('webcam');
    
    // 检查 MediaPipe SDK 是否成功通过 CDN 加载
    if (typeof window.Hands === 'undefined' || typeof window.Camera === 'undefined') {
      console.warn("MediaPipe SDK 无法加载（可能处于离线环境或网络受限）。已自动切换为鼠标/触摸控制模式。");
      this.setControlMode('mouse');
      return;
    }

    try {
      const hands = new Hands({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
      });

      // 配置参数：最流畅、适合儿童、无冗余计算
      hands.setOptions({
        maxNumHands: 1,         // 只检测单手，防止多手干扰
        modelComplexity: 0,     // 最轻量骨骼模型，保证低配硬件的高帧率
        minDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

      hands.onResults((results) => {
        if (!this.isPlaying) return;
        
        // 如果抓取到手部坐标，定位食指尖 (第 8 个特征点)
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
          const landmarks = results.multiHandLandmarks[0];
          const indexTip = landmarks[8]; // INDEX_FINGER_TIP
          
          // 镜面映射：左右反转 x 轴
          const mappedX = this.width * (1 - indexTip.x);
          const mappedY = this.height * indexTip.y;
          
          this.handPointer.x = mappedX;
          this.handPointer.y = mappedY;
          this.handPointer.active = true;

          // 触发游戏滑痕与切割
          this.handleGameInteraction(mappedX, mappedY);
        } else {
          this.handPointer.active = false;
        }
      });

      // 获取麦克风/摄像头授权并启动捕获
      navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
        .then((stream) => {
          videoElement.srcObject = stream;
          
          const camera = new Camera(videoElement, {
            onFrame: async () => {
              await hands.send({ image: videoElement });
            },
            width: 640,
            height: 480
          });
          camera.start();
          this.setControlMode('camera');
        })
        .catch((err) => {
          console.warn("摄像头授权被拒或硬件占用。已平滑切换至鼠标/触屏交互模式：", err);
          this.setControlMode('mouse');
        });

    } catch (e) {
      console.error("初始化 MediaPipe Hands 遭遇异常，启动安全降级逻辑：", e);
      this.setControlMode('mouse');
    }
  }

  // 统一输入源分发器 (无论是手势 X/Y 还是鼠标/触碰 X/Y 均走此方法)
  handleGameInteraction(clientX, clientY) {
    if (!this.isPlaying) return;

    // 1. 添加彩虹刀芒痕迹
    this.trail.addPoint(clientX, clientY);

    // 2. 生成尾随气泡粒子
    const particleColors = ['#FF8B94', '#FFD3B6', '#BFFCC6', '#A8DADC', '#C7CEEA', '#FFDFD3'];
    const randomColor = particleColors[Math.floor(Math.random() * particleColors.length)];
    this.particles.push(new BladeTrailParticle(clientX, clientY, randomColor, Math.random() * 12 + 6));

    // 3. 溅射细微魔法星尘（如果是体感模式则多增加些）
    if (this.cameraActive) {
      for (let i = 0; i < 2; i++) {
        this.particles.push(new SparkleParticle(clientX, clientY, randomColor));
      }
    }

    // 4. 水果线段碰撞割裂检测
    this.checkSliceCollisions(clientX, clientY);
  }

  initEvents() {
    const startBtn = document.getElementById('start-btn');
    const uiOverlay = document.getElementById('ui-overlay');

    startBtn.addEventListener('click', () => {
      // 1. 启动 Web Audio API 算法声音（三和弦+BGM）
      audioManager.playStartSound();
      audioManager.startBGM();

      // 2. 淡出欢迎主界面，开始扔水果
      uiOverlay.classList.add('hidden');
      this.isPlaying = true;
      this.spawnFruitGroup();
    });

    // 绑定常规输入（确保非体感或体感失效时 100% 可玩）
    const onMoveInput = (x, y) => {
      this.handleGameInteraction(x, y);
    };

    // 鼠标点击划线
    let isMouseDown = false;
    window.addEventListener('mousedown', (e) => {
      isMouseDown = true;
      onMoveInput(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', (e) => {
      if (isMouseDown) {
        onMoveInput(e.clientX, e.clientY);
      }
    });
    window.addEventListener('mouseup', () => {
      isMouseDown = false;
    });

    // 触屏拖拽划线
    window.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        onMoveInput(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        onMoveInput(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
  }

  // 碰撞划切核心判定 (最短线段到点距离公式)
  checkSliceCollisions(currentX, currentY) {
    if (this.trail.points.length < 2) return;

    const p1 = this.trail.points[this.trail.points.length - 2];
    const p2 = this.trail.points[this.trail.points.length - 1];

    const x1 = p1.x;
    const y1 = p1.y;
    const x2 = p2.x;
    const y2 = p2.y;

    for (const fruit of this.fruits) {
      if (fruit.isSliced) continue;

      const cx = fruit.x;
      const cy = fruit.y;
      
      const dx = x2 - x1;
      const dy = y2 - y1;
      const segmentLenSq = dx * dx + dy * dy;

      let closestX = x1;
      let closestY = y1;

      if (segmentLenSq > 0) {
        let t = ((cx - x1) * dx + (cy - y1) * dy) / segmentLenSq;
        t = Math.max(0, Math.min(1, t));
        closestX = x1 + t * dx;
        closestY = y1 + t * dy;
      }

      const distSq = (cx - closestX) * (cx - closestX) + (cy - closestY) * (cy - closestY);
      
      // 极大的判定边界（水果自身半径 + 30px），方便 4 岁幼童操作
      const hitboxRadius = fruit.radius + 30;

      if (distSq < hitboxRadius * hitboxRadius) {
        this.cutFruit(fruit, closestX, closestY);
      }
    }
  }

  // 割碎水果处理
  cutFruit(fruit, hitX, hitY) {
    // 1. 分割成两半
    const halves = fruit.slice();
    this.slicedHalves.push(...halves);

    // 2. 播发算法音效 (啾啵声)
    audioManager.playSliceSound();

    // 3. 溅射多彩果汁粒子
    const juiceColor = fruit.fleshColor;
    const particleCount = 12 + Math.floor(Math.random() * 8);
    for (let i = 0; i < particleCount; i++) {
      this.particles.push(new JuiceParticle(fruit.x, fruit.y, juiceColor));
    }

    // 4. 加分与数字暴增效果
    this.score += 10;
    this.scoreScale = 1.6;

    // 5. 产生激励夸奖字
    this.praises.push(new PraiseText(fruit.x, fruit.y - 40));
  }

  spawnFruitGroup() {
    // 每次随机扔 1 到 3 个
    const count = Math.random() < 0.4 ? 1 : Math.random() < 0.85 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (this.isPlaying) {
          this.fruits.push(new Fruit(this.width, this.height));
        }
      }, i * 350);
    }
  }

  // 物理与状态更新 (Update)
  update(dt, timestamp) {
    const clampedDt = Math.min(dt, 100);

    // 1. 水果定时抛物线抛出
    if (this.isPlaying) {
      this.spawnTimer += clampedDt;
      if (this.spawnTimer >= this.spawnInterval) {
        this.spawnFruitGroup();
        this.spawnTimer = 0;
        this.spawnInterval = Math.max(1300, 2000 - (this.score * 3));
      }

      if (this.scoreScale > 1.0) {
        this.scoreScale -= (this.scoreScale - 1.0) * 0.15;
      }
    }

    // 2. 更新刀痕轨迹
    this.trail.update(timestamp);

    // 3. 旋转星星指示器颜色轮换与自转
    this.starAngle += 0.04;
    this.starColorTimer += clampedDt;
    if (this.starColorTimer > 150) {
      this.starColorIndex = (this.starColorIndex + 1) % this.starColors.length;
      this.starColorTimer = 0;
    }

    // 4. 更新水果位置
    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const fruit = this.fruits[i];
      fruit.update(clampedDt);

      // 掉落无扣分，而是触发气泡水花
      if (!fruit.isSliced && fruit.y > this.height + 150 && fruit.vy > 0) {
        const bubbleColor = fruit.type === 'watermelon' ? '#BFFCC6' : '#FFDFD3';
        for (let k = 0; k < 6; k++) {
          this.particles.push(new SplashBubble(fruit.x, this.height - 10, bubbleColor));
        }
        this.fruits.splice(i, 1);
      } else if (fruit.isSliced) {
        this.fruits.splice(i, 1);
      }
    }

    // 5. 更新已被切成两半飞散的水果
    for (let i = this.slicedHalves.length - 1; i >= 0; i--) {
      const sh = this.slicedHalves[i];
      sh.update(clampedDt);
      if (sh.alpha <= 0 || sh.y > this.height + 150) {
        this.slicedHalves.splice(i, 1);
      }
    }

    // 6. 更新炫彩特效粒子
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(clampedDt);
      if (p.alpha <= 0 || (p.size && p.size <= 0.1)) {
        this.particles.splice(i, 1);
      }
    }

    // 7. 更新浮空赞美词
    for (let i = this.praises.length - 1; i >= 0; i--) {
      const pr = this.praises[i];
      pr.update(clampedDt);
      if (pr.alpha <= 0) {
        this.praises.splice(i, 1);
      }
    }
  }

  // 画布重绘 (Render)
  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. 渐变天空背景 (若开启摄像头体感，降低背景渐变透明度，让底层的 AR 摄像头实时画面透上来)
    const gradient = this.ctx.createLinearGradient(0, 0, 0, this.height);
    const alpha = this.cameraActive ? 0.75 : 1.0;
    gradient.addColorStop(0, `rgba(190, 227, 248, ${alpha})`); // 糖果浅蓝
    gradient.addColorStop(0.5, `rgba(247, 250, 252, ${alpha})`); // 软白
    gradient.addColorStop(1, `rgba(255, 245, 245, ${alpha})`); // 梦幻草莓粉
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // 2. 绘制残骸两半
    for (const sh of this.slicedHalves) {
      sh.draw(this.ctx);
    }

    // 3. 绘制完整飞行水果
    for (const fruit of this.fruits) {
      fruit.draw(this.ctx);
    }

    // 4. 绘制粒子
    for (const p of this.particles) {
      p.draw(this.ctx);
    }

    // 5. 绘制浮空汉字
    for (const pr of this.praises) {
      pr.draw(this.ctx);
    }

    // 6. 绘制滑动线条
    this.trail.draw(this.ctx);

    // 7. 如果体感激活且手势定位在线，绘制闪烁旋转“魔法星星”指示器光标
    if (this.cameraActive && this.handPointer.active) {
      this.drawMagicStar(
        this.ctx, 
        this.handPointer.x, 
        this.handPointer.y, 
        5, 
        28, 
        12, 
        this.starColors[this.starColorIndex]
      );
    }

    // 8. 绘制顶部胶囊计分板
    if (this.isPlaying) {
      this.drawScoreHUD();
    } else {
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      this.ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  // 绘制炫酷魔法发光星星
  drawMagicStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(this.starAngle);
    
    // 渐变发光星体
    ctx.fillStyle = color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.shadowColor = color;
    ctx.shadowBlur = 15;

    ctx.beginPath();
    ctx.moveTo(0, -outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = Math.cos(rot) * outerRadius;
      y = Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = Math.cos(rot) * innerRadius;
      y = Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(0, -outerRadius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
  }

  // 绘制顶部圆润计分板
  drawScoreHUD() {
    this.ctx.save();
    const barW = 200;
    const barH = 65;
    const barX = this.width / 2 - barW / 2;
    const barY = 20;
    const radius = 30;

    // 阴影底衬
    this.ctx.fillStyle = 'rgba(255, 139, 148, 0.3)';
    this.ctx.beginPath();
    this.ctx.roundRect(barX, barY + 4, barW, barH, radius);
    this.ctx.fill();

    // 粉色胶囊外壳
    this.ctx.fillStyle = '#FF8B94';
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 5;
    this.ctx.beginPath();
    this.ctx.roundRect(barX, barY, barW, barH, radius);
    this.ctx.fill();
    this.ctx.stroke();

    // 居中缩放绘制文字
    this.ctx.translate(this.width / 2, barY + barH / 2 + 2);
    this.ctx.scale(this.scoreScale, this.scoreScale);

    this.ctx.font = '700 32px "Fredoka", sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 6;
    this.ctx.lineJoin = 'round';
    this.ctx.strokeText(this.score, 0, 0);

    this.ctx.fillStyle = '#4A2E2B';
    this.ctx.fillText(this.score, 0, 0);

    this.ctx.restore();
  }

  loop(timestamp) {
    if (!this.lastTime) this.lastTime = timestamp;
    const dt = timestamp - this.lastTime;
    this.lastTime = timestamp;

    this.update(dt, timestamp);
    this.render();

    requestAnimationFrame((t) => this.loop(t));
  }
}

// 页面加载完成后自动启动游戏
window.addEventListener('DOMContentLoaded', () => {
  window.game = new Game();
});
