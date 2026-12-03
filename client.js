// @local/dsh-balance-sticker — client half.
// One floating "sticker" card in the frame-wide `shell.overlay` slot: balance,
// today's spend (Δ ledger from the Host) and the live peak / off-peak pricing
// window with a countdown. The card is a real tile: drag it anywhere, resize it
// from the corner, and pick the two pricing accents (peak / off-peak) in the
// built-in settings panel. Layout and colours persist on the Host.
window.__ModuleLoader__.load({
  id: '@local/dsh-balance-sticker',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    let ReactDOM = null
    try {
      ReactDOM = require('react-dom')
    } catch (error) {
      ReactDOM = null
    }

    const ROUTE = 'dsh-balance-sticker/snapshot.json'
    const PREFS_ROUTE = 'dsh-balance-sticker/prefs.json'
    const PREFS_KEY = 'dsh-balance-sticker.prefs.v2'
    const POLL_MS = 60000
    const STYLE_TAG = 'style[data-plugin-css="balance-sticker"]'
    const CLIENT_REV = '2026-12-03.r1'
    const DEFAULT_W = 236
    // Fallback observer latitude (deg north) used when automatic detection fails.
    const FALLBACK_LAT = 30
    // Rough latitude per IANA zone, only used to pick a sensible default.
    const LAT_TABLE = {
      'Asia/Shanghai': 31.2,
      'Asia/Chongqing': 29.6,
      'Asia/Harbin': 45.8,
      'Asia/Urumqi': 43.8,
      'Asia/Hong_Kong': 22.3,
      'Asia/Macau': 22.2,
      'Asia/Taipei': 25,
      'Asia/Tokyo': 35.7,
      'Asia/Seoul': 37.6,
      'Asia/Singapore': 1.35,
      'Asia/Bangkok': 13.8,
      'Asia/Kolkata': 22.6,
      'Asia/Dubai': 25.2,
      'Europe/London': 51.5,
      'Europe/Paris': 48.9,
      'Europe/Berlin': 52.5,
      'Europe/Moscow': 55.8,
      'America/New_York': 40.7,
      'America/Chicago': 41.9,
      'America/Denver': 39.7,
      'America/Los_Angeles': 34.1,
      'America/Vancouver': 49.3,
      'America/Sao_Paulo': -23.6,
      'Australia/Sydney': -33.9,
      'Australia/Melbourne': -37.8,
      'Pacific/Auckland': -36.8,
    }
    const MIN_W = 170
    const MAX_W = 520
    const MIN_H = 76
    const MAX_H = 320
    const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/
    const DEFAULTS = {
      peakColor: '#f0a63c',
      offColor: '#9aa4b2',
      offLabel: 'standard',
      glassDay: 0.46,
      glassNight: 0.68,
      blur: 14,
      panelAlpha: 94,
      toneMode: 'auto',
      scaleLock: false,
      lat: 'auto',
      edgeHide: true,
      dock: '',
      moonLock: false,
      moonPhase: null,
      moonTilt: null,
      ripple: 55,
      whaleTone: 'blue',
      whaleColor: '#476cf0',
    }

    // The DeepSeek whale mark, the same glyph the welcome hero draws. Inlined as a
    // path so the sticker never has to fetch an asset.
    const WHALE_VIEW = { w: 23.16, h: 17.04 }
    const WHALE_PATH =
      "M22.9168 1.43018C22.6713 1.31018 22.5658 1.53918 22.4223 1.65519C22.3733 1.69269 22.3318 1.74169 22.2903 1.78669C21.9317 2.1697 21.5127 2.42121 20.9657 2.39121C20.1657 2.34621 19.4827 2.59771 18.8787 3.20973C18.7502 2.45521 18.3236 2.0047 17.6746 1.71569C17.3351 1.56568 16.9916 1.41518 16.7536 1.08867C16.5876 0.856163 16.5421 0.597155 16.4591 0.341647C16.4061 0.187643 16.3536 0.0301382 16.1761 0.00363739C15.9836 -0.0263635 15.9081 0.135141 15.8326 0.270145C15.5306 0.822162 15.4136 1.43018 15.4251 2.0462C15.4516 3.43174 16.0366 4.53527 17.1991 5.3203C17.3311 5.4103 17.3651 5.5003 17.3236 5.63181C17.2441 5.90231 17.1501 6.16482 17.0671 6.43533C17.0141 6.60784 16.9351 6.64584 16.7501 6.57033C16.1121 6.30383 15.5611 5.90931 15.074 5.4328C14.2475 4.63328 13.5 3.75075 12.568 3.05973C12.349 2.89822 12.13 2.74822 11.9034 2.60522C10.9524 1.68169 12.028 0.923165 12.277 0.833162C12.5375 0.739159 12.3675 0.41615 11.5259 0.42015C10.6844 0.42365 9.91439 0.705658 8.93286 1.08117C8.78935 1.13767 8.63835 1.17867 8.48384 1.21267C7.59332 1.04367 6.66829 1.00617 5.70226 1.11517C3.88321 1.31768 2.43016 2.1777 1.36213 3.64575C0.0790928 5.4103 -0.222916 7.41536 0.146595 9.50642C0.535106 11.7105 1.66014 13.535 3.38869 14.9616C5.18125 16.4406 7.24581 17.1657 9.60138 17.0266C11.0319 16.9441 12.6245 16.7526 14.421 15.2321C14.874 15.4576 15.3496 15.5476 16.1381 15.6151C16.7456 15.6716 17.3306 15.5851 17.7836 15.4911C18.4931 15.3411 18.4441 14.6841 18.1876 14.5636C16.1081 13.595 16.5646 13.9891 16.1496 13.67C17.2061 12.42 18.8202 10.1979 19.3182 7.17235C19.3672 6.83834 19.4297 6.36783 19.4222 6.09732C19.4182 5.93231 19.4562 5.86831 19.6447 5.84931C20.1657 5.78931 20.6712 5.64681 21.1357 5.3913C22.4833 4.65528 23.0268 3.44624 23.1548 1.9972C23.1738 1.77569 23.1508 1.54668 22.9168 1.43018ZM11.1749 14.4736C9.15936 12.889 8.18184 12.3675 7.77832 12.39C7.40081 12.4125 7.46881 12.8445 7.55182 13.126C7.63882 13.404 7.75182 13.5955 7.91033 13.8396C8.01983 14.0011 8.09533 14.2411 7.80083 14.4216C7.15181 14.8231 6.02327 14.2866 5.97027 14.2601C4.65673 13.4865 3.5587 12.4655 2.78467 11.069C2.03715 9.72493 1.60314 8.28289 1.53164 6.74384C1.51264 6.37233 1.62214 6.24082 1.99215 6.17332C2.47916 6.08332 2.98118 6.06432 3.46769 6.13582C5.52476 6.43633 7.27581 7.35586 8.74385 8.8129C9.58188 9.64243 10.2159 10.634 10.8689 11.6025C11.5634 12.631 12.3105 13.611 13.262 14.4146C13.598 14.6961 13.866 14.9101 14.1225 15.0681C13.349 15.1546 12.058 15.1731 11.1749 14.4746L11.1749 14.4736ZM12.141 8.25988C12.141 8.09488 12.273 7.96338 12.439 7.96338C12.4765 7.96338 12.5105 7.97088 12.541 7.98188C12.5825 7.99688 12.6205 8.01938 12.6505 8.05338C12.7035 8.10588 12.7335 8.18088 12.7335 8.25988C12.7335 8.42489 12.6015 8.55639 12.4355 8.55639C12.2695 8.55639 12.141 8.42489 12.141 8.25988ZM15.1415 9.79893C14.949 9.87793 14.7565 9.94544 14.5715 9.95294C14.2845 9.96794 13.9715 9.85143 13.8015 9.70893C13.5375 9.48742 13.3485 9.36342 13.2695 8.97691C13.2355 8.8119 13.2545 8.55639 13.2845 8.40989C13.3525 8.09438 13.277 7.89187 13.0545 7.70787C12.8735 7.55786 12.643 7.51636 12.39 7.51636C12.2955 7.51636 12.209 7.47486 12.1445 7.44136C12.039 7.38886 11.9519 7.25735 12.035 7.09585C12.0615 7.04335 12.19 6.91584 12.22 6.89334C12.5635 6.69784 12.9595 6.76184 13.326 6.90834C13.6655 7.04735 13.9225 7.30236 14.292 7.66287C14.6695 8.09838 14.7375 8.21838 14.9525 8.54539C15.1225 8.8009 15.277 9.06341 15.3831 9.36392C15.4471 9.55142 15.3641 9.70493 15.1415 9.79893Z"
    const PIN_SIZE = 20
    const WHALE_RATIO = 1.36
    const DOCK_PEEK = 12
    const DOCK_PEEK_Y = 22
    const EDGE_SNAP = 16
    const RIPPLE_MS = 1100
    const WHALE_BLUE = '#476cf0'
    const WHALE_WHITE = '#eef3ff'
    const WHALE_TONES = ['blue', 'white', 'custom']

    const ZH = {
      title: '余额',
      today: '今日',
      bonus: '赠送',
      peak: '峰',
      standard: '平价',
      valley: '谷',
      soon: '即将切换',
      loading: '正在读取余额…',
      error: '余额暂不可达，点击重试',
      signedOut: '未登录 DeepSeek 账号',
      noKey: '未配置 API Key',
      badKey: 'API Key 已失效',
      settings: '外观设置',
      peakColor: '高峰颜色',
      offColor: '空闲颜色',
      offName: '空闲显示为',
      reset: '恢复默认位置与大小',
      latitude: '纬度',
      latAuto: '自动',
      glassDay: '白天透明',
      glassNight: '夜间透明',
      panelAlpha: '面板透明',
      ripple: '涟漪',
    breachSpent: '本时段已飞过',
    breachQuota: '飞行额度',
    roll: '重新掷点',
      whaleScale: '鲸鱼大小',
      hours: ' 小时',
      minutes: ' 分',
      blur: '模糊',
      toneMode: '昼夜',
      toneAuto: '自动',
      toneDay: '日间',
      toneNight: '夜间',
      scaleMode: '尺寸',
      scaleAuto: '自适应',
      scaleLock: '固定',
      dragHint: '拖动移动 · 右下角缩放 · 点击刷新 · 点鲸鱼让它游一圈',
      edgeHide: '贴边隐藏',
      edgeHideOn: '开启',
      edgeHideOff: '关闭',
      whale: '鲸鱼',
      whaleHint: '点我，它就会游一圈',
      moon: '月亮',
      moonFollow: '跟随',
      moonLocked: '锁定',
      moonPhaseLabel: '月相',
      moonTiltLabel: '角度',
      shade: '配色',
      shadeBlue: '蓝',
      shadeWhite: '白',
      shadeCustom: '自定义',
      shadeColor: '鲸鱼颜色',
      usage: '查询用量',
      topup: '充值',
      platformTitle: 'DeepSeek 平台',
      back: '返回',
      hint:
        'DeepSeek 峰谷定价（北京时间）：周一至周五 09:00–12:00、14:00–18:00 为高峰；其余时段（含周末与法定节假日）为空闲时段，价格是高峰的一半。',
    }

    const EN = {
      title: 'Balance',
      today: 'Today',
      bonus: 'Bonus',
      peak: 'Peak',
      standard: 'Standard',
      valley: 'Off-peak',
      soon: 'Switching now',
      loading: 'Reading balance…',
      error: 'Balance unavailable — click to retry',
      signedOut: 'DeepSeek account not signed in',
      noKey: 'No API key configured',
      badKey: 'API key rejected',
      settings: 'Appearance',
      peakColor: 'Peak colour',
      offColor: 'Off-peak colour',
      offName: 'Off-peak label',
      reset: 'Reset position and size',
      latitude: 'Latitude',
      latAuto: 'Auto',
      glassDay: 'Day opacity',
      glassNight: 'Night opacity',
      panelAlpha: 'Panel opacity',
      ripple: 'Ripple',
    breachSpent: 'Already flew',
    breachQuota: 'Breach',
    roll: 'Re-roll',
      whaleScale: 'Whale size',
      hours: 'h',
      minutes: 'm',
      blur: 'Blur',
      toneMode: 'Tone',
      toneAuto: 'Auto',
      toneDay: 'Day',
      toneNight: 'Night',
      scaleMode: 'Scale',
      scaleAuto: 'Auto',
      scaleLock: 'Fixed',
      dragHint: 'Drag to move · resize from the corner · click to refresh · click the whale to let it swim',
      edgeHide: 'Edge hide',
      edgeHideOn: 'On',
      edgeHideOff: 'Off',
      whale: 'Whale',
      whaleHint: 'Tap and it swims out',
      moon: 'Moon',
      moonFollow: 'Follow',
      moonLocked: 'Locked',
      moonPhaseLabel: 'Phase',
      moonTiltLabel: 'Tilt',
      shade: 'Shade',
      shadeBlue: 'Blue',
      shadeWhite: 'White',
      shadeCustom: 'Custom',
      shadeColor: 'Whale colour',
      usage: 'Usage',
      topup: 'Top up',
      platformTitle: 'DeepSeek platform',
      back: 'Back',
      hint:
        'DeepSeek pricing (Beijing time): peak is Monday–Friday 09:00–12:00 and 14:00–18:00; every other instant, including weekends and public holidays, bills at the off-peak half price.',
    }

    const CSS = [
      '.dshbs-card{position:fixed;left:14px;bottom:78px;z-index:2147483000;box-sizing:border-box;display:flex;flex-direction:column;',
      'padding:9px 11px 8px;width:236px;border-radius:11px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 72%,transparent);',
      'background-color:rgba(27,30,38,.5);',
      'background-image:linear-gradient(168deg,rgba(255,255,255,var(--dshbs-sheen,.1)),rgba(255,255,255,0) 74%);',
      'box-shadow:0 16px 42px rgba(0,0,0,.42),0 3px 10px rgba(0,0,0,.28),',
      'inset 0 0 0 1px rgba(255,255,255,.10),inset 0 1px 0 rgba(255,255,255,.30),',
      'inset 0 -16px 26px -22px rgba(255,255,255,.12);',
      'backdrop-filter:blur(14px) saturate(1.45) brightness(1.04) contrast(1.02);-webkit-backdrop-filter:blur(14px) saturate(1.45) brightness(1.04) contrast(1.02);',
      'color:var(--dsw-alias-label-primary);font-family:inherit;font-size:calc(11px * var(--dshbs-s,1));line-height:1.3;',
      'pointer-events:auto;user-select:none;cursor:grab;overflow:visible;align-self:flex-start;flex:0 0 auto;height:auto;',
      'max-height:calc(100vh - 20px);',
      'opacity:.92;transition:opacity .18s ease,box-shadow .18s ease,border-color .18s ease;',
      'animation:dshbs-in .18s ease-out backwards}',
      '.dshbs-card::before{content:"";position:absolute;inset:0;border-radius:inherit;padding:1px;',
      'background:conic-gradient(from 208deg at 50% 50%,',
      'rgba(255,255,255,.88) 0deg,rgba(186,224,255,.42) 34deg,rgba(255,255,255,.12) 78deg,',
      'rgba(255,255,255,.06) 120deg,rgba(255,196,128,.34) 168deg,rgba(255,255,255,.08) 214deg,',
      'rgba(206,178,255,.34) 262deg,rgba(255,255,255,.55) 312deg,rgba(255,255,255,.88) 360deg);',
      '-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;',
      'mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);mask-composite:exclude;',
      'pointer-events:none;opacity:.62}',
      '.dshbs-card::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;',
      'background:radial-gradient(118% 66% at 16% -14%,rgba(255,255,255,.34),rgba(255,255,255,.07) 46%,transparent 72%),',
      'radial-gradient(88% 58% at 86% 122%,rgba(255,255,255,.16),transparent 72%);',
      'mix-blend-mode:screen;opacity:calc(var(--dshbs-sheen,.1) * 1.9)}',
      '.dshbs-glint{position:absolute;inset:0;border-radius:inherit;pointer-events:none;overflow:hidden}',
      '.dshbs-glint::before{content:"";position:absolute;inset:0;border-radius:inherit;',
      'background:linear-gradient(148deg,rgba(255,255,255,.32),rgba(255,255,255,.05) 24%,transparent 42%);',
      'mix-blend-mode:plus-lighter;opacity:.5}',
      '.dshbs-glint::after{content:"";position:absolute;left:12%;right:12%;bottom:-5px;height:13px;border-radius:999px;',
      'background:radial-gradient(52% 100% at 50% 0,rgba(255,255,255,.18),transparent 72%);filter:blur(3px);opacity:.65}',
      '.dshbs-card[data-tone="day"]{background-color:color-mix(in srgb,var(--dsw-alias-bg-overlay) 46%,transparent);',
      'background-image:linear-gradient(168deg,rgba(255,255,255,.12),rgba(255,255,255,.02) 78%);',
      'border-color:color-mix(in srgb,var(--dsw-alias-border-l2) 68%,transparent);',
      'box-shadow:0 10px 26px rgba(0,0,0,.14)}',
      '.dshbs-card[data-tone="day"]:hover{box-shadow:0 12px 30px rgba(0,0,0,.18)}',
      '.dshbs-card[data-tone="night"]{background-color:rgb(26,29,35);',
      'background-image:linear-gradient(168deg,rgba(255,255,255,.05),rgba(255,255,255,.01) 60%,rgba(8,10,14,.35));',
      'border-color:color-mix(in srgb,var(--dsw-alias-border-l1) 76%,transparent);',
      'box-shadow:0 8px 22px rgba(0,0,0,.34)}',
      '.dshbs-card:hover{opacity:1;border-color:color-mix(in srgb,var(--dsw-alias-border-l2) 78%,transparent);',
      'box-shadow:0 10px 24px rgba(0,0,0,.28)}',
      '.dshbs-card.dshbs-active{cursor:grabbing;opacity:1}',
      '.dshbs-body{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:hidden}',
      '.dshbs-top{display:flex;align-items:center;justify-content:space-between;gap:6px}',
      '.dshbs-k{font-size:calc(9.5px * var(--dshbs-s,1));line-height:1;letter-spacing:.08em;color:var(--dsw-alias-label-tertiary);font-weight:500}',
      '.dshbs-amount{display:inline-flex;align-items:center;gap:4px;font-size:calc(16px * var(--dshbs-s,1));line-height:1.1;font-weight:600;',
      'letter-spacing:-.01em;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);white-space:nowrap}',
      '.dshbs-sub{display:flex;align-items:baseline;justify-content:space-between;gap:6px;margin-top:3px;',
      'font-size:10px;line-height:1.2;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.dshbs-sub .dshbs-lab{color:var(--dsw-alias-label-tertiary);overflow:hidden;text-overflow:ellipsis}',
      '.dshbs-sub .dshbs-err{color:var(--dsw-alias-state-warn-primary)}',
      '.dshbs-body{display:flex;flex-direction:column;flex:1 1 auto;min-height:0;overflow:hidden;container-type:inline-size}',
      '.dshbs-track{position:relative;height:clamp(4px,1.9cqw,7px);margin:clamp(9px,1.4cqw,14px) 0 clamp(8px,1.2cqw,12px);margin-top:auto;border-radius:999px;',
      'background:linear-gradient(180deg,rgba(6,8,12,.55),rgba(6,8,12,.30));',
      'box-shadow:inset 0 0 0 1px rgba(255,255,255,.055),inset 0 1px 1px rgba(0,0,0,.35);overflow:hidden}',
      '.dshbs-track::before{content:"";position:absolute;inset:0;border-radius:inherit;',
      'background-image:repeating-linear-gradient(90deg,rgba(255,255,255,.16) 0 1px,transparent 1px var(--dshbs-tick,25%));',
      'opacity:.34}',
      '.dshbs-fill{position:absolute;inset:0 auto 0 0;width:0;border-radius:999px;',
      'background:linear-gradient(90deg,color-mix(in srgb,var(--dshbs-accent) 62%,transparent),var(--dshbs-accent));',
      'box-shadow:0 0 8px color-mix(in srgb,var(--dshbs-accent) 40%,transparent),inset 0 0 0 .5px color-mix(in srgb,var(--dshbs-accent) 90%,white);',
      'transition:width .6s cubic-bezier(.22,.61,.36,1)}',
      '.dshbs-head{position:absolute;top:50%;width:clamp(5px,2.6cqw,9px);height:clamp(5px,2.6cqw,9px);',
      'margin-left:calc(clamp(5px,2.6cqw,9px) / -2);margin-top:calc(clamp(5px,2.6cqw,9px) / -2);border-radius:999px;',
      'background:var(--dshbs-accent);box-shadow:0 0 0 1.5px rgba(255,255,255,.16),0 0 8px color-mix(in srgb,var(--dshbs-accent) 70%,transparent);',
      'transition:left .6s cubic-bezier(.22,.61,.36,1)}',
      '.dshbs-arrow{flex:none;display:inline-flex;align-items:center;color:var(--dshbs-next);opacity:.78}','.dshbs-arrow svg{width:calc(9px * var(--dshbs-s,1));height:calc(9px * var(--dshbs-s,1))}',
      '.dshbs-badge.dshbs-badge-next{color:var(--dshbs-next);background:color-mix(in srgb,var(--dshbs-next) 9%,transparent);',
      'border-color:color-mix(in srgb,var(--dshbs-next) 32%,transparent);opacity:.95}',
      '.dshbs-foot{display:flex;align-items:center;gap:calc(4px * var(--dshbs-s,1));flex-wrap:nowrap;font-size:calc(10.5px * var(--dshbs-s,1));line-height:1.2;',
      'color:var(--dsw-alias-label-secondary);min-height:calc(14px * var(--dshbs-s,1));padding-right:0}',
      '.dshbs-sky{flex:none;margin-left:auto;display:inline-flex;align-items:center;justify-content:center;',
      'width:calc(19px * var(--dshbs-s,1));height:calc(19px * var(--dshbs-s,1));margin:0 0 calc(-1px * var(--dshbs-s,1)) auto;padding:0;border:0;background:transparent;flex:0 0 auto;',
      'cursor:pointer;opacity:.95;transition:opacity .15s ease,transform .15s ease}',
      '.dshbs-sky:hover{opacity:1;transform:scale(1.06)}',
      '.dshbs-sky:active{transform:scale(.94)}',
      '.dshbs-sky svg{display:block;width:100%;height:100%}',
      '.dshbs-dot{flex:none;width:calc(5px * var(--dshbs-s,1));height:calc(5px * var(--dshbs-s,1));border-radius:999px;background:var(--dshbs-accent)}',
      '.dshbs-badge{flex:none;font-size:calc(9.5px * var(--dshbs-s,1));font-weight:600;line-height:1;letter-spacing:.02em;padding:calc(2.5px * var(--dshbs-s,1)) calc(6px * var(--dshbs-s,1));border-radius:999px;white-space:nowrap;',
      'color:var(--dshbs-accent);background:color-mix(in srgb,var(--dshbs-accent) 13%,transparent);',
      'border:1px solid color-mix(in srgb,var(--dshbs-accent) 30%,transparent)}',
      '.dshbs-cd{font-family:ui-monospace,"SF Mono","JetBrains Mono","Cascadia Mono",Menlo,monospace;',
      'font-variant-numeric:tabular-nums;font-feature-settings:"tnum" 1;letter-spacing:.045em;',
      'font-size:calc(10.5px * var(--dshbs-s,1));letter-spacing:0;margin-left:calc(-1px * var(--dshbs-s,1));color:var(--dshbs-accent);opacity:.95}','.dshbs-cd.dshbs-err{color:var(--dsw-alias-state-error-primary);opacity:.9}',
      '.dshbs-meta{color:var(--dshbs-accent);opacity:.82}',
      '.dshbs-inlen{margin-left:calc(3px * var(--dshbs-s,1));font-size:calc(8.8px * var(--dshbs-s,1));font-weight:500;',
      'opacity:.66;letter-spacing:0}',
      '.dshbs-next{color:var(--dshbs-next);white-space:nowrap}',
      '.dshbs-quota{position:absolute;right:8px;bottom:5px;z-index:7;pointer-events:none;padding:1px 6px;border-radius:999px;font-size:10px;line-height:15px;color:#ffd9a8;background:rgba(46,35,20,.78);border:1px solid rgba(240,166,60,.45)}',
      '.dshbs-edge{position:fixed;z-index:2147483000;pointer-events:auto}',
      '.dshbs-edge-left{left:0;top:0;width:18px;height:100vh}',
      '.dshbs-edge-right{right:0;top:0;width:18px;height:100vh}',
      '.dshbs-edge-top{left:0;top:40px;height:22px;width:100vw}',
      '.dshbs-edge-bottom{left:0;bottom:0;height:18px;width:100vw}',
      '.dshbs-resize{position:absolute;right:0;bottom:0;width:11px;height:11px;cursor:nwse-resize;opacity:.28;',
      'transition:opacity .15s ease;border-radius:0 0 11px 0;',
      'background:linear-gradient(135deg,transparent 0 56%,currentColor 56% 62%,transparent 62% 72%,currentColor 72% 78%,transparent 78%);',
      'color:var(--dsw-alias-label-tertiary)}',
      '.dshbs-card:hover .dshbs-resize,.dshbs-card.dshbs-active .dshbs-resize{opacity:.6}',
      '.dshbs-panel{display:flex;flex-direction:column;gap:6px;margin-top:8px;padding-top:8px;',
      'border-top:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 62%,transparent);',
      'cursor:default;font-size:10.5px}',
      '.dshbs-panel.dshbs-above,.dshbs-panel.dshbs-below{position:static}',
      '.dshbs-panel.dshbs-side{position:absolute;left:calc(100% + 8px);bottom:0;top:auto;width:206px;margin:0;padding:10px 12px;max-height:calc(100vh - 120px);overflow:auto;',
      'border-radius:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2) 62%,transparent);',
      'background:linear-gradient(180deg,rgba(41,45,55,.99),rgba(23,26,33,.99));',
      'backdrop-filter:blur(20px) saturate(1.4) brightness(.96);-webkit-backdrop-filter:blur(20px) saturate(1.4) brightness(.96);',
      'box-shadow:0 14px 34px rgba(0,0,0,.46),0 2px 8px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.10)}',
      '.dshbs-row{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.dshbs-pl{color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshbs-color{width:24px;height:16px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:4px;',
      'background:transparent;cursor:pointer}',
      '.dshbs-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;overflow:hidden}',
      '.dshbs-seg button{border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;',
      'padding:3px 7px;cursor:pointer;line-height:1.2}',
      '.dshbs-seg button.dshbs-on{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent);',
      'color:var(--dsw-alias-label-primary)}',
      '.dshbs-lat{flex:none;display:inline-flex;align-items:center;gap:6px}',
      '.dshbs-range{width:92px;height:3px;-webkit-appearance:none;appearance:none;border-radius:999px;',
      'background:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);outline:none;cursor:pointer}',
      '.dshbs-range::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:9px;height:9px;border-radius:999px;',
      'background:var(--dsw-alias-label-primary);box-shadow:0 1px 2px rgba(0,0,0,.45)}',
      '.dshbs-range::-moz-range-thumb{width:9px;height:9px;border:0;border-radius:999px;background:var(--dsw-alias-label-primary)}',
      '.dshbs-range-s{width:74px}',
      '.dshbs-mini{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-tertiary);',
      'border-radius:5px;font-size:9px;padding:2px 5px;cursor:pointer;line-height:1.15}',
      '.dshbs-mini.dshbs-on{color:var(--dsw-alias-label-primary);',
      'border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);',
      'background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent)}',
      '.dshbs-btn{border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);',
      'border-radius:6px;font-size:10px;padding:3px 8px;cursor:pointer;line-height:1.2}',
      '.dshbs-btn:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}',
      // The whale lives in the glass like a fish under water: it stays behind
      // the numbers, is clipped by the card, and only the breach layer is
      // allowed to leave the box.
      '.dshbs-whale-layer{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden;border-radius:inherit}',
      '.dshbs-body{position:relative;z-index:2}',
      '.dshbs-whale{position:absolute;left:0;top:0;transform-origin:50% 62%;pointer-events:auto;cursor:pointer;opacity:.86;',
      'color:var(--dshbs-whale,#476cf0);transition:color .45s ease,filter .45s ease,opacity .3s ease;will-change:transform}',
      '.dshbs-whale::after{content:"";position:absolute;inset:-42%;border-radius:999px}',
      '.dshbs-whale svg{display:block}',
      '.dshbs-whale:hover{filter:drop-shadow(0 0 7px rgba(122,168,255,.5))}',
      '.dshbs-whale-layer[data-tone="night"] .dshbs-whale{filter:drop-shadow(0 0 6px rgba(96,150,255,.42))}',
      '.dshbs-card-ripple-layer{position:absolute;inset:0;z-index:1;pointer-events:none;overflow:hidden;border-radius:inherit}',
      // Liquid ripple: a soft radial ring (bright thin rim, wide fading halo)
      // that spreads and dissolves like a drop hitting still water.
      '.dshbs-wave{position:absolute;width:calc(40px * var(--dshbs-ripple,1));height:calc(40px * var(--dshbs-ripple,1));',
      'margin:calc(-20px * var(--dshbs-ripple,1)) 0 0 calc(-20px * var(--dshbs-ripple,1));border-radius:999px;',
      'background:radial-gradient(circle at 50% 50%,',
      'rgba(255,255,255,0) 0%,rgba(255,255,255,0) 55%,',
      'rgba(214,236,255,calc(var(--dshbs-wave-a,.5) * .85)) 66%,',
      'rgba(160,206,255,calc(var(--dshbs-wave-a,.5) * .4)) 74%,',
      'rgba(150,198,255,0) 84%);',
      'box-shadow:0 0 22px rgba(150,198,255,calc(var(--dshbs-wave-a,.5) * .28));',
      'pointer-events:none;animation:dshbs-wave 2.2s cubic-bezier(.14,.6,.24,1) forwards}',
      '@keyframes dshbs-wave{0%{opacity:0;transform:scale(.18)}',
      '22%{opacity:calc(.3 + var(--dshbs-wave-a,.5) * .6)}',
      '60%{opacity:calc(.14 + var(--dshbs-wave-a,.5) * .24)}',
      '100%{opacity:0;transform:scale(calc(var(--dshbs-wave-s,5.6) * var(--dshbs-ripple,1)))}}',
      '.dshbs-body.dshbs-liquid{filter:url(#dshbs-liquid-filter)}',
      '.dshbs-filter-defs{position:absolute;width:0;height:0;overflow:hidden;pointer-events:none}',
      '.dshbs-breach{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:visible}',
      // The hero sprite sits with its water line exactly on the card's top edge,
      // so it blooms out of the same boundary the small whale crossed.
      '.dshbs-pixel{position:absolute;pointer-events:none;background-repeat:no-repeat;',
      'image-rendering:pixelated;filter:grayscale(1) brightness(1.16) contrast(.94) opacity(.8);',
      'will-change:background-position,opacity,top}',
      '.dshbs-pixel-canvas{position:absolute;pointer-events:none;image-rendering:pixelated;',
      'color:var(--dshbs-whale,#476cf0);will-change:opacity,top}',
      '.dshbs-surface{position:absolute;left:0;right:0;top:-1px;height:2px;pointer-events:none;',
      'background:linear-gradient(90deg,transparent,rgba(206,232,255,.72),transparent);',
      'box-shadow:0 0 14px rgba(168,208,255,.45);border-radius:2px}',
      '.dshbs-breach-whale{position:absolute;left:0;top:0;transform-origin:50% 62%;',
      'color:var(--dshbs-whale,#476cf0);filter:drop-shadow(0 8px 18px rgba(6,12,28,.4))}',
      '.dshbs-breach-whale svg{display:block}',
      '.dshbs-drop{position:absolute;width:3px;height:3px;border-radius:999px;background:rgba(196,224,255,.8);',
      'pointer-events:none;animation:dshbs-drop .8s cubic-bezier(.3,.6,.4,1) forwards}',
      '@keyframes dshbs-drop{0%{opacity:.85;transform:translate3d(0,0,0) scale(1)}',
      '100%{opacity:0;transform:translate3d(var(--dshbs-dx,0px),var(--dshbs-dy,-24px),0) scale(.35)}}',
      '.dshbs-splash{position:absolute;border-radius:999px;border:1px solid rgba(192,222,255,.55);',
      'pointer-events:none;animation:dshbs-splash 1.15s cubic-bezier(.2,.68,.24,1) forwards}',
      '@keyframes dshbs-splash{0%{opacity:.85;transform:scale(.22)}100%{opacity:0;transform:scale(2.8)}}',
      // Edge dock: the card slides out and keeps a narrow handle on screen.
      '.dshbs-card.dshbs-docked{animation:none;transition:opacity .18s ease,box-shadow .18s ease,border-color .18s ease,transform .34s cubic-bezier(.22,.61,.36,1)}',
      '.dshbs-card.dshbs-docked.dshbs-peek{opacity:1}',
      '.dshbs-card.dshbs-docked.dshbs-peek .dshbs-resize{opacity:.5}',
      // Sun / moon pin picks up the same tone as the glass. The glow now lives
      // inside the SVG (a soft radial halo) instead of a CSS drop-shadow, which
      // used to bake a hard square around the 19px pin.
      '.dshbs-sky{position:relative}',
      '.dshbs-sky[data-tone="day"]{}',
      '.dshbs-sky[data-tone="night"]{}',
      '.dshbs-sky[data-locked="true"]::after{content:"";position:absolute;inset:-2px;border-radius:999px;',
      'border:1px dashed rgba(152,190,255,.5);pointer-events:none}',
      // Bottom actions: reset stays flush with the labels above it, and the two
      // platform shortcuts sit right next to it.
      '.dshbs-acts{display:flex;align-items:center;gap:3px;margin-top:6px;padding-top:7px;',
      'border-top:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 70%,transparent);flex-wrap:nowrap}',
      '.dshbs-acts .dshbs-spacer{flex:1 1 auto;min-width:2px}',
      '.dshbs-btn-reset{flex:0 1 auto;min-width:0;border-color:transparent;background:transparent;padding:1px 0;',
      'font-size:10px;letter-spacing:0;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.dshbs-btn-reset:hover{color:var(--dsw-alias-label-primary);text-decoration:underline;border-color:transparent}',
      '.dshbs-act{flex:none;display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 6px;',
      'border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 36%,transparent);',
      'background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);color:var(--dsw-alias-label-primary);',
      'border-radius:999px;font-size:10px;letter-spacing:0;cursor:pointer;line-height:1;white-space:nowrap;',
      'transition:background .15s ease,border-color .15s ease,transform .12s ease}',
      '.dshbs-act:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 56%,transparent)}',
      '.dshbs-act:active{transform:scale(.96)}',
      '.dshbs-act svg{width:10px;height:10px;flex:none;opacity:.92}',
      // The platform page rides in its own overlay; on desktop the shell embeds the
      // real page into the viewport rectangle the bridge is told about.
      '.dshbs-platform{position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;',
      'padding:22px;background:rgba(10,12,18,.52);backdrop-filter:blur(12px) saturate(1.2);-webkit-backdrop-filter:blur(12px) saturate(1.2);',
      'animation:dshbs-fade .18s ease-out}',
      '.dshbs-platform-box{display:flex;flex-direction:column;width:min(1180px,94vw);height:min(840px,88vh);border-radius:14px;overflow:hidden;',
      'border:1px solid rgba(255,255,255,.09);background:rgba(20,23,30,.985);box-shadow:0 30px 90px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)}',
      '.dshbs-platform-head{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid rgba(255,255,255,.07);',
      'font-size:12px;color:var(--dsw-alias-label-secondary)}',
      '.dshbs-platform-back{display:inline-flex;align-items:center;gap:6px;border:1px solid transparent;background:transparent;',
      'color:var(--dsw-alias-label-primary);cursor:pointer;font-size:12px;padding:4px 9px;border-radius:7px;line-height:1.2}',
      '.dshbs-platform-back:hover{background:rgba(255,255,255,.07);border-color:rgba(255,255,255,.1)}',
      '.dshbs-platform-title{flex:1 1 auto;text-align:center;font-size:12px;color:var(--dsw-alias-label-tertiary);letter-spacing:.02em}',
      '.dshbs-platform-view{flex:1 1 auto;min-height:0;background:rgba(11,13,18,.98)}',
      '@keyframes dshbs-fade{from{opacity:0}to{opacity:1}}',
      '@keyframes dshbs-in{from{opacity:0;transform:translateY(4px)}to{opacity:.88;transform:none}}',
      '@media (prefers-reduced-motion:reduce){.dshbs-card{animation:none;transition:none}.dshbs-fill{transition:none}}',
    ].join('')

    // Manifest client modules own their stylesheet: the frame does not expose the
    // dynamic-half `styles` builtin here, so manage one tagged <style> element.
    // A shell "rebuild" can keep the previous document alive, so drop stale tags
    // carrying an older build's CSS instead of trusting the first one found.
    if (typeof document !== 'undefined' && document.head) {
      const stale = document.querySelectorAll(STYLE_TAG)
      for (let index = 0; index < stale.length; index += 1) stale[index].remove()
      const tag = document.createElement('style')
      tag.dataset.plugin = 'balance-sticker'
      tag.dataset.pluginCss = 'balance-sticker'
      tag.dataset.pluginRev = CLIENT_REV
      tag.textContent = CSS
      document.head.appendChild(tag)
    }

    function isEnglishUI() {
      try {
        const lang =
          (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) ||
          (typeof navigator !== 'undefined' && navigator.language) ||
          ''
        return /^en(-|$)/i.test(String(lang))
      } catch (error) {
        return false
      }
    }

    function translate(key) {
      const dict = isEnglishUI() ? EN : ZH
      return dict[key] || key
    }

    function hostRouteUrl(path) {
      const base =
        typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI
          ? document.baseURI
          : ''
      if (!base) return path
      try {
        return new URL(String(path).replace(/^\/+/, ''), base).href
      } catch (error) {
        return path
      }
    }

    function clampNumber(value, min, max) {
      const number = Number(value)
      if (!isFinite(number)) return null
      return Math.min(max, Math.max(min, Math.round(number)))
    }

    function formatMoney(value, currency) {
      const number = Number(value)
      if (!isFinite(number)) return '—'
      const symbol = currency === 'USD' ? '$' : '¥'
      const parts = Math.abs(number).toFixed(2).split('.')
      const grouped = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
      return (number < 0 ? '-' : '') + symbol + grouped + '.' + parts[1]
    }

    // Beijing clock label (HH:MM) for the current pricing window edges.
    function formatBeijingHHMM(sec) {
      const number = Number(sec)
      if (!isFinite(number)) return ''
      const at = new Date(number * 1000 + 8 * 3600 * 1000)
      return String(at.getUTCHours()).padStart(2, '0') + ':' + String(at.getUTCMinutes()).padStart(2, '0')
    }

    function formatClock(remainingMs) {
      if (!isFinite(remainingMs)) return ''
      const total = Math.max(0, Math.ceil(remainingMs / 1000))
      const pad = (value) => String(value).padStart(2, '0')
      const hour = Math.floor(total / 3600)
      const minute = Math.floor((total % 3600) / 60)
      const second = total % 60
      return hour > 0 ? hour + ':' + pad(minute) + ':' + pad(second) : pad(minute) + ':' + pad(second)
    }

    // Local wall clock decides the sky: 06:00–18:00 is day, otherwise night.
    function isDaytime(nowMs) {
      const hour = new Date(nowMs).getHours()
      return hour >= 6 && hour < 18
    }

    // Lunation phase 0..1 from the synodic month (0 = new, .5 = full).
    function moonPhaseFraction(nowMs) {
      const synodic = 29.530588853
      const julianDay = nowMs / 86400000 + 2440587.5
      const age = (((julianDay - 2451550.1) % synodic) + synodic) % synodic
      return age / synodic
    }

    const DEG = Math.PI / 180

    function julianDayOf(nowMs) {
      return nowMs / 86400000 + 2440587.5
    }

    function sunLongitude(jd) {
      const T = (jd - 2451545) / 36525
      const L0 = 280.46646 + 36000.76983 * T
      const M = 357.52911 + 35999.05029 * T
      const C = 1.914602 * Math.sin(M * DEG) + 0.019993 * Math.sin(2 * M * DEG)
      return (L0 + C) * DEG
    }

    function moonLongitude(jd) {
      const T = (jd - 2451545) / 36525
      const L = 218.3164477 + 481267.88123421 * T
      const D = 297.8501921 + 445267.1114034 * T
      const Mp = 134.9633964 + 477198.8675055 * T
      return (
        (L + 6.289 * Math.sin(Mp * DEG) - 1.274 * Math.sin((2 * D - Mp) * DEG) + 0.658 * Math.sin(2 * D * DEG)) *
        DEG
      )
    }

    function obliquityOf(jd) {
      return (23.439291 - 0.0000004 * (jd - 2451545)) * DEG
    }

    function toEquatorial(lambda, eps) {
      return {
        ra: Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda)),
        dec: Math.asin(Math.sin(eps) * Math.sin(lambda)),
      }
    }

    // Estimated observer longitude from the machine's UTC offset (deg east).
    function observerLongitude() {
      try {
        return -new Date().getTimezoneOffset() / 4
      } catch (error) {
        return 120
      }
    }

    function wrapDegrees(deg) {
      return ((((deg + 180) % 360) + 360) % 360) - 180
    }

    // Sun altitude drives the day -> night glass fade. The moon glyph is drawn the
    // way a person standing outside sees it: the lit limb points at the Sun and the
    // tilt is measured from the zenith in the local horizon frame. The phase comes
    // from the real elongation of the two longitudes — a mean synodic clock drifts
    // by up to half a day, which turns a thin crescent into a lopsided quarter.
    function skyGeometry(nowMs, latDeg, mode) {
      const jd = julianDayOf(nowMs)
      const eps = obliquityOf(jd)
      const sunLon = sunLongitude(jd)
      const moonLon = moonLongitude(jd)
      const sun = toEquatorial(sunLon, eps)
      const moon = toEquatorial(moonLon, eps)
      const phi = latDeg * DEG
      const lon = observerLongitude() * DEG
      const gmst = (280.46061837 + 360.98564736629 * (jd - 2451545)) * DEG
      const sunHour = gmst + lon - sun.ra
      const moonHour = gmst + lon - moon.ra
      function altitudeOf(hour, dec) {
        return Math.asin(
          Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(hour),
        ) / DEG
      }
      // Azimuth measured from north, increasing eastwards.
      function azimuthOf(hour, dec) {
        return Math.atan2(
          -Math.cos(dec) * Math.sin(hour),
          Math.sin(dec) * Math.cos(phi) - Math.cos(dec) * Math.sin(phi) * Math.cos(hour),
        ) / DEG
      }
      const altitude = altitudeOf(sunHour, sun.dec)
      const moonAltitude = altitudeOf(moonHour, moon.dec)
      const sunAz = azimuthOf(sunHour, sun.dec)
      const moonAz = azimuthOf(moonHour, moon.dec)
      // Project both bodies onto the local horizon frame [east, north, up] and build
      // the image-plane basis of a viewer looking straight at the moon. The lit limb
      // points along that projection of the Sun; without this full projection the
      // angle flips whenever the Moon sits in the southern half of the sky.
      const sunVec = enuVector(sunAz, altitude)
      const moonVec = enuVector(moonAz, moonAltitude)
      let upE = -moonVec.e * moonVec.u
      let upN = -moonVec.n * moonVec.u
      let upU = 1 - moonVec.u * moonVec.u
      if (Math.abs(upE) + Math.abs(upN) + Math.abs(upU) < 1e-6) {
        upE = -1
        upN = 0
        upU = 0
      }
      const upNorm = Math.hypot(upE, upN, upU) || 1
      upE /= upNorm
      upN /= upNorm
      upU /= upNorm
      // right = view x up (looking north this yields east, i.e. the viewer's right)
      let rightE = moonVec.n * upU - moonVec.u * upN
      let rightN = moonVec.u * upE - moonVec.e * upU
      let rightU = moonVec.e * upN - moonVec.n * upE
      const rightNorm = Math.hypot(rightE, rightN, rightU) || 1
      rightE /= rightNorm
      rightN /= rightNorm
      rightU /= rightNorm
      const screenX = sunVec.e * rightE + sunVec.n * rightN + sunVec.u * rightU
      const screenY = sunVec.e * upE + sunVec.n * upN + sunVec.u * upU
      const tilt = Math.atan2(screenX, screenY) / DEG
      const elongation = ((((moonLon - sunLon) / DEG) % 360) + 360) % 360
      let tone = Math.max(0, Math.min(1, (6 - altitude) / 12))
      if (mode === 'day') tone = 0
      else if (mode === 'night') tone = 1
      return {
        phase: elongation / 360,
        altitude: altitude,
        moonAltitude: moonAltitude,
        tone: tone,
        tilt: tilt,
        day: altitude > 0,
      }
    }

    function enuVector(azDeg, altDeg) {
      const az = azDeg * DEG
      const alt = altDeg * DEG
      return {
        e: Math.cos(alt) * Math.sin(az),
        n: Math.cos(alt) * Math.cos(az),
        u: Math.sin(alt),
      }
    }

    function mixNumber(from, to, ratio) {
      return from + (to - from) * Math.max(0, Math.min(1, ratio))
    }

    // Best-effort observer latitude from the browser time zone, used only when the
    // user has not pinned one in the appearance panel.
    function detectLatitude() {
      try {
        if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) return FALLBACK_LAT
        const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
        if (zone && Object.prototype.hasOwnProperty.call(LAT_TABLE, zone)) return LAT_TABLE[zone]
        // Fall back to the zone offset as a very rough proxy (offset hours × 3.5).
        const offset = -new Date().getTimezoneOffset() / 60
        return Math.max(-60, Math.min(60, Math.round(offset * 3.5)))
      } catch (error) {
        return FALLBACK_LAT
      }
    }

    function resolveLatitude(prefs) {
      const pinned = prefs && prefs.lat
      if (typeof pinned === 'number' && isFinite(pinned)) return pinned
      return detectLatitude()
    }

    // Day glass is milky white; night glass borrows the deep indigo of a night sky.
    const TINT_DAY = [238, 242, 249]
    const TINT_NIGHT = [40, 45, 74]

    function mixRgb(day, night, ratio) {
      const t = Math.max(0, Math.min(1, ratio))
      return [
        Math.round(day[0] + (night[0] - day[0]) * t),
        Math.round(day[1] + (night[1] - day[1]) * t),
        Math.round(day[2] + (night[2] - day[2]) * t),
      ]
    }


    const PEAK_HOURS = [
      [9, 12],
      [14, 18],
    ]
    const WEEKEND_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 7, 22, 16, 0, 0) / 1000)
    const HOLIDAY_VALLEY = {
      '2026-01-01': 1, '2026-01-02': 1, '2026-01-03': 1,
      '2026-02-15': 1, '2026-02-16': 1, '2026-02-17': 1, '2026-02-18': 1, '2026-02-19': 1,
      '2026-02-20': 1, '2026-02-21': 1, '2026-02-22': 1, '2026-02-23': 1,
      '2026-04-04': 1, '2026-04-05': 1, '2026-04-06': 1,
      '2026-05-01': 1, '2026-05-02': 1, '2026-05-03': 1, '2026-05-04': 1, '2026-05-05': 1,
      '2026-06-19': 1, '2026-06-20': 1, '2026-06-21': 1,
      '2026-09-25': 1, '2026-09-26': 1, '2026-09-27': 1,
      '2026-10-01': 1, '2026-10-02': 1, '2026-10-03': 1, '2026-10-04': 1, '2026-10-05': 1,
      '2026-10-06': 1, '2026-10-07': 1,
    }
    const HOLIDAY_VALLEY_FROM_SEC = Math.floor(Date.UTC(2026, 8, 18, 16, 0, 0) / 1000)

    function beijingView(timeMs) {
      const shifted = new Date(Number(timeMs) + 8 * 3600 * 1000)
      return {
        key: shifted.toISOString().slice(0, 10),
        dow: shifted.getUTCDay(),
        hour: shifted.getUTCHours(),
      }
    }

    function isPeakAt(timeSec) {
      const seconds = Number(timeSec)
      if (!isFinite(seconds)) return false
      const timeMs = seconds * 1000
      const view = beijingView(timeMs)
      if (seconds >= WEEKEND_VALLEY_FROM_SEC && (view.dow === 0 || view.dow === 6)) return false
      if (seconds >= HOLIDAY_VALLEY_FROM_SEC && HOLIDAY_VALLEY[view.key]) return false
      for (let i = 0; i < PEAK_HOURS.length; i += 1) {
        const range = PEAK_HOURS[i]
        if (view.hour >= range[0] && view.hour < range[1]) return true
      }
      return false
    }

    function nextPeakChangeAtSec(timeSec) {
      const seconds = Number(timeSec)
      if (!isFinite(seconds)) return null
      const current = isPeakAt(seconds)
      const dayZero = Math.floor((seconds + 8 * 3600) / 86400) * 86400
      const edges = [0, 9, 12, 14, 18]
      for (let day = 0; day <= 12; day += 1) {
        for (let i = 0; i < edges.length; i += 1) {
          const candidate = dayZero + day * 86400 + edges[i] * 3600 - 8 * 3600
          if (candidate <= seconds + 1) continue
          if (isPeakAt(candidate) !== current) return candidate
        }
      }
      return null
    }
    let iconSeq = 0

    // Flat-shaded but physically plausible sky glyphs: a lit sphere whose terminator
    // follows the real phase, with grazing-light falloff so it reads as a rendered disc
    // rather than a pie chart.
    function sunIcon(size) {
      iconSeq += 1
      const uid = 'dshbs-sun' + iconSeq
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h(
          'defs',
          null,
          h(
            'radialGradient',
            { id: uid + '-bloom', cx: '50%', cy: '50%', r: '50%' },
            h('stop', { offset: '0%', stopColor: '#fff9e6', stopOpacity: '0.62' }),
            h('stop', { offset: '34%', stopColor: '#ffe6ae', stopOpacity: '0.40' }),
            h('stop', { offset: '62%', stopColor: '#ffc871', stopOpacity: '0.17' }),
            h('stop', { offset: '84%', stopColor: '#ffa63f', stopOpacity: '0.06' }),
            h('stop', { offset: '100%', stopColor: '#ff9326', stopOpacity: '0' }),
          ),
          h(
            'radialGradient',
            { id: uid + '-flare', cx: '50%', cy: '50%', r: '50%' },
            h('stop', { offset: '0%', stopColor: '#ffffff', stopOpacity: '0.95' }),
            h('stop', { offset: '62%', stopColor: '#fff8e4', stopOpacity: '0.42' }),
            h('stop', { offset: '100%', stopColor: '#ffffff', stopOpacity: '0' }),
          ),
          h(
            'radialGradient',
            { id: uid + '-core', cx: '47%', cy: '45%', r: '60%' },
            h('stop', { offset: '0%', stopColor: '#ffffff' }),
            h('stop', { offset: '58%', stopColor: '#fffdf4' }),
            h('stop', { offset: '84%', stopColor: '#fff2cd' }),
            h('stop', { offset: '100%', stopColor: '#ffe3a8' }),
          ),
        ),
        h('circle', { cx: 12, cy: 12, r: 11.6, fill: 'url(#' + uid + '-bloom)' }),
        h('circle', { cx: 12, cy: 12, r: 7.6, fill: 'url(#' + uid + '-flare)', opacity: '0.5' }),
        h('circle', { cx: 12, cy: 12, r: 5.5, fill: 'url(#' + uid + '-core)' }),
        h('circle', {
          cx: 12,
          cy: 12,
          r: 5.5,
          fill: 'none',
          stroke: '#ffffff',
          strokeOpacity: '0.38',
          strokeWidth: '0.5',
        }),
      )
    }

    // Photo texture: FullMoon2010 (Gregory H. Revera, CC BY-SA 3.0), downscaled to 128 px.
    const MOON_TEX =
      'data:image/png;base64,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'
    function normalizeAngle(deg) {
      return ((deg % 360) + 360) % 360
    }

    function moonIcon(size, phase, tiltDeg) {
      iconSeq += 1
      const uid = 'dshbs-moon' + iconSeq
      const c = 12
      const radius = 9.3
      const cos = Math.cos(2 * Math.PI * phase)
      const waxing = phase < 0.5
      const terminal = Math.abs(cos) * radius
      const rotation = normalizeAngle((typeof tiltDeg === 'number' ? tiltDeg : waxing ? 90 : 270) - (waxing ? 90 : 270))
      const limbSweep = waxing ? 1 : 0
      const returnSweep = cos < 0 ? limbSweep : 1 - limbSweep
      const lit =
        'M ' + c + ' ' + (c - radius) +
        ' A ' + radius + ' ' + radius + ' 0 0 ' + limbSweep + ' ' + c + ' ' + (c + radius) +
        ' A ' + terminal + ' ' + radius + ' 0 0 ' + returnSweep + ' ' + c + ' ' + (c - radius) + ' Z'
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h(
          'defs',
          null,
          h(
            'filter',
            { id: uid + '-soft', x: '-20%', y: '-20%', width: '140%', height: '140%', colorInterpolationFilters: 'sRGB' },
            h('feGaussianBlur', { stdDeviation: '0.9' }),
          ),
          h(
            'filter',
            { id: uid + '-mono', colorInterpolationFilters: 'sRGB' },
            h('feColorMatrix', { type: 'saturate', values: '0' }),
            h('feColorMatrix', { type: 'matrix', values: '1.18 0 0 0 -0.09 0 1.18 0 0 -0.09 0 0 1.18 0 -0.09 0 0 0 1 0' }),
          ),
          h('clipPath', { id: uid + '-disc' }, h('circle', { cx: c, cy: c, r: radius })),
          // Soft halo drawn inside the SVG so it can't bake into a hard square.
          h(
            'radialGradient',
            { id: uid + '-halo', cx: '50%', cy: '50%', r: '50%' },
            h('stop', { offset: '0%', stopColor: '#8fb6ff', stopOpacity: '0.34' }),
            h('stop', { offset: '55%', stopColor: '#7ea3ff', stopOpacity: '0.16' }),
            h('stop', { offset: '100%', stopColor: '#7ea3ff', stopOpacity: '0' }),
          ),
          // The night is a translucent film over the whole sphere; the lit lune is cut
          // out of the film with a soft edge, so the light only fades — nothing is
          // removed from the surface and no rim is left along the limb. The film is a
          // radial gradient (denser toward the far limb) so the shadow reads as falling
          // across a sphere instead of a flat cut-out.
          h(
            'mask',
            { id: uid + '-night', maskUnits: 'userSpaceOnUse', x: '0', y: '0', width: '24', height: '24' },
            h('rect', { x: '0', y: '0', width: '24', height: '24', fill: '#ffffff' }),
            h('path', { d: lit, fill: '#000000', filter: 'url(#' + uid + '-soft)' }),
          ),
          h(
            'radialGradient',
            { id: uid + '-nightfill', cx: '50%', cy: '50%', r: '50%' },
            h('stop', { offset: '0%', stopColor: '#0a0f1c', stopOpacity: '0.64' }),
            h('stop', { offset: '60%', stopColor: '#070b16', stopOpacity: '0.74' }),
            h('stop', { offset: '100%', stopColor: '#04070f', stopOpacity: '0.86' }),
          ),
          h(
            'radialGradient',
            { id: uid + '-limb', cx: '50%', cy: '50%', r: '50%' },
            h('stop', { offset: '70%', stopColor: '#000000', stopOpacity: '0' }),
            h('stop', { offset: '100%', stopColor: '#02040a', stopOpacity: '0.55' }),
          ),
        ),
        h('circle', { cx: c, cy: c, r: 11.6, fill: 'url(#' + uid + '-halo)' }),
        h(
          'g',
          { transform: 'rotate(' + rotation + ' 12 12)' },
          // The photo's own limb sits exactly on the clip circle: the bright rim of the
          // texture is the moon's edge, so nothing is cut mid-toned.
          h('image', {
            href: MOON_TEX,
            x: '1.18',
            y: '1.18',
            width: '21.64',
            height: '21.64',
            preserveAspectRatio: 'xMidYMid slice',
            clipPath: 'url(#' + uid + '-disc)',
            filter: 'url(#' + uid + '-mono)',
          }),
          h('circle', {
            cx: c,
            cy: c,
            r: radius,
            fill: 'url(#' + uid + '-nightfill)',
            mask: 'url(#' + uid + '-night)',
          }),
          h('circle', {
            cx: c,
            cy: c,
            r: radius,
            fill: 'url(#' + uid + '-limb)',
          }),
        ),
      )
    }

    // ---- whale: a small swimmer that lives on the glass ----------------------
    const WHALE_CRUISE_SPEED = 34
    const WHALE_ESCAPE_SPEED = 300
    const PLATFORM_PAGES = {
      usage: 'https://platform.deepseek.com/usage',
      'top-up': 'https://platform.deepseek.com/top_up',
    }

    function whaleSizeFor(width) {
      const scale = Math.max(0.8, Math.min(1.3, width / DEFAULT_W))
      return Math.round(Math.max(20, Math.min(44, PIN_SIZE * 1.42 * scale)))
    }

    // 1.0 keeps the pin ratio, 1.5 lets the owner pick a chunkier fish.
    function whaleScaleOf(prefs) {
      const value = clampNumber(prefs && prefs.whaleScale, 1, 1.5)
      return value === null ? 1 : value
    }

    let whaleSeq = 0

    // Last line of defence: a render error used to blank the whole card, which
    // reads as "the sticker vanished". swallow it and retry a moment later.
    class StickerBoundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { failed: false }
      }
      componentDidCatch(error) {
        try {
          console.warn('[dsh-balance-sticker]', error)
          const host = document.querySelector('[data-dshbs-host]')
          if (host) {
            host.setAttribute(
              'data-dshbs-error',
              String((error && (error.stack || error.message)) || error).slice(0, 600),
            )
          }
        } catch (ignored) {}
        const self = this
        window.setTimeout(function () {
          try {
            self.setState({ failed: false })
          } catch (ignored) {}
        }, 800)
      }
      render() {
        return this.state.failed ? null : this.props.children
      }
    }
    StickerBoundary.getDerivedStateFromError = function () {
      return { failed: true }
    }
    let mountBreachShown = false

