(() => {
  const intro = document.querySelector("#openingIntro");
  const storyText = document.querySelector("#openingIntroText");
  const options = document.querySelector("#openingIntroOptions");
  const hint = document.querySelector("#openingIntroHint");

  if (!intro || !storyText || !options || !hint) return;

  const t = (key, fallback) => window.gameI18n?.t(key, fallback) ?? fallback;

  let typingTimer = 0;
  let typing = false;
  let currentLine = [];
  let nextAction = null;
  let choiceDeadlineTimer = 0;
  let truckChoiceLocked = false;
  const reducedStimulationKey = "zhetang6_reduced_stimulation_v1";
  let reducedStimulation = false;

  function setReducedStimulation(enabled) {
    reducedStimulation = enabled;
    document.documentElement.classList.toggle("reduced-stimulation", enabled);
    try {
      window.localStorage.setItem(reducedStimulationKey, enabled ? "true" : "false");
    } catch {
      // 本地存储不可用时，本次页面内仍然使用玩家选择的版本。
    }
  }

  const normalizeLine = (line) => (Array.isArray(line) ? line : [line]).map((part) =>
    typeof part === "string"
      ? { text: part, strong: false, redacted: false }
      : { text: part.text, strong: Boolean(part.strong), redacted: Boolean(part.redacted) }
  );

  const lineLength = (line) => line.reduce((total, part) => total + part.text.length, 0);

  function renderLine(line, visibleCharacters = Infinity) {
    storyText.replaceChildren();
    let remaining = visibleCharacters;

    line.forEach((part) => {
      if (remaining <= 0) return;
      const text = part.text.slice(0, remaining);
      const node = part.redacted
        ? document.createElement("span")
        : part.strong
          ? document.createElement("strong")
          : document.createTextNode(text);
      if (part.redacted) node.className = "opening-redaction";
      if (part.strong || part.redacted) node.textContent = text;
      storyText.appendChild(node);
      remaining -= text.length;
    });
  }

  function finishTyping() {
    window.clearInterval(typingTimer);
    renderLine(currentLine);
    typing = false;
  }

  function typeLine(line, after) {
    window.clearInterval(typingTimer);
    currentLine = normalizeLine(line);
    nextAction = after;
    options.hidden = true;
    hint.hidden = false;
    typing = true;
    let visibleCharacters = 0;
    const totalCharacters = lineLength(currentLine);

    renderLine(currentLine, 0);
    typingTimer = window.setInterval(() => {
      visibleCharacters += 1;
      renderLine(currentLine, visibleCharacters);
      if (visibleCharacters >= totalCharacters) finishTyping();
    }, 48);
  }

  function playSequence(lines, after) {
    let index = 0;
    const advance = () => index < lines.length ? typeLine(lines[index++], advance) : after();
    advance();
  }

  function appendLabel(button, label) {
    normalizeLine(label).forEach((part) => {
      const node = part.redacted
        ? document.createElement("span")
        : part.strong
          ? document.createElement("strong")
          : document.createTextNode(part.text);
      if (part.redacted) node.className = "opening-redaction";
      if (part.strong || part.redacted) node.textContent = part.text;
      button.appendChild(node);
    });
  }

  function showChoices(prompt, choices) {
    window.clearTimeout(choiceDeadlineTimer);
    options.classList.remove("opening-urgent-options");
    currentLine = normalizeLine(prompt);
    renderLine(currentLine);
    typing = false;
    nextAction = null;
    hint.hidden = true;
    options.replaceChildren();

    const renderedButtons = [];
    choices.forEach(({ label, action }) => {
      const button = document.createElement("button");
      button.type = "button";
      appendLabel(button, label);
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        action();
      });
      options.appendChild(button);
      renderedButtons.push(button);
    });

    options.hidden = false;
    options.querySelector("button")?.focus({ preventScroll: true });
    return renderedButtons;
  }

  function askAccessibleVersion() {
    showChoices(t("opening.accessibility.question", "你希望使用哪个版本？"), [
      {
        label: t("opening.accessibility.reducedChoice", "好的，我需要去除刺激元素的版本"),
        action: () => {
          setReducedStimulation(true);
          playSequence([t(
            "opening.accessibility.reducedEnabled",
            "已启用光敏友好版本：强光闪烁、全屏变色和跳杀将被移除或替换。"
          )], askFirstTime);
        }
      },
      {
        label: [
          t("opening.accessibility.standardChoiceBefore", "不用去除，我有"),
          { text: t("opening.accessibility.standardChoiceStrong", "大心脏"), strong: true }
        ],
        action: () => {
          setReducedStimulation(false);
          askFirstTime();
        }
      }
    ]);
  }

  function askFirstTime() {
    showChoices(t("opening.firstTime.question", "你是否是第一次游玩这个游戏？"), [
      { label: t("opening.common.yes", "是的"), action: startIntroduction },
      { label: t("opening.firstTime.no", "不是"), action: confirmIntroductionSkip }
    ]);
  }

  function confirmIntroductionSkip() {
    showChoices([
      t("opening.skip.promptBefore", "你确定？不要撒谎，你会错过很多"),
      { text: t("opening.skip.promptStrong", "重要的信息"), strong: true },
      t("opening.skip.promptAfter", "。")
    ], [
      {
        label: [
          t("opening.skip.returnBefore", "不好意思，我是卑鄙的骗子，请你给我讲述"),
          { text: t("opening.skip.returnStrong", "重要信息"), strong: true }
        ],
        action: startIntroduction
      },
      { label: t("opening.skip.confirm", "我已经看过介绍了"), action: enterForum }
    ]);
  }

  function startIntroduction() {
    playSequence([
      t("opening.story.identityIntro", "你是肖云，你是一名历史系的大学生。"),
      t("opening.story.repeatAfterMe", "请和我一起说出来。")
    ], askIdentity);
  }

  function askIdentity() {
    showChoices(t("opening.story.repeatAfterMe", "请和我一起说出来。"), [
      { label: t("opening.identity.what", "说什么？"), action: explainIdentity },
      { label: t("opening.identity.iAm", "我是肖云"), action: confirmIdentity }
    ]);
  }

  function explainIdentity() {
    playSequence([t("opening.identity.instruction", "跟我一起说，我是肖云。")], () => {
      showChoices(t("opening.identity.nowRepeat", "现在，和我一起说。"), [
        { label: t("opening.identity.iAm", "我是肖云"), action: confirmIdentity }
      ]);
    });
  }

  function confirmIdentity() {
    playSequence([
      t("opening.identity.confirmed", "没错，你是肖云。"),
      t("opening.story.internet", "你很喜欢在网上冲浪，你喜欢探索未知的东西。"),
      t("opening.story.foundPost", "就在今天，你找到了一个新的帖子。")
    ], askAboutFirstPost);
  }

  function askAboutFirstPost() {
    showChoices(t("opening.firstPost.prompt", "一个从未见过的帖子出现在屏幕上。"), [
      { label: t("opening.firstPost.notInterested", "我不感兴趣"), action: rejectFirstPost },
      { label: t("opening.firstPost.whatPost", "是什么帖子？"), action: revealPost }
    ]);
  }

  function rejectFirstPost() {
    playSequence([
      t("opening.firstPost.fine", "好吧。"),
      t("opening.firstPost.leftComputer", "肖云离开了电脑。")
    ], () => playDayTransition(t("opening.day.second", "第二天"), () => {
      playSequence([
        t("opening.secondPost.found", "就在今天，你找到了一个新的帖子，和之前那个不一样，你很感兴趣。")
      ], askAboutSecondPost);
    }));
  }

  function playDayTransition(dayTitle, after) {
    window.clearInterval(typingTimer);
    typing = false;
    nextAction = null;
    options.hidden = true;
    hint.hidden = true;
    storyText.textContent = "";
    storyText.classList.add("opening-day-title");

    window.setTimeout(() => {
      storyText.textContent = dayTitle;
      storyText.classList.add("is-visible");

      window.setTimeout(() => {
        storyText.classList.remove("is-visible");

        window.setTimeout(() => {
          storyText.textContent = "";
          storyText.classList.remove("opening-day-title");
          after();
        }, 1200);
      }, 2100);
    }, 3000);
  }

  function askAboutSecondPost() {
    showChoices(t("opening.secondPost.waiting", "那个帖子正等着你点开。"), [
      { label: t("opening.secondPost.what", "什么帖子？"), action: revealPost },
      { label: t("opening.secondPost.procrastinate", "我有拖延症，不想看"), action: rejectSecondPost }
    ]);
  }

  function rejectSecondPost() {
    try {
      window.localStorage.setItem("zhetang6_choice_rebellious_v1", "true");
    } catch {
      // 本地存储不可用时不影响开场流程。
    }
    playDayTransition(t("opening.day.third", "第三天"), () => {
      playSequence([
        t("opening.rebellious.antisocial", "肖云是个反社会精神病。"),
        t("opening.rebellious.rejection", "他总是在拒绝现实的邀请，寻找自以为是的孤傲。"),
        t("opening.rebellious.walk", "一天，他像往常一样在街上散步。"),
        t("opening.rebellious.truck", "一辆卡车朝他冲了过来。")
      ], askTruckReaction);
    });
  }

  function askTruckReaction() {
    truckChoiceLocked = false;
    const truckButtons = showChoices(t("opening.truck.prompt", "卡车已经近在眼前。"), [
      { label: t("opening.truck.what", "什么？"), action: chooseTruckDeath },
      { label: t("opening.truck.expletive", "卧槽"), action: chooseTruckDeath },
      { label: t("opening.truck.dodge", "[躲开]"), action: dodgeTruck }
    ]);
    options.classList.add("opening-urgent-options");

    choiceDeadlineTimer = window.setTimeout(() => {
      if (truckChoiceLocked) return;
      truckChoiceLocked = true;
      const automaticChoice = Math.random() < 0.5 ? 0 : 1;
      truckButtons.forEach((button) => { button.disabled = true; });
      truckButtons[automaticChoice].classList.add("is-auto-selected");
      choiceDeadlineTimer = window.setTimeout(() => triggerDeath(false, 0), 90);
    }, 500);
  }

  function chooseTruckDeath() {
    if (truckChoiceLocked) return;
    truckChoiceLocked = true;
    window.clearTimeout(choiceDeadlineTimer);
    triggerDeath(false, 500);
  }

  function dodgeTruck() {
    if (truckChoiceLocked) return;
    truckChoiceLocked = true;
    window.clearTimeout(choiceDeadlineTimer);
    try {
      window.localStorage.setItem("zhetang6_choice_quick_reaction_v1", "true");
    } catch {
      // 本地存储不可用时不影响开场流程。
    }
    playLockedMessage(t(
      "opening.truck.dodged",
      "你凭借自己惊人的反应力，脱开了大货车"
    ), () => {
      playSequence([
        t("opening.truck.force", "你感觉到冥冥之中有一股力量在帮助你。"),
        t("opening.truck.drift", "你看到大卡车进行了一个180度的漂移。"),
        t("opening.truck.driver", "卡车的驾驶座上有一个熟悉的身影。")
      ], askEscape);
    });
  }

  function playLockedMessage(message, after) {
    window.clearInterval(typingTimer);
    typing = false;
    nextAction = null;
    options.hidden = true;
    hint.hidden = true;
    storyText.textContent = message;
    storyText.classList.add("opening-locked-message");

    window.setTimeout(() => {
      storyText.classList.add("is-fading");

      window.setTimeout(() => {
        storyText.textContent = "";
        storyText.classList.remove("opening-locked-message", "is-fading");
        after();
      }, 1200);
    }, 3000);
  }

  function askEscape() {
    showChoices(t("opening.escape.prompt", "你本能地想要逃离这里。"), [
      { label: t("opening.escape.run", "逃跑"), action: failToEscape },
      { label: t("opening.escape.run", "逃跑"), action: failToEscape },
      { label: t("opening.escape.run", "逃跑"), action: failToEscape }
    ]);
  }

  function failToEscape() {
    playSequence([
      t("opening.escape.frozen", "你想要逃跑，但是你的腿脚已经麻木地定在原地。"),
      t("opening.escape.accident", "你尿裤子了。"),
      t("opening.escape.fate", "这就是你的宿命。")
    ], () => triggerDeath(true, 500));
  }

  function triggerDeath(lateReaction = false, delayBeforeRed = 500) {
    window.clearTimeout(choiceDeadlineTimer);
    options.hidden = true;
    hint.hidden = true;
    storyText.textContent = "";
    window.setTimeout(() => {
      const endingUrl = lateReaction
        ? "pages/ending-minus-one.html?lateReaction=1"
        : "pages/ending-minus-one.html";
      if (reducedStimulation) {
        window.location.assign(endingUrl);
        return;
      }
      intro.classList.add("opening-fade-red");
      window.setTimeout(() => window.location.assign(endingUrl), 1650);
    }, delayBeforeRed);
  }

  function revealPost() {
    playSequence([
      t("opening.post.legend", "这个帖子是关于一个校友网站的诡异传说，你对此很感兴趣，无法自拔。"),
      [
        t("opening.post.searchBefore", "并且，通过"),
        { text: t("opening.post.searchEngine", "校友网站内置的搜索引擎"), strong: true },
        t("opening.post.searchMiddle", "，你可以"),
        { text: t("opening.post.searchVerb", "搜索"), strong: true },
        t("opening.post.searchAfter", "到正常搜索不到的内容。")
      ],
      t("opening.post.notes", "所以你拿出了一支笔和一张纸，又或者是一个你可以记录线索的设备。"),
      t("opening.post.reminder", "记住，记录下有用的信息，收藏重要的网页，你之后会感谢我的。")
    ], playForumPrelude);
  }

  function playForumPrelude() {
    playUnskippableFadeSequence([
      t("opening.prelude.headphones", "游戏在某个阶段会需要耳机，请提前准备好"),
      reducedStimulation
        ? t(
          "opening.prelude.reducedWarning",
          "光敏友好版本已启用：强光闪烁、全屏变色和跳杀已移除"
        )
        : t(
          "opening.prelude.standardWarning",
          "游戏有一定的强光闪烁，光敏性癫痫或心脏病患者请勿游玩"
        ),
      t("opening.prelude.credit", "本2兔出品"),
      t("opening.prelude.identity", "你是肖云"),
      t("opening.prelude.goal", "你想要找到故事的真相"),
      t("opening.prelude.enter", "伴随着这个想法，你进入了论坛")
    ], enterForum);
  }

  function playUnskippableFadeSequence(lines, after) {
    window.clearInterval(typingTimer);
    typing = false;
    nextAction = null;
    options.hidden = true;
    hint.hidden = true;
    storyText.textContent = "";
    storyText.classList.add("opening-cinematic-message");
    let lineIndex = 0;

    const showNextLine = () => {
      if (lineIndex >= lines.length) {
        storyText.classList.remove("opening-cinematic-message", "is-visible");
        storyText.textContent = "";
        after();
        return;
      }

      storyText.textContent = lines[lineIndex++];
      window.setTimeout(() => {
        storyText.classList.add("is-visible");

        window.setTimeout(() => {
          storyText.classList.remove("is-visible");

          window.setTimeout(() => {
            storyText.textContent = "";
            showNextLine();
          }, 850);
        }, 1850);
      }, 40);
    };

    showNextLine();
  }

  function enterForum() {
    options.hidden = true;
    hint.hidden = true;
    storyText.textContent = "";
    if (reducedStimulation) {
      document.body.classList.remove("opening-active");
      intro.hidden = true;
      intro.setAttribute("aria-hidden", "true");
      document.title = t(
        "opening.forum.documentTitle",
        "黑箱同城 - 盘点那些bug特别多的网站"
      );
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    intro.classList.add("opening-fade-white");

    window.setTimeout(() => {
      document.body.classList.remove("opening-active");
      intro.hidden = true;
      intro.setAttribute("aria-hidden", "true");
      document.title = t(
        "opening.forum.documentTitle",
        "黑箱同城 - 盘点那些bug特别多的网站"
      );
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 1700);
  }

  function advanceStory(event) {
    if (event.type === "click" && event.button !== 0) return;
    if (!options.hidden) return;
    if (typing) {
      finishTyping();
      return;
    }
    if (nextAction) {
      const action = nextAction;
      nextAction = null;
      action();
    }
  }

  intro.addEventListener("click", advanceStory);
  document.addEventListener("keydown", (event) => {
    if (!document.body.classList.contains("opening-active")) return;
    if (!["Enter", " "].includes(event.key)) return;
    event.preventDefault();
    advanceStory(event);
  });

  const askHealthQuestion = () => showChoices(t(
    "opening.health.question",
    "你是否有光敏性癫痫，或者心脏病？"
  ), [
      {
        label: t("opening.common.yes", "是的"),
        action: () => playSequence([t(
          "opening.health.warning",
          "本游戏不建议光敏性癫痫或心脏病患者游玩。"
        )], askAccessibleVersion)
      },
      {
        label: t("opening.common.no", "没有"),
        action: () => {
          setReducedStimulation(false);
          playSequence([t("opening.health.good", "很好。")], askFirstTime);
        }
      }
    ]);

  function selectOpeningLanguage(locale) {
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.set("lang", locale);
    window.location.replace(currentUrl.href);
  }

  function askOtherLanguage() {
    const currentLocale = window.gameI18n?.locale === "fr" ? "fr" : "zh-CN";
    const languageChoices = [];

    if (currentLocale !== "zh-CN") {
      languageChoices.push({
        label: t("opening.language.chinese", "中文"),
        action: () => selectOpeningLanguage("zh-CN")
      });
    }
    if (currentLocale !== "fr") {
      languageChoices.push({
        label: "Français",
        action: () => selectOpeningLanguage("fr")
      });
    }

    showChoices(t(
      "opening.language.chooseOther",
      "请选择其他语言（Other language）"
    ), languageChoices);
  }

  function startOpening() {
    const currentLocale = window.gameI18n?.locale === "fr" ? "fr" : "zh-CN";
    const question = currentLocale === "fr"
      ? t(
        "opening.language.confirmFrench",
        "你当前的语言是法语，是否确认？"
      )
      : t(
        "opening.language.confirmChinese",
        "你当前的语言是中文，是否确认？"
      );

    showChoices(question, [
      {
        label: t("opening.language.confirm", "确认"),
        action: askHealthQuestion
      },
      {
        label: t(
          "opening.language.other",
          "选择其他语言（Other language）"
        ),
        action: askOtherLanguage
      }
    ]);
  }

  if (window.gameI18n?.ready) {
    window.gameI18n.ready.then(startOpening);
  } else {
    startOpening();
  }
})();
