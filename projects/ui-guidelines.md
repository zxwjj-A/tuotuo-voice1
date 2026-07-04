# UI Guidelines — 拖拖语音助手

> 本文档是拖拖项目的 UI 设计规范，所有前端代码必须遵循本文档中定义的 Design Tokens、组件规范、动画规范与设计禁忌。
>
> **视觉风格：极光青蓝 · 未来座舱**

---

## 1. 设计理念

### 1.1 意象锚点

**未来电动汽车的座舱，夜幕下城市快速路。**

中控大屏亮起，深蓝黑的界面如同无星的夜空。一条亮青色的光带从底部升起——那是语音助手正在聆听。所有信息以高对比度浮现在深色画布上，发光但不刺眼，科技但冰冷中有温度。像极光划过座舱，安静而精确。

### 1.2 设计原则

| 原则 | 含义 | 检验标准 |
|------|------|----------|
| **深邃沉浸** | 深色背景营造座舱沉浸感，信息如悬浮于暗空间 | 白色像素面积 < 15% |
| **光即语言** | 发光效果不是装饰，是状态传达的核心手段 | 不看文字也能通过光色分辨系统状态 |
| **一眼可读** | 关键信息 0.5 秒内可识别 | 核心文字对比度 ≥ 7:1 (WCAG AAA) |
| **拇指可达** | 核心交互在单手握持拇指热区内 | 语音按钮位于屏幕底部 1/3 区域 |
| **克制装饰** | 发光服务于信息传达，不为炫技 | 每个光效都能回答"它在告诉用户什么" |

---

## 2. 配色系统（Design Tokens）

### 2.1 色板总览

```
┌──────────────────────────────────────────────────────────┐
│  背景层 — 深蓝黑基调                                      │
│  ┌──────────────────────────────────────────────────┐    │
│  │  --bg-base         #080B14   页面底色（深海蓝黑）   │    │
│  │  --bg-surface      #0F1420   卡片/气泡背景         │    │
│  │  --bg-elevated     #151B2B   浮层/弹窗背景         │    │
│  │  --bg-input        #0C1019   输入区域背景           │    │
│  └──────────────────────────────────────────────────┘    │
│                                                           │
│  品牌色 — 亮青/荧光湖蓝                                    │
│  ┌──────────────────────────────────────────────────┐    │
│  │  --cyan            #00D4FF   品牌主色（极光青）     │    │
│  │  --cyan-bright     #33E0FF   亮色（光晕高光）       │    │
│  │  --cyan-dim        #0099CC   暗色（弱化态）         │    │
│  │  --cyan-deep       #006688   深色（背景融合）       │    │
│  │  --cyan-glow       rgba(0,212,255,0.15)  光晕底色  │    │
│  └──────────────────────────────────────────────────┘    │
│                                                           │
│  状态色 — 四态四色                                         │
│  ┌──────────────────────────────────────────────────┐    │
│  │  idle:       --text-secondary                    │    │
│  │  listening:  --cyan          正在聆听（极光青）     │    │
│  │  processing: --violet        思考中（星云紫）       │    │
│  │  speaking:   --sky           播报中（天际蓝）       │    │
│  │                                                    │    │
│  │  --violet        #8B5CF6     星云紫                │    │
│  │  --violet-dim    #6D28D9                          │    │
│  │  --sky           #38BDF8     天际蓝                │    │
│  │  --sky-dim       #0284C7                          │    │
│  └──────────────────────────────────────────────────┘    │
│                                                           │
│  文字层                                                    │
│  ┌──────────────────────────────────────────────────┐    │
│  │  --text-primary    #E8ECF4   主文字（冷白）         │    │
│  │  --text-secondary  #7A8599   次要文字（蓝灰）       │    │
│  │  --text-tertiary   #4A5568   辅助文字（暗蓝灰）     │    │
│  │  --text-disabled   #2D3748   禁用文字              │    │
│  │  --text-on-cyan    #080B14   青色底上的深色文字     │    │
│  └──────────────────────────────────────────────────┘    │
│                                                           │
│  功能色                                                    │
│  ┌──────────────────────────────────────────────────┐    │
│  │  --error           #FF4D6A   错误（玫红）          │    │
│  │  --success         #00E599   成功（翡翠绿）        │    │
│  │  --warning         #FFB800   警告（琥珀）          │    │
│  │  --border          #1A2035   边框/分割线           │    │
│  │  --border-active   #00D4FF33 激活态边框（青透）    │    │
│  └──────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

### 2.2 语音状态配色映射

语音状态是拖拖最核心的视觉表达。每个状态通过**光色 + 动效 + 文字**三重传达：

| 状态 | 主色 | 光晕色 | 含义 | 视觉表现 |
|------|------|--------|------|----------|
| `idle` | `--text-secondary` | 无 | 静默待命 | 按钮暗灰，无光晕，无动画 |
| `listening` | `--cyan` | `rgba(0,212,255,0.3)` | 正在聆听 | 按钮青色双层发光圆环 + 波形跳动 |
| `processing` | `--violet` | `rgba(139,92,246,0.3)` | 思考中 | 按钮紫色脉冲光晕 + 三点加载 |
| `speaking` | `--sky` | `rgba(56,189,248,0.3)` | 正在播报 | 按钮蓝色平缓波形 + 柔和呼吸 |

### 2.3 配色使用规则

1. **背景不使用纯黑 `#000`**，使用带蓝调的 `#080B14`，营造深邃座舱感
2. **品牌青色仅用于关键元素**：语音按钮、用户消息气泡、品牌标识、激活态。禁止大面积铺满
3. **状态色互不混用**：listening 永远是青色，processing 永远是紫色，speaking 永远是蓝色
4. **文字颜色使用冷白 + 蓝灰四级**，不使用暖色文字
5. **发光效果使用 `box-shadow` + 透明度渐变**，不使用 CSS `filter: blur` 做大面积模糊
6. **边框极少使用**，仅用于头像细描边（1px 白色 20% 透明）和分割线，不用于卡片描边

