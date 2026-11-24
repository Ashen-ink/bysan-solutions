<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 文案铁律

中文界面默认只呈现中文，不在标题、导航、节点或图注旁重复英文译文。仅在明确要求双语或读者确实需要对照时例外。

## 新版 V5 的设计标准

以 Awwwards 获奖作品的完成度为目标，给每个设计决定留出推敲、试做和复看的时间。先明确访客在这一屏应该看见什么、理解什么，再决定构图、字体、图像和交互。

验收时在桌面浏览器里从首次进入完整走一遍。静帧看阅读顺序、字距和留白，连续回放看视线能否自然跟上，亲手操作看反馈是否准确。

## 代码铁律

- 手写业务代码禁止添加注释。用明确的命名和直接的控制流表达意图。
- 优先删除失效分支、重复状态和无作用的包裹层。组件用于封装独立行为或明确复用。保留必要的结构，让代码容易阅读和验证。
- 可独立实现、审查和验证的任务，尽量交给子代理并行处理。

## 动效约定

- 所有可见动效都要有速度变化。位移、镜头移动、路径绘制和循环动画均不使用匀速运动。
- 整条路径共用一条连续的缓动曲线，起笔加速，闭合前减速。文字随线头经过而出现，经过文字节点时笔速保持连贯。
- 在桌面实际回放，检查动效交接处的位置、速度、线宽和灰度。
- 加载反馈应反映真实资源进度。
