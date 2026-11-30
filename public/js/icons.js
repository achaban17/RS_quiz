// Векторні іконки Robot School (замість емодзі): товсті заокруглені лінії + легка заливка, як у маскота.
(function (global) {
  const F = 'fill="currentColor" fill-opacity=".18"'; // м'яка заливка
  const S = (d, extra = '') => `<path d="${d}" ${extra}/>`;
  const I = {
    // дії
    sparkle: `${S('M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z', F)}${S('M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z')}`,
    plus: S('M12 5v14M5 12h14'),
    play: S('M8 5.5v13l10.5-6.5z', F),
    edit: `${S('M4 20h4L19 9l-4-4L4 16z', F)}${S('M13.5 6.5l4 4')}`,
    copy: `<rect x="8" y="8" width="12" height="12" rx="3" ${F}/>${S('M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2')}`,
    trash: `${S('M4 7h16M10 11v6M14 11v6M9 7V4h6v3')}${S('M6 7l1 13h10l1-13', F)}`,
    logout: `${S('M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4')}${S('M10 16l-4-4 4-4M6 12h10')}`,
    back: S('M15 5l-7 7 7 7'),
    next: S('M5 12h13M13 6l6 6-6 6'),
    close: S('M6 6l12 12M18 6L6 18'),
    check: S('M5 12.5l4.5 4.5L19 7'),
    save: `${S('M5 4h11l3 3v13H5z', F)}${S('M8 4v5h7V4M8 20v-6h8v6')}`,
    refresh: `${S('M20 11a8 8 0 1 0-2.3 5.7')}${S('M20 5v6h-6')}`,
    home: `${S('M4 11l8-7 8 7v9h-5v-6H9v6H4z', F)}`,
    search: `<circle cx="11" cy="11" r="6.5" ${F}/>${S('M16 16l4.5 4.5')}`,
    skip: `${S('M5 5.5v13l9-6.5z', F)}${S('M18 5v14')}`,
    up: S('M12 19V5M6 11l6-6 6 6'),
    down: S('M12 5v14M6 13l6 6 6-6'),
    lock: `<rect x="5" y="10.5" width="14" height="10" rx="3" ${F}/>${S('M8 10.5V8a4 4 0 0 1 8 0v2.5M12 15v2')}`,
    unlock: `<rect x="5" y="10.5" width="14" height="10" rx="3" ${F}/>${S('M8 10.5V8a4 4 0 0 1 7.5-2M12 15v2')}`,
    dice: `<rect x="4" y="4" width="16" height="16" rx="4" ${F}/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/>`,
    palette: `${S('M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z', F)}<circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10" cy="7" r="1.3" fill="currentColor"/><circle cx="15" cy="7.5" r="1.3" fill="currentColor"/>`,
    teacher: `<circle cx="9" cy="7" r="3.5" ${F}/>${S('M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6')}${S('M14 4h7v7h-4')}`,
    // теми й напрямки
    cube: `${S('M12 3l8 4.5v9L12 21l-8-4.5v-9z', F)}${S('M12 12l8-4.5M12 12L4 7.5M12 12v9')}`,
    robot: `<rect x="4" y="8" width="16" height="12" rx="4" ${F}/>${S('M12 8V4.5')}<circle cx="12" cy="3.8" r="1.3" fill="currentColor"/><circle cx="9" cy="13.5" r="1.4" fill="currentColor"/><circle cx="15" cy="13.5" r="1.4" fill="currentColor"/>${S('M10 17h4M2 13v3M22 13v3')}`,
    code: `<rect x="3" y="4" width="18" height="16" rx="4" ${F}/>${S('M9 9.5L6.5 12 9 14.5M15 9.5l2.5 2.5-2.5 2.5M13 8.5l-2 7')}`,
    rocket: `${S('M12 2.5c3.5 2 5.5 6 5 11l-2.5 3h-5L7 13.5c-.5-5 1.5-9 5-11z', F)}<circle cx="12" cy="9.5" r="2"/>${S('M9.5 16.5l-1 4 3.5-2 3.5 2-1-4M7 13.5l-3 2.5 1.5 1M17 13.5l3 2.5-1.5 1')}`,
    bug: `<ellipse cx="12" cy="14" rx="5.5" ry="6.5" ${F}/>${S('M12 7.5V20.5M9 5l1.5 2.5M15 5l-1.5 2.5M6.5 11H3M6.5 15.5H3M17.5 11H21M17.5 15.5H21M7 19.5l-2.5 1.5M17 19.5l2.5 1.5')}`,
    brick: `${S('M3 9h18v11H3z', F)}<rect x="5.5" y="5" width="4.5" height="4" rx="1"/><rect x="14" y="5" width="4.5" height="4" rx="1"/>`,
    trophy: `${S('M7 4h10v5a5 5 0 0 1-10 0z', F)}${S('M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v3M8 21h8M9 17h6v4H9z')}`,
    crown: `${S('M3.5 8l4 4 4.5-7 4.5 7 4-4-1.5 10.5h-14z', F)}${S('M5 21h14')}`,
    medal: `${S('M8 3l2.5 6M16 3l-2.5 6')}<circle cx="12" cy="15" r="5.5" ${F}/>${S('M12 12.5v5M10.5 13.5l1.5-1')}`,
    star: S('M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9L3.5 9.7l5.9-.8z', F),
    fire: S('M12 21c-4 0-7-2.7-7-6.5 0-4 3.5-5.5 3.5-9.5 2.5 1.5 4 3.5 4 6 1-.5 1.8-1.7 2-3 2.5 2 4.5 4.5 4.5 7 0 3.8-3 6-7 6z', F),
    bolt: S('M13.5 2.5L5 13.5h6.5L10 21.5 19 10h-6.5z', F),
    bulb: `${S('M9 17.5h6M10 21h4')}${S('M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z', F)}`,
    gear: `<circle cx="12" cy="12" r="3"/>${S('M12 2.5l1.6 2.5 2.9-.8.6 2.9 2.9.6-.8 2.9L21.5 12l-2.5 1.6.8 2.9-2.9.6-.6 2.9-2.9-.8L12 21.5l-1.6-2.5-2.9.8-.6-2.9-2.9-.6.8-2.9L2.5 12l2.5-1.6-.8-2.9 2.9-.6.6-2.9 2.9.8z', F)}`,
    users: `<circle cx="9" cy="8" r="3.3" ${F}/>${S('M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5')}${S('M15.5 4.8a3.3 3.3 0 0 1 0 6.4M17.5 14.3c2 .6 3.5 2.5 3.5 5.2')}`,
    user: `<circle cx="12" cy="8" r="3.8" ${F}/>${S('M5 20c0-3.8 3.1-6.3 7-6.3s7 2.5 7 6.3')}`,
    timer: `<circle cx="12" cy="13.5" r="7.5" ${F}/>${S('M12 13.5V9.5M10 2.5h4M18.5 6l1.5-1.5')}`,
    clock: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M12 7.5V12l3 2')}`,
    hourglass: `${S('M6.5 3h11M6.5 21h11M7.5 3c0 5 4.5 6 4.5 9s-4.5 4-4.5 9M16.5 3c0 5-4.5 6-4.5 9s4.5 4 4.5 9')}${S('M9 19l3-3 3 3z', 'fill="currentColor"')}`,
    target: `<circle cx="12" cy="12" r="8.5" ${F}/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>`,
    scale: `${S('M12 4v16M7 20h10M5 7h14M12 4l-1 3h2z')}${S('M5 7l-2.5 6h5zM19 7l-2.5 6h5z', F)}`,
    checks: `<rect x="3.5" y="3.5" width="17" height="17" rx="4" ${F}/>${S('M7 12l3 3 6.5-6.5')}`,
    sort: `${S('M4 6h9M4 12h6M4 18h3')}${S('M17 5v14M14 16l3 3 3-3')}`,
    keyboard: `<rect x="2.5" y="6" width="19" height="12" rx="3" ${F}/>${S('M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M8 14h8')}`,
    coin: `<circle cx="12" cy="12" r="8.5" ${F}/><circle cx="12" cy="12" r="5.5"/>${S('M10 10h4l-4 4h4')}`,
    key: `<circle cx="8" cy="15" r="4.5" ${F}/>${S('M11.2 11.8L20 3M17 6l2.5 2.5M14.5 8.5L16.5 10.5')}`,
    shield: S('M12 3l7.5 3v5.5c0 4.7-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.8-7.5-9.5V6z', F),
    chest: `${S('M3.5 10h17v9.5h-17z', F)}${S('M3.5 10a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4M3.5 13.5h17')}<rect x="10.5" y="12" width="3" height="4" rx="1" fill="currentColor"/>`,
    hacker: `<rect x="3" y="5" width="18" height="12" rx="3" ${F}/>${S('M8 21h8M12 17v4M7 10l2 1.5L7 13M11 13h4')}`,
    eye: `${S('M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z', F)}<circle cx="12" cy="12" r="2.8"/>`,
    gift: `<rect x="4" y="9" width="16" height="11" rx="2" ${F}/>${S('M3 9h18M12 9v11M12 9C10 4 6.5 5 7.5 7.5 8.2 9 12 9 12 9zM12 9c2-5 5.5-4 4.5-1.5C15.8 9 12 9 12 9z')}`,
    party: `${S('M4 20l4-12 8 8z', F)}${S('M14 5l1-2M19 10l2-1M16.5 7.5L20 4M9.5 8.5c1.5-2 1.5-3.5.5-5.5')}<circle cx="18" cy="14" r="1.2" fill="currentColor"/>`,
    flag: `${S('M5 21V4')}${S('M5 4.5h12l-2.5 4 2.5 4H5', F)}`,
    finish: `${S('M5 21V3.5')}<rect x="5" y="4" width="14" height="9" rx="1" ${F}/>${S('M9.7 4v9M14.3 4v9M5 8.5h14')}`,
    planet: `<circle cx="12" cy="12" r="6" ${F}/>${S('M3 15.5c-1.2 2 4 1.5 9-1.5s8.5-6.5 7.3-8.5c-.6-1-2.5-1-4.8-.2')}`,
    asteroid: `${S('M7 5l6-1.5 5.5 3.5 2 6-3.5 6-6.5 1.5L5 16.5 3.5 10z', F)}<circle cx="10" cy="10" r="1.5"/><circle cx="15" cy="14" r="1"/>`,
    net: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M5 7l14 10M5 17L19 7M12 3.5v17M3.5 12h17')}`,
    run: `<circle cx="14" cy="4.5" r="2"/>${S('M8 21l3-6 3 2.5V21M6.5 11l3-3.5 4 1 3 3.5 3 .5M11 15l2-6.5')}`,
    sound: `${S('M4 9.5h3.5L12 5.5v13l-4.5-4H4z', F)}${S('M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11')}`,
    mute: `${S('M4 9.5h3.5L12 5.5v13l-4.5-4H4z', F)}${S('M16 9.5l5 5M21 9.5l-5 5')}`,
    music: `${S('M9 18V5.5l11-2V16')}<circle cx="6.5" cy="18" r="2.5" ${F}/><circle cx="17.5" cy="16" r="2.5" ${F}/>`,
    sliders: `${S('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1')}<circle cx="15" cy="6" r="2" ${F}/><circle cx="9" cy="12" r="2" ${F}/><circle cx="17" cy="18" r="2" ${F}/>`,
    auto: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M10 8.5v7l5.5-3.5z', 'fill="currentColor"')}`,
    qr: `<rect x="3.5" y="3.5" width="7" height="7" rx="1.5" ${F}/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" ${F}/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" ${F}/>${S('M14 14h2.5v2.5H14zM18 18h2.5v2.5H18zM18 14h2.5M14 18v2.5')}`,
    info: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M12 11v5.5M12 7.5h.01')}`,
    warn: `${S('M12 3.5l9.5 16.5h-19z', F)}${S('M12 10v4.5M12 17.3h.01')}`,
    sad: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M8.5 16.5c2-2 5-2 7 0M9 9.5h.01M15 9.5h.01')}`,
    happy: `<circle cx="12" cy="12" r="8.5" ${F}/>${S('M8 13.5c2 3 6 3 8 0M9 9.5h.01M15 9.5h.01')}`,
    book: `${S('M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z', F)}${S('M4 20a2 2 0 0 1 2-2h13v3H6a2 2 0 0 1-2-2z')}`,
    folder: S('M3 7a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', F),
    image: `<rect x="3" y="4" width="18" height="16" rx="3" ${F}/><circle cx="9" cy="9.5" r="1.8"/>${S('M4 18l5-5 4 4 3-3 4 4')}`,
    tag: `${S('M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z', F)}<circle cx="8" cy="8.5" r="1.3" fill="currentColor"/>`,
    cloud: S('M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.5A3.8 3.8 0 0 1 17.5 18.5z', F),
    wifi: `${S('M2.5 9a14 14 0 0 1 19 0M6 12.5a9 9 0 0 1 12 0M9.5 16a4 4 0 0 1 5 0')}<circle cx="12" cy="19.5" r="1.2" fill="currentColor"/>`,
    pencil: `${S('M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19z', F)}${S('M14 6.5l3.5 3.5')}`,
    hand: S('M8 13V5.5a1.5 1.5 0 0 1 3 0V11V4.5a1.5 1.5 0 0 1 3 0V11V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6.5 7-2.7 0-4.3-1.3-5.8-3.6L3.3 14a1.6 1.6 0 0 1 2.6-1.9z', F),
    x2: `<rect x="3" y="5" width="18" height="14" rx="4" ${F}/>${S('M7 9.5l4 5M11 9.5l-4 5M14 10a2 2 0 1 1 3.3 1.5L14 14.5h4')}`,
  };
  const ALIAS = { quiz: 'target', truefalse: 'scale', multi: 'checks', order: 'sort', input: 'keyboard', '3d': 'cube', robotics: 'robot', programming: 'code', other: 'rocket', classic: 'trophy', race: 'rocket', bug: 'bug', towers: 'brick', crypto: 'hacker', double: 'bolt' };

  function ic(name, cls = '', title = '') {
    const body = I[name] || I[ALIAS[name]] || I.star;
    return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="${title ? 'false' : 'true'}"${title ? ` role="img" aria-label="${title}"` : ''}>${body}</svg>`;
  }
  // <i data-ic="play"></i> у статичному HTML → SVG
  function hydrate(root = document) {
    root.querySelectorAll('[data-ic]').forEach(el => {
      if (el.dataset.done) return;
      el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic, el.dataset.icCls || ''));
      el.dataset.done = '1';
    });
  }
  global.Icons = { ic, hydrate, names: Object.keys(I) };
  global.ic = ic;
})(window);
