// 原版文件名 → 新网址。原版脚本和页面里的链接、location.assign 都按文件名查这张表。
// 原版的页码（pagination.js 的"第 n 页，共 34 页"）也记在这里。
var VBLegacyLinks = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('./urls.js');
  return {
    files: {
      'index.html': U.forumThread,
      'school.html': U.school,
      'admin.html': U.admin,
      '03-photo-submit-notice.html': U.photoNotice,
      '04-stop-maintenance-notice.html': U.rumorNotice,
      '05-class-album.html': U.classAlbum,
      '06-zhetang-six-intro.html': U.zhetangIntro,
      '08-absence-correction.html': U.absenceError,
      '09-student-roster.html': U.roster,
      '10-info-diary-01.html': U.infoDiary01,
      '16-hospital-report.html': U.hospitalReport,
      '23-true-ending.html': U.trueEnding,
      '24-lin-ruoxuan-profile.html': U.linRuoxuanProfile,
      '25-lin-ruoxuan-news.html': U.linRuoxuanNews,
      '26-fuanfan-counseling-notice.html': U.counselingNotice,
      '27-ben2tu-profile.html': U.ben2tuProfile,
      '28-zhang-yuhang-call-record.html': U.callRecord,
      '29-ghost-girl-news.html': U.ghostGirlNews,
      '30-hash-function-intro.html': U.hashIntro,
      '31-omoyeta-ritual-thread.html': U.ritualThread,
      '32-heysir-committee.html': U.committee,
      '33-truth-revelation.html': U.truthRevelation,
      '34-author-note.html': U.authorNote,
      '35-pancake-control.html': U.pancake,
      '36-ending-good.html': U.endingGood,
      '37-ending-desire.html': U.desireEnding,
      '38-heixiang-forum-intro.html': U.heixiangIntro,
      '39-liang-zhiyuan-news.html': U.liangNews,
      '40-zhetang-youth-art-exhibition.html': U.artExhibition,
      '41-special-thanks.html': U.specialThanks,
      '42-linyuan-afterstory.html': U.afterstory,
      '43-choice-summary.html': U.choiceSummary,
      '44-zhetang-lottery-friends-news.html': U.lotteryNews,
      '45-author-note.html': U.authorNoteBaike,
      '46-damao-profile.html': U.damaoProfile,
      'admin-art-dashboard.html': U.adminArt,
      'admin-file-view.html': U.adminFile,
      'admin-hash-cracker.html': U.adminHash,
      'admin-info-dashboard.html': U.adminInfo,
      'admin-monitor-dashboard.html': U.adminMonitor,
      'admin-sports-dashboard.html': U.adminSports,
      'admin-surveillance-console.html': U.adminCctv,
      'password_is_shxao.html': U.soulGame,
      'ending-minus-one.html': U.endingMinusOne
    },

    // 原版 pagination.js 的页码
    totalMain: 34,
    totalExtra: 7,
    mainPages: {
      '05-class-album.html': 4, '09-student-roster.html': 5, '39-liang-zhiyuan-news.html': 7,
      '28-zhang-yuhang-call-record.html': 8, '24-lin-ruoxuan-profile.html': 9, '25-lin-ruoxuan-news.html': 10,
      '29-ghost-girl-news.html': 11, '31-omoyeta-ritual-thread.html': 12, 'admin.html': 13,
      'admin-monitor-dashboard.html': 14, 'password_is_shxao.html': 17, 'admin-hash-cracker.html': 18,
      '35-pancake-control.html': 19, 'admin-art-dashboard.html': 20, 'admin-sports-dashboard.html': 23,
      '34-author-note.html': 27, 'admin-info-dashboard.html': 28, '10-info-diary-01.html': 29,
      'admin-surveillance-console.html': 31, '23-true-ending.html': 32, '36-ending-good.html': 33,
      '37-ending-desire.html': 34
    },
    fileViewPages: {
      'monitor:absence-correction': 6, 'monitor:monitor-diary': 15, 'monitor:monitor-chat': 16,
      'art:art-diary': 21, 'art:soul-return-ritual': 22, 'sports:hospital-report': 24,
      'sports:sports-info-removal': 25, 'sports:sports-familiar-self': 26, 'info:info-diary-02': 30
    },
    extraPages: {
      '06-zhetang-six-intro.html': 1, '26-fuanfan-counseling-notice.html': 2, '27-ben2tu-profile.html': 3,
      '30-hash-function-intro.html': 4, '32-heysir-committee.html': 5, '38-heixiang-forum-intro.html': 6,
      '46-damao-profile.html': 7
    },

    // 原版 localStorage 键 → 新版剧情标记（新版页面已经用标记存的那几项）
    storageAliases: {
      'zhetang6_reduced_stimulation_v1': { flag: 'reducedStimulation', type: 'bool' },
      'zhetang6_searched_zhang_yaqi_v1': { flag: 'searchedZhangYaqi', type: 'bool' },
      'zhetang6_guestbook_guest2094_v1': { flag: 'guestbookEntry', type: 'json' },
      'zhetang6_guestbook_second_attempt_v1': { flag: 'guestbookSecondAttempt', type: 'bool' },
      'zhetang6_choice_rebellious_v1': { flag: 'choiceRebellious', type: 'bool' },
      'zhetang6_choice_quick_reaction_v1': { flag: 'choiceQuickReaction', type: 'bool' },
      'zt6InputHistory:site-search': { flag: 'searchHistory', type: 'json' }
    }
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBLegacyLinks;
