import { API_BASE_URL } from "./config.generated.js";

chrome.runtime.onInstalled.addListener(() => {
  console.log("AI Translater installed");
});

// 开发环境重载
const isDev = chrome.runtime.getManifest().version_name === "dev";
if (isDev) {
  const WS_URL = "ws://localhost:35729";
  let socket: WebSocket | null = null;
  let reconnectTimer: number | undefined;

  const scheduleReconnect = () => {
    if (reconnectTimer) return;
    reconnectTimer = setTimeout(() => {
      reconnectTimer = undefined;
      connect();
    }, 1000);
  };

  const connect = () => {
    try {
      socket = new WebSocket(WS_URL);
      socket.addEventListener("message", (event) => {
        if (event.data === "reload") {
          chrome.runtime.reload();
        }
      });
      socket.addEventListener("close", scheduleReconnect);
      socket.addEventListener("error", scheduleReconnect);
    } catch {
      scheduleReconnect();
    }
  };

  connect();
}

// 点击扩展图标时执行
// 因为在 manifest.json 中设置了 action.default_popup，所以点击扩展图标时不会执行这里
chrome.action.onClicked.addListener(async (tab: chrome.tabs.Tab) => {
  if (!tab.id) return;
  const url = tab.url ?? "";
  if (
    url.startsWith("chrome://") ||
    url.startsWith("chrome-extension://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:")
  ) {
    console.warn("Blocked script injection for internal page:", url);
    return;
  }
  // await chrome.scripting.executeScript({
  //   target: { tabId: tab.id },
  //   func: () => {
  //     console.log("AI Translater action clicked");
  //   }
  // });
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "dev-reload") {
    chrome.runtime.reload();
    sendResponse({ success: true });
    return;
  }
  if (message?.type === "translate") {
    const { text, source, target } = message.data;
    translate(text, source, target)
      .then(sendResponse)
      .catch((error: any) => {
        sendResponse({
          data: null,
          success: false,
          message: error?.message ?? "翻译失败",
        });
      });
    return true; // 保持通道，等待异步 sendResponse
  }
});


/**************** 翻译接口 start ****************/

interface TranslateResult {
  data: any;
  success: boolean;
  message?: string;
}
async function translate(text: string, source: string = "auto", target: string = "zh"): Promise<TranslateResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/translate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        source,
        target
      })
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.message ?? "翻译服务异常");
    }
    return {
      data: data?.data ?? null,
      success: Boolean(data?.success),
      message: data?.message ?? "翻译完成",
    };
  } catch (error: any) {
    return {
      data: null,
      success: false,
      message: error?.message ?? "翻译失败",
    };
  }
}

/**************** 翻译接口 end ****************/

