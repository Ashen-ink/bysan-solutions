<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## 文案铁律

网站分中文版和英文版。第一阶段先做中文版，因为中文排版更难；英文版随后一定会做。

中文界面只呈现中文，不在标题、导航、节点或图注旁重复英文译文。仅在明确要求双语或读者确实需要对照时例外。

现在的设计与实现要为英文版留好余地：文案不写死在组件里，版式能承受英文更长的词与不同的行高、字距，字体栈预留英文字体，保留已有的英文数据。

### 口吻：冷静陈述

文案靠事情本身吸引人，不靠吆喝。主语是彼山自己，用平常的动词说清楚彼山做什么、怎么做。可以带态度，但态度写在完整的陈述句里，不拔高成口号。本可以喊口号却选择平静地说明，这份克制就是底气。

口吻参照 Besign 的自我介绍：

> Besign 工作室承接外部设计需求，从品牌视觉到界面，我们提供专业、独特而有深度的设计解决方案。
>
> Besign 铸字坊打磨字形。我们不仅探索字体之美，更通过系统性的字体解决方案赋予品牌深度与灵魂。
>
> Besign 商店售卖我们的文化周边。让设计延伸至日常生活，传播我们的理念与美学。

彼山已定稿的一句：

> 彼山设计为大型开发集团提供长期服务。我们从前期研究开始参与，并在定位、规划和运营的各个阶段持续与开发方合作。

不要写：

- 为节奏造出来的短句标题和金句。例如已被否掉的“从一份研究，到五个社区。”
- 把能力压缩成口号、标语或名词清单。
- 替读者下结论，或把事实说过头。暂停或未开工的项目不能写成已经建成。
- 用大字标题去喊。陈述用正文尺度排版，让图像和事实承担吸引力。

新文案先给出候选，由用户定稿后再写进页面。用户定稿的文案不要擅自改写。

## 官网的设计标准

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