### 2.4 Tailwind CSS 4 Token 注册

```css
/* globals.css */
@theme {
  /* 背景 */
  --color-bg-base: #080B14;
  --color-bg-surface: #0F1420;
  --color-bg-elevated: #151B2B;
  --color-bg-input: #0C1019;

  /* 品牌色 */
  --color-cyan: #00D4FF;
  --color-cyan-bright: #33E0FF;
  --color-cyan-dim: #0099CC;
  --color-cyan-deep: #006688;

  /* 状态色 */
  --color-violet: #8B5CF6;
  --color-violet-dim: #6D28D9;
  --color-sky: #38BDF8;
  --color-sky-dim: #0284C7;

  /* 文字 */
  --color-text-primary: #E8ECF4;
  --color-text-secondary: #7A8599;
  --color-text-tertiary: #4A5568;
  --color-text-disabled: #2D3748;
  --color-text-on-cyan: #080B14;

  /* 功能色 */
  --color-error: #FF4D6A;
  --color-success: #00E599;
  --color-warning: #FFB800;
  --color-border: #1A2035;
}
```

---

## 3. 字体排版

### 3.1 字体族

| 用途 | 字体 | 回退 | 说明 |
|------|------|------|------|
| 中文正文 | `Noto Sans SC` | `PingFang SC`, `Microsoft YaHei` | 清晰、现代、免费 |
| 英文/数字 | `Inter` | `system-ui`, `sans-serif` | 数字等宽，界面数字对齐美观 |
| 代码/特殊 | `JetBrains Mono` | `monospace` | 仅用于技术内容展示 |

```css
/* globals.css — 使用 CN 域名 */
@import "https://fonts.googleapis.cn/css2?family=Inter:wght@400;500;600;700&family=Noto+Sans+SC:wght@400;500;700&display=swap";

@theme {
  --font-sans: 'Inter', 'Noto Sans SC', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;
}
```

### 3.2 字号体系

| Token | 大小 | 行高 | 字重 | 用途 |
|-------|------|------|------|------|
| `text-display` | 28px | 36px | 700 | 空状态引导语 |
| `text-h1` | 22px | 30px | 600 | 页面标题（如"拖拖"） |
| `text-h2` | 18px | 26px | 600 | 区块标题 |
| `text-body-lg` | 16px | 24px | 400 | 对话消息正文 |
| `text-body` | 14px | 22px | 400 | 一般文字、状态提示 |
| `text-caption` | 12px | 18px | 400 | 时间戳、辅助说明 |
| `text-button` | 16px | 24px | 500 | 按钮文字 |

### 3.3 排版规则

