# 🍭 多巴胺水果乐园 - 网页端体感互动切水果游戏 (儿童版)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Play%20Now-brightgreen?style=for-the-badge&logo=google-chrome&logoColor=white)](https://ghosthgy.github.io/gesture-fruit-ninja-kids/)

[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![GitHub Stars](https://img.shields.io/github/stars/ghosthgy/gesture-fruit-ninja-kids?style=flat-square&logo=github&label=Stars&color=gold)](https://github.com/ghosthgy/gesture-fruit-ninja-kids/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/ghosthgy/gesture-fruit-ninja-kids?style=flat-square&logo=github&label=Forks&color=orange)](https://github.com/ghosthgy/gesture-fruit-ninja-kids/network/members)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-00C4B6?style=flat-square&logo=google&logoColor=white)](https://github.com/google-ai-edge/mediapipe)
[![Web Audio API](https://img.shields.io/badge/Web_Audio-API-FF8B94?style=flat-square)](https://developer.mozilla.org/zh-CN/docs/Web/API/Web_Audio_API)
[![Pure Vanilla JS](https://img.shields.io/badge/JS-Vanilla-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/)

一款专为 **4岁低幼龄儿童** 量身打造的网页端**体感互动切水果游戏**。本项目无需任何专业体感外设，只需普通的电脑/平板摄像头即可畅玩。整体设计融合了前沿的 AI 视觉追踪技术与儿童心理学，为孩子们带来健康、欢快且零挫败感的奇幻水果盛宴！

---

## 🚀 快速体验 (Quick Start & Demo)

> ### **👉 🚀 [【点击这里立即在线试玩体感游戏】](https://ghosthgy.github.io/gesture-fruit-ninja-kids/)**
> 
> 💡 **温馨提示**：请确保设备带有摄像头，并在浏览器弹出提示时授予摄像头访问权限。如果您的设备没有摄像头，游戏会自动降级为鼠标/触摸控制模式，家长与宝贝同样可以畅玩！

---

## 🎨 项目三大亮点

> 🍒 **“零”外设体感交互**：借助 Google MediaPipe 算法在本地浏览器端实现高精度手势捕捉，让孩子的双手在空气中挥舞就能轻松切水果。
>
> 🎹 **纯算法音频合成**：基于 Web Audio API 纯代码合成声音，**不加载任何外部 `.mp3` 或 `.wav` 音频文件**，加载速度飞快，音色温和纯净。
>
> 🌈 **全面包容性心理设计**：摒弃传统游戏惩罚性机制（无炸弹、掉落不扣分），采用高饱和度马卡龙配色和大字号视觉，给予低龄儿童满满的安全感与成就感。

---

## 🛠️ 技术栈架构 (Tech Stack)

| 技术/框架 | 用途与作用 | 针对儿童优化的技术实现 |
| :--- | :--- | :--- |
| **Vite** | 极速本地构建与热重载 HMR 开发服务器 | 极速调试，无缝配合开发。 |
| **MediaPipe Hands** | 本地摄像头单手食指尖追踪算法 | 提取 8 号骨骼点 (INDEX_FINGER_TIP)，设置 `modelComplexity: 0` 保证低配平板 60fps 流畅运行。 |
| **HTML5 Canvas** | 游戏核心画面渲染引擎 | 通过 `window.devicePixelRatio` 缩放画质，防锯齿，保障大屏幕显示依然圆润清晰。 |
| **Web Audio API** | 纯底层波形及滑音合成音频系统 | 采用温和的三角波合成《两只老虎》BGM，避免使用尖锐波形，并用线性频率变化合成 Q 弹切中声。 |
| **Vanilla CSS/JS** | 零依赖的原生界面逻辑与微动效 | 实现 Q 弹果冻动画、彩虹刀芒粒子及溅射果汁物理效果。 |

---

## 🚀 核心功能特性

### 1. 视觉与体验 (Child-friendly Visuals)
*   **多巴胺马卡龙配色**：精选了樱花粉、柠檬黄、薄荷绿等高饱和度、低刺激性的色彩，保护儿童视力并激发快乐情绪。
*   **卡通拟人化水果**：绘制的西瓜、香蕉和苹果不仅具有圆润的边缘和精致 of 果肉细节，还自带蠢萌的“眨眼”和“微笑”表情。
*   **零挫败感机制**：**绝对无炸弹！** 水果掉落屏幕外不会扣分，反而会在底部溅起一个彩色的可爱气泡水花，给予积极反馈。

### 2. 镜面体感交互 (Camera Motion Integration)
*   **食指隔空切割**：只需伸出手指划过水果即可切开，不需要复杂的捏合或抓取动作，非常符合 4 岁儿童粗大动作发展阶段。
*   **镜面映射机制**：自动将摄像头捕获的水平坐标进行 `(1 - x)` 翻转映射，确保儿童挥动左手时，屏幕光标也向左移动。
*   **魔法旋转星星光标**：在指尖轨迹处实时绘制不断旋转、变换彩虹色泽的发光大星星，给孩子宛如“挥舞魔法棒”的奇幻体验。

### 3. 温和的音频反馈 (Sound Synthesis)
*   **开局和弦**：点击开始游戏后快速合成 C 大三和弦琶音，为孩子点亮“启动仪式感”。
*   **儿歌 BGM**：在背景自动循环播放《两只老虎》主旋律，严格限制背景音量以防吓到低龄儿童。
*   **Q弹切割音**：水果裂开瞬间，正弦波频率在 0.12s 内快速扫至高频（280Hz -> 620Hz），发出“啾”/“啵”的声音反馈。

### 4. 强大的自动降级与协作 (Robust Fallback)
*   **无缝降级**：若无摄像头设备或未授权使用权限，右上角状态徽章将自动切换为 `🖱️ 鼠标/触摸模式`，游戏完全可玩。
*   **亲子共玩设计**：鼠标/触摸输入与摄像头输入共存。当孩子站在远处挥手时，家长可以在身旁用鼠标直接辅助切割，极大增加亲子互动。

---

## 📁 目录结构 (Directory Structure)

```text
gesture-fruit-ninja-kids/
├── index.html            # 网页入口文件 (引入 Google 字体与 MediaPipe CDN 脚本)
├── package.json          # Vite 配置及依赖声明
├── vite.config.js        # Vite 路径配置文件 (相对基础路径适配 GitHub Pages)
├── src/
│   ├── main.js           # 游戏总控制器 (Canvas 逻辑、MediaPipe 手势跟踪与碰撞算法)
│   ├── audioManager.js   # 纯 Web Audio 声音合成模块 (BGM 及音效合成算法)
│   └── style.css         # 多巴胺视觉系统与 Q 弹按钮 CSS 动画
```

---

## ⏱️ 快速开始 (Getting Started)

要运行本项目，您的系统需要安装 [Node.js](https://nodejs.org/) 环境。

### 1. 克隆或解压项目到您的本地工作目录：
```bash
git clone https://github.com/ghosthgy/gesture-fruit-ninja-kids.git
cd gesture-fruit-ninja-kids
```

### 2. 安装 Vite 构建工具及依赖：
```bash
npm install
```

### 3. 运行本地开发服务器：
```bash
npm run dev
```

### 4. 在浏览器中打开：
控制台会输出一个类似下面的地址，在浏览器中打开即可：
```text
  ➜  Local:   http://localhost:5173/
```

> 💡 **摄像头权限提示**：首次进入游戏时，浏览器将弹出摄像头授权请求。点击“允许”即可开启完全的体感模式！如您拒绝，游戏将自动无缝降级至鼠标控制。

---

## 🧸 儿童体验设计与调优说明

*   **慢速抛物线**：低幼儿童对于快速运动的物体可能无法进行有效的眼手协调。我们调整了重力常数（`0.22`），使水果飞入屏幕后有长达 **1.2秒 ~ 1.5秒** 的空中缓滞悬浮期。
*   **大面积判定（Hitbox Extension）**：水果切割判定区在实际半径的基础上外扩了 **30 像素**。即使孩子的手指只是划过水果的边缘，也能成功切开。
*   **无突发噪音**：本游戏没有引入传统的“重低音碰撞”，所有切中声音均由清脆、微弱的高频滑音构成，让敏感的孩子玩得更安心。

---

## 🤝 开源与贡献 (Open Source & Contributing)

我们非常欢迎其他开发者、家长和教育工作者参与到本项目的建设中来！无论你是想优化核心手势算法、丰富水果设计，还是提供更多的儿童心理学交互建议，你的每一份贡献都极其宝贵。

你可以通过以下方式参与贡献：
- 🐛 **提交 Issue**：如果你在游玩或部署中遇到了 Bug，或者有关于儿童体验的改进建议，欢迎提交 Issue。
- 🔧 **提交 Pull Request (PR)**：如果你已经编写了优化代码（如新增特效、优化手势平滑度、适配移动端等），欢迎直接提交 PR。
- 💡 **探讨与交流**：如果你有新的想法，欢迎在 Discussions 或 Issue 中共同探讨如何利用 Web 技术为低幼儿童创造更多有温度、有趣味的互动体验。

期待你的加入，让我们一起为孩子们打造更快乐、无障碍的体感数字世界！✨

---

## 💖 鸣谢 (Acknowledgements)

- 🤖 感谢 **[Google MediaPipe](https://github.com/google-ai-edge/mediapipe)** 团队提供的轻量级手势识别算法支持，使我们能够在纯前端浏览器环境下实现极低延迟的手势坐标捕捉。
- 🎨 感谢所有关注儿童数字身心健康、提出宝贵体验与心理学建议的家长与开发者们。

---

祝小朋友们在多巴胺水果乐园里玩得开心！🎉
