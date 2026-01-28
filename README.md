# AI Translater Chrome Extension

Minimal Chrome extension scaffold (Manifest V3).

## 项目结构
- `manifest.json` 扩展清单
- `src/background.js` 后台 service worker
- `src/content.js` 内容脚本
- `src/popup.html` 弹窗界面
- `src/popup.js` 弹窗脚本
- `src/styles.css` 弹窗样式
- `backend/index.js` 后端服务

## 开发方式
1. 安装依赖：`pnpm install`
2. 本地热重载：`pnpm run dev`
3. 打开 `chrome://extensions/`
4. 右上角开启「开发者模式」
5. 点击「加载已解压的扩展程序」
6. 选择 `dist` 目录

如不需要热重载，可执行：`npm run build`

## 后端服务
为避免在前端暴露 API Key，已增加后端服务模块：
- 启动：`pnpm run dev`（同时启动扩展与后端）
- 仅启动后端：`node backend/index.js`
- 环境变量：`DASHSCOPE_API_KEY`（必填）、`PORT`（可选，默认 3001）
- 健康检查：`GET http://localhost:3001/api/v1/health`
- 翻译接口：`POST http://localhost:3001/api/v1/translate`

## 生产环境接口
构建生产包时可指定后端地址：
```
API_BASE_URL=https://api.your-domain.com npm run build
```
也可以在项目根目录创建 `.env`：
```
API_BASE_URL=https://api.your-domain.com
```
