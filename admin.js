const accounts = [
  {
    id: "monitor",
    displayName: "班长",
    aliases: ["admin-07"],
    passwords: ["damao"],
    href: "pages/admin-monitor-dashboard.html"
  },
  {
    id: "art",
    displayName: "美术委员",
    aliases: ["qoisadjk"],
    passwords: ["inks"],
    href: "pages/admin-art-dashboard.html"
  },
  {
    id: "sports",
    displayName: "肖青",
    aliases: ["qx17"],
    passwords: ["m04"],
    href: "pages/admin-sports-dashboard.html"
  },
  {
    id: "info",
    displayName: "信息委员",
    aliases: ["quietarchive"],
    passwords: ["6D3F8A91"],
    href: "pages/admin-info-dashboard.html"
  }
];

const loginForm = document.querySelector("#adminLoginForm");
const usernameInput = document.querySelector("#adminUsername");
const passwordInput = document.querySelector("#adminPassword");
const message = document.querySelector("#adminMessage");
const adminState = document.querySelector("#adminState");
const loginPanel = document.querySelector("#loginPanel");
const loadingPanel = document.querySelector("#loadingPanel");
const loadingLine = document.querySelector("#loadingLine");
const loadingBar = document.querySelector("#loadingBar");

function adminText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function localizedAdminHref(href) {
  if (window.gameI18n?.locale !== "fr") return href;
  const url = new URL(href, window.location.href);
  url.searchParams.set("lang", "fr");
  return url.href;
}

const loadingSteps = [
  { key: "main13.loading.verify", text: "正在验证账号权限...", width: "26%" },
  { key: "main13.loading.files", text: "正在读取后台文件列表...", width: "54%" },
  { key: "main13.loading.archive", text: "正在恢复只读镜像...", width: "78%" },
  { key: "main13.loading.open", text: "验证通过，正在打开后台...", width: "100%" }
];

function normalize(value) {
  return value.trim().toLowerCase();
}

function findAccount(username, password) {
  const normalizedUsername = normalize(username);
  const normalizedPassword = normalize(password);

  return accounts.find((account) => {
    const aliasMatched = account.aliases.some((alias) => normalize(alias) === normalizedUsername);
    const passwordMatched = account.passwords.some((item) => normalize(item) === normalizedPassword);

    return aliasMatched && passwordMatched;
  });
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const account = findAccount(usernameInput.value, passwordInput.value);

  if (!account) {
    adminState.textContent = adminText("main13.loginFailedState", "验证失败");
    message.textContent = adminText("main13.loginFailedMessage", "用户名或密码不正确。");
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  sessionStorage.setItem("zt6AdminAccount", account.id);
  sessionStorage.setItem("zt6AdminDisplayName", account.displayName);
  adminState.textContent = adminText("main13.loginSuccessState", "验证通过");
  message.textContent = "";
  loginPanel.hidden = true;
  loadingPanel.hidden = false;

  loadingSteps.forEach((step, index) => {
    window.setTimeout(() => {
      loadingLine.textContent = adminText(step.key, step.text);
      loadingBar.style.width = step.width;
    }, index * 420);
  });

  window.setTimeout(() => {
    window.location.assign(localizedAdminHref(account.href));
  }, loadingSteps.length * 420 + 260);
});

usernameInput.focus();
