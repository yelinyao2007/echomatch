# 知乎热力宇宙 - 智能社交发现平台

基于知乎开放 API 的社交发现 Web 应用，通过创新的可视化方式和 AI 辅助匹配，帮助用户发现同好、建立连接。

## 核心功能

### 1. 热力宇宙
- Three.js 粒子动画实时展示知乎热榜和圈子话题
- 话题星球大小根据热度动态变化
- 引力线连接相关话题
- 60秒自动刷新机制
- 支持缩放、旋转交互

### 2. 兴趣匹配舱
- 用户输入感兴趣的话题
- AI 分析兴趣标签
- 匹配 3-5 位「同频陌生人」
- 生成破冰话题建议

### 3. AI 圆桌主持人
- 当 3 人以上匹配到同一话题时自动开启
- AI 担任主持人引导结构化讨论
- 实时观点提炼与呈现
- 讨论总结功能

### 4. A2A 数字分身
- 基于用户历史内容生成 AI 分身
- 分身间预交流机制
- 预交流质量评估
- 匹配成功后再引真人入场

### 5. 交叉引力算法
- 热度权重计算公式
- 隐性热点发现
- 个性化推荐权重
- 话题相关性计算
- 动态相关性更新

## 技术栈

- **前端**: React + TypeScript + Vite
- **3D**: Three.js + React-Three-Fiber + Drei
- **后端**: Node.js + Express
- **测试**: Vitest

## 快速开始

### 安装依赖

```bash
# 前端
cd D:\OwnProjects\echomatch
npm install

# 后端
cd server
npm install
```

### 启动开发服务器

```bash
# 前端 (端口 5173)
npm run dev

# 后端 (端口 3001)
cd server
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 运行测试

```bash
npx vitest run
```

## 项目结构

```
src/
├── components/       # UI 组件
│   ├── HeatmapUniverse.tsx
│   ├── TopicDetailPanel.tsx
│   ├── InterestMatching.tsx
│   ├── RoundtableView.tsx
│   ├── LiuKaShan.tsx
│   └── Loading.tsx
├── pages/            # 页面
│   ├── HeatmapUniversePage.tsx
│   ├── InterestMatchingPage.tsx
│   ├── RoundtablePage.tsx
│   └── A2AAgentPage.tsx
├── services/        # API 服务
│   ├── heatmap.ts
│   ├── matching.ts
│   ├── roundtable.ts
│   └── agent.ts
├── types/            # 类型定义
│   ├── heatmap.ts
│   ├── matching.ts
│   ├── roundtable.ts
│   └── agent.ts
├── utils/            # 工具函数
│   ├── crossGravity.ts
│   └── crossGravity.test.ts
├── hooks/            # React Hooks
│   └── useAutoRefresh.ts
└── App.tsx          # 主应用
server/
└── index.js         # Express 服务
```

## 配置

### API 配置

在 `src/services/` 中配置 API 端点：
- `heatmap.ts` - 热榜数据服务
- `matching.ts` - 匹配算法服务
- `roundtable.ts` - 圆桌服务
- `agent.ts` - A2A 分身服务

### 权重配置

在 `src/utils/crossGravity.ts` 中调整算法权重：
```typescript
const DEFAULT_CONFIG: HeatWeightConfig = {
  viewWeight: 1,
  answerWeight: 3,
  upvoteWeight: 2,
  commentWeight: 1.5,
}
```

## 开发规范

- ESLint + Prettier 代码规范
- TypeScript 强类型
- 组件化开发
- 单元测试覆盖

## 许可证

MIT