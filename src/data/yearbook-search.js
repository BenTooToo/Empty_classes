// 同窗录站内检索。原版：search.js 的检索部分 + locales/fr/search.json（记录由脚本从原文件提取）。
// 纯逻辑：给出查询词和语言，返回结果和要写入的剧情标记。界面在 components.js。
// 中文：关键词完全相等才算命中（原版规则）；法文：去重音、容错拼写、首字母缩写。
var VBYearbookSearch = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('./urls.js');

  var IMG_WINDOW = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAiBAMAAADIaRbxAAAAMFBMVEUrPV3h0afv5b7j0bMuOEbVzrofM1A+Sli9wLJQXWSjpqjW1M5oc4U7SW+Cjp+zvcS7dbWBAAAACXBIWXMAAAsTAAALEwEAmpwYAAAB9klEQVR42jXSz2sTQRQH8HdYJhR2CusieF7/gu0QKHrJYSAUBNGwEAzoHMKKkMgeloTCQqkSWE/dQ0hILYiHQhuLnoLaOTSHRIzFsAfpLa2HSAil60motmSdyY8HszN8ePv2uzBAiKlpxLfEU9dN7YYBhGRM7VGvm9H0JCFSkpZlJV/RDYuIU8YUcpfzHP+cus+tHOcWEdKUdR0WpnvzpWEAlYXs2U6/rhjg5GkKAJBcjHWFMFwGSLhpZxBiGByLOfjsaBKeV1oXrB//VaSws4MT5L3wHax4Y6UrBDBFiuu9O3CpU8S/hJQgX94eozf8cZXB84di8hDWfx91nl1x/q+NXt8WPR+dfvO968l4UXj+QPQcArgyjKgwUZH/9SSwKQBDyGYwk2wNNxoO7jUaOyX8xxRvrQbq3iRQP1z6cRtXtKkU+LXN+lEUfUlsSrkVFA7bDNl5qrYXou47iKESOu3gqdx0oJoKT6OaezxczMHVNVAnsJYdpqeSranj5ncEbNvqCJF5guV46wLo0pU1TMx6gmKvjiC/tLsQv7Y8ooNQgQ3+c95TK4xKxW8juNdsz6UOIeAQ2I/6yVyqtsvEp5Biw0JovTwoy4Kn08x3XC+O40vf97c66U2ZZ7W+kxPXg2SS1v76W9mj51oteal0QrKfDG3F+A9ti9nNcqANQAAAAABJRU5ErkJggg==";
  var IMG_STAR = "data:image/webp;base64,UklGRiYCAABXRUJQVlA4IBoCAAAwCwCdASpGAEYAPlUqkEajoqGhIUtQcAqJaQDRDlU6EfDXzMPKc+A9CUces4gwipsXSy2rri0XObqyh8qPSeUd4ypoyF3RJPSGCGqwjtAzL0zlzUCHL/gCzvzsYF8HybVv0AD+/mE0P5IDJhstIa4Qn//L0LF/9CptcaBSiLc99aRB+cGGF0RQw3fxOIsy7i7h/ghtjqEBVDWQhX+r/uNeMIh+/0comPTwI/j3t8XFQiqnI6AqlfxqkEtwZtNCVcoXQB78ICmmrM5IRrPds7Qswd06PR4LfoZgsjBU2L8CA/Rd3iw8VnkRjTxRT2N0Ob2P9l/dhe17shVqFIRusqQRtBL55kz575co7gztTkZvNIJfjxzqabqV0Wh15DoNvZ0cNZUlMuJz/ZAde3/vJV3fdJzrcUG0ATFafwYheMp9o+OPIFz7cTtOWmH7D5/bfXXyfonqOwTvxYryBoLhTMpVJYpJ4786hkObf5Rn9u+5L/qUNZ1qQqjAq+8E1n0mBbiytM2PuWSYiwD6WtbLizLUd+586KnddrOlA31urpjEuIGEHUvdAVfl/8qu+V6F/jxdCnJZJiA/99tHXEJhz0hkOxI4h1diUCXbuHrON9k5bbApu71vUhI11eVetogC425uwBhWJ/5iNIBVYuHle0xcneyadBEs2vW4TAlzIqKs9gjiqLibH76oRBg+qpTOfgV9lnMUitt/AAAA";

  var records = [
    { title: "黑箱同城论坛",
      type: "黑箱百科",
      href: U.heixiangIntro,
      keys: ["黑箱","黑箱同城","黑箱同城论坛","论坛"],
      text: "全球最知名的论坛网站，以都市传说、奇闻轶事闻名，不少故事至今仍有网友讨论。",
      fr: {"title":"Forum local Boîte noire","type":"Encyclopédie de la Boîte noire","keys":["boîte noire","boite noire","forum local boîte noire","Black Box City"],"text":"Le forum le plus célèbre au monde pour ses légendes urbaines et ses histoires insolites, dont beaucoup font encore l’objet de discussions aujourd’hui."} },
    { title: "赫伊希尔委员会",
      type: "Extra",
      href: U.committee,
      keys: ["赫伊希尔委员会","赫伊希尔","托尔法典"],
      fr: {"title":"Comité de Heysir","type":"Extra","keys":["comité de Heysir","comite de Heysir","Heysir","code de Thor"]} },
    { title: "请同学赶紧发送照片以便网站保存",
      type: "公告",
      href: U.photoNotice,
      keys: ["公告","本站公告"],
      fr: {"title":"Merci d’envoyer rapidement vos photos afin qu’elles soient conservées sur le site","type":"Annonce","keys":["annonce","annonce du site"]} },
    { title: "请勿散播谣言",
      type: "公告",
      href: U.rumorNotice,
      keys: ["公告","本站公告"],
      fr: {"title":"Ne diffusez pas de rumeurs","type":"Annonce","keys":["annonce","annonce du site","rumeur","rumeurs"]} },
    { title: "福安饭心理咨询服务推荐",
      type: "公告",
      href: U.counselingNotice,
      keys: ["福安饭","福安家常饭馆","福安"],
      fr: {"title":"Service de soutien psychologique recommandé par le restaurant Fuanfan","type":"Annonce","keys":["Fuanfan","restaurant familial Fuanfan","soutien psychologique"]} },
    { title: "班级相册",
      type: "相册",
      href: U.classAlbum,
      keys: ["班级相册","相册","2015春游_湖边合照","照片","合照"],
      fr: {"title":"Album de classe","type":"Album photo","keys":["album","album de classe","album photo","sortie du printemps 2015","photo au bord du lac","photo de groupe","2015_sortie-printemps"]} },
    { title: "折棠市",
      type: "黑箱百科",
      href: U.zhetangIntro,
      keys: ["折棠","折棠市","折棠6中","折棠市第六中学","梦想之乡"],
      text: "折棠市位于河南省，是一座生活节奏较慢的内陆小城。",
      fr: {"title":"Ville de Zhetang","type":"Encyclopédie de la Boîte noire","keys":["Zhetang","ville de Zhetang","lycée no 6 de Zhetang","lycée 6 Zhetang"],"text":"Située dans la province du Henan, la ville de Zhetang compte environ 41 860 habitants. Cette petite ville surnommée « le pays des rêves » a déjà vu deux de ses habitants remporter trois millions de yuans à la loterie."} },
    { title: "管理员登录",
      type: "站点入口",
      href: U.admin,
      keys: ["管理员"],
      fr: {"title":"Connexion administrateur","type":"Accès au site","keys":["administrateur","admin","connexion administrateur"]} },
    { title: "错误",
      type: "权限错误",
      href: U.absenceError,
      keys: ["林媛","缺席","缺席名单"],
      fr: {"title":"Erreur","type":"Erreur d’autorisation","keys":["Lin Yuan","absence","absent","liste des absents"]} },
    { title: "学生名单",
      type: "名单",
      href: U.roster,
      keys: ["体育委员","学生","名单","学生名单","信息委员","美术委员","班长"],
      fr: {"title":"Liste des élèves","type":"Liste","keys":["élève","élèves","liste des élèves","délégué de classe","délégué à l’informatique","délégué aux arts","délégué aux sports"]} },
    { title: "震惊，折棠6中优秀学生跳楼自杀",
      type: "娱乐新闻",
      href: U.liangNews,
      keys: ["梁致远"],
      text: "原折棠市第六中学高三（7）班班长梁致远坠楼身亡，事件引发广泛讨论。",
      fr: {"title":"Drame : un élève modèle du lycée no 6 de Zhetang se suicide en sautant d’un immeuble","type":"Actualités","keys":["Liang Zhiyuan","Zhiyuan"],"text":"Liang Zhiyuan, ancien délégué de la classe de terminale 7 du lycée no 6 de Zhetang, est mort après une chute. L’affaire a suscité de nombreuses réactions."} },
    { title: "折棠市再出300万大奖，两名中奖者竟是同班好友",
      type: "娱乐新闻",
      href: U.lotteryNews,
      keys: ["魏兆","方砚"],
      text: "继魏兆中得300万元后，折棠市第二位本地高额彩票中奖者方砚再次赢得300万元。",
      fr: {"title":"Nouveau jackpot de trois millions à Zhetang : les deux gagnants étaient camarades de classe","type":"Actualités","keys":["Wei Zhao","Fang Yan","loterie","trois millions"],"text":"Après les trois millions de yuans remportés par Wei Zhao, Fang Yan devient à son tour le deuxième grand gagnant de la loterie à Zhetang, avec la même somme."} },
    { title: "截图",
      type: "照片",
      href: U.callRecord,
      keys: ["张宇航","admin","admin07","admin-07"],
      fr: {"title":"Capture d’écran","type":"Photo","keys":["Zhang Yuhang","Yuhang"]} },
    { title: "林若萱",
      type: "黑箱百科",
      href: U.linRuoxuanProfile,
      keys: ["林若萱","青年艺术家联合展会","艺术家","河南省十大优秀青年","优秀青年"],
      fr: {"title":"Lin Ruoxuan","type":"Encyclopédie de la Boîte noire","keys":["Lin Ruoxuan","Ruoxuan"]} },
    { title: "本2兔",
      type: "黑箱百科",
      href: U.ben2tuProfile,
      keys: ["本2兔","本二兔","ben2tu","bilibili"],
      fr: {"title":"Ben2tu","type":"Encyclopédie de la Boîte noire","keys":["Ben2tu","Bentootoo","Bilibili"]} },
    { title: "大毛",
      type: "黑箱百科",
      href: U.damaoProfile,
      keys: ["大毛","狗","狗名"],
      fr: {"title":"Damao","type":"Encyclopédie de la Boîte noire","keys":["Damao","damao","Da Mao","chien","nom de chien"]} },
    { title: "哈希函数",
      type: "黑箱百科",
      href: U.hashIntro,
      keys: ["哈希","哈希函数","hash","哈希加密","哈希值"],
      fr: {"title":"Fonction de hachage","type":"Encyclopédie de la Boîte noire","keys":["hachage","fonction de hachage","hash","valeur de hachage","chiffrement par hachage"]} },
    { title: "煎饼控制系统有限公司官方网站",
      type: "官网",
      href: U.pancake,
      keys: ["煎饼","煎饼控制系统","煎饼控制有限公司","煎饼控制系统有限公司"],
      fr: {"title":"Site officiel de Pancake Control Systems","type":"Site officiel","keys":["pancake","pancakes","Pancake Control Systems","système de contrôle des pancakes","contrôle des pancakes","crêpe","crêpes","contrôle des crêpes","système de contrôle des crêpes"]} },
    { title: "突发",
      type: "娱乐新闻",
      href: U.linRuoxuanNews,
      keys: ["林若萱"],
      fr: {"title":"Dernière minute","type":"Actualités","keys":["Lin Ruoxuan","Ruoxuan"]} },
    { title: "班长和我的密码",
      type: "日记",
      href: U.infoDiary01,
      keys: ["许知夏"],
      fr: {"title":"Le mot de passe du délégué et le mien","type":"Journal","keys":["Xu Zhixia","Zhixia"]} },
    { title: "悬案：学校网站惊现幽灵少女",
      type: "娱乐新闻",
      href: U.ghostGirlNews,
      keys: ["幽灵","幽灵女孩","悬案","幽灵少女"],
      fr: {"title":"Affaire non résolue : une jeune fille fantôme apparaît sur le site de l’école","type":"Actualités","keys":["fantôme","fille fantôme","jeune fille fantôme","affaire non résolue"]} },
    { title: "奥摩耶他降魂仪式，真的可以实现愿望",
      type: "黑箱论坛",
      href: U.ritualThread,
      keys: ["奥摩耶他降魂仪式","奥摩耶他","降魂仪式","降魂"],
      fr: {"title":"Le rituel d’invocation des âmes d’Omoyeta peut réellement exaucer un vœu","type":"Forum de la Boîte noire","keys":["Omoyeta","Omoyata","rituel d’invocation des âmes","invocation des âmes","vœu","voeu"]} },
    { title: "绐楀瓧_鍥惧儚缂撳瓨_0x07",
      type: "鏂囦欢绫诲瀷锛歠mg/x-绉佹湁",
      href: null,
      keys: ["窗下的花朵"],
      text: "鈿犳棫缂撳瓨涓嶅彲璇伙紝绱㈠紩鐗囨宸叉崯鍧忋€?",
      image: IMG_WINDOW,
      imageAlt: "主页截图中裁出的“窗”字",
      rotated: true,
      fr: {"type":"type de fichier : img/x-privé","keys":["fleurs sous la fenêtre","fleur sous la fenêtre"],"imageAlt":"Le caractère « fenêtre » découpé dans une capture de la page d’accueil"} },
    { title: "鏁欏_star-map_04.dat",
      type: "application/x-鏈煡",
      href: null,
      keys: ["教室里的星星"],
      text: "鏄熷浘绱㈠紩宸叉崯鍧忥紝浠呭墿涓€鏉℃暀瀹よ褰曘€?",
      image: IMG_STAR,
      imageAlt: "教室合照中黑板上的粉笔星星",
      fr: {"type":"application/x-inconnu","keys":["étoiles dans la salle de classe","étoile dans la salle de classe"],"imageAlt":"Étoile dessinée à la craie sur le tableau de la photo de classe"} },
    { title: "life_record_deleted_11.bak",
      type: "鏂囦欢绫诲瀷锛氬凡鍒犻櫎",
      href: U.ghostGirlNews,
      keys: ["逝去的生命"],
      text: "璁板綍鐘舵€侊細00000000 / 鐢熷懡淇″彿涓㈠け銆?",
      fr: {"type":"type de fichier : supprimé","keys":["vie disparue","vies disparues","vie perdue"]} },
    { title: "admin_override_tyrant.sys",
      type: "鏂囦欢绫诲瀷锛氭潈闄愭湭鐭?",
      href: U.roster,
      keys: ["冷血的暴君"],
      text: "鎷掔粷璁块棶銆傛帶鍒跺眰淇℃伅宸茶瑕嗙洊銆?",
      fr: {"type":"type de fichier : autorisation inconnue","keys":["tyran sans cœur","tyran de sang-froid"]} }
  ];

  function normalize(value, fr) {
    var s = String(value || '').trim();
    if (!fr) return s.toLowerCase();
    return s.toLocaleLowerCase('fr')
      .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, ' ');
  }

  function tokenize(value, fr) {
    return normalize(value, fr).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }

  var IGNORED = ['a', 'au', 'aux', 'd', 'de', 'des', 'du', 'en', 'et', 'l', 'la', 'le', 'les', 'un', 'une'];

  function acronym(value) {
    return tokenize(value, true)
      .filter(function (w) { return IGNORED.indexOf(w) < 0; })
      .map(function (w) { return w[0]; })
      .join('');
  }

  function editDistance(a, b) {
    var d = [];
    var i, j;
    for (i = 0; i <= a.length; i++) { d.push([]); for (j = 0; j <= b.length; j++) d[i].push(0); }
    for (i = 0; i <= a.length; i++) d[i][0] = i;
    for (j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) {
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        d[i][j] = Math.min(d[i][j - 1] + 1, d[i - 1][j] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }

  function matchesWord(word, q) {
    if (word.indexOf(q) >= 0) return true;
    if (q.length < 4) return false;
    return editDistance(word, q) <= (q.length >= 8 ? 2 : 1);
  }

  function matchesFrench(key, query) {
    var k = normalize(key, true);
    if (k === query || k.indexOf(query) >= 0) return true;
    var kw = tokenize(k, true);
    var qw = tokenize(query, true);
    if (!qw.length) return false;
    if (qw.length === 1 && acronym(k).indexOf(qw[0]) === 0) return true;
    return qw.every(function (q) { return kw.some(function (w) { return matchesWord(w, q); }); });
  }

  // 法文模式下合并覆盖项：标题、类型、正文、图片说明替换，关键词追加
  function localized(r, fr) {
    if (!fr || !r.fr) return r;
    var o = r.fr;
    return {
      title: o.title || r.title, type: o.type || r.type, href: r.href,
      keys: r.keys.concat(o.keys || []), text: o.text || r.text,
      image: r.image, imageAlt: o.imageAlt || r.imageAlt, rotated: r.rotated
    };
  }

  // 返回 { query, results: [{ title, type, href, text, image, imageAlt, rotated }], flags }
  function run(input, lang) {
    var fr = lang === 'fr';
    var query = normalize(input, fr);
    var flags = {};
    if (!query) return { query: '', results: [], flags: flags };

    if (query === normalize('张雅琪', fr) || (fr && matchesFrench('Zhang Yaqi', query))) {
      flags.searchedZhangYaqi = true;
    }

    var results = records.map(function (r) { return localized(r, fr); }).filter(function (r) {
      return r.keys.some(function (k) { return fr ? matchesFrench(k, query) : normalize(k, false) === query; });
    });
    return { query: query, results: results, flags: flags };
  }

  return { run: run };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBYearbookSearch;
