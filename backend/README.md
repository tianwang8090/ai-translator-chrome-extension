# Backend Service

用于代理翻译请求，并在服务端读取 API Key。
已部署到阿里云函数计算。

## 启动方式
1. 设置环境变量：
   - `DASHSCOPE_API_KEY` 翻译服务的 API Key
   - `PORT` 可选，默认 `3001`
   - 本地开发可在项目根目录创建 `.env`：
     ```
     DASHSCOPE_API_KEY=你的Key
     PORT=3001
     ```
2. 启动服务：
   - `npm run server`

## 接口
- `GET /api/v1/health`
  - response: `{ "success": true, "message": "ok" }`
- `POST /api/v1/translate`
  - body: `{ "text": "hello", "source": "auto", "target": "zh" }`
  - response: `{ "success": true, "data": "你好", "message": "翻译成功" }`

## 示例
- 翻译请求：
  ```bash
  curl -X POST http://localhost:3001/api/v1/translate \
    -H "Content-Type: application/json" \
    -d '{"text":"hello","source":"auto","target":"zh"}'
  ```

## 说明
不要在前端代码中直接写 API Key，请放到环境变量。
