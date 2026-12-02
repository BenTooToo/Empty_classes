// 所有假网址集中在这里。改域名只改这一个文件。
// 写规范形式：小写、不带协议、不带 www.（地址栏会自动去掉 www.，带了会对不上）。
// 右侧注释是原版对应的文件。还没迁移的页面先占好网址，打开会显示 404。
var VBU = (function () {
  var FORUM = 'bbs.heixiang.com';       // 黑箱同城论坛
  var BAIKE = 'baike.heixiang.com';     // 黑箱百科
  var YB = 'zt6.tongchuanglu.net';      // 折棠6中同窗录
  var ENT = 'yuwen-news.com';           // 娱闻直击（娱乐新闻）

  return {
    forumThread: FORUM + '/thread-1033.html',          // index.html
    ritualThread: FORUM + '/thread-4417.html',         // 31-omoyeta-ritual-thread.html
    endingGood: FORUM + '/thread-5120.html',           // 36-ending-good.html

    school: YB,                                        // school.html
    admin: YB + '/admin.asp',                          // admin.html
    photoNotice: YB + '/notice-03.html',               // 03-photo-submit-notice.html
    rumorNotice: YB + '/notice-04.html',               // 04-stop-maintenance-notice.html
    classAlbum: YB + '/album.html',                    // 05-class-album.html
    absenceError: YB + '/absence.asp',                 // 08-absence-correction.html
    roster: YB + '/roster.html',                       // 09-student-roster.html
    infoDiary01: YB + '/upload/diary-01.html',         // 10-info-diary-01.html
    counselingNotice: YB + '/notice-26.html',          // 26-fuanfan-counseling-notice.html
    callRecord: YB + '/upload/screenshot.html',        // 28-zhang-yuhang-call-record.html

    adminMonitor: YB + '/admin/monitor.asp',           // admin-monitor-dashboard.html
    adminArt: YB + '/admin/art.asp',                   // admin-art-dashboard.html
    adminSports: YB + '/admin/sports.asp',             // admin-sports-dashboard.html
    adminInfo: YB + '/admin/info.asp',                 // admin-info-dashboard.html
    adminFile: YB + '/admin/file.asp',                 // admin-file-view.html（?role=&file=）
    adminHash: YB + '/admin/hash.asp',                 // admin-hash-cracker.html
    adminCctv: YB + '/admin/cctv.asp',                 // admin-surveillance-console.html
    soulGame: YB + '/admin/password_is_shxao.html',    // password_is_shxao.html（文件名本身是线索，保留）

    heixiangIntro: BAIKE + '/item/heixiang',           // 38-heixiang-forum-intro.html
    zhetangIntro: BAIKE + '/item/zhetang',             // 06-zhetang-six-intro.html
    linRuoxuanProfile: BAIKE + '/item/lin-ruoxuan',    // 24-lin-ruoxuan-profile.html
    ben2tuProfile: BAIKE + '/item/ben2tu',             // 27-ben2tu-profile.html
    hashIntro: BAIKE + '/item/hash',                   // 30-hash-function-intro.html
    damaoProfile: BAIKE + '/item/damao',               // 46-damao-profile.html
    authorNoteBaike: BAIKE + '/item/ben2tu/note',      // 45-author-note.html

    committee: 'heysir-committee.org',                 // 32-heysir-committee.html
    hospitalReport: 'his.zhetang-hospital.cn/emr/record.aspx', // 16-hospital-report.html
    artExhibition: 'zhetang-art.org.cn/2019/youth-exhibition.html', // 40-zhetang-youth-art-exhibition.html

    liangNews: ENT + '/2019/liang-zhiyuan.html',       // 39-liang-zhiyuan-news.html
    lotteryNews: ENT + '/2021/lottery.html',           // 44-zhetang-lottery-friends-news.html
    linRuoxuanNews: ENT + '/2022/lin-ruoxuan.html',    // 25-lin-ruoxuan-news.html
    ghostGirlNews: ENT + '/2023/ghost-girl.html',      // 29-ghost-girl-news.html
    endingMinusOne: ENT + '/2026/zhetang-accident.html', // ending-minus-one.html

    pancake: 'jianbing-control.com',                   // 35-pancake-control.html

    // 结局和剧情演出不是网站，用 about: 地址（不记入"最近"）
    trueEnding: 'about:true-ending',                   // 23-true-ending.html
    truthRevelation: 'about:truth',                    // 33-truth-revelation.html
    authorNote: 'about:author-note',                   // 34-author-note.html
    desireEnding: 'about:desire',                      // 37-ending-desire.html
    specialThanks: 'about:special-thanks',             // 41-special-thanks.html
    afterstory: 'about:afterstory',                    // 42-linyuan-afterstory.html
    choiceSummary: 'about:choice-summary'              // 43-choice-summary.html
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBU;