1. **对话消息使用 `text-body-lg`（16px）**，驾驶场景下需要大字号保证可读性
2. **用户消息（青色底）内文字使用 `--text-on-cyan` 深色**，保证在亮色底上的对比度
3. **助手消息（深色底）内文字使用 `--text-primary` 冷白**
4. **实时识别的临时文字使用 `text-body` + `--text-tertiary` 色**，与正式消息区分
5. **时间戳使用 `text-caption` + `--text-tertiary`**，不抢视觉焦点
6. **中文与英文/数字之间加半角空格**，提升排版呼吸感
7. **单行文字最大宽度不超过 32 个中文字符**，超出换行

---

## 4. 间距与布局

### 4.1 间距系统

基于 4px 网格：

| Token | 值 | 用途 |
|-------|-----|------|
| `space-1` | 4px | 图标与文字间距 |
| `space-2` | 8px | 紧凑元素间距 |
| `space-3` | 12px | 消息气泡间距、气泡内边距 |
| `space-4` | 16px | 页面左右边距、标准间距 |
| `space-5` | 20px | 区块间距 |
| `space-6` | 24px | 大区块间距、底部安全区 |
| `space-8` | 32px | 语音区与对话区间距 |

### 4.2 布局结构

```
┌──────────────────────────────────────┐
│  Header (h: 56px, fixed top)         │  ← 标题"拖拖" + 设置入口
│  bg: --bg-base                       │
│  border-bottom: 1px --border         │
├──────────────────────────────────────┤
│                                      │
│  ChatView (flex-1, overflow-y: auto) │  ← 消息列表
│                                      │
│  - 消息气泡间距: space-3 (12px)      │
│  - 左右边距: space-4 (16px)          │
│  - 底部留白: space-8 (32px)          │
│                                      │
├──────────────────────────────────────┤
│  TranscriptPreview (条件渲染)         │  ← 实时识别文字（灰色临时文字）
│  h: auto, max 48px                   │
│  bg: --bg-base + 顶部渐变遮罩         │
├──────────────────────────────────────┤
│  VoicePanel (h: ~180px)              │  ← 核心语音交互区
│  - VoiceWaveform: h 48px             │
│  - VoiceButton: 72x72px             │
│  - 底部安全区: env(safe-area-inset)  │
├──────────────────────────────────────┤
│  StatusBar (h: 32px, fixed bottom)   │  ← 状态文字
│  bg: --bg-base                       │
└──────────────────────────────────────┘
```

### 4.3 布局规则

1. **最大内容宽度 480px**，居中显示。桌面端打开时内容居中，背景填充
2. **语音按钮位于底部中央**，距屏幕底边至少 `calc(env(safe-area-inset-bottom) + 24px)`
3. **消息气泡最大宽度 80%**，用户消息靠右，助手消息靠左
4. **页面使用 `100dvh`（动态视口高度）**，适配移动端浏览器地址栏收缩
5. **所有可点击区域最小 48x48px**，语音按钮 72x72px
6. **语音区与对话区之间保留 32px 间距**，呼吸感充足

---

## 5. 组件样式规范

### 5.1 语音按钮（VoiceButton）— 核心交互元素

语音按钮是拖拖的视觉焦点，通过发光圆环和波形传达系统状态。

**结构拆解：**

```
            idle                         listening
     ┌──────────────┐           ┌──────────────────────┐
     │              │           │    ╭─ 外环(青色30%) ─╮  │
     │   ┌──────┐   │           │    │  ╭─内环(青60%)─╮ │  │
     │   │  🎤  │   │           │    │  │   ┌─────┐   │ │  │
     │   │ 灰色 │   │           │    │  │   │ 🎤  │   │ │  │
     │   └──────┘   │           │    │  │   │ 白色 │   │ │  │
     │   暗灰底色    │           │    │  │   └─────┘   │ │  │
     └──────────────┘           │    │  ╰─────────────╯ │  │
                                │    ╰──────────────────╯  │
                                │     双层发光青色圆环       │
                                └──────────────────────┘

         processing                   speaking
     ┌──────────────────┐     ┌──────────────────────┐
     │    ╭─紫色光晕──╮  │     │    ╭─蓝色光晕──╮      │
     │    │  ◌ ◌ ◌   │  │     │    │   ～～～   │      │
     │    │  白色加载点 │  │     │    │  蓝色波形  │      │
     │    ╰───────────╯  │     │    ╰───────────╯      │
     └──────────────────┘     └──────────────────────┘
```

