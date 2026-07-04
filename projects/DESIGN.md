# DESIGN.md

## Design Tokens

### 色彩

- **主色**：极光青 #00D4FF（品牌色，用于语音按钮、状态指示）
- **背景**：
  - 深空蓝渐变：`linear-gradient(135deg, #0A0E1A 0%, #0F1828 50%, #0A1628 100%)`
  - 页面底色：#080B14
  - 卡片/气泡：#0F1420
- **状态色**：
  - idle：灰色 #94A3B8
  - listening：极光青 #00D4FF
  - processing：星云紫 #8B5CF6
  - speaking：天际蓝 #38BDF8

### 字体

- **字体族**：系统默认 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif
- **标题**：font-size: 1.25rem, font-weight: 600
- **正文**：font-size: 1rem, font-weight: 400
- **辅助文字**：font-size: 0.875rem, font-weight: 400

### 圆角

- **按钮**：border-radius: 9999px（圆形语音按钮）
- **卡片/气泡**：border-radius: 1rem
- **输入框**：border-radius: 0.5rem

### 发光效果

- **语音按钮光晕**：box-shadow: 0 0 30px rgba(0, 212, 255, 0.3)
- **状态指示点**：animate-pulse 动画

### 玻璃拟态（Glassmorphism）

- **助手气泡**：
  - 背景：`rgba(15, 24, 40, 0.6)`
  - 模糊：`backdrop-filter: blur(12px)`
  - 边框：`1px solid rgba(255, 255, 255, 0.08)`
  - 内阴影：`inset 0 1px 0 rgba(255, 255, 255, 0.05)`

### 动画

- **呼吸光晕**：语音按钮按下时，光晕以 2s 周期呼吸缩放
- **slideIn**：新消息从下方滑入，`translateY(20px) → translateY(0)`，时长 300ms

---

## 设计意象

**未来电动汽车座舱，夜幕下城市快速路。**

深蓝黑界面如同无星夜空，亮青色光带从底部升起——语音助手正在聆听。信息以高对比度浮现在深色画布上，发光但不刺眼，科技但冰冷中有温度。

助手气泡如同悬浮在座舱中的全息投影，半透明玻璃质感，背景光晕若隐若现。语音按钮按下时，呼吸光晕如同引擎启动，能量在指尖流动。

---

## 设计禁忌

1. 禁止使用纯白 #FFFFFF 作为背景
2. 禁止超过 3 种状态色同时出现
3. 禁止装饰性光效（每个光效必须传达状态）
4. 禁止降低核心文字对比度（必须 ≥ 7:1）
5. 禁止使用不透明的助手气泡背景（必须保持玻璃拟态效果）