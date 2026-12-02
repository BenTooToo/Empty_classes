// 开场介绍的剧情图。原版：opening-intro.js + locales/fr/opening-intro.json
// 纯数据，Toy 和微信共用；播放器在 platform/<平台>/scene.js。
//
// 节点类型：
//   { say: [台词...], next }            逐字打出，轻触继续
//   { ask: 提示, choices: [...], timeout, urgent }
//       选项 { label, next, flags, setLang, when(ctx), end }
//       timeout { ms, autoPick: [可被自动选中的选项序号], end }   超时自动选一个并结束
//   { day: 标题, next }                 黑屏后淡入淡出的日期标题
//   { locked: 文字, next }              不可跳过，停留后淡出
//   { cinematic: [文字...], next }      不可跳过，逐行淡入淡出
//   end: 'forum'                        淡白进入论坛（光敏版本直接进入）
//   end: { death: { late, delay } }     淡红后跳到结局 -1
// start 可以是节点名或函数 (ctx) => 节点名。
// 台词可以是 { zh, fr }、函数 (ctx) => 文字，或片段数组 [文字, { text, strong: true }]。
// ctx = { contentLang: 'zh'|'fr', languages: 本版本启用的语言, flags }

var VBSceneOpening = (function () {
  function tr(zh, fr) { return { zh: zh, fr: fr }; }
  function strong(text) { return { text: text, strong: true }; }

  var REPEAT = tr('请和我一起说出来。', 'Répète après moi.');
  var I_AM = tr('我是肖云', 'Je suis Xiao Yun');
  var YES = tr('是的', 'Oui');

  return {
    // 只启用一种语言时（B站 Toy 版只有中文）跳过语言确认，直接问健康问题
    start: function (ctx) { return ctx.languages.length > 1 ? 'language' : 'health'; },
    hint: tr('轻触屏幕继续', 'Touchez l’écran pour continuer'),
    nodes: {
      language: {
        ask: function (ctx) {
          return ctx.contentLang === 'fr'
            ? 'Votre langue actuelle est le français. Confirmez-vous ce choix ?'
            : '你当前的语言是中文，是否确认？';
        },
        choices: [
          { label: tr('确认', 'Confirmer'), next: 'health' },
          { label: tr('选择其他语言（Other language）', 'Choisir une autre langue (Other language)'), next: 'otherLanguage' }
        ]
      },
      otherLanguage: {
        ask: tr('请选择其他语言（Other language）', 'Choisissez une autre langue (Other language)'),
        choices: [
          { label: '中文', when: function (ctx) { return ctx.contentLang !== 'zh'; }, setLang: 'zh', next: 'language' },
          { label: 'Français', when: function (ctx) { return ctx.contentLang !== 'fr'; }, setLang: 'fr', next: 'language' }
        ]
      },

      health: {
        ask: tr('你是否有光敏性癫痫，或者心脏病？', 'Souffrez-vous d’épilepsie photosensible ou d’une maladie cardiaque ?'),
        choices: [
          { label: YES, next: 'healthWarning' },
          { label: tr('没有', 'Non'), flags: { reducedStimulation: false }, next: 'healthGood' }
        ]
      },
      healthWarning: {
        say: [tr('本游戏不建议光敏性癫痫或心脏病患者游玩。', 'Ce jeu est déconseillé aux personnes atteintes d’épilepsie photosensible ou d’une maladie cardiaque.')],
        next: 'accessible'
      },
      healthGood: { say: [tr('很好。', 'Parfait.')], next: 'firstTime' },
      accessible: {
        ask: tr('你希望使用哪个版本？', 'À quelle version souhaitez-vous jouer ?'),
        choices: [
          { label: tr('好的，我需要去除刺激元素的版本', 'Je préfère une version sans éléments visuels éprouvants'),
            flags: { reducedStimulation: true }, next: 'reducedEnabled' },
          { label: [tr('不用去除，我有', 'Pas besoin, j’ai '), strong(tr('大心脏', 'le cœur bien accroché'))],
            flags: { reducedStimulation: false }, next: 'firstTime' }
        ]
      },
      reducedEnabled: {
        say: [tr('已启用光敏友好版本：强光闪烁、全屏变色和跳杀将被移除或替换。',
          'Mode adapté à la photosensibilité activé : les flashs lumineux, les changements de couleur en plein écran et les jump scares seront supprimés ou remplacés.')],
        next: 'firstTime'
      },

      firstTime: {
        ask: tr('你是否是第一次游玩这个游戏？', 'Est-ce la première fois que vous jouez à ce jeu ?'),
        choices: [
          { label: YES, next: 'intro' },
          { label: tr('不是', 'Non'), next: 'confirmSkip' }
        ]
      },
      confirmSkip: {
        ask: [tr('你确定？不要撒谎，你会错过很多', 'Vous êtes sûr ? Ne mentez pas, vous risquez de manquer beaucoup d’'),
          strong(tr('重要的信息', 'informations importantes')), tr('。', '.')],
        choices: [
          { label: [tr('不好意思，我是卑鄙的骗子，请你给我讲述', 'Pardon, je suis un ignoble menteur. Expliquez-moi ces '),
            strong(tr('重要信息', 'informations importantes'))], next: 'intro' },
          { label: tr('我已经看过介绍了', 'J’ai déjà vu l’introduction'), end: 'forum' }
        ]
      },

      intro: {
        say: [tr('你是肖云，你是一名历史系的大学生。', 'Tu es Xiao Yun. Tu étudies l’histoire à l’université.'), REPEAT],
        next: 'askIdentity'
      },
      askIdentity: {
        ask: REPEAT,
        choices: [
          { label: tr('说什么？', 'Répéter quoi ?'), next: 'explainIdentity' },
          { label: I_AM, next: 'identityConfirmed' }
        ]
      },
      explainIdentity: { say: [tr('跟我一起说，我是肖云。', 'Répète avec moi : je suis Xiao Yun.')], next: 'repeatNow' },
      repeatNow: {
        ask: tr('现在，和我一起说。', 'Maintenant, répète après moi.'),
        choices: [{ label: I_AM, next: 'identityConfirmed' }]
      },
      identityConfirmed: {
        say: [
          tr('没错，你是肖云。', 'Exact. Tu es Xiao Yun.'),
          tr('你很喜欢在网上冲浪，你喜欢探索未知的东西。', 'Tu aimes surfer sur Internet et explorer l’inconnu.'),
          tr('就在今天，你找到了一个新的帖子。', 'Aujourd’hui, tu as découvert un nouveau message sur un forum.')
        ],
        next: 'firstPost'
      },
      firstPost: {
        ask: tr('一个从未见过的帖子出现在屏幕上。', 'Un message que tu n’avais jamais vu vient d’apparaître à l’écran.'),
        choices: [
          { label: tr('我不感兴趣', 'Ça ne m’intéresse pas'), next: 'rejectFirst' },
          { label: tr('是什么帖子？', 'Quel genre de message ?'), next: 'revealPost' }
        ]
      },
      rejectFirst: {
        say: [tr('好吧。', 'Très bien.'), tr('肖云离开了电脑。', 'Xiao Yun s’éloigna de l’ordinateur.')],
        next: 'dayTwo'
      },
      dayTwo: { day: tr('第二天', 'Deuxième jour'), next: 'secondPost' },
      secondPost: {
        say: [tr('就在今天，你找到了一个新的帖子，和之前那个不一样，你很感兴趣。',
          'Aujourd’hui, tu as découvert un autre message. Il était différent du précédent, et il a éveillé ta curiosité.')],
        next: 'askSecond'
      },
      askSecond: {
        ask: tr('那个帖子正等着你点开。', 'Le message attend que tu l’ouvres.'),
        choices: [
          { label: tr('什么帖子？', 'Quel message ?'), next: 'revealPost' },
          { label: tr('我有拖延症，不想看', 'Je procrastine, je n’ai pas envie de le lire'),
            flags: { choiceRebellious: true }, next: 'dayThree' }
        ]
      },
      dayThree: { day: tr('第三天', 'Troisième jour'), next: 'rebellious' },
      rebellious: {
        say: [
          tr('肖云是个反社会精神病。', 'Xiao Yun était un psychopathe antisocial.'),
          tr('他总是在拒绝现实的邀请，寻找自以为是的孤傲。', 'Il refusait sans cesse les invitations du monde réel, préférant la solitude hautaine qu’il s’était lui-même inventée.'),
          tr('一天，他像往常一样在街上散步。', 'Un jour, il se promenait dans la rue comme à son habitude.'),
          tr('一辆卡车朝他冲了过来。', 'Un camion fonça droit sur lui.')
        ],
        next: 'truck'
      },
      truck: {
        ask: tr('卡车已经近在眼前。', 'Le camion est presque sur toi.'),
        urgent: true,
        choices: [
          { label: tr('什么？', 'Quoi ?'), end: { death: { late: false, delay: 500 } } },
          { label: tr('卧槽', 'Merde !'), end: { death: { late: false, delay: 500 } } },
          { label: tr('[躲开]', '[Esquiver]'), flags: { choiceQuickReaction: true }, next: 'dodged' }
        ],
        // 0.5 秒内不选，就从前两个里随机替玩家选一个
        timeout: { ms: 500, autoPick: [0, 1], end: { death: { late: false, delay: 90 } } }
      },
      dodged: { locked: tr('你凭借自己惊人的反应力，脱开了大货车', 'Grâce à tes réflexes prodigieux, tu as esquivé le poids lourd.'), next: 'afterDodge' },
      afterDodge: {
        say: [
          tr('你感觉到冥冥之中有一股力量在帮助你。', 'Tu sens qu’une force invisible te vient en aide.'),
          tr('你看到大卡车进行了一个180度的漂移。', 'Sous tes yeux, le camion effectue un dérapage à 180 degrés.'),
          tr('卡车的驾驶座上有一个熟悉的身影。', 'Une silhouette familière se trouve au volant.')
        ],
        next: 'escape'
      },
      escape: {
        ask: tr('你本能地想要逃离这里。', 'Ton instinct te pousse à fuir.'),
        choices: [
          { label: tr('逃跑', 'Fuir'), next: 'frozen' },
          { label: tr('逃跑', 'Fuir'), next: 'frozen' },
          { label: tr('逃跑', 'Fuir'), next: 'frozen' }
        ]
      },
      frozen: {
        say: [
          tr('你想要逃跑，但是你的腿脚已经麻木地定在原地。', 'Tu veux t’enfuir, mais tes jambes engourdies restent figées sur place.'),
          tr('你尿裤子了。', 'Tu t’es pissé dessus.'),
          tr('这就是你的宿命。', 'Tel est ton destin.')
        ],
        end: { death: { late: true, delay: 500 } }
      },

      revealPost: {
        say: [
          tr('这个帖子是关于一个校友网站的诡异传说，你对此很感兴趣，无法自拔。',
            'Ce message raconte l’étrange légende d’un site d’anciens élèves. Fasciné, tu ne parviens plus à t’en détacher.'),
          [tr('并且，通过', 'Grâce au '), strong(tr('校友网站内置的搜索引擎', 'moteur de recherche intégré au site')),
            tr('，你可以', ', tu peux '), strong(tr('搜索', 'retrouver')),
            tr('到正常搜索不到的内容。', ' des contenus invisibles sur les moteurs de recherche ordinaires.')],
          tr('所以你拿出了一支笔和一张纸，又或者是一个你可以记录线索的设备。',
            'Tu prends donc un stylo et une feuille, ou n’importe quel appareil qui te permettra de noter les indices.'),
          tr('记住，记录下有用的信息，收藏重要的网页，你之后会感谢我的。',
            'Souviens-toi : note les informations utiles et garde les pages importantes. Tu me remercieras plus tard.')
        ],
        next: 'prelude'
      },
      prelude: {
        cinematic: [
          tr('游戏在某个阶段会需要耳机，请提前准备好', 'À un certain moment, le jeu nécessitera un casque ou des écouteurs. Prépare-les à l’avance.'),
          function (ctx) {
            return ctx.flags.reducedStimulation
              ? tr('光敏友好版本已启用：强光闪烁、全屏变色和跳杀已移除',
                'Mode adapté à la photosensibilité activé : les flashs lumineux, les changements de couleur en plein écran et les jump scares ont été supprimés.')
              : tr('游戏有一定的强光闪烁，光敏性癫痫或心脏病患者请勿游玩',
                'Ce jeu contient des flashs lumineux. Il est déconseillé aux personnes atteintes d’épilepsie photosensible ou d’une maladie cardiaque.');
          },
          tr('本2兔出品', 'Une production Ben2tu'),
          tr('你是肖云', 'Tu es Xiao Yun'),
          tr('你想要找到故事的真相', 'Tu veux découvrir la vérité derrière cette histoire'),
          tr('伴随着这个想法，你进入了论坛', 'Guidé par cette pensée, tu entres sur le forum')
        ],
        end: 'forum'
      }
    }
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBSceneOpening;