| 属性 | 值 |
|------|-----|
| 按钮本体尺寸 | 72 x 72px（正圆） |
| 按钮本体背景 | `white`（白色填充） |
| 按钮本体图标 | 麦克风图标，24x24px，`--bg-base` 深色 |
| 点击热区 | 80 x 80px（含透明扩展区） |
| 内发光环 | `ring` 效果，2px，状态色 60% 透明 |
| 外发光环 | `box-shadow`，扩散 16px，状态色 30% 透明 |
| 最外光晕 | `box-shadow`，扩散 32px，状态色 15% 透明 |

**各状态详细样式：**

| 状态 | 按钮背景 | 图标色 | 内环 | 外环 | 光晕 |
|------|----------|--------|------|------|------|
| `idle` | `#1A2035` | `#7A8599` | 无 | 无 | 无 |
| `listening` | `white` | `#080B14` | `#00D4FF` 60% | `#00D4FF` 30% | `#00D4FF` 15% 扩散32px |
| `processing` | `white` | `#080B14` | `#8B5CF6` 60% | `#8B5CF6` 30% | `#8B5CF6` 15% 扩散32px |
| `speaking` | `white` | `#080B14` | `#38BDF8` 60% | `#38BDF8` 30% | `#38BDF8` 15% 扩散32px |

### 5.2 消息气泡（MessageBubble）

| 属性 | 用户消息（右） | 助手消息（左） |
|------|---------------|---------------|
| 背景色 | `--cyan`（亮青色实底） | `--bg-surface`（深灰蓝实底） |
| 文字色 | `--text-on-cyan`（深色文字） | `--text-primary`（冷白文字） |
| 圆角 | `18px 18px 4px 18px` | `18px 18px 18px 4px` |
| 最大宽度 | 80% | 80% |
| 内边距 | `12px 16px` | `12px 16px` |
| 气泡尾巴 | 右下角小三角（4px） | 左下角小三角（4px） |
| 阴影 | 无（亮色底自带视觉权重） | `0 2px 8px rgba(0,0,0,0.2)`（微弱阴影） |
| 入场动画 | 从右滑入 + 淡入 (200ms) | 从左滑入 + 淡入 (200ms) |

**气泡尾巴实现：**
```css
/* 用户气泡尾巴（右下角） */
.user-tail::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: -6px;
  width: 12px;
  height: 12px;
  background: var(--color-cyan);
  clip-path: polygon(0 0, 100% 100%, 0 100%);
  border-radius: 0 0 0 4px;
}

/* 助手气泡尾巴（左下角） */
.assistant-tail::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: -6px;
  width: 12px;
  height: 12px;
  background: var(--color-bg-surface);
  clip-path: polygon(100% 0, 0 100%, 100% 100%);
  border-radius: 0 0 4px 0;
}
```

### 5.3 语音波形（VoiceWaveform）

| 属性 | 值 |
|------|-----|
| 高度 | 48px |
| 宽度 | 100%（最大 320px） |
| 波形条数 | 32 根 |
| 波形条宽度 | 3px |
| 波形条间距 | 5px |
| 波形条圆角 | 1.5px（全圆角） |
| listening 波形 | `--cyan` → `--cyan-dim` 渐变，带发光 |
| speaking 波形 | `--sky` → `--sky-dim` 渐变，平缓 |
| 波形发光 | `filter: drop-shadow(0 0 4px var(--color-cyan))` |
| 动画帧率 | 60fps（`requestAnimationFrame`） |
| idle 状态 | 不渲染（从 DOM 移除） |

### 5.4 状态条（StatusBar）

| 属性 | 值 |
|------|-----|
| 高度 | 32px |
| 背景 | `--bg-base` + 顶部 1px `--border` |
| 文字 | `text-caption` + 当前状态色 |
| 位置 | 底部固定（`fixed bottom`） |
| 文字示例 | "拖拖正在聆听..." / "拖拖在思考..." / "正在播报..." |
| 入场动画 | 从底部滑入 (150ms ease-out) |

### 5.5 Header

| 属性 | 值 |
|------|-----|
| 高度 | 56px |
| 背景 | `--bg-base` |
| 底部边框 | 1px `--border` |
| 标题 | "拖拖"，`text-h1`，`--cyan` 色 |
| 右侧图标 | 设置齿轮，20x20px，`--text-secondary` 色 |
| 位置 | 顶部固定（`fixed top`） |

### 5.6 空状态引导（EmptyState）

