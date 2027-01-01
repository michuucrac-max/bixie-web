(() => {
  "use strict";

  // The Discord dashboard owns its compact account header and its Bixie Hub link.
  // Do not replace that header with the marketing-site navigation.
  const dashboardPath = window.location.pathname.endsWith("/") ? window.location.pathname.slice(0, -1) || "/" : window.location.pathname || "/";
  if (dashboardPath === "/dashboard") return;

  // Load the same layout rules across public pages without coupling their
  // individual page controllers. The Babel Tower retains its own presentation.
  if (!document.querySelector('link[rel="stylesheet"][href^="/portal-structure.css"]')) {
    const portalStyles = document.createElement("link");
    portalStyles.rel = "stylesheet";
    portalStyles.href = "/portal-structure.css?v=0.60.4";
    document.head.appendChild(portalStyles);
  }

  const styleId = "molly-global-nav-css";
  if (!document.getElementById(styleId)) {
    const style = document.createElement("style");
    style.id = styleId;
    style.textContent = [
      "body{isolation:isolate}",
      "body:has(>header.molly-site-header){padding-top:0!important}",
      "body>header.molly-site-header+main{padding-top:24px}",
      "body::before{z-index:-1!important;pointer-events:none!important}",
      "body>header.molly-site-header{position:relative!important;top:auto!important;bottom:auto!important;transform:none!important;z-index:10000!important;width:100%;max-width:100%;margin-left:0;isolation:isolate;overflow:visible!important;background:transparent!important;background-color:transparent!important;border:0!important;box-shadow:none!important;backdrop-filter:none!important}",
      ".molly-global-nav{width:min(1220px,100%);min-height:72px;margin:auto;padding:9px 18px;display:flex;align-items:center;gap:18px;position:relative;z-index:10001;overflow:visible}",
      ".molly-global-brand{flex:0 0 auto;font-weight:950;font-size:1.18rem;letter-spacing:-.04em;color:#ff9ed2;text-decoration:none;white-space:nowrap}",
      ".molly-global-links{display:flex;align-items:center;justify-content:center;gap:6px;margin-left:auto}",
      ".molly-global-links>a[hidden]{display:none!important}",
      ".molly-global-links>a,.molly-nav-trigger{min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:0 8px;border:0;border-radius:0;background:transparent;color:#f2f3fa;text-decoration:none;font:inherit;font-size:.88rem;font-weight:750;white-space:nowrap;cursor:pointer;transition:opacity .18s,text-decoration-color .18s}",
      ".molly-global-links>a:hover,.molly-nav-trigger:hover{background:transparent!important;border:0!important;box-shadow:none!important;transform:none!important;opacity:.76;text-decoration:underline}",
      ".molly-global-links>a[aria-current=page],.molly-nav-group.is-active>.molly-nav-trigger{background:transparent!important;border:0!important;color:#ffffff;text-decoration:underline}",
      ".molly-nav-group{position:relative}",
      ".molly-nav-trigger{appearance:none}",
      ".molly-nav-trigger .chevron{font-size:.75rem;opacity:.75;transition:transform .18s}",
      ".molly-nav-trigger[aria-expanded=true] .chevron{transform:rotate(180deg)}",
      ".molly-nav-menu{position:absolute;top:calc(100% + 9px);left:0;z-index:1003;min-width:220px;padding:12px;border:1px solid #ffffff24;border-radius:2px;background:#050505!important;box-shadow:none;backdrop-filter:none}",
      ".molly-nav-menu[hidden],.molly-profile-menu[hidden],.molly-profile-menu [hidden]{display:none!important}",
      ".molly-nav-menu a{display:flex;align-items:center;gap:9px;width:100%;padding:7px 2px;border:0;border-radius:0;background:transparent!important;color:#f2f3fa;text-decoration:none;font-size:.88rem;font-weight:650}",
      ".molly-nav-menu a:hover{background:transparent!important;border:0;box-shadow:none;text-decoration:underline;opacity:.78}",
      ".molly-profile{position:relative;z-index:10002;isolation:isolate;flex:0 0 auto;margin-left:4px}",
      ".molly-profile-trigger{display:flex;align-items:center;gap:8px;min-height:42px;padding:0 6px;border:0;border-radius:0;background:transparent!important;color:#f2f3fa;font:inherit;cursor:pointer}",
      ".molly-profile-trigger:hover{background:transparent!important;border:0;box-shadow:none;transform:none;opacity:.76;text-decoration:underline}",
      ".molly-profile-trigger img{width:29px;height:29px;border-radius:50%;object-fit:cover}",
      ".molly-profile>.account{position:relative;display:flex;align-items:center}",
      ".molly-profile>.account summary{display:flex;align-items:center;gap:8px;min-height:42px;padding:0 6px;border:0;border-radius:0;background:transparent!important;color:#f2f3fa;cursor:pointer;list-style:none}",
      ".molly-profile>.account summary::-webkit-details-marker{display:none}",
      ".molly-profile>.account summary img{width:29px;height:29px;border-radius:50%;object-fit:cover}",
      ".molly-profile>.account .profile-menu{position:absolute;right:0;top:calc(100% + 9px);z-index:1003;max-height:min(70vh,560px);overflow-y:auto;background:#050505!important;border:1px solid #ffffff24;border-radius:2px;padding:12px;box-shadow:none}",
      ".molly-profile-menu{position:absolute;right:0;top:calc(100% + 9px);z-index:10003;display:block;width:min(270px,calc(100vw - 24px));max-height:min(70vh,560px);overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#555 #050505;padding:12px;border:1px solid #ffffff24;border-radius:2px;background:#100d14!important;box-shadow:0 18px 48px #000c;backdrop-filter:none;pointer-events:auto}",
      ".molly-profile-menu a,.molly-profile-menu button{display:block;width:100%;padding:7px 2px;border:0;border-radius:0;background:transparent!important;color:#f2f3fa;text-align:left;text-decoration:none;font:inherit;font-size:.88rem;cursor:pointer}",
      ".molly-profile-menu a:hover,.molly-profile-menu button:hover{background:transparent!important;border:0;box-shadow:none;transform:none;text-decoration:underline;opacity:.78}",
      ".molly-profile-menu .menu-caption{padding:7px 11px 3px;color:#bdaacb;font-size:.68rem;font-weight:850;letter-spacing:.1em;text-transform:uppercase}",
      ".molly-profile-menu .menu-divider{height:1px;margin:6px 0;background:#ffffff20}",
      ".molly-profile-menu::-webkit-scrollbar{width:7px}.molly-profile-menu::-webkit-scrollbar-thumb{background:#bd91cf88;border-radius:10px}.molly-profile-menu::-webkit-scrollbar-track{background:#21152f}",
      ".molly-global-nav a:focus-visible,.molly-global-nav button:focus-visible{outline:1px dotted #e8eaf5!important;outline-offset:4px;background:transparent!important;box-shadow:none!important}",
      "@media(max-width:760px){.molly-global-nav{flex-wrap:wrap;justify-content:space-between;gap:7px;padding:8px 12px}.molly-global-brand{font-size:1.04rem}.molly-global-links{order:3;flex:1 0 100%;margin:0;justify-content:center;flex-wrap:wrap;gap:4px}.molly-global-links>a,.molly-nav-trigger{min-height:36px;padding:0 10px;font-size:.82rem}.molly-profile{margin-left:auto}}",
      "@media(max-width:420px){.molly-global-nav{padding:7px 9px}.molly-global-links{justify-content:flex-start}.molly-global-links>a,.molly-nav-trigger{padding:0 8px;font-size:.78rem}.molly-profile-trigger{padding:4px 7px}.molly-profile-trigger .name{display:none}}",
      "@media(prefers-reduced-motion:reduce){.molly-global-nav *{transition:none!important;transform:none!important}}",
      ".molly-global-nav{display:grid;grid-template-columns:minmax(120px,1fr) auto minmax(120px,1fr);align-items:center;gap:22px}",
      ".molly-global-brand{grid-column:1;justify-self:start}",
      ".molly-global-links{grid-column:2;justify-self:center;margin:0!important;gap:clamp(8px,1.4vw,20px)}",
      ".molly-profile{grid-column:3;justify-self:end;margin-left:0}",
      ".molly-global-links>a{padding:0 5px;font-size:.86rem}",
      "@media(max-width:760px){.molly-global-nav{display:flex;flex-wrap:wrap;justify-content:space-between;gap:7px}.molly-global-brand{order:0}.molly-profile{order:1;margin-left:auto}.molly-global-links{order:2;flex:1 0 100%;margin:0;justify-content:center;flex-wrap:wrap;gap:4px}}",
      "@media(max-width:420px){.molly-global-links{justify-content:center}.molly-global-links>a{padding:0 7px;font-size:.77rem}}"
    ].join("");
    style.textContent += [
      "body:not(.babel-page){font-family:Inter,ui-sans-serif,system-ui,sans-serif!important;background:#101629!important;background-image:none!important;background-attachment:initial!important;color:#edf7fb!important}",
      "body:not(.babel-page)::before,body:not(.babel-page)::after{display:none!important;content:none!important;background:none!important;background-image:none!important;filter:none!important}",
      "body:not(.babel-page) #molly-seasonal-particles,body:not(.babel-page) #molly-season-particles,body:not(.babel-page) #molly-ocean-events{display:none!important}",
      "body:not(.babel-page) h1,body:not(.babel-page) h2,body:not(.babel-page) h3{letter-spacing:-.045em}",
      "body:not(.babel-page) :where(.card,.panel,.feature-card,.server-card,.bot-card,.profile-card,.content-card,.dashboard-card,.gate-card){box-shadow:none!important;backdrop-filter:none!important;border-radius:12px!important;border-color:#a6afff25!important}",
      "body:not(.babel-page) :where(button,a.button,.button,.btn,input,select,textarea){border-radius:8px}",
      "body:not(.babel-page) :where(button,.button,.btn){box-shadow:none!important;transition:background-color .16s,border-color .16s,color .16s}",
      "body:not(.babel-page) :where(input,select,textarea){background-color:#111733;border-color:#a6afff35;color:#f4f4ff}",
      ".molly-global-brand{color:#b7c0ff!important;font-weight:800!important;letter-spacing:-.04em}",
      ".molly-global-links>a,.molly-nav-trigger{color:#d8dcf4!important;font-weight:600!important;font-size:.82rem!important}",
      ".molly-global-links>a[aria-current=page]{color:#fff!important;text-decoration:none!important}",
      ".molly-profile-menu{border-radius:10px!important;background:#11152b!important;border-color:#a6afff35!important;box-shadow:0 12px 32px #0005!important}",
      "@media(prefers-reduced-motion:reduce){body:not(.babel-page) *{animation:none!important;transition:none!important}}"
    ].join("");

    style.textContent += `
      body:not(.babel-page):not(.builder-page){background:#111214!important;color:#e8e9ec!important}
      body:not(.babel-page):not(.builder-page)>header.molly-site-header{background:#111214!important;border-bottom:1px solid #ffffff17!important}
      body:not(.babel-page):not(.builder-page) .molly-global-nav{width:min(1180px,calc(100% - 32px));min-height:66px;padding:8px 0;gap:24px}
      body:not(.babel-page):not(.builder-page) .molly-global-brand{color:#e8e9ec!important;font-size:1rem!important;font-weight:750!important;letter-spacing:-.03em}
      body:not(.babel-page):not(.builder-page) .molly-global-links>a,
      body:not(.babel-page):not(.builder-page) .molly-nav-trigger{color:#b6b7bd!important;font-size:.82rem!important;font-weight:550!important;text-decoration:none!important}
      body:not(.babel-page):not(.builder-page) .molly-global-links>a:hover,
      body:not(.babel-page):not(.builder-page) .molly-nav-trigger:hover{color:#fff!important;opacity:1!important}
      body:not(.babel-page):not(.builder-page) .molly-global-links>a[aria-current=page]{color:#fff!important;text-decoration:none!important}
      body:not(.babel-page):not(.builder-page) .molly-profile-trigger{color:#dedfe3!important}
      body:not(.babel-page):not(.builder-page) .molly-profile-menu,
      body:not(.babel-page):not(.builder-page) .molly-nav-menu,
      body:not(.babel-page):not(.builder-page) .molly-profile>.account .profile-menu{background:#191b1f!important;border:1px solid #34363d!important;border-radius:9px!important;box-shadow:0 12px 32px #0008!important}
      body:not(.babel-page):not(.builder-page) .molly-profile-menu a,
      body:not(.babel-page):not(.builder-page) .molly-profile-menu button,
      body:not(.babel-page):not(.builder-page) .molly-nav-menu a{color:#dedfe3!important}
      body:not(.babel-page):not(.builder-page) .molly-profile-menu .menu-caption{color:#a6a8af!important}
      body:not(.babel-page):not(.builder-page) .molly-profile-menu .menu-divider{background:#ffffff15!important}
      @media(max-width:760px){body:not(.babel-page):not(.builder-page) .molly-global-nav{width:calc(100% - 28px);gap:8px}}
    `;
    style.textContent += "\nbody:not(.babel-page):not(.builder-page)>header.molly-site-header{position:sticky!important;top:0!important;background:#111214!important;border-bottom:1px solid #30333a!important}\nbody:not(.babel-page):not(.builder-page) .molly-global-nav{width:min(1100px,calc(100% - 40px));min-height:64px;display:flex;align-items:center;gap:24px;padding:8px 0}\nbody:not(.babel-page):not(.builder-page) .molly-global-brand{color:#e8e9ec!important;font-size:.98rem!important;font-weight:700!important;letter-spacing:-.03em}\nbody:not(.babel-page):not(.builder-page) .molly-global-links{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:clamp(8px,1.25vw,18px);margin-left:auto!important}\nbody:not(.babel-page):not(.builder-page) .molly-global-links>a{min-height:36px;padding:0 2px;color:#aeb0b7!important;font-size:.76rem!important;font-weight:560!important;text-decoration:none!important}\nbody:not(.babel-page):not(.builder-page) .molly-global-links>a:hover{color:#fff!important;text-decoration:underline!important}\nbody:not(.babel-page):not(.builder-page) .molly-profile-trigger{min-height:36px;color:#dfe0e4!important}\nbody:not(.babel-page):not(.builder-page) .molly-profile-menu{width:min(250px,calc(100vw - 24px));padding:9px 12px;background:#191b1f!important;border:1px solid #34363d!important;border-radius:5px!important;box-shadow:none!important}\nbody:not(.babel-page):not(.builder-page) .molly-profile-menu a,body:not(.babel-page):not(.builder-page) .molly-profile-menu button{color:#dedfe3!important;font-size:.8rem!important}\nbody:not(.babel-page):not(.builder-page) .molly-profile-menu .menu-caption{padding:7px 2px 5px;color:#8e919a!important;letter-spacing:.08em}\n@media(max-width:760px){body:not(.babel-page):not(.builder-page) .molly-global-nav{width:calc(100% - 28px);gap:10px;flex-wrap:wrap}body:not(.babel-page):not(.builder-page) .molly-global-links{order:3;flex:1 0 100%;justify-content:flex-start;gap:14px;padding-bottom:5px}body:not(.babel-page):not(.builder-page) .molly-profile{margin-left:auto}}";

    style.textContent += `
      /* Shared Bixie theme: structured surfaces, readable contrast and consistent violet accents. */
      body:not(.babel-page):not(.builder-page) {
        background: radial-gradient(ellipse at 50% -24%, #39214e 0%, transparent 43%), #120e19 !important;
        color: #f4effa !important;
      }
      body:not(.babel-page):not(.builder-page)::before,
      body:not(.babel-page):not(.builder-page)::after {
        pointer-events: none;
      }
      body:not(.babel-page):not(.builder-page)>header.molly-site-header {
        background: rgba(20,14,29,.94) !important;
        border-bottom: 1px solid #4a355b !important;
        box-shadow: 0 10px 30px #08050e35 !important;
        backdrop-filter: blur(16px) !important;
      }
      body:not(.babel-page):not(.builder-page) .molly-global-brand { color: #d7baff !important; }
      body:not(.babel-page):not(.builder-page) .molly-global-links>a,
      body:not(.babel-page):not(.builder-page) .molly-nav-trigger,
      body:not(.babel-page):not(.builder-page) .molly-profile-trigger { color: #d9cde8 !important; }
      body:not(.babel-page):not(.builder-page) .molly-global-links>a {
        min-height: 36px; padding: 7px 10px; border-radius: 9px;
        transition: background .16s, color .16s, border-color .16s;
      }
      body:not(.babel-page):not(.builder-page) .molly-global-links>a:hover,
      body:not(.babel-page):not(.builder-page) .molly-nav-trigger:hover {
        color: #fff !important; background: #372447 !important;
      }
      body:not(.babel-page):not(.builder-page) .molly-global-links>a[aria-current=page] {
        color: #fff !important; background: #8d67c72b !important;
      }
      body:not(.babel-page):not(.builder-page) .molly-profile-menu,
      body:not(.babel-page):not(.builder-page) .molly-nav-menu,
      body:not(.babel-page):not(.builder-page) .molly-profile>.account .profile-menu {
        background: #21172d !important; border: 1px solid #533b68 !important;
        border-radius: 13px !important; box-shadow: 0 18px 45px #08050e88 !important;
      }
      body:not(.babel-page):not(.builder-page) :where(
        .card,.panel,.panel-card,.feature-card,.server-card,.bot-card,.profile-card,
        .content-card,.dashboard-card,.settings-card,.stat-card,.support-card,
        .command-card,.category-card,.info-card,.guild-card,.surface,.widget-card,
        .gate-card,.tile,.feature,.notice,.callout,.connections-card,.settings-group,
        .profile-editor,.post,.form-section,.faq-item,.section-card,.overview-card,
        .directory-card,.closing-card,.status-panel
      ) {
        background: linear-gradient(145deg, #21182d, #191321) !important;
        border: 1px solid #443253 !important;
        border-radius: 15px !important;
        box-shadow: 0 12px 34px #08050e30 !important;
        backdrop-filter: none !important;
      }
      body:not(.babel-page):not(.builder-page) :where(button,a.button,.button,.btn,[role="button"]) {
        color: #f0e6ff !important;
        border: 1px solid #624879 !important; border-radius: 10px !important;
        box-shadow: none !important; transition: background .16s,border-color .16s,color .16s !important;
      }
      body:not(.babel-page):not(.builder-page) :where(button,a.button,.button,.btn,[role="button"]):hover {
        background: #382448 !important; border-color: #b18ce1 !important; color: #fff !important;
      }
      body:not(.babel-page):not(.builder-page) :where(input,select,textarea) {
        background: #17111f !important; border: 1px solid #4b385e !important;
        border-radius: 9px !important; color: #f5efff !important;
      }
      body:not(.babel-page):not(.builder-page) :where(input,select,textarea):focus {
        outline: 2px solid #b18ce1 !important; outline-offset: 1px;
      }
      body:not(.babel-page):not(.builder-page) :where(h1,h2,h3,h4) { color: #f7f1ff; }
      body:not(.babel-page):not(.builder-page) :where(p,small,.muted,.subtitle,.description) { color: #c4b8d1; }
      body:not(.babel-page):not(.builder-page) table { border-collapse: collapse; }
      body:not(.babel-page):not(.builder-page) :where(th,td) { border-color: #473653; }
      @media(max-width:760px) {
        body:not(.babel-page):not(.builder-page) .molly-global-nav { width: calc(100% - 28px); gap: 10px; flex-wrap: wrap; }
        body:not(.babel-page):not(.builder-page) .molly-global-links { order: 3; flex: 1 0 100%; justify-content: flex-start; gap: 6px; padding-bottom: 5px; }
        body:not(.babel-page):not(.builder-page) .molly-global-links>a { font-size: .74rem !important; }
        body:not(.babel-page):not(.builder-page) .molly-profile { margin-left: auto; }
      }
      @media(prefers-reduced-motion:reduce) {
        body:not(.babel-page):not(.builder-page) * { animation: none !important; transition: none !important; }
      }
    `;
    document.head.append(style);
  }

  const oldHeader = document.querySelector("body>header");
  const dashboardAccount = document.getElementById("account");
  let header = oldHeader;
  if (!header) {
    header = document.createElement("header");
    document.body.insertBefore(header, document.body.firstChild);
  }
  header.classList.add("molly-site-header");
  header.innerHTML = [
    '<nav class="molly-global-nav" aria-label="Main navigation">',
      '<a class="molly-global-brand" href="/" aria-label="Bixie home">Bixie</a>',
      '<div class="molly-global-links">',
        '<a href="/" data-section="home" title="Home">Home</a>',
        '<a href="/babel" data-section="babel" title="Babel Tower">Babel</a>',
        '<a href="/dashboard" data-section="dashboard" title="Configure Bixie">Dashboard</a>',
        '<a href="https://bixiematator.go.altare.global" data-section="matator-dashboard" title="Bixie Matator dashboard" rel="noopener">Matator Panel</a>',
        '<a href="/help" data-section="help" title="Guide and commands">Documentation</a>',
        '<a href="https://bixiehub.go.altare.global/docs/" data-section="documentation" title="Bixie Hub documentation" rel="noopener">Documentation</a>',
      '</div>',
      '<div class="molly-profile">',
        '<button class="molly-profile-trigger" id="molly-profile-trigger" type="button" aria-expanded="false" aria-controls="molly-profile-menu">',
          '<img id="molly-profile-avatar" src="https://cdn.discordapp.com/embed/avatars/0.png" alt="">',
          '<span class="name" id="molly-profile-name">Account</span><span aria-hidden="true">⌄</span>',
        '</button>',
        '<div class="molly-profile-menu" id="molly-profile-menu" hidden>',
          '<div class="menu-caption">Account</div>',
          '<a href="/my-profile">My profile</a>',
          '<a href="/dashboard">Dashboard</a>',
          '<a href="/privacy">Privacy policy</a>',
          '<div class="menu-divider"></div>',
          '<a href="/auth/discord" id="molly-profile-login">Sign in with Discord</a>',
          '<button type="button" id="molly-profile-logout" hidden>Sign out</button>',
        '</div>',
      '</div>',
    '</nav>'
  ].join("");

  if (dashboardAccount) {
    const profile = header.querySelector(".molly-profile");
    const trigger = header.querySelector("#molly-profile-trigger");
    const menu = header.querySelector("#molly-profile-menu");
    trigger.remove();
    menu.remove();
    profile.append(dashboardAccount);
    if (oldHeader && oldHeader !== header) oldHeader.remove();
  }

  const currentPath = location.pathname.replace(/\/$/, "") || "/";
  const activeSection = currentPath === "/" ? "home"
    : currentPath.startsWith("/dashboard") ? "dashboard"
    : currentPath.startsWith("/matador") ? "matador-docs"
    : currentPath.startsWith("/babel") ? "babel"
    : currentPath.startsWith("/help") ? "help"
    : currentPath.startsWith("/privacy") || currentPath.startsWith("/terms") ? "privacy" : "";
  const activeLink = header.querySelector('.molly-global-links a[data-section="' + activeSection + '"]');
  if (activeLink) {
    activeLink.hidden = true;
    activeLink.removeAttribute("aria-current");
  }
  if (activeSection === "home") header.querySelector(".molly-global-brand")?.setAttribute("aria-current", "page");

  const dropdowns = [
    { trigger: document.getElementById("molly-explore-toggle"), menu: document.getElementById("molly-explore-menu") },
    { trigger: document.getElementById("molly-information-toggle"), menu: document.getElementById("molly-information-menu") }
  ];
  const closeDropdowns = () => dropdowns.forEach(({ trigger, menu }) => {
    if (!trigger || !menu) return;
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  });
  dropdowns.forEach(({ trigger, menu }) => {
    if (!trigger || !menu) return;
    trigger.addEventListener("click", () => {
      const open = menu.hidden;
      closeDropdowns();
      menu.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach(link => link.addEventListener("click", closeDropdowns));
  });

  const trigger = document.getElementById("molly-profile-trigger");
  const menu = document.getElementById("molly-profile-menu");
  const closeMenu = () => {
    if (!menu || !trigger) return;
    menu.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  };
  if (trigger && menu) {
    trigger.addEventListener("click", () => {
      const open = menu.hidden;
      menu.hidden = !open;
      trigger.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", event => {
      if (!event.target.closest(".molly-profile")) closeMenu();
      if (!event.target.closest(".molly-nav-group")) closeDropdowns();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        closeMenu();
        closeDropdowns();
      }
    });
  } else {
    document.addEventListener("click", event => {
      if (!event.target.closest(".molly-nav-group")) closeDropdowns();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeDropdowns();
    });
  }

  const refreshAccountProfile = async () => {
    try {
      const response = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" });
      const data = await response.json();
      if (!data.authenticated || !data.user) return;
      const avatarUrl = data.user.avatarUrl || "https://cdn.discordapp.com/embed/avatars/0.png";
      const displayName = data.user.globalName || data.user.username || "My account";
      if (dashboardAccount) {
        const dashboardAvatar = document.getElementById("avatar");
        const dashboardName = document.getElementById("username");
        if (dashboardAvatar) dashboardAvatar.src = avatarUrl;
        if (dashboardName) dashboardName.textContent = displayName;
      } else {
        const navAvatar = document.getElementById("molly-profile-avatar");
        const navName = document.getElementById("molly-profile-name");
        if (navAvatar) navAvatar.src = avatarUrl;
        if (navName) navName.textContent = displayName;
        const login = document.getElementById("molly-profile-login");
        const logout = document.getElementById("molly-profile-logout");
        if (login) login.hidden = true;
        if (logout) {
          logout.hidden = false;
          if (!logout.dataset.bound) {
            logout.dataset.bound = "true";
            logout.addEventListener("click", async () => {
              logout.disabled = true;
              try {
                const result = await fetch("/api/auth/logout", {
                  method: "POST", credentials: "same-origin",
                  headers: { "Content-Type": "application/json", "x-csrf-token": data.csrfToken || "" },
                  body: "{}"
                });
                if (!result.ok) throw new Error("Could not sign out.");
                location.reload();
              } catch (error) {
                logout.disabled = false;
                logout.textContent = error.message || "Sign-out error";
              }
            });
          }
        }
      }
    } catch {}
  };
  refreshAccountProfile();
  setInterval(() => {
    if (document.visibilityState === "visible") refreshAccountProfile();
  }, 60_000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshAccountProfile();
  });

  // Preserve the language declared by each page; use Spanish only as a fallback.
  if (!document.documentElement.lang) document.documentElement.lang = "es";
})();