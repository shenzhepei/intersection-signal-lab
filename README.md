# Intersection Signal Lab

<!-- repo-languages:start -->
English | [简体中文](README-zh-CN.md)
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

An interactive 2D lab for exploring protected traffic-signal phases at three-, four-, and five-way intersections. Compare countdown policies, tune phase durations, and watch deterministic vehicle queues respond to independent left, through, and right signals.

**Live application:** [shenzhepei.github.io/intersection-signal-lab](https://shenzhepei.github.io/intersection-signal-lab/)

![Intersection Signal Lab showing simultaneous protected left turns from opposing entrances](docs/preview.webp)

## Features

- Switch between explicit 3-way, 4-way, and 5-way route models.
- Inspect independent red, yellow, and green states for left, through, and right movements.
- Compare always-visible, last-10-seconds, and hidden countdown modes.
- Adjust through/right green, protected-left green, yellow, and all-red intervals.
- Pause, step, reset, and run the deterministic simulation at 0.5x, 1x, or 2x speed.
- Use the complete English and Simplified Chinese interface on desktop or mobile.
- Restore validated settings from local browser storage without a backend.

## Development

Requires Node.js 24 and pnpm 10.33.2.

```bash
pnpm install
pnpm dev
```

Quality checks:

```bash
pnpm typecheck
pnpm test:coverage
pnpm build
```

## Simulation Model

The simulator uses right-hand traffic and practical protected teaching phases. Opposing approaches at a four-way intersection run together for through/right traffic and protected left turns. The main road at a three-way intersection is paired where movements are compatible; five-way approaches remain individually protected because the symmetric layout has no true opposing pair. Yellow and all-red clearance intervals separate every phase. A signal's red countdown represents time until its next green interval.

This application is an educational visualization. It is not certified traffic-engineering software and must not be used for field signal timing, regulatory compliance, or safety decisions.

## License

[MIT](LICENSE) © 2026 shenzhepei