| 属性 | 值 |
|------|-----|
| 图标 | 麦克风图标，48x48px，`--text-tertiary` |
| 标题 | "和拖拖说句话吧"，`text-display`，`--text-secondary` |
| 副标题 | "点击麦克风开始对话"，`text-body`，`--text-tertiary` |
| 布局 | 垂直居中，图标与文字间距 `space-4` |

### 5.7 圆角系统

| Token | 值 | 用途 |
|-------|-----|------|
| `rounded-sm` | 8px | 小元素（标签、输入框） |
| `rounded-md` | 12px | 卡片、面板 |
| `rounded-lg` | 18px | 消息气泡 |
| `rounded-xl` | 24px | 大面板、弹窗 |
| `rounded-full` | 50% | 圆形按钮、头像 |

### 5.8 阴影与光晕系统

拖拖的视觉层级**不依赖传统阴影**，而是通过**发光效果（glow）**区分层级和状态：

| Token | 值 | 用途 |
|-------|-----|------|
| `shadow-subtle` | `0 2px 8px rgba(0,0,0,0.2)` | 助手气泡微弱阴影 |
| `shadow-elevated` | `0 8px 24px rgba(0,0,0,0.4)` | 浮层、弹窗 |
| `glow-cyan` | `0 0 16px rgba(0,212,255,0.3), 0 0 32px rgba(0,212,255,0.15)` | listening 按钮光晕 |
| `glow-violet` | `0 0 16px rgba(139,92,246,0.3), 0 0 32px rgba(139,92,246,0.15)` | processing 按钮光晕 |
| `glow-sky` | `0 0 16px rgba(56,189,248,0.3), 0 0 32px rgba(56,189,248,0.15)` | speaking 按钮光晕 |
| `glow-cyan-soft` | `0 0 8px rgba(0,212,255,0.15)` | 波形条发光 |

---

## 6. 交互与动效规范

### 6.1 动画性格

每个语音状态有独立的动画性格——动画是状态的视觉翻译：

| 状态 | 动画性格 | 节奏 | 比喻 |
|------|----------|------|------|
| `idle` | 静止、沉默 | 无动画 | 沉睡的助手 |
| `listening` | 敏感、有生命力 | 快速响应音量变化 | 竖起的耳朵，极光跳动 |
| `processing` | 克制、稳定 | 匀速循环 | 星云旋转，思考中的大脑 |
| `speaking` | 流畅、舒缓 | 平缓波动 | 溪流潺潺，声音在流淌 |

### 6.2 缓动曲线

| Token | 值 | 用途 |
|-------|-----|------|
| `ease-default` | `cubic-bezier(0.4, 0, 0.2, 1)` | 通用过渡 |
| `ease-enter` | `cubic-bezier(0, 0, 0.2, 1)` | 元素进入（淡入、滑入） |
| `ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | 元素退出（淡出、滑出） |
| `ease-spring` | spring(stiffness: 300, damping: 20) | 按钮回弹、物理交互 |
| `ease-breathe` | `cubic-bezier(0.4, 0, 0.6, 1)` | 呼吸光晕、脉冲 |

### 6.3 动画时长

| 类型 | 时长 | 示例 |
|------|------|------|
| 微交互 | 100~150ms | 按钮按下、hover 变色 |
| 标准过渡 | 200~250ms | 消息气泡入场、状态切换 |
| 页面过渡 | 300~350ms | 页面切换、面板展开 |
| 循环动画 | 1500~2500ms | 呼吸光晕、加载脉冲 |

### 6.4 具体动画定义

#### 语音按钮 — 状态切换

```typescript
// Framer Motion — 按钮背景色、光晕、缩放同时过渡
animate={{
  backgroundColor: isIdle ? '#1A2035' : '#FFFFFF',
  scale: isPressed ? 0.92 : 1,
  boxShadow: glowShadow, // 根据状态切换 glow-cyan / glow-violet / glow-sky / none
}}
transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
```

#### 语音按钮 — 按下回弹

```typescript
// Framer Motion
whileTap={{ scale: 0.92 }}
transition={{ type: 'spring', stiffness: 300, damping: 20 }}
```

#### 呼吸光晕（listening 状态）

```typescript
// 双层光晕透明度交替呼吸
// 内环：opacity 0.4 → 0.7 → 0.4
// 外环：opacity 0.2 → 0.4 → 0.2（延迟 200ms）
animate={{ opacity: [0.4, 0.7, 0.4] }}
transition={{ duration: 2, repeat: Infinity, ease: [0.4, 0, 0.6, 1] }}
```

#### 加载脉冲（processing 状态）

```typescript
// 三个圆点依次缩放 + 光晕脉冲
// 圆点：scale 1 → 1.3 → 1，依次延迟 200ms
// 光晕：opacity 0.2 → 0.5 → 0.2，周期 1.5s
animate={{ scale: [1, 1.3, 1] }}
transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.2 }}
```

#### 消息气泡入场

```typescript
// 用户消息：从右侧滑入
initial={{ opacity: 0, x: 16, scale: 0.96 }}
animate={{ opacity: 1, x: 0, scale: 1 }}
transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}

