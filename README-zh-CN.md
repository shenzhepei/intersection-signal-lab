# 路口信号实验室

<!-- repo-languages:start -->
[English](README.md) | 简体中文
<!-- repo-languages:end -->

<!-- repo-badges:start -->
[![Node.js 24](https://img.shields.io/badge/Node.js-24-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![pnpm 10.33.2](https://img.shields.io/badge/pnpm-10.33.2-F69220?style=flat-square&logo=pnpm&logoColor=white)](https://pnpm.io)
[![React 19.2.8](https://img.shields.io/badge/React-19.2.8-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![Vite 8.2.1](https://img.shields.io/badge/Vite-8.2.1-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![TypeScript 6.0.3](https://img.shields.io/badge/TypeScript-6.0.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Sass 1.102.0](https://img.shields.io/badge/Sass-1.102.0-CC6699?style=flat-square&logo=sass&logoColor=white)](https://sass-lang.com)
[![Test Coverage](https://img.shields.io/codecov/c/github/shenzhepei/intersection-signal-lab?style=flat-square&logo=codecov)](https://codecov.io/gh/shenzhepei/intersection-signal-lab)
[![License](https://img.shields.io/github/license/shenzhepei/intersection-signal-lab?style=flat-square)](https://github.com/shenzhepei/intersection-signal-lab/blob/HEAD/LICENSE)
[![Sponsor](https://img.shields.io/github/sponsors/shenzhepei?style=flat-square&logo=githubsponsors&label=Sponsor)](https://github.com/sponsors/shenzhepei)
<!-- repo-badges:end -->

一个用于探索三岔、十字和五叉路口保护式交通信号相位的交互式 2D 实验室。可以比较倒计时策略、调整相位时长，并观察确定性车辆队列如何响应独立的左转、直行和右转信号。

**在线应用：** [shenzhepei.github.io/intersection-signal-lab](https://shenzhepei.github.io/intersection-signal-lab/)

![路口信号实验室展示相对入口同时保护左转](docs/preview.webp)

## 功能

- 在显式定义路线的三岔、十字和五叉路口模型之间切换。
- 查看左转、直行和右转运动各自独立的红、黄、绿灯状态。
- 比较始终显示、最后 10 秒显示和隐藏三种倒计时模式。
- 调整直行/右转绿灯、保护左转绿灯、黄灯和全红间隔。
- 暂停、单步、重置仿真，并以 0.5、1 或 2 倍速度运行确定性车流。
- 在桌面端或移动端使用完整的英文和简体中文界面。
- 无需后端，在浏览器本地保存并校验设置。

## 本地开发

需要 Node.js 24 和 pnpm 10.33.2。

```bash
pnpm install
pnpm dev
```

质量检查：

```bash
pnpm typecheck
pnpm test:coverage
pnpm build
```

## 仿真模型

仿真器采用右侧通行和贴近日常的保护式教学相位。十字路口的相对入口会同时放行直行/右转，并同时放行保护左转；三岔路口会在运动兼容时同时放行主路，五叉路口因对称布局中没有严格对向入口而继续逐入口保护放行。每个相位之间都有黄灯和全红清空间隔。信号红灯倒计时表示距离下一次绿灯放行的时间。

本应用仅用于教学可视化，不是经过认证的交通工程软件，不得用于现场信号配时、法规符合性或安全决策。

## 许可证

[MIT](LICENSE) © 2026 shenzhepei
