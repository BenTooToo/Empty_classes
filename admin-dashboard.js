const fileLinks = document.querySelectorAll(".role-file-list a");
const exitLinks = document.querySelectorAll(".role-admin-exit");
const loadingOverlay = document.createElement("div");
const logoutOverlay = document.createElement("div");
const unlockStorageKeys = {
  hash: "hash-tool-unlocked",
  "soul-return": "soul-return-unlocked",
  "sports-familiar-self": "sports-familiar-self-unlocked",
  "art-soul-return-ritual": "art-soul-return-ritual-unlocked"
};
const storyLockRequirements = {
  "sports-familiar-self": "需要首先阅读“病例”，才能解锁“熟悉的字迹”。",
  "art-soul-return-ritual": "需要首先阅读“美术委员日记”，才能解锁“奥摩耶他返魂仪式详解”。"
};

function dashboardText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function isPermanentlyUnlocked(storageKey) {
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch (error) {
    return false;
  }
}

function updateFileLockStatuses() {
  document.querySelectorAll("[data-lock-status]").forEach((status) => {
    const storageKey = unlockStorageKeys[status.dataset.lockStatus];
    const unlocked = storageKey && isPermanentlyUnlocked(storageKey);
    status.textContent = unlocked
      ? dashboardText("main1420.unlocked", "已解锁")
      : dashboardText("main1420.locked", "已上锁");
    status.classList.toggle("is-unlocked", Boolean(unlocked));
  });
}

updateFileLockStatuses();

loadingOverlay.className = "role-file-loading-overlay";
loadingOverlay.hidden = true;
loadingOverlay.innerHTML = `
  <div class="role-file-loading-box" role="status" aria-live="polite">
    <div class="role-file-loading-ring" id="roleFileLoadingRing"></div>
    <p id="roleFileLoadingText">正在读取文件...</p>
  </div>
  <form class="role-file-interrupt-dialog" id="roleFileInterruptDialog" autocomplete="off" hidden>
    <div class="role-file-interrupt-header">
      <strong>读取故障</strong>
      <button class="role-file-interrupt-close" id="roleFileInterruptClose" type="button" aria-label="退出读取故障" data-i18n-aria-label="main1420.exitFailureLabel">退出</button>
    </div>
    <p>该网站已经被<span class="encrypted-redaction" aria-label="加密内容" data-i18n-aria-label="main1420.encryptedLabel">██████</span>加密，请输入密匙进入。</p>
    <label for="roleFileSecret">密匙</label>
    <input id="roleFileSecret" type="password" autocomplete="off" required>
    <button type="submit">继续读取</button>
    <output id="roleFileSecretMessage" aria-live="polite"></output>
  </form>
  <div class="role-file-interrupt-dialog role-story-lock-dialog" id="roleStoryLockDialog" role="dialog" aria-modal="true" aria-labelledby="roleStoryLockTitle" hidden>
    <div class="role-file-interrupt-header">
      <strong id="roleStoryLockTitle">访问受限</strong>
      <button class="role-file-interrupt-close" id="roleStoryLockClose" type="button" aria-label="关闭访问受限提示" data-i18n-aria-label="main1420.closeRestrictedLabel">退出</button>
    </div>
    <p id="roleStoryLockMessage"></p>
    <button id="roleStoryLockReturn" type="button">返回文件列表</button>
  </div>
`;

logoutOverlay.className = "role-logout-loading-overlay";
logoutOverlay.hidden = true;
logoutOverlay.innerHTML = `
  <div class="role-logout-loading-box" role="status" aria-live="polite">
    <p>正在退出登录...</p>
    <div class="role-logout-loading-track">
      <span id="roleLogoutLoadingBar"></span>
    </div>
  </div>
`;

document.body.appendChild(loadingOverlay);
document.body.appendChild(logoutOverlay);

const loadingRing = document.querySelector("#roleFileLoadingRing");
const loadingText = document.querySelector("#roleFileLoadingText");
const interruptDialog = document.querySelector("#roleFileInterruptDialog");
const interruptClose = document.querySelector("#roleFileInterruptClose");
const secretInput = document.querySelector("#roleFileSecret");
const secretMessage = document.querySelector("#roleFileSecretMessage");
const storyLockDialog = document.querySelector("#roleStoryLockDialog");
const storyLockClose = document.querySelector("#roleStoryLockClose");
const storyLockReturn = document.querySelector("#roleStoryLockReturn");
const storyLockMessage = document.querySelector("#roleStoryLockMessage");
const logoutLoadingBar = document.querySelector("#roleLogoutLoadingBar");
let loadingStarted = false;
let logoutStarted = false;