// 助手消息：从左侧滑入
initial={{ opacity: 0, x: -16, scale: 0.96 }}
animate={{ opacity: 1, x: 0, scale: 1 }}
transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
```

#### 波形动画（listening 状态）

```typescript
// Canvas 绘制，requestAnimationFrame 驱动
// 每根波形条高度 = baseHeight + volume * randomFactor
// 颜色：线性渐变 --cyan → --cyan-dim
// 发光：filter: drop-shadow(0 0 4px var(--color-cyan))
// 波形条从中心向两侧对称分布，中间高两侧低
```

#### 打字机光标（流式文字）

```css
@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
.cursor {
  display: inline-block;
  width: 2px;
  height: 1em;
  background: var(--color-cyan);
  animation: blink 1s step-end infinite;
  margin-left: 2px;
  vertical-align: text-bottom;
}
```

#### 状态条文字切换

```typescript
// 旧文字向上淡出 + 新文字从下淡入
<AnimatePresence mode="wait">
  <motion.span
    key={statusText}
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -8 }}
    transition={{ duration: 0.15 }}
  >
    {statusText}
  </motion.span>
</AnimatePresence>
```

### 6.5 动画规则

1. **尊重 `prefers-reduced-motion`**：用户开启减少动画时，所有动画降级为 150ms 淡入淡出
2. **波形动画使用 `requestAnimationFrame`**，不使用 CSS animation 或 setInterval
3. **动画结束后清理 `will-change`**，避免 GPU 资源浪费
4. **不使用 `left/top/width/height` 做动画**，只用 `transform` 和 `opacity`
5. **消息列表超过 20 条时**，旧消息的入场动画降级为无动画直接渲染
6. **发光效果使用 `box-shadow`**，不使用 `filter: blur()` 做大面积模糊（性能差）

---

## 7. 图标与图形语言

### 7.1 图标库

使用 **Lucide React** 图标库，与 shadcn/ui 生态一致。

| 图标 | 用途 | 颜色 |
|------|------|------|
| `Mic` | 语音按钮 — idle 状态 | `--text-secondary` |
| `Mic` (白底) | 语音按钮 — active 状态 | `--bg-base` |
| `Square` | 停止录音 | `--bg-base` |
| `Settings` | 设置入口 | `--text-secondary` |
| `Send` | 发送文字 | `--text-secondary` |
| `Volume2` | 播报中指示 | 状态色 |
| `VolumeX` | 静音 | `--text-tertiary` |
| `Trash2` | 清除对话 | `--text-secondary` |
| `ChevronDown` | 滚动到底部 | `--text-secondary` |
| `AlertCircle` | 错误提示 | `--error` |

### 7.2 图标规范

| 属性 | 值 |
|------|-----|
| 尺寸 | 20x20px（导航栏）/ 24x24px（语音按钮）/ 16x16px（辅助） |
| 线宽 | 1.5px（Lucide 默认） |
| 颜色 | 跟随文字颜色 token，不使用渐变 |
| 点击区域 | 图标本身 + 至少 12px 透明扩展 |

---

## 8. 响应式与安全区域

### 8.1 断点定义

拖拖首版**仅适配移动端**（≤ 480px），不做桌面端响应式。

| 断点 | 范围 | 策略 |
|------|------|------|
| mobile | 0 ~ 480px | 主要适配目标，全功能 |
| tablet+ | > 480px | 内容居中，最大宽度 480px，`--bg-base` 背景填充 |

### 8.2 安全区域

```css
/* 适配刘海屏、底部手势条 */
padding-top: env(safe-area-inset-top);
padding-bottom: env(safe-area-inset-bottom);
padding-left: env(safe-area-inset-left);
padding-right: env(safe-area-inset-right);
```

---

## 9. 可访问性（Accessibility）

| 要求 | 实现 |
|------|------|
| 对比度 | 所有文字 ≥ 7:1 (WCAG AAA)；按钮图标 ≥ 4.5:1 |
| 键盘操作 | 语音按钮支持 `Enter` / `Space` 触发 |
| 焦点指示 | 可见的 focus ring：`ring-2 ring-cyan` |
| ARIA | 语音按钮：`aria-label="点击开始对话"`；状态条：`aria-live="polite"` |
| 减少动画 | 响应 `prefers-reduced-motion: reduce` |
| 最小字号 | 14px（`text-body`），不使用更小的可交互文字 |

---

## 10. 设计禁忌（Anti-Patterns）

### 视觉禁忌

| 禁止 | 原因 |
|------|------|
| ❌ 纯白/浅色背景 | 驾驶场景眩光，影响安全 |
| ❌ 纯黑 `#000000` 背景 | 无层次，使用带蓝调的 `#080B14` |
| ❌ 暖色调主色（橙/红/黄） | 与冷峻座舱风格冲突 |
| ❌ 高饱和度大面积色块 | 视觉疲劳，分散驾驶注意力 |
| ❌ 多彩渐变背景 | 花哨、不专业、干扰信息阅读 |
| ❌ 文字投影/文字描边 | 降低可读性 |
| ❌ 小于 12px 的文字 | 驾驶场景不可读 |
| ❌ 卡片使用明显边框描边 | 依靠色差和微弱阴影分层，不用边框 |
| ❌ 传统重阴影 `box-shadow: 0 4px 20px rgba(0,0,0,0.5)` | 深色背景下不自然，使用发光代替 |

