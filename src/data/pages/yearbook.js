// 折棠6中同窗录。原版：school.html（search.js 的检索和留言簿、input-history.js 的输入历史）
var VBPagesYearbook = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('../urls.js');
  function tr(zh, fr) { return { zh: zh, fr: fr }; }
  function p(text, cls) { return { type: 'p', text: text, cls: cls }; }
  function panel(cls, blocks) { return { type: 'box', tag: 'section', cls: 'panel' + (cls ? ' ' + cls : ''), blocks: blocks }; }

  var SITE_TITLE = tr('折棠6中同窗录', 'Annuaire des anciens du lycée no 6 de Zhetang');
  var YB_STYLE = { bg: '#d8d2bd' };

  var READ_ONLY = tr('当前为只读镜像', 'Archive en lecture seule');

  // 同窗录各页共用的页头和页脚。首页带花草图、检索框和管理员入口；文章页只有标题和"只读镜像"
  function header(home) {
    var title = { type: 'box', cls: 'site-title', blocks: [
      { type: 'h1', text: { zh: '[折棠6中同窗录](' + U.school + ')', fr: '[Annuaire des anciens du lycée no 6 de Zhetang](' + U.school + ')' } }
    ] };
    if (!home) {
      return { type: 'box', tag: 'header', cls: 'site-header', blocks: [
        { type: 'box', cls: 'header-main', blocks: [title] },
        { type: 'box', cls: 'old-nav site-status-bar', blocks: [{ type: 'text', tag: 'span', text: READ_ONLY }] }
      ] };
    }
    title.blocks.push({ type: 'img', src: 'assets/zhetang-six-flower-grass.webp', alt: '', cls: 'title-flower-grass' });
    return { type: 'box', tag: 'header', cls: 'site-header', blocks: [
      { type: 'box', cls: 'header-main', blocks: [
        title,
        {
          type: 'custom', name: 'yearbookSearch',
          text: {
            label: tr('资料检索', 'Recherche dans les archives'),
            placeholder: tr('输入姓名、相册、留言或记录', 'Saisissez un nom, un album, un message ou une archive'),
            button: tr('搜索', 'Rechercher'),
            modalTitle: tr('站内检索结果', 'Résultats de la recherche'),
            close: tr('关闭检索结果', 'Fermer les résultats de recherche'),
            emptyPrompt: tr('请输入关键词。支持姓名、相册名、旧记录编号。', 'Veuillez saisir un mot-clé : nom, album ou ancien numéro d’enregistrement.'),
            noResults: tr('没有找到“{q}”的公开记录。请尝试更早的姓名、编号或维护记录关键词。', 'Aucun enregistrement public trouvé pour «{q}». Essayez un ancien nom, numéro ou mot-clé de maintenance.'),
            summaryOne: tr('关键词：{q}，找到 {n} 条旧记录。', 'Mot-clé : {q} · {n} résultat.'),
            summaryMany: tr('关键词：{q}，找到 {n} 条旧记录。', 'Mot-clé : {q} · {n} résultats.')
          }
        }
      ] },
      { type: 'box', cls: 'old-nav site-status-bar', blocks: [
        { type: 'text', tag: 'span', text: tr('最后整理：2020-11-03 02:17 · 当前为只读镜像', 'Dernière mise à jour : 03/11/2020 à 02:17 · Archive en lecture seule') },
        { type: 'a', cls: 'admin-entry-link', href: U.admin, text: tr('管理员入口', 'Accès administrateur') }
      ] }
    ] };
  }

  function footer(pageIndex) {
    return { type: 'box', tag: 'footer', cls: 'site-footer', blocks: [
      p(tr('折棠6中同窗录 · 非公开纪念站 · 页面编码 UTF-8', 'Annuaire des anciens du lycée no 6 de Zhetang · Site commémoratif privé · Encodage UTF-8')),
      { type: 'box', tag: 'p', cls: 'footer-meta', blocks: [
        { type: 'text', tag: 'span', text: tr('建议使用 1024×768 分辨率浏览。部分早期资料仍在整理。', 'Résolution recommandée : 1024 × 768. Certaines archives anciennes sont encore en cours de classement.') },
        { type: 'text', tag: 'span', cls: 'page-index-note', text: pageIndex }
      ] }
    ] };
  }

  function photo(o) {
    var frame = o.src
      ? { type: 'box', cls: 'photo-frame', blocks: [{ type: 'img', src: o.src, alt: o.alt, zoom: true }] }
      : { type: 'text', tag: 'div', cls: 'photo-frame missing-photo', text: tr('预览图缺失', 'Aperçu indisponible') };
    return { type: 'box', tag: 'article', cls: 'photo-slot', blocks: [
      frame,
      { type: 'h3', text: o.title },
      p(o.caption)
    ] };
  }

  var pages = {};

  pages[U.school] = {
    title: SITE_TITLE,
    theme: 'yearbook',
    searchable: true,
    keywords: ['折棠', '同窗录', '六中', '6中', 'zhetang'],
    style: YB_STYLE,
    blocks: [
      { type: 'box', cls: 'page-shell zhetang-home', blocks: [
        header(true),
        { type: 'box', cls: 'ticker', blocks: [
          p(tr('这是由班里的同学自发维护的网站，用来保存我们之间珍贵的回忆！如果发现姓名有误，或者学生信息有误，请联系网站管理员。记住，我们永远是幸福的一家人！',
            'Ce site est entretenu bénévolement par les élèves de la classe afin de préserver nos précieux souvenirs ! Si un nom ou une information est incorrect, merci de contacter l’administrateur. N’oubliez pas : nous formerons toujours une famille heureuse !'), 'ticker-text')
        ] },
        { type: 'box', tag: 'main', cls: 'layout', blocks: [
          { type: 'box', tag: 'section', cls: 'content-column', blocks: [
            panel('notice', [
              { type: 'h2', text: tr('本站公告', 'Annonces du site') },
              p('[2020-11-03]', 'stamp'),
              p(tr('因免费空间即将到期，本站将停止继续维护。资料整理完成后，部分页面会转为静态存档。',
                'Notre espace d’hébergement gratuit arrivant bientôt à expiration, le site ne sera plus entretenu. Une fois les données classées, certaines pages seront converties en archives statiques.')),
              p(tr('如有同学希望补充合照、改名记录、或转学记录，请在关闭前通过站内搜索找到对应页面，再按页面备注提交。',
                'Si vous souhaitez ajouter une photo de groupe, signaler un changement de nom ou compléter un dossier de transfert, recherchez la page correspondante avant la fermeture du site, puis suivez les indications qui y figurent.')),
              p(tr('请各位同学多多利用搜索框来搜索已经归档的信息。**如果想要查看往期重要的公告，请在本站的搜索框里搜索“公告”。**',
                'N’hésitez pas à utiliser le moteur de recherche pour consulter les informations archivées. **Pour retrouver les anciennes annonces importantes, recherchez « annonce » dans le moteur de recherche du site.**'), 'new-player-objective')
            ]),
            panel('album', [
              { type: 'box', cls: 'section-title-row', blocks: [{ type: 'h2', text: tr('照片墙', 'Mur de photos') }] },
              { type: 'box', cls: 'photo-grid', blocks: [
                photo({ title: tr('2014 秋季运动会', 'Rencontre sportive d’automne 2014'), caption: tr('预览图缺失', 'Aperçu indisponible') }),
                photo({
                  src: 'assets/dimpome.webp',
                  alt: tr('毕业前的教室合照', 'Photo de classe prise dans la salle avant la remise des diplômes'),
                  title: tr('毕业前的教室', 'La salle de classe avant la remise des diplômes'),
                  caption: tr('最后一次班会后', 'Après notre dernière réunion de classe')
                }),
                photo({
                  src: 'assets/credit.webp',
                  alt: tr('窗边看到的熟悉街景', 'Vue familière depuis la fenêtre'),
                  title: tr('熟悉的街景', 'Une rue familière'),
                  caption: tr('维护员于 2024 年重新编号。', 'Renumérotée par l’administrateur en 2024.')
                })
              ] }
            ])
          ] },
          {
            type: 'custom', name: 'guestbook',
            text: {
              composeHeading: tr('发表留言', 'Publier un message'),
              nickname: tr('昵称', 'Pseudo'),
              anonymous: tr('匿名', 'Anonyme'),
              message: tr('留言', 'Message'),
              publish: tr('发表', 'Publier'),
              extractHeading: tr('留言簿摘录', 'Extraits du livre d’or'),
              toastTitle: tr('系统提示', 'Message système'),
              alreadyPublished: tr('你已经发表一次观点了，请给其他同学留点位置奥', 'Vous avez déjà publié un message. Laissez un peu de place aux autres élèves.'),
              emptyMessage: tr('请输入留言内容。', 'Veuillez saisir un message.'),
              success: tr('留言发表成功。', 'Message publié.')
            },
            playerId: 'guest2094',
            messages: [
              { author: tr('老周', 'Lao Zhou'), id: 'guest1101', time: '2020-05-29 18:42',
                text: tr('四年真快啊，之前的教室照片还有人有原图吗？我这边只有压缩版。', 'Quatre ans déjà… Quelqu’un possède encore la photo originale de la salle de classe ? Je n’en ai qu’une version compressée.') },
              { author: tr('电脑之神', 'Dieu de l’informatique'), id: 'quietarchive', role: tr('[管理员]', '[Administrateur]'), time: '2020-06-03 09:11',
                text: tr('旧留言正在从备份里恢复，重复、乱码和空白楼层会统一清理。', 'Les anciens messages sont en cours de restauration depuis une sauvegarde. Les doublons, les caractères corrompus et les entrées vides seront supprimés ensemble.') },
              { author: tr('匿名', 'Anonyme'), id: 'guest0608', time: '2020-06-08 00:17', muted: true,
                text: tr('bug太多了啊，在不修就来不及了', 'Il y a beaucoup trop de bugs. Si on ne les corrige pas maintenant, il sera bientôt trop tard.') }
            ]
          },
          { type: 'box', tag: 'aside', cls: 'right-column', blocks: [
            panel('compact', [
              { type: 'h2', text: tr('维护说明', 'À propos de la maintenance') },
              p(tr('本站资料来自毕业册、旧网盘、班级邮箱和同学投稿。早期页面可能存在错别字、缺页或重复记录。',
                'Les informations de ce site proviennent de l’album de fin d’année, d’anciens espaces de stockage, de la messagerie de la classe et des contributions des élèves. Les premières pages peuvent contenir des fautes, des éléments manquants ou des doublons.'))
            ]),
            panel('compact', [
              { type: 'h2', text: tr('检索提示', 'Conseils de recherche') },
              p(tr('为了方便网站的搜索、保存和备份，本站支持按住鼠标左键并拖动鼠标来快速选中文本。选中后，按 **Ctrl+C** 复制，再按 **Ctrl+V** 粘贴。',
                'Pour faciliter la recherche, la sauvegarde et l’archivage, vous pouvez sélectionner rapidement du texte en maintenant le bouton gauche de la souris et en la faisant glisser. Une fois le texte sélectionné, appuyez sur **Ctrl+C** pour le copier, puis sur **Ctrl+V** pour le coller.'))
            ])
          ] }
        ] },
        footer('1/33')
      ] }
    ]
  };

  // 文章页：标题、时间戳、可选配图、正文段落、署名
  function article(o) {
    var copy = o.body.map(function (t) { return p(t); });
    if (o.signature) copy.push({ type: 'p', cls: 'signature', text: o.signature });
    var blocks = [{ type: 'h2', text: o.title }, p(o.stamp, 'stamp')];
    if (o.photo) blocks.push({ type: 'img', cls: 'article-photo', src: o.photo.src, alt: o.photo.alt, caption: o.photo.caption });
    blocks.push({ type: 'box', cls: 'article-copy', blocks: copy });
    return { type: 'box', cls: 'page-shell', blocks: [
      header(false),
      { type: 'box', tag: 'main', cls: 'article-layout', blocks: [
        { type: 'box', tag: 'article', cls: 'panel article-panel', blocks: blocks }
      ] },
      footer(o.pageIndex)
    ] };
  }

  // 03-photo-submit-notice.html
  var T03 = tr('本站公告：请同学赶紧发送照片以便网站保存', 'Annonce du site : envoyez rapidement vos photos afin qu’elles soient conservées');
  pages[U.photoNotice] = {
    title: T03,
    theme: 'yearbook',
    style: YB_STYLE,
    blocks: [article({
      title: T03,
      stamp: tr('[2020-05-18 21:36] 班级公告', '[18/05/2020 21:36] Annonce de la classe'),
      photo: {
        src: 'assets/spring.webp',
        alt: tr('春游合照', 'Photo de groupe prise lors de la sortie de printemps'),
        caption: tr('班级相册预览图，原图仍在整理中。', 'Aperçu de l’album de classe ; les fichiers originaux sont encore en cours de classement.')
      },
      body: [
        tr('各位三班同学，大家最近方便的话，麻烦把手里还有的班级照片发给我们一下。',
          'Chers élèves de la classe 3, si vous en avez l’occasion, merci de nous envoyer les photos de classe que vous possédez encore.'),
        tr('现在网站空间快满了，有些旧图还是压缩版。大家能找到原图就尽量发原图，不要只发聊天截图。',
          'L’espace disponible sur le site est presque saturé et certaines anciennes images ne sont que des versions compressées. Si vous retrouvez les fichiers originaux, envoyez-les de préférence aux simples captures d’écran de conversations.'),
        tr('文件名最好写清楚时间和地点，比如“**2015春游_湖边合照**”这种。要是记不清也没关系，发过来以后我们再慢慢对。',
          'Indiquez si possible la date et le lieu dans le nom du fichier, par exemple « **2015_sortie-printemps** ». Si vous ne vous en souvenez plus, ce n’est pas grave : envoyez la photo et nous vérifierons progressivement.'),
        tr('这个站是大家一起留着看的，不是学校官网，也不会公开宣传。能补的就趁现在补一下吧，以后再找这些东西可能就真的找不到了。',
          'Ce site a été créé collectivement pour préserver nos souvenirs. Ce n’est pas le site officiel du lycée et il ne fera pas l’objet d’une communication publique. Complétez ce qui peut encore l’être maintenant : plus tard, ces souvenirs seront peut-être définitivement introuvables.')
      ],
      signature: tr('信息委员', 'Déléguée à l’informatique'),
      pageIndex: '2/33'
    })]
  };

  // 04-stop-maintenance-notice.html
  var T04 = tr('本站公告：请勿散播谣言', 'Annonce du site : merci de ne pas diffuser de rumeurs');
  pages[U.rumorNotice] = {
    title: T04,
    theme: 'yearbook',
    style: YB_STYLE,
    blocks: [article({
      title: T04,
      stamp: tr('[2016-07-12 20:46] 班长公告', '[12/07/2016 20:46] Annonce du délégué de classe'),
      body: [
        tr('各位同学，近期我们学校关于**幽灵女孩**的故事越传越远，已经在社会上引起了不好的反响。',
          'Chers élèves, l’histoire de la **fille fantôme** de notre lycée circule désormais bien au-delà de l’établissement et nuit gravement à sa réputation.'),
        tr('我在这里希望大家不要继续散播谣言，不要影响班级和学校名誉。也请不要把未经确认的截图、新闻和聊天记录转发到群外。根据学校和班委的一致决定，再次宣传所谓的**悬案**的同学将会受到处分。',
          'Je vous demande de ne plus diffuser cette rumeur ni de partager hors du groupe des captures d’écran, des articles ou des conversations qui n’ont pas été vérifiés. Conformément à la décision prise par le lycée et les délégués, tout élève qui continuera à faire circuler cette prétendue **affaire non résolue** fera l’objet de sanctions disciplinaires.'),
        tr('感谢大家支持', 'Merci de votre coopération.'),
        tr('**请不要在站内网站搜索，后果自负。**', '**N’effectuez aucune recherche sur le site. Vous le faites à vos risques et périls.**')
      ],
      signature: tr('**班长**', '**Délégué de classe**'),
      pageIndex: '3/33'
    })]
  };

  return pages;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBPagesYearbook;
