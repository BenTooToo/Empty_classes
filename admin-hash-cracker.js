const unlockCode = "6415";
const pinForm = document.querySelector("#pinForm");
const pinInputs = Array.from(document.querySelectorAll(".pin-box"));
const pinError = document.querySelector("#pinError");
const unlockPanel = document.querySelector("#hashUnlockPanel");
const loadingPanel = document.querySelector("#hashLoadingPanel");
const toolPanel = document.querySelector("#hashToolPanel");
const lockoutPanel = document.querySelector("#hashLockoutPanel");
const lockoutHint = document.querySelector("#hashLockoutHint");
const recoveryInput = document.querySelector("#hashRecoveryInput");
const recoverySuccess = document.querySelector("#hashRecoverySuccess");
const jumpscare = document.querySelector("#hashJumpscare");
const dateForm = document.querySelector("#hashDateForm");
const dateInput = document.querySelector("#hashDateInput");
const hashOutput = document.querySelector("#hashOutput");
const digits = ["", "", "", ""];
const diaryDatePassword = "20160304";
const fixedPassword = "6D3F8A91";
const lockProgramStorageKey = "hash-lock-program-disabled";
const hashToolUnlockStorageKey = "hash-tool-unlocked";
let failedAttempts = 0;
let consoleLocked = false;
let jumpscareTriggered = false;
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
let lockProgramDisabled = loadLockProgramState();
let hashToolUnlocked = loadHashToolUnlockState();
const reducedStimulation = (() => {
  try { return localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true"; }
  catch { return false; }
})();

function hashText(key, fallback, replacements = {}) {
  let value = window.gameI18n?.t(key, fallback) || fallback;
  Object.entries(replacements).forEach(([name, replacement]) => {
    value = value.replace(`{${name}}`, String(replacement));
  });
  return value;
}

function loadLockProgramState() {
  try {
    return window.localStorage.getItem(lockProgramStorageKey) === "true";
  } catch (error) {
    return false;
  }
}

function saveLockProgramState() {
  try {
    window.localStorage.setItem(lockProgramStorageKey, "true");
  } catch (error) {
    // 浏览器禁用本地存储时，本次页面内仍然保持解锁状态。
  }
}

function loadHashToolUnlockState() {
  try {
    return window.localStorage.getItem(hashToolUnlockStorageKey) === "true";
  } catch (error) {
    return false;
  }
}

function saveHashToolUnlockState() {
  try {
    window.localStorage.setItem(hashToolUnlockStorageKey, "true");
  } catch (error) {
    // 浏览器禁用本地存储时，本次页面内仍然保持解锁状态。
  }
}

function clearPin() {
  digits.fill("");
  pinInputs.forEach((input) => {
    input.value = "";
  });
  pinInputs[0].focus();
}

function countIncorrectPinDigits(attempt) {
  return Array.from(unlockCode).reduce((count, digit, index) => {
    return count + (attempt[index] === digit ? 0 : 1);
  }, 0);
}

function getPinErrorMessage(incorrectCount) {
  return hashText(
    "main18.incorrect",
    `当前还有 ${incorrectCount} 位数字不正确`,
    { count: incorrectCount }
  );
}

function showPinError(incorrectCount) {
  pinError.textContent = getPinErrorMessage(incorrectCount);
  pinError.hidden = false;
  window.setTimeout(() => {
    pinError.hidden = true;
  }, 1400);
  clearPin();
}

function lockPasswordConsole(incorrectCount) {
  consoleLocked = true;
  lockoutHint.textContent = hashText(
    "main18.lockoutIncorrect",
    `本次密码还有 ${incorrectCount} 位数字不正确。`,
    { count: incorrectCount }
  );
  unlockPanel.hidden = true;
  loadingPanel.hidden = true;
  toolPanel.hidden = true;
  lockoutPanel.hidden = false;
  window.setTimeout(() => recoveryInput.focus(), 80);
}

function syncJumpscareWithVisibleViewport() {
  if (jumpscare.hidden || !isTouchDevice || !window.visualViewport) {
    return;
  }

  const viewport = window.visualViewport;
  jumpscare.classList.add("uses-visual-viewport");
  jumpscare.style.setProperty("--hash-jumpscare-top", `${viewport.offsetTop}px`);
  jumpscare.style.setProperty("--hash-jumpscare-left", `${viewport.offsetLeft}px`);
  jumpscare.style.setProperty("--hash-jumpscare-width", `${viewport.width}px`);
  jumpscare.style.setProperty("--hash-jumpscare-height", `${viewport.height}px`);
}

function dismissMobileKeyboard() {
  if (!isTouchDevice) {
    return;
  }

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }

  try {
    navigator.virtualKeyboard?.hide();
  } catch (error) {
    // visualViewport 会在浏览器不允许主动收起键盘时把跳杀限制在键盘上方。
  }

  syncJumpscareWithVisibleViewport();
}

