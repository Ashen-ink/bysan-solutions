This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 本机管理后台

使用 Node.js 24 运行 Next.js 和本机 SQLite。首次在新环境配置管理员时，运行 `bun run admin:setup`。命令会给出临时口令文件的位置。保存口令后删除临时文件。已有凭据时，命令不会覆盖配置。

启动开发服务后，打开 [管理后台](http://localhost:3000/admin)，只需输入口令。会话持续 8 小时。服务端从 `.env.local` 读取口令哈希和签名密钥，分享记录和会话保存在 `.bysan/admin.sqlite`。两个路径都由 Git 忽略。

本地链接只供本机预览。完整地址仅在创建时显示一次，过期前可反复打开。用隐私窗口测试访客权限，避免当前浏览器的管理员身份影响结果。目前所有现有作品仍公开。

运行 `bun run build` 后，可用 `bun run admin:check` 检查登录、权限、链接有效期和撤销。测试使用独立的临时数据库和凭据。

## Development

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