// Two breach windows per day: one chance every 6 hours, local midnight based.
// A breach (auto or manual) burns the current window until the next one opens.
const BREACH_STORE = 'dsh-balance-sticker.breach.v1'
const BREACH_WINDOW_MS = 6 * 60 * 60 * 1000
function breachWindowStart(nowMs) {
  const d = new Date(nowMs)
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  return midnight + Math.floor((nowMs - midnight) / BREACH_WINDOW_MS) * BREACH_WINDOW_MS
}
function readBreachPlan(nowMs) {
  const start = breachWindowStart(nowMs)
  let plan = null
  try {
    plan = JSON.parse(window.localStorage.getItem(BREACH_STORE) || 'null')
  } catch (error) {
    plan = null
  }
  if (!plan || plan.window !== start) {
    plan = { window: start, fired: false, at: 0, nextAt: start + Math.random() * BREACH_WINDOW_MS }
    try {
      window.localStorage.setItem(BREACH_STORE, JSON.stringify(plan))
    } catch (error) {}
  }
  return plan
}
function saveBreachPlan(plan) {
  try {
    window.localStorage.setItem(BREACH_STORE, JSON.stringify(plan))
  } catch (error) {}
}

    // The flukes hinge at the peduncle (the narrow neck at x≈15.4, viewBox):
    // the body keeps everything left of 15.6 and the tail takes everything
    // right of 15.2, so a 0.4-unit band stays double-covered while it swings
    // and the seam never opens. The cut spans the full height so BOTH lobes
    // of the forked fluke wag as one piece instead of leaving the lower lobe
    // frozen on the body.
    function whaleSvg(size, options) {
      const settings = options || {}
      whaleSeq += 1
      const uid = 'dshbs-whale-' + whaleSeq
      const height = Math.round((size * WHALE_VIEW.h) / WHALE_VIEW.w * 100) / 100
      const tailShape = 'M15.2 0 L23.16 0 L23.16 17.04 L15.2 17.04 Z'
      const holeShape = 'M15.6 0 L23.16 0 L23.16 17.04 L15.6 17.04 Z'
      return h(
        'svg',
        {
          width: size,
          height: height,
          viewBox: '0 0 ' + WHALE_VIEW.w + ' ' + WHALE_VIEW.h,
          fill: 'none',
          'aria-hidden': 'true',
        },
        h(
          'defs',
          null,
          h('clipPath', { id: uid + '-t' }, h('path', { d: tailShape })),
          h('clipPath', { id: uid + '-b' }, h('path', { d: 'M0 0 H23.16 V17.04 H0 Z ' + holeShape, clipRule: 'evenodd' })),
        ),
        h('g', { clipPath: 'url(#' + uid + '-b)' }, h('path', { d: WHALE_PATH, fill: 'currentColor' })),
        h(
          'g',
          {
            className: 'dshbs-whale-tail',
            clipPath: 'url(#' + uid + '-t)',
            ref: settings.tailRef || null,
            style: { transformBox: 'view-box', transformOrigin: '15.4px 10.6px' },
          },
          h('path', { d: WHALE_PATH, fill: 'currentColor' }),
        ),
      )
    }

    function prefersReducedMotion() {
      try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches
      } catch (error) {
        return false
      }
    }

    // The whale lives under the glass like a fish under water: it cruises the
    // card, wags its tail, and hands a tap over to the breach layer.
    const WHALE_ATLAS = {
      width: 192,
      height: 108,
      columns: 12,
      frames: 137,
      fps: 24,
      path: 'plugins/@deepseek-ai/dsh-client-ui-brand-official/assets/breach-atlas-43c5305a3d4d.webp',
    }

    let whaleAtlasCache = null

    // The home hero ships its breach as a sprite in the shell's asset bundle;
    // the module loader hands plugins the same resolver the shell uses.
    // The sheet is drawn on solid black. Keying it out at runtime (alpha from
    // luminance, colour un-premultiplied) removes the black box for good, no
    // matter which stacking context the sprite ends up in.
    let whaleAtlasKeyedCache = null
    function keyWhaleAtlas(img) {
      try {
        const scale = 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.naturalWidth * scale)
        canvas.height = Math.round(img.naturalHeight * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) return null
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
        const data = image.data
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const peak = Math.max(r, g, b)
          if (peak < 3) {
            data[i + 3] = 0
            continue
          }
          const alpha = Math.min(255, Math.round(peak * 1.6))
          data[i] = Math.min(255, Math.round((r * 255) / peak))
          data[i + 1] = Math.min(255, Math.round((g * 255) / peak))
          data[i + 2] = Math.min(255, Math.round((b * 255) / peak))
          data[i + 3] = alpha
        }
        ctx.putImageData(image, 0, 0)
        return canvas.toDataURL('image/png')
      } catch (error) {
        return null
      }
    }

    // Two extra renderings of the hero sprite, mirroring the home page's two
    // fills: "pixels" (a field of coloured dots whose radius is the atlas's red
    // channel and whose opacity is its green channel) and "code" (the whale's
    // silhouette filled with monospace source lines). They rotate with the plain
    // sprite so the leap reads differently on each trigger.
    const WHALE_PHRASES = [
      '// Everything is a plugin',
      'ctx.plugin(Agent)',
      'await agent.run()',
      'ctx.on("turn/end", next)',
      'const tools = ctx.tools',
      'await session.append(event)',
      'return next()',
      'ctx.effect(() => dispose)',
      'const { skills } = ctx',
      'yield tool.result',
      'type Context = Harness',
      'MCP.connect()',
      'useSession()',
      'const workspace = cwd',
      'await runtime.start()',
      '// Creator Mode',
    ]
    const BREACH_MODES = ['sprite', 'pixels', 'code']
    let breachModeSeq = 0

    // Raw (un-keyed) atlas pixels: red = dot radius, green = dot opacity.
    let whaleAtlasRawCache = null
    function readWhaleAtlasRaw(img) {
      if (whaleAtlasRawCache) return whaleAtlasRawCache
      try {
        const canvas = document.createElement('canvas')
        canvas.width = img.naturalWidth
        canvas.height = img.naturalHeight
        const ctx = canvas.getContext('2d')
        if (!ctx) return null
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        whaleAtlasRawCache = ctx.getImageData(0, 0, canvas.width, canvas.height).data
        return whaleAtlasRawCache
      } catch (error) {
        return null
      }
    }

    let codeLetteringCache = null
    function codeLettering(pxW, pxH, color) {
      if (codeLetteringCache && codeLetteringCache.w === pxW && codeLetteringCache.h === pxH && codeLetteringCache.c === color) return codeLetteringCache.canvas
      const canvas = document.createElement('canvas')
      canvas.width = pxW
      canvas.height = pxH
      const ink = canvas.getContext('2d')
      const fontSize = Math.max(4, Math.round(pxW / 40))
      ink.font = '400 ' + fontSize + 'px ui-monospace,SFMono-Regular,Menlo,Consolas,monospace'
      ink.textBaseline = 'middle'
      ink.fillStyle = color
      let seed = 2654435769
      function rnd() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        return seed / 4294967296
      }
      for (let y = fontSize * 0.6; y < pxH; y += fontSize * 1.05) {
        for (let x = -rnd() * fontSize * 6; x < pxW; ) {
          const text = WHALE_PHRASES[Math.floor(rnd() * WHALE_PHRASES.length)]
          ink.globalAlpha = 0.82 + rnd() * 0.18
          ink.fillText(text, x, y)
          x += ink.measureText(text).width + fontSize * (0.18 + rnd() * 0.4)
        }
      }
      ink.globalAlpha = 1
      codeLetteringCache = { w: pxW, h: pxH, c: color, canvas }
      return canvas
    }

    let codeMaskCanvas = null
    let codeMaskImage = null

    function paintPixels(ctx, index, raw, pxW, pxH, color) {
      const cell = pxW / WHALE_ATLAS.width
      const offsetX = (index % WHALE_ATLAS.columns) * WHALE_ATLAS.width
      const offsetY = Math.floor(index / WHALE_ATLAS.columns) * WHALE_ATLAS.height
      const stride = WHALE_ATLAS.width * WHALE_ATLAS.columns
      ctx.clearRect(0, 0, pxW, pxH)
      ctx.fillStyle = color
      for (let y = 0; y < WHALE_ATLAS.height; y++) {
        for (let x = 0; x < WHALE_ATLAS.width; x++) {
          const o = ((offsetY + y) * stride + offsetX + x) * 4
          const a = raw[o + 1] / 255
          if (a < 0.015) continue
          ctx.globalAlpha = a
          ctx.beginPath()
          ctx.arc((x + 0.5) * cell, (y + 0.5) * cell, Math.max((raw[o] / 255) * cell, 0.5), 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    function paintCode(ctx, index, raw, pxW, pxH, color) {
      const lettering = codeLettering(pxW, pxH, color)
      if (!codeMaskCanvas) {
        codeMaskCanvas = document.createElement('canvas')
        codeMaskCanvas.width = WHALE_ATLAS.width
        codeMaskCanvas.height = WHALE_ATLAS.height
        codeMaskImage = codeMaskCanvas.getContext('2d').createImageData(WHALE_ATLAS.width, WHALE_ATLAS.height)
      }
      const offsetX = (index % WHALE_ATLAS.columns) * WHALE_ATLAS.width
      const offsetY = Math.floor(index / WHALE_ATLAS.columns) * WHALE_ATLAS.height
      const stride = WHALE_ATLAS.width * WHALE_ATLAS.columns
      for (let y = 0; y < WHALE_ATLAS.height; y++) {
        for (let x = 0; x < WHALE_ATLAS.width; x++) {
          const o = ((offsetY + y) * stride + offsetX + x) * 4
          codeMaskImage.data[(y * WHALE_ATLAS.width + x) * 4 + 3] = raw[o + 1]
        }
      }
      codeMaskCanvas.getContext('2d').putImageData(codeMaskImage, 0, 0)
      ctx.clearRect(0, 0, pxW, pxH)
      ctx.drawImage(lettering, 0, 0)
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(codeMaskCanvas, 0, 0, pxW, pxH)
      ctx.globalCompositeOperation = 'source-over'
    }

    function whaleAtlasUrl() {
      if (whaleAtlasCache !== null) return whaleAtlasCache
      let url = ''
      try {
        if (typeof require === 'function' && typeof require.asset === 'function') {
          url = require.asset(WHALE_ATLAS.path) || ''
        }
      } catch (error) {
        url = ''
      }
      if (!url && typeof document !== 'undefined') {
        try {
          const suffix = typeof location !== 'undefined' && location.search ? location.search : ''
          url = new URL(WHALE_ATLAS.path + suffix, document.baseURI).href
        } catch (error) {
          url = ''
        }
      }
      whaleAtlasCache = url
      return url
    }

    function WhaleSwimmer(props) {
      const whaleRef = React.useRef(null)
      const tailRef = React.useRef(null)
      const bodyRef = React.useRef(null)
      const sizeRef = React.useRef(props.size)
      const hoverRef = React.useRef(false)
      const calmRef = React.useRef(false)
      calmRef.current = props.calm === true || hoverRef.current
      sizeRef.current = props.size
      if (bodyRef.current === null) {
        bodyRef.current = {
          x: props.width * 0.58,
          y: props.height * 0.6,
          vx: 0,
          vy: 0,
          facing: props.homeFacing || 1,
          phase: Math.random() * Math.PI * 2,
          wagPhase: Math.random() * Math.PI * 2,
          moodPhase: Math.random() * Math.PI * 2,
          wanderPhase: Math.random() * Math.PI * 2,
          tx: 0,
          ty: 0,
          next: 0,
        }
        bodyRef.current.tx = bodyRef.current.x
        bodyRef.current.ty = bodyRef.current.y
      }
      const spawnRef = React.useRef(null)
      if (props.spawnAt && bodyRef.current && spawnRef.current !== props.spawnAt.id) {
        spawnRef.current = props.spawnAt.id
        const inward = props.spawnAt.x < (props.width || 0) / 2 ? 1 : -1
        bodyRef.current.x = Math.max(8, Math.min((props.width || 0) - 8, props.spawnAt.x))
        bodyRef.current.y = Math.max(8, Math.min((props.height || 0) - 8, props.spawnAt.y))
        bodyRef.current.vx = inward * 46
        bodyRef.current.vy = 64
        bodyRef.current.tx = bodyRef.current.x + inward * 40
        bodyRef.current.ty = Math.min((props.height || 0) - 10, bodyRef.current.y + 26)
        bodyRef.current.next = performance.now() + 1800
      }

      React.useEffect(function () {
        const whale = whaleRef.current
        if (!whale) return undefined
        const b = bodyRef.current
        const width = Math.max(60, props.width)
        const height = Math.max(40, props.height)
        let frame = 0
        let alive = true
        let last = performance.now()

        function pick() {
          const size = sizeRef.current
          const minX = size * 0.5 + 5
          const maxX = Math.max(minX + 1, width - size * 0.5 - 5)
          const minY = size * 0.5 + 4
          const maxY = Math.max(minY + 1, height - size * 0.5 - 4)
          b.tx = minX + Math.random() * (maxX - minX)
          b.ty = minY + Math.random() * (maxY - minY)
          b.next = performance.now() + 3200 + Math.random() * 4200
        }

        function paint() {
          const size = sizeRef.current
          const speed = Math.hypot(b.vx, b.vy)
          const swim = Math.min(1, speed / 26)
          // The flukes beat on their own rhythm: a slow envelope opens and
          // closes the motion, so the fish wags in bursts instead of buzzing.
          // Three incommensurate partials (slow roll, mid flick, fast ripple)
          // overlaid with a slowly-drifting mood make the beat non-repeating,
          // like a live caudal fin instead of a metronome.
          const t = b.wagPhase
          const roll = Math.sin(t * 0.71)
          const flick = Math.sin(t * 2.3 + 0.6) * 0.34
          const ripple = Math.sin(t * 3.9 + 1.7) * 0.12
          const mood = 0.55 + 0.45 * Math.sin(b.moodPhase)
          const beat = (roll + flick + ripple) * mood
          if (tailRef.current) {
            const amp = 1 + swim * 0.7
            // A hinged fluke only swings (no translate) — sliding it up or
            // down would pull the cut edge off the peduncle and open the seam.
            const deg = beat * amp * 2.6
            tailRef.current.style.transform = 'rotate(' + deg.toFixed(2) + 'deg)'
          }
          // Banking on the vertical velocity plus a gentle spine sway give the
          // body a living wiggle as it swims, and a slow breath scales it a hair.
          const bank = (b.vy / (Math.abs(b.vx) + 46)) * 7
          const sway = Math.sin(b.phase * 1.35) * (0.7 + swim * 1.1)
          const tilt = Math.max(-15, Math.min(15, bank + sway))
          const breathe = 1 + Math.sin(b.phase * 0.9) * 0.012
          const bob = Math.sin(b.phase) * (0.8 - swim * 0.3)
          const sx = (b.facing >= 0 ? 1 : -1) * breathe
          whale.style.transform =
            'translate3d(' + (b.x - size * 0.5).toFixed(2) + 'px,' + (b.y - size * 0.5 + bob).toFixed(2) + 'px,0) ' +
            'rotate(' + tilt.toFixed(2) + 'deg) scale(' + sx.toFixed(3) + ',' + breathe.toFixed(3) + ')'
          // Crossing the glass edge dissolves the fish instead of cutting it:
          // it fades over the last few pixels and fades back in on return.
          const rim = Math.min(b.x, width - b.x, b.y, height - b.y) - size * 0.34
          const fade = Math.max(0, Math.min(1, rim / 13))
          whale.style.opacity = props.hidden ? '0' : (0.86 * fade).toFixed(3)
          if (props.posRef) props.posRef.current = { x: b.x, y: b.y }
        }

        function seek(dt) {
          const dx = b.tx - b.x
          const dy = b.ty - b.y
          const dist = Math.hypot(dx, dy)
          // Hovering calms the fish down so it can be caught and tapped.
          const calm = calmRef.current ? 0.14 : 1
          const desired = dist < 9 ? 0 : Math.min(WHALE_CRUISE_SPEED, 6 + dist * 0.36) * calm
          const ux = dist > 0.001 ? dx / dist : 0
          const uy = dist > 0.001 ? dy / dist : 0
          const k = 1 - Math.exp(-dt * 2.6)
          b.vx += (ux * desired - b.vx) * k
          b.vy += (uy * desired - b.vy) * k
        }

        function fleeTowards(now, dirX, dirY, power) {
          // The click and the fish define a line; the perpendicular through the
          // midpoint divides the card, and the fish bolts on its own side of it
          // with a random tangent swing so the run never looks scripted.
          const spread = (Math.random() - 0.5) * (0.9 + power * 0.8)
          const cos = Math.cos(spread)
          const sin = Math.sin(spread)
          const rx = dirX * cos - dirY * sin
          const ry = dirX * sin + dirY * cos
          const reach = 70 + power * 150
          const size = sizeRef.current
          b.tx = Math.max(size * 0.4, Math.min(width - size * 0.4, b.x + rx * reach))
          b.ty = Math.max(size * 0.4, Math.min(height - size * 0.4, b.y + ry * reach))
          b.next = now + 240 + Math.random() * 320
          b.flee = now + 900 + Math.random() * 500
        }

        function step(now) {
          if (!alive) return
          frame = requestAnimationFrame(step)
          const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
          last = now
          const speedBefore = Math.hypot(b.vx, b.vy)
          b.phase += dt * 1.8
          b.wagPhase += dt * (1.3 + Math.min(1, speedBefore / 60) * 2.4)
          // The mood that opens/closes the tail beat drifts on its own slow
          // clock, so the wag never settles into a loop.
          b.moodPhase += dt * 0.55
          if (props.hidden) {
            paint()
            return
          }
          const startle = props.startleRef ? props.startleRef.current : null
          if (startle) {
            props.startleRef.current = null
            const dx = b.x - startle.x
            const dy = b.y - startle.y
            const dist = Math.hypot(dx, dy) || 1
            const power = Math.max(0.15, Math.min(1, startle.power))
            b.vx += (dx / dist) * (150 + power * 150)
            b.vy += (dy / dist) * (150 + power * 150)
            fleeTowards(now, dx / dist, dy / dist, power)
          } else if (b.flee && now < b.flee) {
            const speed = Math.hypot(b.vx, b.vy) || 1
            fleeTowards(now, b.vx / speed, b.vy / speed, 0.4)
          }
          if (now >= b.next && (!b.flee || now >= b.flee)) pick()
          seek(dt)
          const speed = Math.hypot(b.vx, b.vy)
          if (speed > 130) {
            b.vx = (b.vx / speed) * 130
            b.vy = (b.vy / speed) * 130
          }
          b.x += b.vx * dt
          b.y += b.vy * dt
          // The artwork is drawn head-left, so swimming right mirrors it.
          if (b.vx > 6) b.facing = -1
          else if (b.vx < -6) b.facing = 1
          paint()
        }

        pick()
        paint()
        frame = requestAnimationFrame(step)
        return function () {
          alive = false
          cancelAnimationFrame(frame)
        }
      }, [props.width, props.height, props.hidden])

      function tap(event) {
        event.stopPropagation()
        if (props.onBreach) props.onBreach(bodyRef.current.x, bodyRef.current.y)
      }

      return h(
        'div',
        { className: 'dshbs-whale-layer', 'data-tone': props.tone, 'data-dshbs-static': 'true' },
        h(
          'div',
          {
            className: 'dshbs-whale',
            ref: whaleRef,
            role: 'img',
            'aria-label': translate('whale'),
            title: translate('whaleHint'),
            onPointerEnter: function () {
              hoverRef.current = true
            },
            onPointerLeave: function () {
              hoverRef.current = false
            },
            onPointerDown: function (event) {
              event.stopPropagation()
            },
            onClick: tap,
          },
          whaleSvg(props.size, { tailRef: tailRef }),
        ),
      )
    }

    // One shot: the fish swims up on a diagonal, hands over to the hero
    // sprite exactly at the water line, and after the sprite dives back under
    // the edge the small whale comes back out of the same spot head first.
    function BreachWhale(props) {
      const whaleRef = React.useRef(null)
      const pixelRef = React.useRef(null)
      const [splash, setSplash] = React.useState(false)
      const [atlasReady, setAtlasReady] = React.useState(false)
      const doneRef = React.useRef(props.onDone)
      doneRef.current = props.onDone
      const atlas = whaleAtlasUrl()
      const [keyed, setKeyed] = React.useState(null)
      // Rotate the leap's rendering across the three fills the home hero ships:
      // the plain sprite, the pixel-dot field, and the code-lettered silhouette.
      const modeRef = React.useRef(null)
      if (modeRef.current === null) {
        modeRef.current = BREACH_MODES[breachModeSeq % BREACH_MODES.length]
        breachModeSeq += 1
      }
      const mode = modeRef.current
      const [raw, setRaw] = React.useState(null)
      const rawRef = React.useRef(null)
      rawRef.current = raw
      React.useEffect(function () {
        if (!atlas || whaleAtlasKeyedCache) {
          if (whaleAtlasKeyedCache) setKeyed(whaleAtlasKeyedCache)
          return undefined
        }
        let alive = true
        const img = new Image()
        img.onload = function () {
          if (!alive) return
          const url = keyWhaleAtlas(img)
          if (url) {
            whaleAtlasKeyedCache = url
            setKeyed(url)
          }
        }
        img.src = atlas
        return function () {
          alive = false
        }
      }, [atlas])
      React.useEffect(function () {
        if (mode === 'sprite' || !atlas) return undefined
        if (whaleAtlasRawCache) {
          setRaw(whaleAtlasRawCache)
          return undefined
        }
        let alive = true
        const img = new Image()
        img.onload = function () {
          if (!alive) return
          const data = readWhaleAtlasRaw(img)
          if (data) setRaw(data)
        }
        img.src = atlas
        return function () {
          alive = false
        }
      }, [atlas, mode])
      const art = keyed || atlas
      const pxW = Math.round(Math.max(150, Math.min(props.width, 320)))
      const pxH = Math.round((pxW * WHALE_ATLAS.height) / WHALE_ATLAS.width)

      React.useEffect(function () {
        if (!atlas) return undefined
        let alive = true
        const probe = new Image()
        probe.onload = function () {
          if (alive) setAtlasReady(true)
        }
        probe.onerror = function () {
          if (alive) setAtlasReady(false)
        }
        probe.src = atlas
        return function () {
          alive = false
        }
      }, [atlas])

      React.useEffect(function () {
        const whale = whaleRef.current
        if (!whale) return undefined
        const RISE = 620
        const BLOOM = 420
        const BREACH = 5700
        const SINK = 420
        const DIVE = 420
        // The return of the small whale overlaps the sprite's dive, so the two
        // never hard-cut: it starts coming back while the sprite is still under.
        const returnStart = RISE + BLOOM + BREACH + SINK * 0.35
        const returnDur = SINK * 0.65 + DIVE
        const start = performance.now()
        const flipX = !!props.flipX
        // Horizontal facing mirrors the swim pose: in the left half the whale
        // faces right (inward), in the right half it faces left, so its head
        // keeps pointing toward the screen centre throughout the whole leap —
        // matching both the resting fish and the hero sprite's mirror.
        const facingSign = props.facing === undefined ? 1 : props.facing >= 0 ? 1 : -1
        // The hero sprite's whale is centered on the card, so the small whale
        // converges to the card's center as it climbs: the hand-off then happens
        // at the same x for both, instead of the vector fish exiting off to one
        // side while the sprite blooms in the middle.
        const entryX = Math.round(props.width * 0.5)
        let frame = 0
        let alive = true
        let splashed = false
        let stage = ''

        function clamp01(value) {
          return Math.max(0, Math.min(1, value))
        }

        function easeOut(t) {
          return 1 - Math.pow(1 - clamp01(t), 2.2)
        }

        function easeIn(t) {
          const v = clamp01(t)
          return v * v * 1.8
        }

        function easeInOut(t) {
          const v = clamp01(t)
          return v * v * (3 - 2 * v)
        }

        function place(x, y, size, angle, alpha, scaleMul) {
          const s = (size / 64) * (scaleMul === undefined ? 1 : scaleMul)
          whale.style.transform =
            'translate3d(' + (x - size * 0.5).toFixed(2) + 'px,' + (y - size * 0.5).toFixed(2) + 'px,0) ' +
            'rotate(' + (angle * facingSign).toFixed(2) + 'deg) scale(' + (s * facingSign).toFixed(3) + ',' + (s * (fromBottom ? -1 : 1)).toFixed(3) + ')'
          whale.style.opacity = alpha
        }

        function paintFrame(index) {
          const node = pixelRef.current
          if (!node) return
          if (mode === 'sprite') {
            const col = index % WHALE_ATLAS.columns
            const row = Math.floor(index / WHALE_ATLAS.columns)
            node.style.backgroundPosition = (-col * pxW).toFixed(0) + 'px ' + (-row * pxH).toFixed(0) + 'px'
            return
          }
          const data = rawRef.current
          if (!data) return
          const ctx = node.getContext && node.getContext('2d')
          if (!ctx) return
          const color = getComputedStyle(node).color || '#476cf0'
          if (mode === 'pixels') paintPixels(ctx, index, data, pxW, pxH, color)
          else paintCode(ctx, index, data, pxW, pxH, color)
        }

        function show(value) {
          if (pixelRef.current) pixelRef.current.style.opacity = value.toFixed(3)
        }

        function sink(value) {
          if (pixelRef.current) pixelRef.current.style.top = ((fromBottom ? boxH - pxH * 0.177 : surfaceY) + (fromBottom ? -1 : 1) * pxH * 0.30 * value).toFixed(1) + 'px'
        }

        // The small whale's re-entry pose, driven by one continuous progress
        // spanning the tail of SINK and all of DIVE, so the return overlaps the
        // sprite's dive and never hard-cuts.
        function placeReturn(rp) {
          const eased = easeInOut(clamp01(rp))
          const level = Math.pow(1 - eased, 1.6)
          const backY = fromBottom ? edgeY - props.size * 0.85 * eased : edgeY + props.size * 0.85 * eased
          place(
            entryX - 16 * eased,
            backY,
            props.size,
            (fromBottom ? 34 : -34) * level,
            String(eased),
          )
        }

        function step(now) {
          if (!alive) return
          frame = requestAnimationFrame(step)
          const t = now - start

          // 1) Slight diagonal run-up: the fish climbs toward the edge while
          // it turns into the jump, instead of going straight up.
          if (t < RISE) {
            if (stage !== 'rise') {
              stage = 'rise'
              show(0)
              sink(0)
            }
            const p = easeOut(t / RISE)
            const x = props.x + (entryX - props.x) * p
            const y = props.y + (edgeY - props.y) * p
            place(x, y, props.size, riseAngle * p, '1')
            return
          }

          // 2) Hand-off at the water line: the sprite blooms in while the small
          // fish swells toward the sprite's whale body and fades (a continuous
          // morph instead of a hard art swap), then keeps sliding under the edge.
          if (t < RISE + BLOOM && atlasReady) {
            if (stage !== 'bloom') {
              stage = 'bloom'
              paintFrame(0)
              sink(0)
            }
            const p = clamp01((t - RISE) / BLOOM)
            const eased = easeInOut(p)
            // The sprite's whale occupies ~55% of the frame; grow the vector fish
            // toward that width so size never jumps at the hand-off.
            const target = Math.max(1, (pxW * 0.55) / props.size)
            const grow = 1 + (Math.min(target, 3.4) - 1) * eased
            place(entryX, edgeY + props.size * 0.5 * eased, props.size, riseAngle, String(1 - eased), grow)
            show(0.12 + 0.88 * eased)
            paintFrame(Math.floor((p * BLOOM / 1000) * WHALE_ATLAS.fps))
            return
          }

          // 3) The hero sprite owns the leap.
          if (t < RISE + BLOOM + BREACH && atlasReady) {
            if (stage !== 'leap') {
              stage = 'leap'
              show(1)
            }
            const local = t - RISE - BLOOM
            place(entryX, edgeY + props.size * 0.5, props.size, riseAngle, '0')
            const frames = Math.floor((local / 1000) * WHALE_ATLAS.fps)
            paintFrame(Math.min(WHALE_ATLAS.frames - 1, frames))
            return
          }

          // 4) The sprite dives back through the edge: it slides down under the
          // surface and dissolves, and — once it is nearly gone — the small whale
          // begins returning from the same water line, overlapping the dive.
          if (t < RISE + BLOOM + BREACH + SINK && atlasReady) {
            if (stage !== 'sink') {
              stage = 'sink'
              paintFrame(WHALE_ATLAS.frames - 1)
            }
            const p = clamp01((t - RISE - BLOOM - BREACH) / SINK)
            sink(easeIn(p))
            show(1 - clamp01(p * 1.25))
            const rp = clamp01((t - returnStart) / returnDur)
            if (rp > 0) placeReturn(rp)
            return
          }

          // 5) The small whale finishes returning head first, continuing the same
          // re-entry pose started during the sink.
          if (t < RISE + BLOOM + BREACH + SINK + DIVE) {
            if (stage !== 'surface') {
              stage = 'surface'
              show(0)
              sink(1)
            }
            const p = clamp01((t - RISE - BLOOM - BREACH - SINK) / DIVE)
            const rp = clamp01((t - returnStart) / returnDur)
            placeReturn(rp)
            if (p >= 1 && !splashed) {
              splashed = true
              setSplash(true)
              window.setTimeout(function () {
                if (alive) doneRef.current({ x: entryX - 16, y: props.size * 0.8 })
              }, 380)
            }
            return
          }

          if (!splashed) {
            splashed = true
            setSplash(true)
            window.setTimeout(function () {
              if (alive) doneRef.current({ x: entryX - 16, y: props.size * 0.8 })
            }, 380)
          }
        }

        if (!atlasReady) {
          // Vector fallback: a soft arc so a missing sprite still reads as a leap.
          const origin = { x: props.x, y: props.y, size: props.size }
          const fallbackStart = performance.now()
          function arc() {
            if (!alive) return
            frame = requestAnimationFrame(arc)
            const raw = Math.min(1, (performance.now() - fallbackStart) / 1400)
            const p = easeOut(raw)
            const x = origin.x + (entryX - origin.x) * p
            const y = origin.y + (-origin.size * 1.15 - origin.y) * p + (props.size * 0.8) * p * p
            place(x, y, origin.size + origin.size * 1.1 * Math.sin(Math.PI * raw), -32 + 64 * p, '1')
            if (raw >= 1 && !splashed) {
              splashed = true
              setSplash(true)
              window.setTimeout(function () {
                if (alive) doneRef.current({ x: entryX, y: props.size * 0.8 })
              }, 380)
            }
          }
          frame = requestAnimationFrame(arc)
          return function () {
            alive = false
            cancelAnimationFrame(frame)
          }
        }

        place(props.x, props.y, props.size, 0, '1')
        frame = requestAnimationFrame(step)
        return function () {
          alive = false
          cancelAnimationFrame(frame)
        }
      }, [props.x, props.y, props.size, props.height, props.width, atlas, atlasReady, pxW, pxH])

      const rings = splash
        ? [0, 140, 280].map(function (delay, index) {
            return h('span', {
              key: 'r' + index,
              className: 'dshbs-splash',
              style: {
                left: props.x - 18 + 'px',
                top: props.surface - 18 + 'px',
                width: '36px',
                height: '36px',
                animationDelay: delay + 'ms',
              },
            })
          })
        : []
      const drops = splash
        ? [-1, 1, -0.45, 0.45, -0.75, 0.75].map(function (side, index) {
            return h('span', {
              key: 'd' + index,
              className: 'dshbs-drop',
              style: {
                left: props.x - 1.5 + 'px',
                top: props.surface - 2 + 'px',
                '--dshbs-dx': (side * (16 + index * 5)).toFixed(1) + 'px',
                '--dshbs-dy': (-26 - Math.abs(side) * 22 - index * 3).toFixed(1) + 'px',
                animationDelay: index * 24 + 'ms',
              },
            })
          })
        : []

      const left = Math.round((props.width - pxW) * 0.5)
      const fromBottom =
        props.fromBottom === undefined ? props.y > (props.height || 94) * 0.55 : !!props.fromBottom
      const surfaceY = -pxH * 0.823
      const boxH = props.height || 94
      const edgeY = fromBottom ? boxH - 4 : 4
      // The whale always leads with its head: diving down means the head tilts
      // down (negative in the body frame), leaping up means it tilts up (positive).
      const riseAngle = fromBottom ? -26 : 26

      return h(
        'div',
        { className: 'dshbs-breach', 'data-dshbs-static': 'true', 'data-atlas': atlas ? '1' : '0' },
        atlas
          ? mode === 'sprite'
            ? h('div', {
                className: 'dshbs-pixel',
                ref: pixelRef,
                style: {
                  width: pxW + 'px',
                  height: pxH + 'px',
                  left: left + 'px',
                  top: (fromBottom ? boxH - pxH * 0.177 : surfaceY) + 'px',
                  opacity: 0,
                  backgroundImage: 'url("' + art + '")',
                  backgroundSize: pxW * WHALE_ATLAS.columns + 'px ' + pxH * Math.ceil(WHALE_ATLAS.frames / WHALE_ATLAS.columns) + 'px',
                  backgroundPosition: '0px 0px',
                  transform: 'scale(' + (props.flipX ? -1 : 1) + ',' + (fromBottom ? -1 : 1) + ')',
                },
              })
            : h('canvas', {
                className: 'dshbs-pixel dshbs-pixel-canvas',
                ref: pixelRef,
                width: pxW,
                height: pxH,
                style: {
                  width: pxW + 'px',
                  height: pxH + 'px',
                  left: left + 'px',
                  top: (fromBottom ? boxH - pxH * 0.177 : surfaceY) + 'px',
                  opacity: 0,
                  transform: 'scale(' + (props.flipX ? -1 : 1) + ',' + (fromBottom ? -1 : 1) + ')',
                },
              })
          : null,
        h('span', { className: 'dshbs-surface', 'aria-hidden': 'true' }),
        h('div', { className: 'dshbs-breach-whale', ref: whaleRef }, h('div', { style: { width: '64px', height: '48px' } }, whaleSvg(64))),
        rings,
        drops,
      )
    }


    // DeepSeek's usage / top-up pages, embedded through the desktop bridge.
    function PlatformOverlay(props) {
      const viewRef = React.useRef(null)
      React.useEffect(function () {
        function onKey(event) {
          if (event.key === 'Escape') props.onClose()
        }
        window.addEventListener('keydown', onKey)
        return function () {
          window.removeEventListener('keydown', onKey)
        }
      }, [props.onClose])
      React.useEffect(function () {
        const bridge = window.dshPlatform
        const view = viewRef.current
        if (!bridge || typeof bridge.open !== 'function' || !view) return undefined
        let observer = null
        let closed = false
        function bounds() {
          const rect = view.getBoundingClientRect()
          return { x: rect.x, y: rect.y, width: rect.width, height: rect.height }
        }
        function push() {
          if (closed || typeof bridge.setBounds !== 'function') return
          try {
            bridge.setBounds(bounds())
          } catch (error) {
            // The page keeps the bounds it already had.
          }
        }
        try {
          bridge.open(props.page, bounds())
        } catch (error) {
          // A refused page still leaves the header (and the close button) usable.
        }
        if (typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(push)
          observer.observe(view)
        }
        window.addEventListener('resize', push)
        return function () {
          closed = true
          window.removeEventListener('resize', push)
          if (observer) observer.disconnect()
          try {
            bridge.close()
          } catch (error) {
            // Already closed.
          }
        }
      }, [props.page])

      const node = h(
        'div',
        {
          className: 'dshbs-platform',
          'data-dshbs-static': 'true',
          role: 'dialog',
          'aria-modal': 'true',
          onPointerDown: function (event) {
            event.stopPropagation()
          },
          onClick: function (event) {
            if (event.target === event.currentTarget) props.onClose()
          },
        },
        h(
          'div',
          { className: 'dshbs-platform-box' },
          h(
            'div',
            { className: 'dshbs-platform-head' },
            h(
              'button',
              { className: 'dshbs-platform-back', type: 'button', 'data-dshbs-static': 'true', onClick: props.onClose },
              h('span', { 'aria-hidden': 'true' }, '←'),
              translate('back'),
            ),
            h(
              'span',
              { className: 'dshbs-platform-title' },
              props.page === 'top-up' ? translate('topup') : translate('usage'),
            ),
          ),
          h('div', { className: 'dshbs-platform-view', ref: viewRef }),
        ),
      )
      if (typeof document === 'undefined' || !ReactDOM || typeof ReactDOM.createPortal !== 'function') return node
      return ReactDOM.createPortal(node, document.body)
    }

    function normalizePrefs(raw) {
      const source = raw && typeof raw === 'object' ? raw : {}
      const prefs = { peakColor: DEFAULTS.peakColor, offColor: DEFAULTS.offColor, offLabel: DEFAULTS.offLabel }
      prefs.glassDay = DEFAULTS.glassDay
      prefs.glassNight = DEFAULTS.glassNight
      prefs.blur = DEFAULTS.blur
      prefs.toneMode = DEFAULTS.toneMode
      prefs.scaleLock = DEFAULTS.scaleLock
      const glassDay = clampNumber(Number(source.glassDay) * 100, 12, 88)
      const glassNight = clampNumber(Number(source.glassNight) * 100, 24, 96)
      const blur = clampNumber(source.blur, 0, 30)
      if (glassDay !== null) prefs.glassDay = glassDay / 100
      if (glassNight !== null) prefs.glassNight = glassNight / 100
      if (blur !== null) prefs.blur = blur
      const panelAlpha = clampNumber(source.panelAlpha, 20, 100)
      if (panelAlpha !== null) prefs.panelAlpha = panelAlpha
      prefs.scaleLock = source.scaleLock === true
      if (source.toneMode === 'auto' || source.toneMode === 'day' || source.toneMode === 'night') {
        prefs.toneMode = source.toneMode
      }
      prefs.lat = 'auto'
      if (source.lat === 'auto' || source.lat === null) {
        prefs.lat = 'auto'
      } else {
        const lat = clampNumber(Number(source.lat), -60, 60)
        if (lat !== null) prefs.lat = lat
      }
      if (COLOR_PATTERN.test(String(source.peakColor || ''))) prefs.peakColor = String(source.peakColor).toLowerCase()
      if (COLOR_PATTERN.test(String(source.offColor || ''))) prefs.offColor = String(source.offColor).toLowerCase()
      if (source.offLabel === 'standard' || source.offLabel === 'valley') prefs.offLabel = source.offLabel
      prefs.edgeHide = source.edgeHide !== false
      prefs.dock =
        source.dock === 'left' || source.dock === 'right' || source.dock === 'top' || source.dock === 'bottom'
          ? source.dock
          : ''
      prefs.moonLock = source.moonLock === true
      const lockPhase = clampNumber(source.moonPhase, 0, 1)
      if (lockPhase !== null) prefs.moonPhase = lockPhase
      const lockTilt = Number(source.moonTilt)
      if (isFinite(lockTilt)) prefs.moonTilt = ((lockTilt % 360) + 360) % 360
      prefs.whaleTone = WHALE_TONES.indexOf(source.whaleTone) >= 0 ? source.whaleTone : DEFAULTS.whaleTone
      const ripple = clampNumber(source.ripple, 0, 100)
      if (ripple !== null) prefs.ripple = ripple
      const whaleScale = clampNumber(source.whaleScale, 1, 1.5)
      if (whaleScale !== null) prefs.whaleScale = whaleScale
      if (COLOR_PATTERN.test(String(source.whaleColor || ''))) {
        prefs.whaleColor = String(source.whaleColor).toLowerCase()
      }
      const x = clampNumber(source.x, -8000, 16000)
      const y = Math.max(48, clampNumber(source.y, -8000, 16000))
      const w = clampNumber(source.w, MIN_W, MAX_W)
      const height = clampNumber(source.h, MIN_H, MAX_H)
      if (x !== null) prefs.x = x
      if (y !== null) prefs.y = y
      if (w !== null) prefs.w = w
      if (height !== null) prefs.h = height
      return prefs
    }

    function readHostPrefs() {
      return fetch(hostRouteUrl(PREFS_ROUTE), { method: 'GET', cache: 'no-store', credentials: 'same-origin' })
        .then(function (response) {
          if (!response.ok) return {}
          return response.json()
        })
        .then(function (data) {
          return data && typeof data === 'object' && data.prefs ? data.prefs : {}
        })
        .catch(function () {
          return {}
        })
    }

    function readLocalPrefs() {
      try {
        const raw = window.localStorage.getItem(PREFS_KEY)
        if (!raw) return null
        const parsed = JSON.parse(raw)
        return parsed && typeof parsed === 'object' ? parsed : null
      } catch (error) {
        return null
      }
    }

    function writeLocalPrefs(prefs) {
      try {
        window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs))
      } catch (error) {
        // Private mode or a full quota: the card still keeps its position this session.
      }
    }

    // The desktop shell answers dsh-app:// writes with 405; once that happens stop
    // hammering the Host file and keep everything in localStorage.
    let hostPrefsOk = true

    function readPrefs() {
      const local = readLocalPrefs()
      if (local) return Promise.resolve(local)
      if (!hostPrefsOk) return Promise.resolve({})
      return readHostPrefs().then(function (host) {
        return host && Object.keys(host).length > 0 ? host : {}
      })
    }

    function writePrefs(prefs) {
      writeLocalPrefs(prefs)
      if (!hostPrefsOk) return
      try {
        fetch(hostRouteUrl(PREFS_ROUTE), {
          method: 'PUT',
          cache: 'no-store',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(prefs),
        }).then(function (response) {
          if (!response || !response.ok) hostPrefsOk = false
        }).catch(function () { hostPrefsOk = false })
      } catch (error) {
        // Persisting to the Host is best effort; localStorage already holds it.
      }
    }

    function readSnapshot(force) {
      const query = force ? '?force=1' : ''
      return fetch(hostRouteUrl(ROUTE) + query, { method: 'GET', cache: 'no-store', credentials: 'same-origin' })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status)
          return response.json()
        })
        .then(function (data) {
          return { data: data && typeof data === 'object' ? data : null, error: null }
        })
        .catch(function (error) {
          return { data: null, error: String((error && error.message) || error) }
        })
    }

    function Sticker() {
      const [prefs, setPrefs] = React.useState(null)
      const [snapshot, setSnapshot] = React.useState(null)
      const [failure, setFailure] = React.useState(null)
      const [loading, setLoading] = React.useState(true)
      const [nowMs, setNowMs] = React.useState(function () {
        return Date.now()
      })
      const [panelOpen, setPanelOpen] = React.useState(false)
      const [activeDrag, setActiveDrag] = React.useState('')
      const [peek, setPeek] = React.useState(false)
      const [quotaHint, setQuotaHint] = React.useState(false)
      const [hovered, setHovered] = React.useState(false)
      const [platformPage, setPlatformPage] = React.useState(null)
      const [breach, setBreach] = React.useState(null)
      const [cardRipples, setCardRipples] = React.useState([])
      const [spawn, setSpawn] = React.useState(null)
      const [disturb, setDisturb] = React.useState(null)
      const [liquidOn, setLiquidOn] = React.useState(false)
      const dispRef = React.useRef(null)
      const turbRef = React.useRef(null)
      const [viewport, setViewport] = React.useState(function () {
        return {
          w: typeof window !== 'undefined' && window.innerWidth ? window.innerWidth : 1280,
          h: typeof window !== 'undefined' && window.innerHeight ? window.innerHeight : 800,
        }
      })
      const alive = React.useRef(true)
      const inflight = React.useRef(false)
      const lastLoadAt = React.useRef(0)
      const prefsRef = React.useRef(null)
      const drag = React.useRef(null)
      const saveTimer = React.useRef(0)
      const suppressClick = React.useRef(false)
      const peekTimer = React.useRef(0)
      const peekRef = React.useRef(false)
      const breachRef = React.useRef(null)
      const panelRef = React.useRef(false)
      const rippleSeq = React.useRef(0)
      const whalePos = React.useRef(null)
      const startle = React.useRef(null)
      const disturbTimer = React.useRef(0)
      panelRef.current = panelOpen
      peekRef.current = peek
      breachRef.current = breach

      React.useEffect(function () {
        if (!cardRipples.length) return undefined
        const id = window.setTimeout(function () {
          const now = Date.now()
          setCardRipples(function (all) {
            const next = all.filter(function (item) {
              return now - item.born < 1700
            })
            return next.length === all.length ? all : next
          })
        }, 900)
        return function () {
          window.clearTimeout(id)
        }
      }, [cardRipples])

      const effective = prefs || DEFAULTS

      React.useEffect(
        function () {
          prefsRef.current = effective
        },
        [effective],
      )

      const load = React.useCallback(function (force) {
        if (inflight.current) return
        inflight.current = true
        lastLoadAt.current = Date.now()
        setLoading(true)
        readSnapshot(force).then(function (result) {
          inflight.current = false
          if (!alive.current) return
          setLoading(false)
          if (result.data) {
            setSnapshot(result.data)
            setFailure(result.data.ok === false ? result.data.code || 'ERROR' : null)
          } else {
            setFailure(result.error || 'NETWORK')
          }
        })
      }, [])

      function scheduleSave() {
        if (typeof window === 'undefined' || typeof window.setTimeout !== 'function') return
        window.clearTimeout(saveTimer.current)
        saveTimer.current = window.setTimeout(function () {
          if (prefsRef.current) writePrefs(prefsRef.current)
        }, 350)
      }

      // A card dropped within a few pixels of an edge docks there and slides away;
      // hovering its sliver peeks it back out.
      // A card pushed against an edge until it can't move any further docks
      // there and slides away, keeping only a sliver. Detection is by the card's
      // final clamped position, not the pointer, so every edge behaves the same
      // regardless of where the card was grabbed or how the window frames the
      // screen.
      function dockAt(x, y, w, h) {
        if (prefsRef.current && prefsRef.current.edgeHide === false) return ''
        const viewWidth = window.innerWidth || 1280
        const viewHeight = window.innerHeight || 800
        // Dock when the card is pushed flush against a viewport edge. The clamp
        // in onPointerMove keeps the card fully visible, so every edge is
        // reachable with the pointer and the thresholds stay symmetric. A card
        // resting near (but not on) an edge never docks on its own: only an
        // explicit push to within 2px of the edge does.
        if (x <= 2) return 'left'
        if (x >= viewWidth - w - 2) return 'right'
        if (y <= 2) return 'top'
        if (y >= viewHeight - h - 2) return 'bottom'
        return ''
      }

      function hoverIn() {
        if (!(prefsRef.current && prefsRef.current.dock)) return
        window.clearTimeout(peekTimer.current)
        peekRef.current = true
        setPeek(true)
      }

      function hoverOut() {
        if (!(prefsRef.current && prefsRef.current.dock)) return
        window.clearTimeout(peekTimer.current)
        peekTimer.current = window.setTimeout(function () {
          if (drag.current || panelRef.current) return
          peekRef.current = false
          setPeek(false)
        }, 620)
      }

      // A page-level listener because the window's own chrome swallows pointer
      // events along the very top edge; this watches the whole document instead.
      React.useEffect(function () {
        function onMove(event) {
          const dock = prefsRef.current && prefsRef.current.dock
          if (!dock) return
          const near =
            (dock === 'left' && event.clientX <= 20) ||
            (dock === 'right' && event.clientX >= (window.innerWidth || 1280) - 20) ||
            (dock === 'bottom' && event.clientY >= (window.innerHeight || 800) - 20) ||
            (dock === 'top' && event.clientY <= 84)
          if (near) hoverIn()
          else hoverOut()
        }
        window.addEventListener('pointermove', onMove)
        return function () {
          window.removeEventListener('pointermove', onMove)
        }
      })

      function openPlatform(page) {
        const bridge = typeof window !== 'undefined' ? window.dshPlatform : null
        if (bridge && typeof bridge.open === 'function') {
          setPlatformPage(page)
          return
        }
        try {
          window.open(PLATFORM_PAGES[page], '_blank', 'noopener')
        } catch (error) {
          // A plain browser without window.open has nothing left to try.
        }
      }

      // A tap on the whale sends it up and out of the card, then back in.
      function startBreach(x, y) {
        if (breach !== null) return false
        const plan = readBreachPlan(Date.now())
        if (plan.fired) {
          setQuotaHint(true)
          window.setTimeout(function () {
            setQuotaHint(false)
          }, 1600)
          return false
        }
        plan.fired = true
        plan.at = Date.now()
        saveBreachPlan(plan)
        setBreach({ id: Date.now(), x: x, y: y, size: Math.round(whaleSizeFor(width) * whaleScaleOf(effective)) })
        return true
      }

      // Liquid pass: a travelling turbulence drags the type sideways the way a
      // real ripple bends a reflection, then settles without leaving a trace.
      function runLiquid(strength) {
        const disp = dispRef.current
        const turb = turbRef.current
        if (!disp || !turb) return
        setLiquidOn(true)
        const start = performance.now()
        const duration = 900
        const power = Math.max(0, Math.min(1, strength))
        const peak = 2.2 + power * 5
        if (disturbTimer.current) cancelAnimationFrame(disturbTimer.current)
        function tick(now) {
          if (!alive.current) return
          const t = Math.max(0, Math.min(1, (now - start) / duration))
          // Smooth bell so the water rises and settles instead of snapping.
          const bell = Math.pow(Math.sin(Math.PI * t), 1.6)
          disp.setAttribute('scale', (peak * bell).toFixed(2))
          // Isotropic noise (same x/y frequency) so the wobble reads as a
          // round disturbance, not horizontal streaks.
          const f = (0.008 + 0.016 * t).toFixed(4)
          turb.setAttribute('baseFrequency', f + ' ' + f)
          if (t < 1) disturbTimer.current = requestAnimationFrame(tick)
          else setLiquidOn(false)
        }
        disturbTimer.current = requestAnimationFrame(tick)
      }
      // A tap on the glass: the whole pane behaves like liquid, the type
      // shivers, and the fish reacts harder the closer the tap landed to it.
      function spawnRipple(event) {
        const node = event && event.currentTarget
        if (!node || typeof node.getBoundingClientRect !== 'function') return
        const rect = node.getBoundingClientRect()
        const at = { x: event.clientX - rect.left, y: event.clientY - rect.top }
        const fish = whalePos.current
        const distance = fish ? Math.hypot(at.x - fish.x, at.y - fish.y) : 9999
        const reach = Math.max(0, 1 - distance / 220)
        const power = clampNumber(effective.ripple, 0, 100) / 100
        // A tap near the centre ripples in a tight contained ring; a tap near a
        // corner sends a ring that has to sweep the whole pane. Distance from the
        // tap to the pane centre drives the spread, so position is always felt.
        const cx = rect.width / 2
        const cy = rect.height / 2
        const span = Math.hypot(at.x - cx, at.y - cy)
        const maxSpan = Math.hypot(cx, cy) || 1
        const norm = Math.max(0, Math.min(1, span / maxSpan))
        const spread = 3.2 + 3.6 * norm
        const strength = Math.max(0.18, (0.3 + 0.7 * reach) * (0.45 + 0.55 * power) * (0.8 + 0.4 * norm))
        rippleSeq.current += 1
        const id = rippleSeq.current
        const born = Date.now()
        setCardRipples(function (all) {
          const next = all.filter(function (item) {
            return born - item.born < 1700
          })
          next.push({ id: id, x: at.x, y: at.y, born: born, strength: strength, spread: spread })
          return next
        })
        setDisturb({ id: id, amp: 0 })
        runLiquid(strength)
        if (distance <= 40) {
          startBreach(at.x, Math.min(at.y, (panelOpen || height === null ? 96 : height) * 0.45))
        } else if (distance <= 200) {
          startle.current = { x: at.x, y: at.y, power: Math.max(0.2, reach * power) }
        }
      }

      function beginPointer(event, mode) {
        if (event.button !== 0) return
        if (mode === 'move') {
          const target = event.target
          if (target && target.closest && target.closest('[data-dshbs-static]')) return
        }
        event.preventDefault()
        const node = event.currentTarget
        const rect = node.getBoundingClientRect()
        const base = prefsRef.current || DEFAULTS
        let startX = base.x === undefined ? rect.left : base.x
        let startY = base.y === undefined ? rect.top : base.y
        const startW = base.w === undefined ? rect.width : base.w
        const startH = base.h === undefined ? rect.height : base.h
        // A docked card first slides back on screen before it can be dragged.
        if (mode === 'move' && base.dock) {
          if (base.dock === 'left') startX = 0
          else if (base.dock === 'right') startX = Math.round((window.innerWidth || 1280) - startW)
          else if (base.dock === 'top') startY = 0
          else startY = Math.round((window.innerHeight || 800) - startH)
          updatePrefs({ dock: '', x: Math.round(startX), y: Math.round(startY) })
        }
        drag.current = {
          mode: mode,
          pointerX: event.clientX,
          pointerY: event.clientY,
          moved: false,
          x: startX,
          y: startY,
          w: startW,
          h: startH,
        }
        setActiveDrag(mode)
        window.addEventListener('pointermove', onPointerMove)
        window.addEventListener('pointerup', endPointer)
        window.addEventListener('pointercancel', endPointer)
      }

      function onPointerMove(event) {
        const start = drag.current
        if (!start) return
        const deltaX = event.clientX - start.pointerX
        const deltaY = event.clientY - start.pointerY
        if (Math.abs(deltaX) + Math.abs(deltaY) > 3) start.moved = true
        start.atX = event.clientX
        start.atY = event.clientY
        start.travel = Math.max(Math.abs(deltaX) + Math.abs(deltaY), start.travel || 0)
        const viewWidth = window.innerWidth || 1280
        const viewHeight = window.innerHeight || 800
        if (start.mode === 'move') {
          // Keep the card fully on screen so the pointer can always push it to
          // any edge; the previous clamp (60px off-screen each side) made the
          // left/right/bottom edges unreachable because the grab point is
          // inside the card.
          const nextX = Math.min(Math.max(start.x + deltaX, 0), viewWidth - start.w)
          const nextY = Math.min(Math.max(start.y + deltaY, 0), viewHeight - start.h)
          // Keep start.x/start.y as immutable anchors: nextX is always
          // anchor + (pointer - pointerX). Mutating the anchor here would
          // double-count every move's delta and make the card lag then
          // lurch away from the pointer.
          start.lastX = Math.round(nextX)
          start.lastY = Math.round(nextY)
          setPrefs(function (current) {
            return Object.assign({}, current || DEFAULTS, { x: Math.round(nextX), y: Math.round(nextY) })
          })
          return
        }
        const nextW = Math.min(Math.max(start.w + deltaX, MIN_W), Math.min(MAX_W, viewWidth - 40))
        const nextH = Math.min(Math.max(start.h + deltaY, MIN_H), Math.min(MAX_H, viewHeight - 80))
        setPrefs(function (current) {
          return Object.assign({}, current || DEFAULTS, { w: Math.round(nextW), h: Math.round(nextH) })
        })
      }

      function endPointer() {
        window.removeEventListener('pointermove', onPointerMove)
        window.removeEventListener('pointerup', endPointer)
        window.removeEventListener('pointercancel', endPointer)
        const finished = drag.current
        drag.current = null
        suppressClick.current = Boolean(finished && finished.moved)
        setActiveDrag('')
        const base = prefsRef.current || DEFAULTS
        if (finished && finished.moved && finished.mode === 'move' && !base.dock && finished.travel > 10) {
          const viewWidth = window.innerWidth || 1280
          const viewHeight = window.innerHeight || 800
          // Final clamped position = immutable anchor + last pointer delta.
          const finalX = finished.lastX !== undefined ? finished.lastX : finished.x
          const finalY = finished.lastY !== undefined ? finished.lastY : finished.y
          // Dock by the card's final clamped position: pushing it against an
          // edge (until it stops) hides it; a click or a short drag never docks.
          const dock = dockAt(finalX, finalY, finished.w, finished.h)
          if (dock) {
            const patch = { dock: dock }
            if (dock === 'left') patch.x = 0
            else if (dock === 'right') patch.x = Math.round(viewWidth - finished.w)
            else if (dock === 'top') patch.y = 0
            else patch.y = Math.round(viewHeight - finished.h)
            updatePrefs(patch)
          }
        }
        scheduleSave()
      }

      function updatePrefs(patch) {
        setPrefs(function (current) {
          return Object.assign({}, current || DEFAULTS, patch)
        })
        scheduleSave()
      }

      // Turning the dock off, or opening the panel, puts the card back in front.
      React.useEffect(
        function () {
          if (!prefs) return
          if (prefs.dock && prefs.edgeHide === false) updatePrefs({ dock: '' })
        },
        [prefs],
      )

      React.useEffect(
        function () {
          if (!panelOpen) return
          window.clearTimeout(peekTimer.current)
          peekRef.current = true
          setPeek(true)
        },
        [panelOpen],
      )

      React.useEffect(function () {
        alive.current = true
        readPrefs().then(function (raw) {
          if (!alive.current) return
          setPrefs(normalizePrefs(raw))
        })
        load(false)
        // Show the new breach once per page load so the hand-off can be judged
        // without hunting for the fish first.
        const breachTimer = setInterval(function () {
          if (!alive.current) return
          const plan = readBreachPlan(Date.now())
          if (!plan.fired && Date.now() >= plan.nextAt) {
            startBreach((window.innerWidth || 1280) / 2, 46)
          }
        }, 20000)
        // Absolute safety net: a breach may never signal back (tab throttled,
        // frame dropped), and a hidden fish would look like the card went dead.
        const breachGuard = setInterval(function () {
          if (!alive.current) return
          if (breachRef.current && Date.now() - breachRef.current.id > 9000) setBreach(null)
        }, 1500)
        const poll = setInterval(function () {
          load(false)
        }, POLL_MS)
        const tick = setInterval(function () {
          setNowMs(Date.now())
        }, 1000)
        const onVisible = function () {
          if (typeof document !== 'undefined' && document.visibilityState === 'visible') load(false)
        }
        const onResize = function () {
          setViewport({
            w: window.innerWidth || 1280,
            h: window.innerHeight || 800,
          })
        }
        if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisible)
        if (typeof window !== 'undefined') window.addEventListener('resize', onResize)
        return function () {
          alive.current = false
          clearInterval(poll)
        clearInterval(breachTimer)
        clearInterval(breachGuard)
          clearInterval(tick)
          if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisible)
          if (typeof window !== 'undefined') window.removeEventListener('resize', onResize)
        }
      }, [load])

      const t = translate
      const ready = Boolean(snapshot && snapshot.ok)
      const peak = snapshot && snapshot.peak ? snapshot.peak : null
      const peakNow = Boolean(peak && peak.peak)
      const startSec = peak && typeof peak.startSec === 'number' ? peak.startSec : null
      const endSec = peak && typeof peak.endSec === 'number' ? peak.endSec : null
      const startMs = startSec === null ? null : startSec * 1000
      const endMs = endSec === null ? null : endSec * 1000
      const remainingMs = endMs === null ? null : Math.max(0, endMs - nowMs)
      const ratio =
        startMs !== null && endMs !== null && endMs > startMs
          ? Math.min(1, Math.max(0, (nowMs - startMs) / (endMs - startMs)))
          : null
      const windowHours =
        startMs !== null && endMs !== null && endMs > startMs
          ? Math.max(1, Math.round((endMs - startMs) / 3600000))
          : 0
      const tickPct = windowHours > 0 ? 100 / windowHours : 25

      const peakColor = COLOR_PATTERN.test(String(effective.peakColor || '')) ? effective.peakColor : DEFAULTS.peakColor
      const offColor = COLOR_PATTERN.test(String(effective.offColor || '')) ? effective.offColor : DEFAULTS.offColor
      const offName = effective.offLabel === 'valley' ? t('valley') : t('standard')
      const currentName = peakNow ? t('peak') : offName
      const nextName = peakNow ? offName : t('peak')

      const width = clampNumber(effective.w, MIN_W, MAX_W) || DEFAULT_W
      const height = clampNumber(effective.h, MIN_H, MAX_H)
      const posX = clampNumber(effective.x, 60 - width, Math.max(0, viewport.w - 60))
      const posY = clampNumber(effective.y, 4, Math.max(4, viewport.h - 46))

      const sky = skyGeometry(nowMs, resolveLatitude(effective), effective.toneMode)
      const moonLocked = effective.moonLock === true
      const moonPhase =
        moonLocked && typeof effective.moonPhase === 'number' ? effective.moonPhase : sky.phase
      const moonTilt =
        moonLocked && typeof effective.moonTilt === 'number' ? effective.moonTilt : sky.tilt
      const whaleTone =
        effective.whaleTone === 'white' || effective.whaleTone === 'custom' ? effective.whaleTone : 'blue'
      const whaleColor =
        whaleTone === 'white'
          ? WHALE_WHITE
          : whaleTone === 'custom'
            ? effective.whaleColor || WHALE_BLUE
            : WHALE_BLUE
      const night = !sky.day
      // The pin follows the glass: forcing 日间 keeps the sun, forcing 夜间 keeps
      // the moon, and 自动 trusts the sky.
      const pinNight = effective.toneMode === 'night' ? true : effective.toneMode === 'day' ? false : night
      const glassAlpha = mixNumber(effective.glassDay, effective.glassNight, sky.tone)
      const sheenAlpha = mixNumber(0.18, 0.05, sky.tone)
      const blurPx = Math.round(effective.blur)
      const tint = mixRgb(TINT_DAY, TINT_NIGHT, sky.tone)
      const scaleLocked = effective.scaleLock === true
      const scale = scaleLocked ? 1 : Math.min(1.3, Math.max(0.86, width / 236))
      const tintRgba =
        'rgba(' + tint[0] + ',' + tint[1] + ',' + tint[2] + ',' + glassAlpha.toFixed(3) + ')'

      // The ripple is sized to the window, not to the card: on a big monitor a
      // soft ring reads as a drop; on a small window the same fixed pixels look
      // like a splash. Scale both the ring and its final spread by the shorter
      // window edge, clamped so it never grows out of hand.
      const rippleScale = clampNumber(Math.min(viewport.w, viewport.h) / 1100, 0.5, 1.15)

      const cardStyle = {
        '--dshbs-peak': peakColor,
        '--dshbs-off': offColor,
        '--dshbs-accent': peakNow ? 'var(--dshbs-peak)' : 'var(--dshbs-off)',
        '--dshbs-next': peakNow ? 'var(--dshbs-off)' : 'var(--dshbs-peak)',
        '--dshbs-sheen': sheenAlpha.toFixed(3),
        '--dshbs-s': scale.toFixed(3),
        '--dshbs-whale': whaleColor,
        '--dshbs-ripple': rippleScale.toFixed(3),
        backgroundColor: tintRgba,
        backdropFilter: 'blur(' + blurPx + 'px) saturate(1.45) brightness(1.04)',
        WebkitBackdropFilter: 'blur(' + blurPx + 'px) saturate(1.45) brightness(1.04)',
        left: (posX === null ? 14 : posX) + 'px',
        width: width + 'px',
        height: panelOpen || height === null ? 'auto' : height + 'px',
      }
      if (posY === null) cardStyle.bottom = '78px'
      else cardStyle.top = posY + 'px'

      // Dock the card to an edge: slide it fully out of view and bring it back
      // on hover. No sliver is left behind, so nothing shows at the edge.
      const dock =
        effective.dock === 'left' ||
        effective.dock === 'right' ||
        effective.dock === 'top' ||
        effective.dock === 'bottom'
          ? effective.dock
          : ''
      const shown = dock === '' || peek || panelOpen || activeDrag === 'move'
      if (dock !== '' && !shown) {
        if (dock === 'left') cardStyle.transform = 'translateX(-100%)'
        else if (dock === 'right') cardStyle.transform = 'translateX(100%)'
        else if (dock === 'top') cardStyle.transform = 'translateY(-100%)'
        else cardStyle.transform = 'translateY(100%)'
        cardStyle.opacity = 0
      } else if (dock !== '') {
        cardStyle.transform = 'none'
      }

      React.useEffect(
        function () {
          if (endMs === null) return undefined
          if (nowMs < endMs) return undefined
          if (Date.now() - lastLoadAt.current < 5000) return undefined
          load(true)
          return undefined
        },
        [endMs, nowMs, load],
      )

      let statusText = ''
      if (!ready) {
        if (failure === 'SIGNED_OUT') statusText = t('signedOut')
        else if (failure === 'NO_KEY') statusText = t('noKey')
        else if (failure === 'BAD_KEY') statusText = t('badKey')
        else if (failure) statusText = t('error')
        else statusText = t('loading')
      }

      const amount = ready ? formatMoney(snapshot.total, snapshot.currency) : '—'
      const todayText =
        ready && typeof snapshot.todayUsed === 'number'
          ? t('today') + ' −' + formatMoney(snapshot.todayUsed, snapshot.currency)
          : null
      const bonusText =
        ready && typeof snapshot.bonus === 'number' && snapshot.bonus > 0
          ? t('bonus') + ' ' + formatMoney(snapshot.bonus, snapshot.currency)
          : null
      const windowText =
        ready && startSec !== null && endSec !== null
          ? formatBeijingHHMM(startSec) + '–' + formatBeijingHHMM(endSec)
          : null
      const nextInfo = snapshot && snapshot.next ? snapshot.next : null
      let nextWindowMs = null
      if (nextInfo && typeof nextInfo.startSec === 'number' && typeof nextInfo.endSec === 'number') {
        nextWindowMs = Math.max(0, (nextInfo.endSec - nextInfo.startSec) * 1000)
      } else if (endSec !== null) {
        // Host payload predates the `next` field: derive the coming window locally.
        const upcomingEndSec = nextPeakChangeAtSec(endSec)
        if (upcomingEndSec !== null && upcomingEndSec > endSec) {
          nextWindowMs = (upcomingEndSec - endSec) * 1000
        }
      }
      const nextDurText =
        nextWindowMs === null
          ? null
          : nextWindowMs >= 3600000
            ? Math.round(nextWindowMs / 3600000) + t('hours')
            : Math.max(1, Math.round(nextWindowMs / 60000)) + t('minutes')
      const metaText = bonusText || windowText
      const stale = Boolean(snapshot && snapshot.stale)
      const panelBelow = posY !== null && posY < 250
      const panelSide = posX === null || posX < 170

      const rowHints = {}
      rowHints[t('peakColor')] = isEnglishUI()
        ? 'Accent colour used while peak pricing is active (pill, countdown, bar)'
        : '高峰时段的强调色：药丸、倒计时和进度条都用它'
      rowHints[t('offName')] = isEnglishUI()
        ? 'Label shown for the off-peak state: Standard or Off-peak'
        : '空闲时段显示成「平价」还是「谷」'
      rowHints[t('offColor')] = isEnglishUI()
        ? 'Accent colour used while off-peak pricing is active'
        : '空闲时段的强调色：药丸、倒计时和进度条都用它'
      rowHints[t('glassDay')] = isEnglishUI()
        ? 'Card background opacity by day — smaller is more transparent'
        : '白天卡片底色的不透明度：数值越小越透'
      rowHints[t('glassNight')] = isEnglishUI()
        ? 'Card background opacity at night — larger is darker'
        : '夜间卡片底色的不透明度：数值越大越暗'
      rowHints[t('blur')] = isEnglishUI()
        ? 'Backdrop blur radius — 0 turns the blur off (cheapest)'
        : '背景模糊半径：0 表示关闭模糊，最省性能'
      rowHints[t('panelAlpha')] = isEnglishUI()
        ? 'Opacity of this settings panel — lower lets the page show through'
        : '这个外观面板底色的不透明度：调低会透出后面的内容'
      rowHints[t('toneMode')] = isEnglishUI()
        ? 'Auto follows sunrise/sunset; Day or Night forces the tone'
        : '自动：按太阳高度平滑过渡；白天 / 夜间：强制指定色调'
      rowHints[t('scaleMode')] = isEnglishUI()
        ? 'Auto scales every text with the card size; Fixed keeps one size'
        : '自适应：文字随卡片大小一起缩放；固定：字号不随卡片变化'
      rowHints[t('latitude')] = isEnglishUI()
        ? 'Latitude for sun altitude and moon tilt; Auto infers it from the timezone'
        : '用于计算太阳高度与月相倾角；「自动」会按系统时区推算'
      rowHints[t('reset')] = isEnglishUI()
        ? 'Move the card back to the default corner and restore the default size'
        : '把卡片放回左下角默认位置，并恢复默认大小'
      rowHints[t('shade')] = isEnglishUI()
        ? 'Whale colour: the DeepSeek blue, a white one for dark glass, or pick your own'
        : '鲸鱼配色：官方蓝、暗玻璃上更醒目的白，或者自己挑一个颜色'

      function shadeButton(value, label) {
        return h(
          'button',
          {
            className: 'dshbs-mini' + (whaleTone === value ? ' dshbs-on' : ''),
            type: 'button',
            'data-dshbs-static': 'true',
            onClick: function () {
              updatePrefs({ whaleTone: value })
            },
          },
          label,
        )
      }

      function panelRow(label, control) {
        return h(
          'div',
          { className: 'dshbs-row', title: rowHints[label] || '' },
          h('span', { className: 'dshbs-pl' }, label),
          control,
        )
      }

      const panelAlphaPct = Math.round(Math.min(100, Math.max(20, Number(effective.panelAlpha) || 94)))
      const panelTint = panelAlphaPct / 100
      const panel = panelOpen
        ? h(
            'div',
            {
              className: 'dshbs-panel ' + (panelSide ? 'dshbs-side' : panelBelow ? 'dshbs-below' : 'dshbs-above'),
              'data-dshbs-static': 'true',
              style: {
                background:
                  'linear-gradient(180deg, rgba(41,45,55,' +
                  panelTint.toFixed(3) +
                  '), rgba(23,26,33,' +
                  panelTint.toFixed(3) +
                  '))',
              },
              onClick: function (event) {
                event.stopPropagation()
              },
            },
            panelRow(
              t('peakColor'),
              h('input', {
                className: 'dshbs-color',
                type: 'color',
                value: peakColor,
                'aria-label': t('peakColor'),
                onChange: function (event) {
                  if (COLOR_PATTERN.test(String(event.target.value))) updatePrefs({ peakColor: event.target.value })
                },
              }),
            ),
            panelRow(
              t('offName'),
              h(
                'span',
                { className: 'dshbs-seg' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.offLabel === 'valley' ? '' : 'dshbs-on',
                    onClick: function () {
                      updatePrefs({ offLabel: 'standard' })
                    },
                  },
                  t('standard'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.offLabel === 'valley' ? 'dshbs-on' : '',
                    onClick: function () {
                      updatePrefs({ offLabel: 'valley' })
                    },
                  },
                  t('valley'),
                ),
              ),
            ),
            panelRow(
              t('offColor'),
              h('input', {
                className: 'dshbs-color',
                type: 'color',
                value: offColor,
                'aria-label': t('offColor'),
                onChange: function (event) {
                  if (COLOR_PATTERN.test(String(event.target.value))) updatePrefs({ offColor: event.target.value })
                },
              }),
            ),
            panelRow(
              t('glassDay'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '12',
                max: '88',
                step: '2',
                value: String(Math.round(effective.glassDay * 100)),
                'aria-label': t('glassDay'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ glassDay: next / 100 })
                },
              }),
            ),
            panelRow(
              t('glassNight'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '24',
                max: '96',
                step: '2',
                value: String(Math.round(effective.glassNight * 100)),
                'aria-label': t('glassNight'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ glassNight: next / 100 })
                },
              }),
            ),
            panelRow(
              t('blur'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '0',
                max: '30',
                step: '1',
                value: String(Math.round(effective.blur)),
                'aria-label': t('blur'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ blur: next })
                },
              }),
            ),
            panelRow(
              t('panelAlpha'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '20',
                max: '100',
                step: '2',
                value: String(Math.round(effective.panelAlpha)),
                'aria-label': t('panelAlpha'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ panelAlpha: next })
                },
              }),
            ),
            panelRow(
              t('breachQuota'),
              h(
                'button',
                {
                  className: 'dshbs-mini',
                  type: 'button',
                  'data-dshbs-static': 'true',
                  onClick: function () {
                    try {
                      window.localStorage.removeItem(BREACH_STORE)
                    } catch (error) {}
                    setQuotaHint(false)
                  },
                },
                t('roll'),
              ),
            ),
            panelRow(
              t('ripple'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '0',
                max: '100',
                step: '5',
                value: String(Math.round(effective.ripple)),
                'aria-label': t('ripple'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ ripple: next })
                },
              }),
            ),
            panelRow(
              t('whaleScale'),
              h('input', {
                className: 'dshbs-range',
                type: 'range',
                min: '100',
                max: '150',
                step: '5',
                value: String(Math.round(whaleScaleOf(effective) * 100)),
                'aria-label': t('whaleScale'),
                onChange: function (event) {
                  const next = Number(event.target.value)
                  if (isFinite(next)) updatePrefs({ whaleScale: Math.max(1, Math.min(1.5, next / 100)) })
                },
              }),
            ),
            panelRow(
              t('toneMode'),
              h(
                'span',
                { className: 'dshbs-seg' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.toneMode === 'auto' ? 'dshbs-on' : '',
                    onClick: function () {
                      updatePrefs({ toneMode: 'auto' })
                    },
                  },
                  t('toneAuto'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.toneMode === 'day' ? 'dshbs-on' : '',
                    onClick: function () {
                      updatePrefs({ toneMode: 'day' })
                    },
                  },
                  t('toneDay'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.toneMode === 'night' ? 'dshbs-on' : '',
                    onClick: function () {
                      updatePrefs({ toneMode: 'night' })
                    },
                  },
                  t('toneNight'),
                ),
              ),
            ),
            panelRow(
              t('scaleMode'),
              h(
                'span',
                { className: 'dshbs-seg' },
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.scaleLock === true ? '' : 'dshbs-on',
                    onClick: function () {
                      updatePrefs({ scaleLock: false })
                    },
                  },
                  t('scaleAuto'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    className: effective.scaleLock === true ? 'dshbs-on' : '',
                    onClick: function () {
                      updatePrefs({ scaleLock: true })
                    },
                  },
                  t('scaleLock'),
                ),
              ),
            ),
            panelRow(
              t('latitude'),
              h(
                'span',
                { className: 'dshbs-lat' },
                h('input', {
                  className: 'dshbs-range dshbs-range-s',
                  type: 'range',
                  min: '-60',
                  max: '60',
                  step: '1',
                  value: String(
                    Math.round(
                      typeof effective.lat === 'number' ? effective.lat : resolveLatitude(effective),
                    ),
                  ),
                  'aria-label': t('latitude'),
                  onChange: function (event) {
                    const next = Number(event.target.value)
                    if (isFinite(next)) updatePrefs({ lat: next })
                  },
                }),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshbs-mini' + (effective.lat === 'auto' ? ' dshbs-on' : ''),
                    'data-dshbs-static': 'true',
                    onClick: function () {
                      updatePrefs({ lat: 'auto' })
                    },
                  },
                  t('latAuto'),
                ),
              ),
            ),
            h(
              'div',
              { className: 'dshbs-row' },
              h('span', { className: 'dshbs-pl' }, t('moon')),
              h(
                'div',
                { className: 'dshbs-seg' },
                h(
                  'button',
                  {
                    className: 'dshbs-mini' + (moonLocked ? '' : ' dshbs-on'),
                    type: 'button',
                    'data-dshbs-static': 'true',
                    onClick: function () {
                      updatePrefs({ moonLock: false })
                    },
                  },
                  t('moonFollow'),
                ),
                h(
                  'button',
                  {
                    className: 'dshbs-mini' + (moonLocked ? ' dshbs-on' : ''),
                    type: 'button',
                    'data-dshbs-static': 'true',
                    onClick: function () {
                      updatePrefs({
                        moonLock: true,
                        moonPhase: Math.round(sky.phase * 100) / 100,
                        moonTilt: Math.round(sky.tilt),
                      })
                    },
                  },
                  t('moonLocked'),
                ),
              ),
            ),
            moonLocked
              ? h(
                  'div',
                  { 'data-dshbs-static': 'true' },
                  panelRow(
                    t('moonPhaseLabel'),
                    h('input', {
                      className: 'dshbs-range',
                      type: 'range',
                      min: 0,
                      max: 100,
                      step: 1,
                      value: Math.round(moonPhase * 100),
                      onChange: function (event) {
                        const next = Number(event.target.value) / 100
                        if (isFinite(next)) updatePrefs({ moonPhase: next })
                      },
                    }),
                  ),
                  panelRow(
                    t('moonTiltLabel'),
                    h('input', {
                      className: 'dshbs-range',
                      type: 'range',
                      min: 0,
                      max: 360,
                      step: 1,
                      value: Math.round(((moonTilt % 360) + 360) % 360),
                      onChange: function (event) {
                        const next = Number(event.target.value)
                        if (isFinite(next)) updatePrefs({ moonTilt: next })
                      },
                    }),
                  ),
                )
              : null,
            h(
              'div',
              { className: 'dshbs-row' },
              h('span', { className: 'dshbs-pl' }, t('edgeHide')),
              h(
                'div',
                { className: 'dshbs-seg' },
                h(
                  'button',
                  {
                    className: 'dshbs-mini' + (effective.edgeHide === false ? '' : ' dshbs-on'),
                    type: 'button',
                    'data-dshbs-static': 'true',
                    onClick: function () {
                      updatePrefs({ edgeHide: true })
                    },
                  },
                  t('edgeHideOn'),
                ),
                h(
                  'button',
                  {
                    className: 'dshbs-mini' + (effective.edgeHide === false ? ' dshbs-on' : ''),
                    type: 'button',
                    'data-dshbs-static': 'true',
                    onClick: function () {
                      updatePrefs({ edgeHide: false, dock: '' })
                    },
                  },
                  t('edgeHideOff'),
                ),
              ),
            ),
            panelRow(
              t('shade'),
              h(
                'div',
                { className: 'dshbs-seg' },
                shadeButton('blue', t('shadeBlue')),
                shadeButton('white', t('shadeWhite')),
                shadeButton('custom', t('shadeCustom')),
              ),
            ),
            whaleTone === 'custom'
              ? panelRow(
                  t('shadeColor'),
                  h('input', {
                    className: 'dshbs-color',
                    type: 'color',
                    value: whaleColor,
                    onChange: function (event) {
                      const next = String(event.target.value || '')
                      if (COLOR_PATTERN.test(next)) updatePrefs({ whaleColor: next.toLowerCase() })
                    },
                  }),
                )
              : null,
            h(
              'div',
              { className: 'dshbs-acts' },
              h(
                'button',
                {
                  className: 'dshbs-btn dshbs-btn-reset',
                  type: 'button',
                  'data-dshbs-static': 'true',
                  onClick: function () {
                    updatePrefs({ x: undefined, y: undefined, w: DEFAULT_W, h: undefined, dock: '' })
                  },
                },
                t('reset'),
              ),
              h('span', { className: 'dshbs-spacer', 'aria-hidden': 'true' }),
              h(
                'button',
                {
                  className: 'dshbs-act',
                  type: 'button',
                  'data-dshbs-static': 'true',
                  onClick: function () {
                    openPlatform('usage')
                  },
                },
                h(
                  'svg',
                  {
                    width: 11,
                    height: 11,
                    viewBox: '0 0 12 12',
                    'aria-hidden': 'true',
                    fill: 'none',
                    stroke: 'currentColor',
                    strokeWidth: 1.4,
                    strokeLinecap: 'round',
                  },
                  h('path', { d: 'M2.5 10V6.4M6 10V2.6M9.5 10V4.8' }),
                ),
                t('usage'),
              ),
              h(
                'button',
                {
                  className: 'dshbs-act',
                  type: 'button',
                  'data-dshbs-static': 'true',
                  onClick: function () {
                    openPlatform('top-up')
                  },
                },
                h(
                  'svg',
                  {
                    width: 11,
                    height: 11,
                    viewBox: '0 0 12 12',
                    'aria-hidden': 'true',
                    fill: 'none',
                    stroke: 'currentColor',
                    strokeWidth: 1.5,
                    strokeLinecap: 'round',
                  },
                  h('path', { d: 'M6 2.2v7.6M2.2 6h7.6' }),
                ),
                t('topup'),
              ),
            ),
          )
        : null

      // The window is cut in four by its two centre lines. A whale in the top
      // half breaches downward from the card's bottom edge, and in the bottom
      // half it rises from the top edge, so the leap always points inward.
      const probeW = width
      const probeH = height === null ? 94 : height
      const probeLeft = posX === null ? 14 : posX
      const probeTop = posY === null ? viewport.h - 78 - probeH : posY
      const breachFromBottom = probeTop + probeH / 2 < viewport.h / 2
      const halfLeft = probeLeft + probeW / 2 < viewport.w / 2
      const homeFacing = halfLeft ? -1 : 1

      const card = h(
        'div',
        {
          className:
            'dshbs-card' +
            (activeDrag ? ' dshbs-active' : '') +
            (dock ? ' dshbs-docked' : '') +
            (dock && peek ? ' dshbs-peek' : ''),

          'data-tone': pinNight ? 'night' : 'day',
          'data-whale-tone': whaleTone,
          style: Object.assign(
            {},
            cardStyle,
            panelOpen ? { opacity: 1 } : null,
            stale ? { opacity: 0.66 } : null,
          ),
          title: t('dragHint'),
          role: 'group',
          'aria-label': t('title'),
          onPointerDown: function (event) {
            beginPointer(event, 'move')
          },
          onPointerEnter: function (event) {
            hoverIn()
            setHovered(true)
          },
          onPointerLeave: function (event) {
            hoverOut()
            setHovered(false)
          },
          onDoubleClick: function (event) {
            const target = event.target
            if (target && target.closest && target.closest('[data-dshbs-static]')) return
            startBreach(width * 0.5, (height === null ? 94 : height) * 0.5)
          },
          onClick: function (event) {
            const target = event.target
            if (target && target.closest && target.closest('[data-dshbs-static]')) return
            if (suppressClick.current) {
              suppressClick.current = false
              return
            }
            if (panelOpen) {
              setPanelOpen(false)
              return
            }
            spawnRipple(event)
            if (!loading) load(true)
          },
        },
        h('span', { className: 'dshbs-glint', 'aria-hidden': 'true' }),
        quotaHint ? h('div', { className: 'dshbs-quota' }, translate('breachSpent')) : null,
        h(
          'svg',
          { className: 'dshbs-filter-defs', 'aria-hidden': 'true' },
          h(
            'defs',
            null,
            h(
              'filter',
              {
                id: 'dshbs-liquid-filter',
                x: '0%',
                y: '0%',
                width: '100%',
                height: '100%',
                colorInterpolationFilters: 'sRGB',
              },
              h('feTurbulence', {
                ref: turbRef,
                type: 'fractalNoise',
                baseFrequency: '0.008 0.008',
                numOctaves: 2,
                seed: 3,
                result: 'noise',
              }),
              h('feDisplacementMap', {
                ref: dispRef,
                in: 'SourceGraphic',
                in2: 'noise',
                scale: 0,
                xChannelSelector: 'R',
                yChannelSelector: 'G',
              }),
            ),
          ),
        ),
        h(
          'div',
          { className: 'dshbs-card-ripple-layer', 'aria-hidden': 'true' },
          cardRipples.map(function (item) {
            return [0, 150, 300].map(function (delay) {
              return h('span', {
                key: item.id + '-' + delay,
                className: 'dshbs-wave',
                style: {
                  left: item.x + 'px',
                  top: item.y + 'px',
                  '--dshbs-wave-a': item.strength.toFixed(2),
                  '--dshbs-wave-s': (item.spread === undefined ? 5.6 : item.spread).toFixed(2),
                  animationDelay: delay + 'ms',
                },
              })
            })
          }),
        ),
        h(
          'div',
          {
            className: liquidOn ? 'dshbs-body dshbs-liquid' : 'dshbs-body',
          },
          h(
            'div',
            { className: 'dshbs-top' },
            h('span', { className: 'dshbs-k' }, t('title')),
            h('span', { className: 'dshbs-amount' }, amount),
          ),
          h(
            'div',
            { className: 'dshbs-sub' },
            h('span', { className: ready ? 'dshbs-lab' : 'dshbs-lab dshbs-err' }, ready ? todayText : statusText),
            metaText ? h('span', { className: 'dshbs-lab dshbs-meta' }, metaText) : null,
          ),
          h(
            'div',
            { className: 'dshbs-track', style: { '--dshbs-tick': tickPct.toFixed(2) + '%' } },
            h('div', {
              className: 'dshbs-fill',
              style: { width: (ratio === null ? 0 : ratio * 100).toFixed(2) + '%' },
            }),
            ratio !== null && ratio > 0.012
              ? h('span', {
                  className: 'dshbs-head',
                  style: { left: (ratio * 100).toFixed(2) + '%' },
                })
              : null,
          ),
          h(
            'div',
            { className: 'dshbs-foot' },
            peak
              ? h(
                  'span',
                  { className: 'dshbs-dot' },
                )
              : null,
            peak ? h('span', { className: 'dshbs-badge' }, currentName) : null,
            peak && remainingMs !== null ? h('span', { className: 'dshbs-cd' }, formatClock(remainingMs)) : null,
            peak
              ? h(
                  'span',
                  { className: 'dshbs-arrow', 'aria-hidden': 'true' },
                  h(
                    'svg',
                    { width: 9, height: 9, viewBox: '0 0 10 10', fill: 'none', focusable: 'false' },
                    h('path', {
                      d: 'M2.4 1.9 L6.1 5 L2.4 8.1',
                      stroke: 'currentColor',
                      strokeWidth: 1.4,
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                    }),
                  ),
                )
              : null,
            peak
              ? h(
                  'span',
                  { className: 'dshbs-badge dshbs-badge-next' },
                  nextName,
                  nextDurText ? h('span', { className: 'dshbs-inlen' }, nextDurText) : null,
                )
              : null,
            
            !peak ? h('span', { className: 'dshbs-cd dshbs-err' }, statusText) : null,
            h(
              'button',
              {
                className: 'dshbs-sky',
                type: 'button',
                'data-dshbs-static': 'true',
                'data-tone': pinNight ? 'night' : 'day',
                'data-locked': moonLocked ? 'true' : 'false',
                'aria-label': t('settings'),
                title: t('settings'),
                'aria-expanded': panelOpen ? 'true' : 'false',
                onClick: function (event) {
                  event.stopPropagation()
                  setPanelOpen(!panelOpen)
                },
              },
              pinNight ? moonIcon(PIN_SIZE, moonPhase, moonTilt) : sunIcon(PIN_SIZE),
            ),
          ),
        ),
        dock
          ? h('div', {
              key: 'edge',
              className: 'dshbs-edge dshbs-edge-' + dock,
              'data-dshbs-static': 'true',
              onPointerEnter: hoverIn,
              onPointerLeave: hoverOut,
            })
          : null,
        h(WhaleSwimmer, {
          width: width,
          height: panelOpen || height === null ? 96 : height,
          size: Math.round(whaleSizeFor(width) * whaleScaleOf(effective)),
          tone: night ? 'night' : 'day',
          hidden: breach !== null,
          homeFacing: homeFacing,
          calm: hovered,
          posRef: whalePos,
          startleRef: startle,
          spawnAt: spawn,
          onBreach: startBreach,
        }),
        breach
          ? h(BreachWhale, {
              key: breach.id,
              fromBottom: breachFromBottom,
              flipX: halfLeft,
              facing: homeFacing,
              width: width,
              height: panelOpen || height === null ? 96 : height,
              x: breach.x,
              y: breach.y,
              size: breach.size,
              surface: (panelOpen || height === null ? 96 : height) * 0.62,
              onDone: function (point) {
                const spot =
                  point && isFinite(point.x) && isFinite(point.y)
                    ? point
                    : { x: width * 0.5, y: (height === null ? 94 : height) * 0.62 }
                setBreach(null)
                setSpawn({ id: Date.now(), x: spot.x, y: spot.y })
              },
            })
          : null,
        h('div', {
          className: 'dshbs-resize',
          'data-dshbs-static': 'true',
          onPointerDown: function (event) {
            beginPointer(event, 'resize')
          },
        }),
        panel,
      )

      return h(
        React.Fragment,
        null,
        card,
        platformPage
          ? h(PlatformOverlay, {
              page: platformPage,
              onClose: function () {
                setPlatformPage(null)
              },
            })
          : null,
      )
    }

    // The shell paints its sidebar and chat columns ABOVE the shell.overlay
    // layer, so anything we draw there is click-through whenever it leaves the
    // sidebar's empty gap. Rendering through a body-level portal puts the card
    // in the top-most stacking context; if react-dom is unavailable the card
    // simply stays inside the overlay slot.
    function ensureHost() {
      if (typeof document === 'undefined' || !document.body) return null
      let host = document.querySelector('div[data-dshbs-host]')
      if (!host) {
        host = document.createElement('div')
        host.setAttribute('data-dshbs-host', '1')
        host.style.cssText =
          'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;pointer-events:none;'
        document.body.appendChild(host)
      }
      return host
    }

    function StickerHost() {
      const host = ensureHost()
      if (!host || !ReactDOM || typeof ReactDOM.createPortal !== 'function') {
        return h(Sticker, null)
      }
      return ReactDOM.createPortal(h(Sticker, null), host)
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        // Preferred path: mount our own React root on a body-level host so the
        // card and its panel sit in the top-most stacking context. The shell's
        // shell.overlay layer is painted UNDER the sidebar and chat columns, so
        // anything drawn there is click-through once it leaves the sidebar gap.
        let unmount = null
        try {
          if (typeof document !== 'undefined' && document.body) {
            const reactDomClient = require('react-dom/client')
            if (reactDomClient && typeof reactDomClient.createRoot === 'function') {
              const host = ensureHost()
              if (host) {
                const root = reactDomClient.createRoot(host)
                root.render(h(StickerBoundary, null, h(Sticker, null)))
                unmount = function () {
                  root.unmount()
                }
              }
            }
          }
        } catch (error) {
          unmount = null
        }

        if (unmount) {
          if (typeof ctx.effect === 'function') {
            ctx.effect(function () {
              return unmount
            }, 'balance-sticker')
          }
          return
        }

        ctx.slots.inject('shell.overlay', function () {
          return ctx.slots.register(
            {
              name: 'shell.overlay',
              id: 'balance-sticker',
              order: 40,
              label: function () {
                return translate('title')
              },
            },
            StickerHost,
          )
        })
      },
    }
  },
})
