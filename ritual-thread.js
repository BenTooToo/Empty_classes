const thread = document.querySelector('#thread');
const sentinel = document.querySelector('#ritualInfiniteSentinel');
const pad = (value) => String(value).padStart(2, '0');
let nextFloor = 9;
let loading = false;
let translationsReady = !window.gameI18n?.ready;

function ritualText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function formatReplyTime() {
  const now = new Date();
  return `2016-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function appendReplies(amount = 10) {
  if (loading) return;
  loading = true;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < amount; index += 1) {
    const floor = nextFloor++;
    const label = formatReplyTime();
    const post = document.createElement('article');
    post.className = 'forum-post ritual-confirmed-post ritual-generated-post';
    post.innerHTML = `
      <div class="post-user"><strong>${ritualText("main12.floor", `${floor}楼`).replace("{floor}", floor)}</strong><span>${ritualText("main12.guest", "游客")}</span></div>
      <div class="post-body"><time datetime="${label.replace(' ', 'T')}">${label}</time><p>${ritualText("main12.confirmed", "已经灵验，谢谢楼主。")}</p></div>
    `;
    fragment.appendChild(post);
  }

  thread.insertBefore(fragment, sentinel);
  loading = false;
}

if (window.gameI18n?.ready) {
  window.gameI18n.ready.then(() => {
    translationsReady = true;
    appendReplies(12);
  });
} else {
  appendReplies(12);
}

const replyObserver = new IntersectionObserver((entries) => {
  if (translationsReady && entries.some((entry) => entry.isIntersecting)) {
    appendReplies(12);
  }
}, { rootMargin: '500px 0px' });

replyObserver.observe(sentinel);
