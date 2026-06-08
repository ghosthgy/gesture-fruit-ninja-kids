/**
 * 网页端体感互动切水果游戏 - 音频管理器
 * 纯 Web Audio API 合成，无需加载外部音频，零延迟，音色温和适合 4 岁儿童
 */

class AudioManager {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    
    // BGM 《两只老虎》旋律频率及拍数
    this.tempo = 400; // 一拍的毫秒数 (400ms)
    this.melody = [
      { f: 261.63, b: 1 }, { f: 293.66, b: 1 }, { f: 329.63, b: 1 }, { f: 261.63, b: 1 }, // 两只老虎
      { f: 261.63, b: 1 }, { f: 293.66, b: 1 }, { f: 329.63, b: 1 }, { f: 261.63, b: 1 }, // 两只老虎
      { f: 329.63, b: 1 }, { f: 349.23, b: 1 }, { f: 392.00, b: 2 },                     // 跑得快
      { f: 329.63, b: 1 }, { f: 349.23, b: 1 }, { f: 392.00, b: 2 },                     // 跑得快
      { f: 392.00, b: 0.5 }, { f: 440.00, b: 0.5 }, { f: 392.00, b: 0.5 }, { f: 349.23, b: 0.5 }, { f: 329.63, b: 1 }, { f: 261.63, b: 1 }, // 一只没有耳朵
      { f: 392.00, b: 0.5 }, { f: 440.00, b: 0.5 }, { f: 392.00, b: 0.5 }, { f: 349.23, b: 0.5 }, { f: 329.63, b: 1 }, { f: 261.63, b: 1 }, // 一只没有尾巴
      { f: 293.66, b: 1 }, { f: 196.00, b: 1 }, { f: 261.63, b: 2 },                     // 真奇怪
      { f: 293.66, b: 1 }, { f: 196.00, b: 1 }, { f: 261.63, b: 2 }                      // 真奇怪
    ];
    this.melodyIndex = 0;
    this.bgmTimer = null;
    this.isBgmPlaying = false;
  }

  // 初始化 AudioContext（必须由用户手势触发）
  init() {
    if (this.ctx) return; // 避免重复初始化
    
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();
    
    // 主音量增益节点
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);
    this.masterGain.connect(this.ctx.destination);

    // 背景音乐专属音量节点（轻柔，不掩盖切割音效）
    this.bgmGain = this.ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.06, this.ctx.currentTime); // 6% 音量，非常柔和
    this.bgmGain.connect(this.masterGain);
  }

  // 播放游戏开始上升三和弦音效 (琶音 C4 -> E4 -> G4 -> C5)
  playStartSound() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
    const noteDelay = 0.08; // 快速上升
    const duration = 0.35;

    notes.forEach((freq, index) => {
      const startTime = now + index * noteDelay;
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      // 使用适合儿童的温和三角波
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);
      
      // 音量包络：防爆音淡入，平滑淡出
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(this.masterGain);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  }

  // 播放 Q 弹水果切开音效 (向上快速扫频 300Hz -> 650Hz)
  playSliceSound() {
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const now = this.ctx.currentTime;
    const duration = 0.12; // 0.12s 极速扫音，模拟“啾”的一声

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // 正弦波，最温和干净的音色
    osc.type = 'sine';
    
    // 扫频包络：从 280Hz 线性扫频至 620Hz
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.linearRampToValueAtTime(620, now + duration);

    // 音量包络
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.02); // 快速亮起
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration); // 极速收尾

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration);
  }

  // 启动背景音乐循环
  startBGM() {
    this.init();
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    this.melodyIndex = 0;
    this.playNextBgmNote();
  }

  // 递归调度播放下一个音符
  playNextBgmNote() {
    if (!this.isBgmPlaying || !this.ctx) return;

    const item = this.melody[this.melodyIndex];
    const duration = (item.b * this.tempo) / 1000; // 转为秒数
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // 采用三角波，音色偏笛子或卡通木琴，非常轻快
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(item.f, now);

    // 音符包络：防止爆音，留出 0.04s 间隙避免音符粘连
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.4, now + 0.03); // 柔和起音
    gain.gain.setValueAtTime(0.4, now + duration - 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration); // 淡出

    osc.connect(gain);
    gain.connect(this.bgmGain);

    osc.start(now);
    osc.stop(now + duration);

    // 指向下一个音符
    this.melodyIndex = (this.melodyIndex + 1) % this.melody.length;

    // 调度下一个音符的延时器
    this.bgmTimer = setTimeout(() => {
      this.playNextBgmNote();
    }, item.b * this.tempo);
  }

  // 停止背景音乐
  stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }
}

// 导出单例，全局共享同一个音频上下文
const audioManager = new AudioManager();
export default audioManager;