function triggerJumpscare() {
  if (jumpscareTriggered) {
    return;
  }

  jumpscareTriggered = true;
  jumpscare.hidden = false;
  dismissMobileKeyboard();
  jumpscare.setAttribute("aria-hidden", "false");
  document.body.classList.add("hash-jumpscare-active");

  if (reducedStimulation) {
    jumpscare.classList.add("is-safe");
    window.setTimeout(() => finishJumpscare(), 1400);
    return;
  }

  window.setTimeout(() => {
    jumpscare.classList.add("is-ending");

    window.setTimeout(finishJumpscare, 360);
  }, 2000);
}

function finishJumpscare() {
  jumpscare.hidden = true;
  jumpscare.setAttribute("aria-hidden", "true");
  jumpscare.classList.remove("is-ending", "is-safe");
  jumpscare.classList.remove("uses-visual-viewport");
  jumpscare.style.removeProperty("--hash-jumpscare-top");
  jumpscare.style.removeProperty("--hash-jumpscare-left");
  jumpscare.style.removeProperty("--hash-jumpscare-width");
  jumpscare.style.removeProperty("--hash-jumpscare-height");
  document.body.classList.remove("hash-jumpscare-active");

  consoleLocked = false;
  lockProgramDisabled = true;
  saveLockProgramState();
  failedAttempts = 0;
  recoveryInput.value = "";
  lockoutPanel.hidden = true;
  unlockPanel.hidden = false;
  recoverySuccess.hidden = false;
  clearPin();
}

function openHashTool() {
  unlockPanel.hidden = true;
  loadingPanel.hidden = false;

  window.setTimeout(() => {
    loadingPanel.hidden = true;
    toolPanel.hidden = false;
    dateInput.focus();
  }, 2300);
}

function validatePin() {
  if (consoleLocked) {
    return;
  }

  if (digits.some((digit) => !digit)) {
    return;
  }

  const attempt = digits.join("");
  const incorrectCount = countIncorrectPinDigits(attempt);

  if (incorrectCount === 0) {
    hashToolUnlocked = true;
    saveHashToolUnlockState();
    openHashTool();
    return;
  }

  if (lockProgramDisabled) {
    showPinError(incorrectCount);
    return;
  }

  failedAttempts += 1;

  if (failedAttempts >= 3) {
    lockPasswordConsole(incorrectCount);
    return;
  }

  showPinError(incorrectCount);
}

pinInputs.forEach((input, index) => {
  input.addEventListener("input", () => {
    const nextDigit = input.value.replace(/\D/g, "").slice(-1);

    if (!nextDigit) {
      input.value = "";
      digits[index] = "";
      return;
    }

    digits[index] = nextDigit;
    input.value = "*";

    if (index < pinInputs.length - 1) {
      pinInputs[index + 1].focus();
    }

    window.setTimeout(validatePin, 120);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Backspace") {
      return;
    }

    event.preventDefault();
    digits[index] = "";
    input.value = "";

    if (index > 0) {
      pinInputs[index - 1].focus();
    }
  });
});

pinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validatePin();
});

function checkRecoveryCommand() {
  const command = recoveryInput.value.trim().toLowerCase();

  if (command.includes("unlo")) {
    triggerJumpscare();
  }
}

recoveryInput.addEventListener("input", checkRecoveryCommand);
recoveryInput.addEventListener("compositionend", checkRecoveryCommand);
recoveryInput.addEventListener("paste", () => window.setTimeout(checkRecoveryCommand));

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncJumpscareWithVisibleViewport);
  window.visualViewport.addEventListener("scroll", syncJumpscareWithVisibleViewport);
}

dateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const inputValue = dateInput.value;

  if (!/^\d{8}$/.test(inputValue)) {
    hashOutput.textContent = hashText("main18.enterEightDigits", "请输入八位数字");
    return;
  }

  if (inputValue === diaryDatePassword) {
    hashOutput.textContent = hashText(
      "main18.passwordResult",
      `用户名 qui**** 的密码为: ${fixedPassword}`,
      { password: fixedPassword }
    );
    return;
  }

  hashOutput.textContent = hashText(
    "main18.dateMissing",
    "这个日期并没有被记录在库，请重新尝试\n格式 年月日"
  );
});

if (lockProgramDisabled) {
  recoverySuccess.hidden = false;
}

if (hashToolUnlocked) {
  unlockPanel.hidden = true;
  loadingPanel.hidden = true;
  lockoutPanel.hidden = true;
  toolPanel.hidden = false;
  dateInput.focus();
} else {
  pinInputs[0].focus();
}
