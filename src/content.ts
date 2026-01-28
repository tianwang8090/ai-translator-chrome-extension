document.addEventListener("selectionchange", throttle(handleSelectionChange, 500));
document.addEventListener("mouseup", throttle(handleMouseUp, 200));
document.addEventListener("click", handleDocumentClick);

function throttle(fn: (args: any) => void, delay: number) {
  let timer: number | null = null;
  return (args: any) => {
    if (timer) {
      clearTimeout(timer);
    };
    timer = setTimeout(() => {
      fn(args);
    }, delay);
  };
}

const MouseUpPosition = {
  top: 0,
  left: 0,
};
function handleMouseUp(event: MouseEvent) {
  const { pageX, pageY } = event;
  MouseUpPosition.top = pageY;
  MouseUpPosition.left = pageX;
}

function handleDocumentClick(event: MouseEvent) {
  const target = event.target as Node | null;
  if (!target) return;
  const panel = document.getElementById(RESULT_PANEL_ID);
  const button = document.getElementById(TRANSLATOR_BUTTON_ID);
  if (panel && panel.contains(target)) return;
  if (button && button.contains(target)) return;
  hideResultPanel();
}

let currentSelectionText = "";

function handleSelectionChange() {
  const selection = window.getSelection();
  if (!selection) {
    currentSelectionText = "";
    removeButton();
    return;
  };
  const panel = document.getElementById(RESULT_PANEL_ID);
  if (panel && selection.rangeCount > 0) {
    const range = selection.getRangeAt(0);
    if (panel.contains(range.commonAncestorContainer)) {
      currentSelectionText = "";
      removeButton();
      return;
    }
  }
  // 获取选中的文本
  const selectionText = selection?.toString()?.trim();
  if (!selectionText) {
    currentSelectionText = "";
    removeButton();
    return;
  };
  currentSelectionText = selectionText;

  updateButtonPosition(MouseUpPosition.top, MouseUpPosition.left);
}

/**************** 翻译按钮 start ****************/

const TRANSLATOR_BUTTON_ID = "ai-translator-button";

function updateButtonPosition(top: number = 0, left: number = 0) {
  const button = getButton();
  if (button) {
    button.style.top = `${top}px`;
    button.style.left = `${left}px`;
    button.style.display = "block";
  }
}

function createButton() {
  const button = document.createElement("button");
  button.id = TRANSLATOR_BUTTON_ID;
  button.textContent = "翻译";
  button.style.position = "absolute";
  button.style.top = '0';
  button.style.left = '0';
  button.style.transform = "translate(0, -100%)";
  button.style.zIndex = "1000";
  button.style.backgroundColor = "white";
  button.style.color = "black";
  button.style.border = "1px solid #ccc";
  button.style.padding = "2px 4px";
  button.style.borderRadius = "5px";
  button.style.cursor = "pointer";
  button.style.boxShadow = "0 0 10px 0 rgba(0, 0, 0, 0.1)";
  button.style.display = "none";
  button.addEventListener("click", onClickButton);
  document.body.appendChild(button);
  return button;
}

function getButton() {
  const button = document.getElementById(TRANSLATOR_BUTTON_ID);
  if (button) {
    return button;
  }
  return createButton();
}

function hideButton() {
  const button = getButton();
  if (button) {
    button.style.display = "none";
  }
}

function showButton() {
  const button = getButton();
  if (button) {
    button.style.display = "block";
  }
}

function removeButton() {
  const button = document.getElementById(TRANSLATOR_BUTTON_ID);
  if (button) {
    button.removeEventListener("click", onClickButton);
    button.remove();
  }
}

async function onClickButton() {
  hideButton();
  showResultPanel();
  updateResultPanelPosition();
  showTranslationResult("翻译中...");
  if (!currentSelectionText) {
    showTranslationResult("未获取到选中文本");
    return;
  }
  try {
    const result = await chrome.runtime.sendMessage({ type: "translate", data: { text: currentSelectionText } });
    if (!result?.success) {
      showTranslationResult(result?.message ?? "翻译失败");
      return;
    }
    showTranslationResult(result?.data ?? "");
  } catch (error: any) {
    console.error("翻译失败", error);
    showTranslationResult(error?.message ?? "翻译失败");
  }
}

/**************** 翻译按钮 end ****************/

/**************** 结果展示 start ****************/

// 创建一个div元素，用于展示翻译结果
const RESULT_PANEL_ID = "ai-translator-result";

function createResultPanel() {
  const div = document.createElement("div");
  div.id = RESULT_PANEL_ID;
  div.style.position = "absolute";
  div.style.backgroundColor = "white";
  div.style.color = "black";
  div.style.border = "1px solid #ccc";
  div.style.padding = "10px";
  div.style.borderRadius = "5px";
  div.style.maxWidth = "400px";
  div.style.wordBreak = "break-word";
  div.style.zIndex = "1000";
  div.style.display = "none";
  div.style.boxShadow = "0 0 10px 0 rgba(0, 0, 0, 0.1)";
  document.body.appendChild(div);
  return div;
}

function getResultPanel() {
  const div = document.getElementById(RESULT_PANEL_ID);
  if (div) {
    return div;
  }
  return createResultPanel();
}

function showResultPanel() {
  const panel = getResultPanel();
  if (panel) {
    panel.style.display = "block";
  }
}

function hideResultPanel() {
  const panel = getResultPanel();
  if (panel) {
    panel.style.display = "none";
  }
}

function removeResultPanel() {
  const div = document.getElementById(RESULT_PANEL_ID);
  if (div) {
    div.remove();
  }
}

function updateResultPanelPosition() {
  const panel = getResultPanel();
  if (panel) {
    panel.style.top = `${MouseUpPosition.top}px`;
    panel.style.left = `${MouseUpPosition.left}px`;
  }
}

function showTranslationResult(text: string) {
  const panel = getResultPanel();
  if (panel) {
    panel.textContent = text;
    panel.style.display = "block";
  }
}

/**************** 结果展示 end ****************/