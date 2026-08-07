const storyText = document.querySelector("#truthRevelationText");
const hint = document.querySelector("#truthRevelationHint");

const narration = [
  "你，是肖青，也是肖云。",
  "在经历了那令人反胃的、对林媛的献祭以后，你失忆了。",
  "但现如今，记忆重新涌入了自己的脑海中。",
  "但是你还是记不清林媛是谁。",
  "你也不知道能做什么。",
  "在杂乱的思绪中，你的双眼望向了这漆黑的屏幕。",
  "你深呼了一口气。",
  "最起码，你知道，你找回了自我。",
  "你还活着，",
  "那么故事就还在继续。"
];

let lineIndex = 0;
let typingTimer = 0;
let typing = false;
let currentText = "";
let ending = false;
let cgDelayTimer = 0;

function finishTyping() {
  window.clearInterval(typingTimer);
  storyText.textContent = currentText;
  typing = false;
  if (lineIndex === narration.length && currentText === narration[narration.length - 1]) {
    cgDelayTimer = window.setTimeout(playEndingAnimation, 1200);
  }
}

function typeLine(text) {
  text = window.endingI18n?.translate(text) || text;
  window.clearInterval(typingTimer);
  currentText = text;
  storyText.textContent = "";
  typing = true;
  let characterIndex = 0;

  typingTimer = window.setInterval(() => {
    storyText.textContent = text.slice(0, ++characterIndex);
    if (characterIndex >= text.length) finishTyping();
  }, 52);
}

function playEndingAnimation() {
  if (ending) return;
  ending = true;
  window.clearTimeout(cgDelayTimer);
  hint.hidden = true;
  storyText.textContent = "";

  const endingAnimation = document.createElement("div");
  endingAnimation.className = "afterstory-ending-animation truth-revelation-cg";
  try {
    if (window.localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true") {
      endingAnimation.classList.add("is-safe");
    }
  } catch {
    // 本地存储不可用时保持普通结尾动画。
  }
  endingAnimation.setAttribute("aria-label", window.endingI18n?.translate("本2兔出品") || "本2兔出品");
  endingAnimation.innerHTML = `<p class="afterstory-ending-producer">${window.endingI18n?.translate("本2兔出品") || "本2兔出品"}</p>`;
  document.body.appendChild(endingAnimation);
  document.body.classList.add("afterstory-ending-active");

  window.setTimeout(() => window.location.assign(window.endingI18n?.localHref("34-author-note.html") || "34-author-note.html"), 4800);
}

function advanceStory(event) {
  if (ending) return;
  if (event.type === "click" && event.button !== 0) return;
  if (typing) {
    finishTyping();
    return;
  }
  if (lineIndex < narration.length) {
    typeLine(narration[lineIndex++]);
    return;
  }
  playEndingAnimation();
}

document.addEventListener("click", advanceStory);
document.addEventListener("keydown", (event) => {
  if (!["Enter", " "].includes(event.key)) return;
  event.preventDefault();
  advanceStory(event);
});

window.gameI18n?.ready.then(() => typeLine(narration[lineIndex++]));
