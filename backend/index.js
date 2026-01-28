import express from "express";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const apiKey = process.env.DASHSCOPE_API_KEY;

app.use(express.json({ limit: "1mb" }));

app.get("/api/v1/health", (_req, res) => {
  res.json({ success: true, message: "ok" });
});

app.post("/api/v1/translate", async (req, res) => {
  const { text, source = "auto", target = "zh" } = req.body ?? {};
  if (!text || typeof text !== "string") {
    res.status(400).json({ success: false, message: "text 不能为空" });
    return;
  }
  if (!apiKey) {
    res.status(500).json({ success: false, message: "未配置 API_KEY" });
    return;
  }
  try {
    const response = await fetch(
      "https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "qwen-mt-flash",
          messages: [{ role: "user", content: text }],
          translation_options: {
            source_lang: source,
            target_lang: target
          }
        })
      }
    );
    if (!response.ok) {
      res.status(502).json({
        success: false,
        message: "翻译服务异常: " + response.statusText,
        data: null
      });
      return;
    }

    const data = await response.json();
    const translation = data?.choices?.[0]?.message?.content;
    if (!translation) {
      res.status(502).json({
        success: false,
        message: "未获取到翻译结果",
        data: null
      });
      return;
    }
    res.json({
      success: true,
      message: "翻译成功",
      data: translation
    });
  } catch (error) {
    console.error("翻译失败", error);
    res.status(500).json({
      success: false,
      message: error?.message ?? "翻译失败",
      data: null
    });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening on http://localhost:${port}`);
});
