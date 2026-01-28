import { LANGUAGE_LIST } from "./constant.js";

const sourceLang = document.getElementById("sourceLang") as HTMLSelectElement | null;
const targetLang = document.getElementById("targetLang") as HTMLSelectElement | null;
const inputText = document.getElementById("inputText") as HTMLInputElement | null;
const translateButton = document.getElementById("translateButton") as HTMLButtonElement | null;
const outputText = document.getElementById("outputText");

const buildOptions = (
  select: HTMLSelectElement,
  includeAuto: boolean,
  defaultValue: string
) => {
  const fragment = document.createDocumentFragment();
  if (includeAuto) {
    const option = document.createElement("option");
    option.value = "auto";
    option.textContent = "自动 auto";

    fragment.appendChild(option);
  }
  for (const item of LANGUAGE_LIST) {
    const option = document.createElement("option");
    option.value = item.code;
    option.textContent = `${item.zh_name} ${item.en_name}`;
    fragment.appendChild(option);
  }
  select.innerHTML = "";
  select.appendChild(fragment);
  select.value = defaultValue;
};

if (sourceLang) {
  buildOptions(sourceLang, true, "auto");
}
if (targetLang) {
  buildOptions(targetLang, false, "zh");
}

translateButton?.addEventListener("click", async () => {
  if (!sourceLang || !targetLang || !inputText || !outputText || !translateButton) {
    return;
  }
  const text = inputText.value.trim();
  if (!text) {
    outputText.textContent = "请输入要翻译的文本";
    return;
  }
  translateButton.disabled = true;
  outputText.textContent = "翻译中...";
  try {
    const result = await chrome.runtime.sendMessage({ type: "translate", data: { text, source: sourceLang.value, target: targetLang.value } });
    console.log("result", result);
    if (!result?.success) {
      outputText.textContent = result?.message ?? "翻译失败";
      return;
    }
    outputText.textContent = result?.data ?? "未获取到翻译结果";
  } catch (error: any) {
    console.error("翻译失败", error);
    outputText.textContent = error?.message ?? "翻译失败";
  } finally {
    translateButton.removeAttribute("disabled");
  }
});
