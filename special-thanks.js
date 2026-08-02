(() => {
  const restartLink = document.querySelector("#specialThanksRestart");
  const summaryLink = document.querySelector("#specialThanksSummary");
  if (!restartLink) return;

  let hasReachedTrueEnding = false;
  try {
    hasReachedTrueEnding = window.localStorage.getItem("zhetang6_true_ending_reached_v1") === "true";
  } catch {
    // 无法读取存档时回到监控主页，避免提前进入逆转仪式。
  }

  if (hasReachedTrueEnding) {
    restartLink.href = "23-true-ending.html";
    restartLink.textContent = "重新做出一次选择";
    if (summaryLink) summaryLink.hidden = false;
    return;
  }

  restartLink.href = "admin-surveillance-console.html";
  restartLink.textContent = "尝试发掘更多";
  if (summaryLink) summaryLink.hidden = true;
})();
