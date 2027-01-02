(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const categories = [
    ["server","⚙","Servidor y perfil","category-server"],
    ["community","◈","Comunidad","category-community"],
    ["security","⬡","Seguridad","category-security"],
    ["support","▤","Tickets y soporte","category-support"],
    ["tools","✦","Herramientas","category-tools"],
    ["entertainment","◇","Entretenimiento","category-entertainment"]
  ];
  const sections = [
    ["server-overview","Inicio","⌂","General"],
    ["profile","Perfil del servidor","♙","Servidor"],
    ["bot-profile","Perfil de Bixie","✧","Servidor"],
    ["community","Comunidad","◈","Comunidad"],
    ["event-editor","Bienvenidas y eventos","☼","Comunidad"],
    ["forms","Formularios","▤","Comunidad"],
    ["alliances","Alianzas","⌘","Comunidad"],
    ["moderation","Moderación","⬡","Seguridad"],
    ["verification","Verificación CAPTCHA","◇","Seguridad"],
    ["honeypot","Honeypot","⌑","Seguridad"],
    ["tickets","Tickets","▤","Soporte"],
    ["self-roles","Roles","♙","Administración"],
    ["level-roles","Roles por nivel","✦","Administración"],
    ["activity-roles","Roles por actividad","↗","Administración"],
    ["embeds","Embeds","▣","Herramientas"],
    ["autoreactions","Autorreacciones","⟳","Herramientas"],
    ["server-content","Canales y contenido","▦","Herramientas"]
  ];
  let shell = null;
  let navButtons = [];
  let pollTimer = null;

  function makeButton(id, glyph, label, group) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.target = id;
    button.innerHTML = '<span class="nav-glyph" aria-hidden="true"></span><span></span>';
    $(".nav-glyph", button).textContent = glyph;
    $("span:last-child", button).textContent = label;
    button.addEventListener("click", () => navigate(id));
    return {button, group};
  }

  function navigate(id) {
    const app = $("#app");
    if (id === "server-picker") {
      const back = $('[data-back="server-picker"]');
      if (back) back.click();
      else {
        const picker = $("#server-picker");
        const config = $("#configuration-layout");
        if (picker) picker.classList.remove("hidden");
        if (config) config.classList.add("hidden");
      }
      closeMobile();
      updateActive();
      return;
    }
    if (id.startsWith("category-") && id !== "category-roles") {
      const category = id.replace("category-","");
      const card = $('#category-grid [data-category="' + CSS.escape(category) + '"]');
      if (card) card.click();
      closeMobile();
      updateActive();
      return;
    }
    if (typeof window.go === "function") window.go(id);
    else {
      const panel = document.getElementById(id);
      if (panel) {
        document.querySelectorAll("#configuration-layout .content > section").forEach(node => node.classList.toggle("hidden", node !== panel));
      }
    }
    closeMobile();
    updateActive();
  }

  function sectionGroup(group) {
    const label = document.createElement("div");
    label.className = "dashboard-nav-label";
    label.textContent = group;
    $(".dashboard-nav", shell).append(label);
  }

  function addNavGroup(group, rows) {
    sectionGroup(group);
    rows.forEach(([id,glyph,label]) => {
      const entry = makeButton(id,glyph,label,group);
      $(".dashboard-nav",shell).append(entry.button);
      navButtons.push(entry.button);
    });
  }

  function setupShell() {
    if (shell || !$("body") || !$("#app") || !$("#login")) return;
    const header = $("body > header");
    const main = $("body > main.wrap");
    if (!header || !main) return;
    shell = document.createElement("div");
    shell.className = "dashboard-app-shell";
    const sidebar = document.createElement("aside");
    sidebar.className = "dashboard-sidebar";
    sidebar.setAttribute("aria-label","Navegación del dashboard");
    sidebar.innerHTML = `
      <a class="dashboard-brand" href="/dashboard" aria-label="Bixie Dashboard">
        <img src="https://bixie.go.altare.global/favicon.png" alt="">
        <span><strong>Bixie</strong><small>Discord Dashboard</small></span>
      </a>
      <nav class="dashboard-nav" aria-label="Secciones del panel"></nav>
      <div class="dashboard-sidebar-bottom">
        <div class="dashboard-connection" id="dashboard-connection" data-state="checking"><span class="dashboard-connection-dot"></span><span>Comprobando conexión…</span></div>
        <a class="dashboard-hub-link" href="https://bixiehub.go.altare.global"><span>Abrir Bixie Hub</span><span aria-hidden="true">↗</span></a>
      </div>`;
    const content = document.createElement("div");
    content.className = "dashboard-shell-main";
    header.parentNode.insertBefore(shell,header);
    shell.append(sidebar,content);
    content.append(header,main);
    const backdrop = document.createElement("div");
    backdrop.className = "dashboard-sidebar-backdrop";
    backdrop.addEventListener("click",closeMobile);
    document.body.insertBefore(backdrop,shell);
    const top = $(".top",header);
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "dashboard-mobile-toggle";
    toggle.setAttribute("aria-label","Abrir navegación");
    toggle.setAttribute("aria-expanded","false");
    toggle.textContent = "☰";
    toggle.addEventListener("click",() => {
      document.body.classList.toggle("dashboard-sidebar-open");
      toggle.setAttribute("aria-expanded",String(document.body.classList.contains("dashboard-sidebar-open")));
    });
    top?.prepend(toggle);

    addNavGroup("General",[["server-picker","▦","Servidores"]]);
    addNavGroup("Servidor",[
      ["server-overview","⌂","Resumen"],
      ["category-server","⚙","Servidor y perfil"],
      ["profile","♙","Perfil del servidor"],
      ["bot-profile","✧","Perfil de Bixie"]
    ]);
    addNavGroup("Comunidad",[
      ["category-community","◈","Comunidad"],
      ["community","☼","Mensajes y bienvenida"],
      ["event-editor","▦","Eventos y anuncios"],
      ["forms","▤","Formularios"],
      ["alliances","⌘","Alianzas"]
    ]);
    addNavGroup("Seguridad",[
      ["category-security","⬡","Seguridad"],
      ["moderation","⚑","Moderación"],
      ["verification","◇","Verificación"],
      ["honeypot","⌑","Honeypot"]
    ]);
    addNavGroup("Funciones",[
      ["category-support","▤","Tickets y soporte"],
      ["tickets","▧","Tickets"],
      ["category-entertainment","✦","Entretenimiento"],
      ["entertainment","◇","Mensajes y museo"],
      ["autoreactions","⟳","Autorreacciones"],
      ["embeds","▣","Embeds"],
      ["bump","↗","Avisos de bump"]
    ]);
    addNavGroup("Administración",[
      ["category-tools","⚙","Herramientas"],
      ["category-roles","♙","Administración de roles"],
      ["self-roles","♙","Roles voluntarios"],
      ["level-roles","✧","Roles por nivel"],
      ["activity-roles","↗","Roles por actividad"],
      ["server-content","▦","Canales y contenido"]
    ]);

    const observer = new MutationObserver(() => {
      document.body.classList.toggle("dashboard-login-only",$("#app")?.classList.contains("hidden"));
      updateActive();
    });
    observer.observe($("#app"),{attributes:true,attributeFilter:["class"]});
    document.querySelectorAll("#configuration-layout .content > section").forEach(node => {
      observer.observe(node,{attributes:true,attributeFilter:["class"]});
    });
    document.querySelectorAll("#server-picker,#account").forEach(node => {
      observer.observe(node,{attributes:true,attributeFilter:["class"]});
    });
    document.querySelectorAll("#category-grid [data-category],.category-page [data-view]").forEach(button => {
      button.addEventListener("click",() => setTimeout(updateActive,0));
    });
    document.querySelectorAll("[data-back]").forEach(button => button.addEventListener("click",() => setTimeout(updateActive,0)));
    document.body.classList.toggle("dashboard-login-only",$("#app")?.classList.contains("hidden"));
    updateActive();
    refreshConnection();
    pollTimer = window.setInterval(refreshConnection,30000);
  }

  function closeMobile() {
    document.body.classList.remove("dashboard-sidebar-open");
    $(".dashboard-mobile-toggle")?.setAttribute("aria-expanded","false");
  }

  function currentView() {
    const serverPicker = $("#server-picker");
    if (serverPicker && !serverPicker.classList.contains("hidden")) return "server-picker";
    const shown = [...document.querySelectorAll("#configuration-layout .content > section")].find(node => !node.classList.contains("hidden"));
    return shown?.id || "server-overview";
  }

  function updateActive() {
    if (!shell) return;
    const view = currentView();
    const categoryMap = {
      "category-community":"category-community","community":"category-community","event-editor":"category-community","forms":"category-community","alliances":"category-community",
      "category-security":"category-security","moderation":"category-security","verification":"category-security","honeypot":"category-security",
      "category-support":"category-support","tickets":"category-support",
      "category-tools":"category-tools","embeds":"category-tools","autoreactions":"category-tools","server-content":"category-tools","bump":"category-tools",
      "category-entertainment":"category-entertainment","entertainment":"category-entertainment",
      "category-roles":"category-roles","self-roles":"category-roles","level-roles":"category-roles","activity-roles":"category-roles",
      "category-server":"category-server","server-overview":"server-overview","profile":"category-server","bot-profile":"category-server"
    };
    const active = categoryMap[view] || view;
    navButtons.forEach(button => {
      const selected = button.dataset.target === active ||
        (active === "server-picker" && button.dataset.target === "server-picker");
      button.disabled = view === "server-picker" && button.dataset.target !== "server-picker";
      button.toggleAttribute("aria-current",selected);
      if(selected)button.setAttribute("aria-current","page");
    });
    document.body.classList.toggle("dashboard-login-only",$("#app")?.classList.contains("hidden"));
  }

  async function refreshConnection() {
    const box=$("#dashboard-connection");
    if(!box)return;
    try{
      const response=await fetch("/api/auth/status",{credentials:"same-origin",cache:"no-store"});
      if(!response.ok)throw new Error("Estado no disponible");
      const status=await response.json();
      const issues=[];
      const warnings=[];
      if(!status.oauthConfigured)issues.push("OAuth pendiente");
      if(!status.sessionStorageAvailable)issues.push("Almacenamiento no disponible");
      else if(status.primaryStorageReady===false&&status.postgresSecondaryReady===true)warnings.push("Usando respaldo PostgreSQL");
      if(!status.discordGatewayReady)issues.push("Discord desconectado");
      box.dataset.state=issues.length?"bad":warnings.length?"warn":"ok";
      const messages=[...issues,...warnings];
      $("span:last-child",box).textContent=messages.length?messages.join(" · "):"Servicios conectados";
      box.title=messages.length?messages.join("\n"):"OAuth, almacenamiento y Gateway disponibles";
    }catch{
      box.dataset.state="bad";
      $("span:last-child",box).textContent="Sin conexión con Bixie";
    }
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setupShell,{once:true});
  else setupShell();
  window.addEventListener("pagehide",()=>{if(pollTimer)window.clearInterval(pollTimer);});
})();