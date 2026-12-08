# JISHAN Energy

> 面向新能源车主的沉浸式 3D 家庭能源管理概念应用。
>
> Vue 3 + Three.js + Node.js，完整呈现车辆、充电桩、定时充电与能源统计体验。

![Vue 3](https://img.shields.io/badge/Vue-3.x-42b883?logo=vuedotjs&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-000000?logo=threedotjs)
![Express](https://img.shields.io/badge/Express-5.x-444?logo=express)
![License](https://img.shields.io/badge/License-MIT-green)

## 项目简介

JISHAN Energy 是一个移动优先的新能源汽车 App 概念项目。界面采用极简黑白工业设计语言，以车辆主页为入口，重点打造可交互的 **3D 智能充电桩**，将设备状态、充电动画、电气数据、分时电价和充电管理整合在同一个页面中。

这不是静态视觉稿：前端通过真实 HTTP 请求连接 Express 模拟服务，开始/停止充电、修改充电上限、保存定时规则和查询历史记录都会驱动统一状态变化。

本项目使用原创品牌与程序化 3D 模型，适合作为前端作品集、Three.js 入门参考或新能源汽车 App 原型。

## 界面预览

| 浅色主题 | 深色主题 |
| :---: | :---: |
| ![JISHAN Energy 浅色 3D 充电桩](./docs/images/charger-light.png) | ![JISHAN Energy 深色 3D 充电桩](./docs/images/charger-dark.png) |

## 核心亮点

- **真实 WebGL 场景**：使用 Three.js 程序化构建车辆、充电桩机身、玻璃面板、线缆和插头，而非图片伪 3D。
- **状态驱动动画**：未插枪、待充电、充电中和已完成四种状态同步驱动模型、灯带、能量粒子与数据面板。
- **完整充电闭环**：充电控制、上限设置、定时规则、分时电价、费用预估、周/月统计和设备档案。
- **轻量全栈架构**：Vue 3 前端 + Express Mock API，无需数据库，克隆安装后即可运行。
- **双主题与移动适配**：浅色/深色/跟随系统，3D 灯光同步切换；桌面端自动呈现居中的手机画布。
- **注重体验细节**：场景懒加载、离屏暂停、资源释放、WebGL 降级、减少动态效果、原生对话框与键盘可访问性。

## 功能清单

| 模块 | 已实现功能 |
| --- | --- |
| 车辆主页 | 3D 轿跑、锁车、空调温度、前后备箱、电量续航、近期电耗 |
| 3D 充电桩 | 拖动旋转、双指缩放、视角复位、播放/暂停、四种演示状态 |
| 实时充电 | 功率、电压、电流、SOC、已充电量、充电时长、剩余时间、增加续航、设备温度 |
| 充电费用 | 峰/平/谷电价、本次费用、预计总费用、峰电对比节省金额、24 小时电价条 |
| 充电管理 | 开始/停止、50–100% 充电上限、定时时间、重复星期、目标电量、仅谷电充电 |
| 能源统计 | 近 7 天/30 天图表、充电次数、累计费用、平均功率、谷电占比、减排估算 |
| 历史记录 | 起止时间、充电时长、电量、平均功率、费用、SOC 变化、完成原因 |
| 设备档案 | 安装地址、安装日期、序列号、固件、网络、质保、维护记录、安全自检 |
| 应用体验 | 探索页、个人中心、明暗主题、操作反馈、加载/失败状态、移动端安全区 |

## 技术栈

- **前端**：Vue 3、Vue Router、Three.js、OrbitControls、原生 CSS、内联 SVG、Lucide 图标
- **后端**：Node.js、Express 5、内存模拟数据
- **工程化**：Vite、npm、Concurrently

未引入大型 UI 框架、图表库、状态管理库或数据库，保持项目易读、易跑、易二次开发。

## 快速开始

### 环境要求

- Node.js 20+
- npm 10+

### 开发模式

```bash
git clone https://github.com/sekicn/jishan-energy.git
cd jishan-energy
npm install
npm run dev
```

打开 [http://localhost:5173](http://localhost:5173)。

- Vite 开发服务：`5173`
- Express Mock API：`3001`
- `/api` 请求由 Vite 自动代理到 Express

### 生产模式

```bash
npm run build
npm start
```

打开 [http://localhost:3001](http://localhost:3001)。Express 会同时托管 `dist/` 静态文件和 API。

## 推荐演示路径

1. 从车辆主页体验锁车、空调和前后备箱控制。
2. 点击「家庭能源」进入 3D 充电桩。
3. 通过「场景演示」切换未插枪、已插枪、充电中和已完成。
4. 开始/停止充电，调整充电上限，观察模型和实时数据同步变化。
5. 保存定时充电规则，查看峰平谷电价与预计费用。
6. 打开「统计」，切换近 7 天/30 天并展开历史记录。
7. 打开「设备」，查看安装档案并执行安全自检。
8. 返回「我的」，切换浅色、深色或跟随系统主题。

## 项目结构

```text
jishan-energy/
├── src/
│   ├── components/
│   │   ├── car/              # 车辆 3D 组件
│   │   └── charger/          # 充电控制、定时、统计与设备组件
│   ├── composables/          # 主题与充电桩状态
│   ├── lib/                  # API、格式化与反馈工具
│   ├── scene/                # Three.js 建模、动画与资源生命周期
│   ├── styles/               # 设计变量与通用样式
│   └── views/                # 车辆、探索、我的、充电桩页面
├── server/
│   ├── data.js               # 设备、电价与历史种子数据
│   ├── simulator.js          # 状态推进与业务规则
│   └── index.js              # Express API 与静态资源服务
├── docs/images/              # README 项目截图
├── index.html
├── vite.config.js
└── package.json
```

## Mock API

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/health` | 服务健康检查 |
| GET | `/api/charger` | 设备、实时状态、会话、电价与定时配置 |
| POST | `/api/charger/demo-state` | 切换四种演示状态 |
| POST | `/api/charger/control` | 开始或停止充电 |
| PUT | `/api/charger/charge-limit` | 修改充电上限 |
| PUT | `/api/charger/schedule` | 保存定时充电规则 |
| GET | `/api/charging/history?range=week\|month` | 查询充电历史与统计 |

模拟器会推进充电会话，按照当前功率累计电量、费用与车辆 SOC，并计算电流：

```text
current (A) = power (kW) × 1000 ÷ voltage (V)
```

默认分时电价：谷电 `¥0.32/kWh`、平电 `¥0.58/kWh`、峰电 `¥1.02/kWh`。

## 实现细节

- Three.js 场景通过 `ResizeObserver` 响应尺寸变化，并限制设备像素比。
- 页面隐藏或场景离屏时暂停渲染，组件卸载时释放几何体、材质、纹理与渲染器。
- 充电桩页每 2 秒同步一次实时状态，操作后立即刷新，避免 UI 与模型不一致。
- 主题偏好保存在 `localStorage`，同步 `color-scheme` 和 3D 灯光。
- 原生 `<dialog>` 提供焦点管理、Esc 关闭和顶层渲染。
- 遵循 `prefers-reduced-motion`，WebGL 不可用时仍可使用数据与控制功能。

## Mock 边界

当前版本专注于可演示的产品与前端体验：

- 车辆、设备、位置、费用和历史记录均为模拟数据。
- 不连接 Tesla 官方 API，也不控制真实充电桩。
- 定时配置保存在服务内存中，服务重启后恢复默认演示数据。
- 尚未接入 OCPP、WebSocket、数据库、账户系统或真实地图。

后续可扩展方向：OCPP 设备接入、WebSocket 实时推送、持久化存储、PWA 安装、充电异常告警和家庭光伏能源流。

## 免责声明

JISHAN Energy 是原创学习与作品集项目，与 Tesla, Inc. 无任何关联。界面仅借鉴极简工业设计语言，未使用 Tesla 商标、官方图片或车型素材。

## License

[MIT](./LICENSE) © 2026 sekicn