function closeFileOverlay() {
  interruptDialog.hidden = true;
  storyLockDialog.hidden = true;
  loadingOverlay.hidden = true;
  loadingStarted = false;
  secretInput.value = "";
  secretMessage.textContent = "";
  loadingText.textContent = dashboardText("main1420.reading", "正在读取文件...");
  loadingRing.style.setProperty("--file-progress", "0deg");
}

interruptClose.addEventListener("click", closeFileOverlay);
storyLockClose.addEventListener("click", closeFileOverlay);
storyLockReturn.addEventListener("click", closeFileOverlay);

fileLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const storyLockId = link.dataset.storyLock;
    const storyStorageKey = unlockStorageKeys[storyLockId];
    const storyFileLocked = Boolean(storyLockId && !isPermanentlyUnlocked(storyStorageKey));

    if ((event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) && !storyFileLocked) {
      return;
    }

    event.preventDefault();

    if (loadingStarted) {
      return;
    }

    loadingStarted = true;
    loadingOverlay.hidden = false;

    if (storyFileLocked) {
      loadingRing.style.setProperty("--file-progress", "180deg");
      loadingText.textContent = dashboardText("main1420.insufficient", "文件读取权限不足");
      const requirementKey = storyLockId === "sports-familiar-self"
        ? "main1420.sportsRequirement"
        : "main1420.artRequirement";
      storyLockMessage.textContent = dashboardText(requirementKey, storyLockRequirements[storyLockId]);
      storyLockDialog.hidden = false;
      storyLockClose.focus();
      return;
    }

    const href = link.href;
    const isSoulReturnLog = new URL(href).pathname.endsWith("/password_is_shxao.html");
    const soulReturnUnlocked = isPermanentlyUnlocked(unlockStorageKeys["soul-return"]);
    const duration = 1500;
    const startedAt = performance.now();

    function updateProgress(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      loadingRing.style.setProperty("--file-progress", `${progress * 360}deg`);

      if (isSoulReturnLog && !soulReturnUnlocked && progress >= 0.5) {
        loadingRing.style.setProperty("--file-progress", "180deg");
        loadingText.textContent = dashboardText("main1420.halfFailure", "读取在 50% 处发生故障");
        interruptDialog.hidden = false;
        secretInput.focus();

        interruptDialog.onsubmit = (submitEvent) => {
          submitEvent.preventDefault();
          if (!["pieux", "pleux"].includes(secretInput.value)) {
            secretMessage.textContent = dashboardText("main1420.badKey", "密匙错误");
            secretInput.value = "";
            secretInput.focus();
            return;
          }

          window.localStorage.setItem(unlockStorageKeys["soul-return"], "true");
          updateFileLockStatuses();
          interruptDialog.hidden = true;
          loadingText.textContent = dashboardText("main1420.goodKey", "密匙正确，继续读取文件...");
          const resumedAt = performance.now();

          function resumeProgress(resumeNow) {
            const resumed = Math.min((resumeNow - resumedAt) / (duration / 2), 1);
            const resumedProgress = 0.5 + resumed * 0.5;
            loadingRing.style.setProperty("--file-progress", `${resumedProgress * 360}deg`);
            if (resumed < 1) {
              window.requestAnimationFrame(resumeProgress);
              return;
            }
            window.location.assign(href);
          }

          window.requestAnimationFrame(resumeProgress);
        };
        return;
      }

      if (progress < 1) {
        window.requestAnimationFrame(updateProgress);
        return;
      }

      window.location.assign(href);
    }

    window.requestAnimationFrame(updateProgress);
  });
});

window.addEventListener("pageshow", updateFileLockStatuses);
window.addEventListener("storage", updateFileLockStatuses);

exitLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();

    if (logoutStarted) {
      return;
    }

    logoutStarted = true;
    logoutOverlay.hidden = false;
    logoutLoadingBar.style.width = "0%";

    const href = link.href;
    const duration = 520;
    const startedAt = performance.now();

    function updateProgress(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      logoutLoadingBar.style.width = `${Math.max(8, progress * 100)}%`;

      if (progress < 1) {
        window.requestAnimationFrame(updateProgress);
        return;
      }

      sessionStorage.removeItem("zt6AdminAccount");
      sessionStorage.removeItem("zt6AdminDisplayName");
      window.location.assign(href);
    }

    window.requestAnimationFrame(updateProgress);
  });
});
