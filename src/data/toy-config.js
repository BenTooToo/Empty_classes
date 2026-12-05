// B站 Toy 平台相关的配置。发布前后要填的东西都集中在这里。
var VBToyConfig = {
  // 作者的 B站 mid（空间地址 space.bilibili.com/<mid> 里的数字）。"关注"会跳到这个空间。
  authorMid: '224155770',

  // Toy 个人主页（BenTooToo/toy-home 仓库那个 Toy）的 toy id。
  // 主页第一次发布后，用 `toy mylist --json` 查到它的 id 填在这里，再重新打包、更新本游戏。
  // 留空时，"个人主页"的链接会改为跳到 B站空间。
  homeToyId: '',

  // 分享时带的路径（相对本 Toy 的根目录）
  sharePath: 'index.html',

  // 已关注的玩家在"本2兔"词条里多看到的一段留言（纯附加内容，不影响剧情）。可以随意改。
  followNote: {
    title: '写给关注者',
    lines: [
      '既然你已经关注了，那就悄悄告诉你：折棠6中的故事还没有讲完。',
      '下一部作品已经在做了，做好之后会第一时间发在频道里。',
      '谢谢你愿意留下来。'
    ]
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = VBToyConfig;