### 交互禁忌

| 禁止 | 原因 |
|------|------|
| ❌ 小于 48x48px 的点击区域 | 驾驶中手指精度低，误触风险 |
| ❌ 需要双手操作的核心流程 | 违背单手握持场景 |
| ❌ 高频闪烁动画 (>3Hz) | 可能诱发光敏性癫痫 |
| ❌ 无声学反馈的状态变化 | 驾驶中用户可能不看屏幕 |
| ❌ 自动播放视频/音频 | 惊吓用户，干扰驾驶 |
| ❌ 需要精确拖拽的交互 | 驾驶中不可能完成 |
| ❌ 超过 3 秒无任何反馈的等待 | 用户会认为卡死 |

### 技术禁忌

| 禁止 | 原因 |
|------|------|
| ❌ 在 JSX 中直接使用 `typeof window` | Hydration 错误 |
| ❌ 使用 `npm` / `yarn` | 项目统一使用 `pnpm` |
| ❌ 硬编码颜色值 | 必须使用 Design Token |
| ❌ 使用 `left/top` 做动画 | 性能差，使用 `transform` |
| ❌ 使用 `setInterval` 做动画 | 掉帧，使用 `requestAnimationFrame` |
| ❌ 使用 `filter: blur()` 做大面积模糊 | 性能差，使用 `box-shadow` 模拟发光 |

---

## 附录: Design Token 速查表

| 类别 | Token | 值 | 用途 |
|------|-------|-----|------|
| 背景 | `bg-base` | `#080B14` | 页面底色 |
| 背景 | `bg-surface` | `#0F1420` | 卡片/助手气泡 |
| 背景 | `bg-elevated` | `#151B2B` | 浮层/弹窗 |
| 品牌 | `cyan` | `#00D4FF` | 品牌色、用户气泡、listening |
| 品牌 | `cyan-bright` | `#33E0FF` | 光晕高光 |
| 品牌 | `cyan-dim` | `#0099CC` | 弱化态 |
| 状态 | `violet` | `#8B5CF6` | processing |
| 状态 | `sky` | `#38BDF8` | speaking |
| 文字 | `text-primary` | `#E8ECF4` | 主文字（冷白） |
| 文字 | `text-secondary` | `#7A8599` | 次要文字（蓝灰） |
| 文字 | `text-tertiary` | `#4A5568` | 辅助文字 |
| 文字 | `text-on-cyan` | `#080B14` | 青色底上的深色文字 |
| 功能 | `error` | `#FF4D6A` | 错误 |
| 功能 | `success` | `#00E599` | 成功 |
| 功能 | `border` | `#1A2035` | 边框/分割线 |
