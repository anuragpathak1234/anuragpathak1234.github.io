"use strict";
(() => {
  const q = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const box = el("window");
  const pane = el("pane");
  const pop = el("popover");
  const search = el("search");
  const find = el("find");
  const input = el("command");
  const pages = {
    home: ["Home","home","desktop files portfolio"],
    projects: ["Projects","folder","portfolio demos work"],
    digitlens: ["DigitLens","grid","handwriting python model machine learning"],
    campusroute: ["CampusRoute","folder","campus route map c++ algorithms"],
    about: ["About Me","about","skills education student"],
    practice: ["Practice","code","java c++ dsa algorithms coding"],
    resume: ["Résumé","resume","resume cv pdf download java backend spring boot postgresql studyvault study cache replay lab slot finder rest api"],
    contact: ["Contact","mail","links linkedin github"],
    terminal: ["Terminal","terminal","shell commands"],
    help: ["Help","about","instructions shortcuts"]
  };
  const paths = {
    work:"projects", top:"home", "resume.pdf":"resume", "résumé.pdf":"resume",
    "résumé":"resume", "about me":"about", "about.txt":"about", skills:"about"
  };
  const names = Object.keys(pages);
  const subprojects = ["digitlens","campusroute"];
  const tools = { grid:"Icon view", list:"List view", maximize:"Maximize window",
    minimize:"Minimize window", close:"Close window", search:"Search portfolio" };
  const menus = {
    file:["projects","resume","search","close"],
    view:["grid","list","theme","cursor","maximize","minimize"],
    go:["home","about","projects","practice","contact","terminal"],
    help:["help","contact"]
  };
  function icon(id) {
    return '<svg class="ico" aria-hidden="true"><use href="./art/icons.svg#'+id+'"/></svg>';
  }
  const has = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  function resolve(name) {
    const cleaned = name.trim().toLowerCase().replace(/\/$/,"");
    return has(paths,cleaned) ? paths[cleaned] : has(pages,cleaned) ? cleaned : null;
  }
  function currentHash() {
    try { return resolve(decodeURIComponent(location.hash.slice(1))) || "home"; }
    catch { return "home"; }
  }
  let here = "home", index = 0, trail = ["home"], minimized = false;
  let activeMenu = null;
  const entries = [];
  let commandIndex = 0;
  function maximize(enabled) {
    box.classList.toggle("maximized", enabled);
    const control = q('[data-action="maximize"]');
    tools.maximize = enabled ? "Restore window size" : "Maximize window";
    control.title = tools.maximize;
    control.setAttribute("aria-label", tools.maximize);
  }
  function theme(dark) {
    document.documentElement.classList.toggle("night", dark);
    tools.theme = dark ? "Switch to light mode" : "Switch to dark mode";
    const btn = q('.utilities [data-action="theme"]');
    btn.innerHTML = icon(dark ? "sun" : "moon");
    btn.setAttribute("aria-label",tools.theme);
    btn.title = tools.theme;
    try { localStorage.setItem("ap-theme", dark ? "dark" : "light"); } catch {}
  }
  function layout(list) {
    all(".file-grid").forEach(g => g.classList.toggle("as-list",list));
    for (const mode of ["grid","list"]) {
      q('.layout [data-action="'+mode+'"]').setAttribute("aria-pressed",String(list === (mode === "list")));
    }
  }
  function smartCursor(enabled) {
    document.documentElement.classList.toggle("smart", enabled);
    tools.cursor = enabled ? "Turn off smart cursor" : "Turn on smart cursor";
    try { localStorage.setItem("ap-cursor", enabled ? "on" : "off"); } catch {}
  }
  function updateUrl(page) {
    const suffix = page === "home" ? "" : "#" + page;
    if (location.hash !== suffix)
      history.replaceState(null,"",location.pathname + location.search + suffix);
  }
  function hideMenu() {
    if (activeMenu) activeMenu.setAttribute("aria-expanded","false");
    activeMenu = null;
    pop.hidden = true;
  }
  function toggleMenu(btn) {
    const wasOpen = activeMenu === btn;
    hideMenu();
    if (wasOpen) return;
    activeMenu = btn;
    btn.setAttribute("aria-expanded","true");
    pop.innerHTML = menus[btn.dataset.menu].map(key => {
      const open = has(pages,key);
      return '<button data-' + (open ? 'open' : 'action') + '="' + key + '">' +
        (open ? icon(pages[key][1]) + pages[key][0] : tools[key]) + '</button>';
    }).join("");
    pop.hidden = false;
    pop.style.left = Math.min(innerWidth - pop.offsetWidth - 8,btn.getBoundingClientRect().left)+"px";
  }
  function updateNav(page) {
    const project = subprojects.includes(page);
    const route = page === "home" ? ["home"] : project ? ["home","projects",page] : ["home",page];
    el("path").innerHTML = route.map(id => '<button data-open="' + id + '">' +
      icon(pages[id][1]) + pages[id][0] + '</button>').join(icon("right"));
    el("location").textContent = pages[page][0];
    el("hint").textContent = page === "home" ? "Click a folder to open" :
      page === "terminal" ? "Type help for commands" : "Anurag Pathak";
    q('.layout').hidden = !["home","projects"].includes(page);
    q('.toolbar [data-action="back"]').disabled = index === 0 && page === "home";
    q('.toolbar [data-action="forward"]').disabled = index >= trail.length - 1;
    all(".side-item, .dock-item").forEach(item => {
      if (item.dataset.open === (project ? "projects" : page)) item.setAttribute("aria-current","page");
      else item.removeAttribute("aria-current");
    });
  }
  function show(page, record=true) {
    if (!has(pages,page)) return;
    hideMenu();
    if (search.open) search.close();
    if (record && trail[index] !== page) {
      trail = trail.slice(0,index+1);
      trail.push(page);
      index++;
    }
    const changed = page !== here;
    here = page;
    minimized = false;
    box.inert = false;
    box.classList.remove("is-away","show-side");
    all("[data-page]").forEach(section => { section.hidden = section.dataset.page !== page; });
    updateNav(page);
    updateUrl(page);
    if (changed || page === "home") pane.scrollTop = 0;
    if (page === "terminal") {
      input.focus({preventScroll:true});
      if (here === "terminal") pane.scrollTop = pane.scrollHeight;
    } else if (document.activeElement.closest("[hidden]")) pane.focus({preventScroll:true});
  }
  function dismiss(close) {
    if (close) {
      maximize(false);
      trail = ["home"];
      index = 0;
      here = "home";
      updateUrl("home");
      box.style.left = box.style.top = "";
      all(".dock-item").forEach(item => item.removeAttribute("aria-current"));
    }
    minimized = !close;
    box.classList.add("is-away");
    box.inert = true;
    q('.dock-item[data-open="home"]').focus({preventScroll:true});
  }
  function back() {
    if (index > 0) show(trail[--index],false);
    else if (here !== "home") show("home");
  }
  function results() {
    const needle = find.value.toLowerCase().trim();
    const matches = names.filter(key => (key + " " + pages[key].join(" ")).toLowerCase().includes(needle));
    el("matches").innerHTML = matches.map(key => '<button data-open="'+key+'">'+
      icon(pages[key][1]) + pages[key][0] + '</button>').join("") || "<p>No files found.</p>";
  }
  find.addEventListener("input", results);
  search.addEventListener("click", e => { if (e.target === search) search.close(); });
  function searchFiles() {
    hideMenu();
    find.value = "";
    results();
    if (!search.open) search.showModal();
    find.focus();
  }
  const actions = {
    grid:()=>layout(false), list:()=>layout(true),
    minimize:()=>dismiss(false),close:()=>dismiss(true),
    maximize:()=>{
      if(box.inert) show(here,false);
      maximize(!box.classList.contains("maximized"));
    },
    back, forward:()=>{ if (index < trail.length-1) show(trail[++index],false); },
    sidebar:()=>box.classList.toggle("show-side"), search:searchFiles,
    theme:()=>theme(!document.documentElement.classList.contains("night")),
    cursor:()=>smartCursor(!document.documentElement.classList.contains("smart")),
    cancel:()=>search.close(),
    copy:async()=>{
      const link = "https://anuragpathak1234.github.io/";
      const text = el("copy-text");
      try { await navigator.clipboard.writeText(link); text.textContent="Copied portfolio link"; }
      catch { text.textContent=link; }
      setTimeout(()=>{ text.textContent="Copy portfolio link"; },3000);
    }
  };
  document.addEventListener("click", e => {
    const node = e.target.closest("button,a");
    if (!e.target.closest("#sidebar,[data-action=sidebar]")) box.classList.remove("show-side");
    if (node?.dataset.menu) return toggleMenu(node);
    hideMenu();
    const page = node?.dataset.open;
    if (page) {
      if (page==="home" && minimized && node.closest(".dock")) show(here,false);
      else show(page);
    } else if (node?.dataset.action) actions[node.dataset.action]();
    else if (here==="terminal" && e.target.closest(".console") && !window.getSelection().toString()) input.focus();
  });
  document.addEventListener("keydown",e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==="k") {
      e.preventDefault(); searchFiles();
    } else if (e.key === "Escape") {
      hideMenu();
      box.classList.remove("show-side");
    } else if (e.target === find && ["Enter","ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const first = q("#matches button");
      if (e.key==="Enter") first?.click(); else first?.focus();
    } else if (e.target.closest("#matches, #popover") && ["ArrowDown","ArrowUp"].includes(e.key)) {
      e.preventDefault();
      (e.key === "ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling)?.focus();
    } else if (e.target.dataset.menu && e.key==="ArrowDown") {
      if (!activeMenu) toggleMenu(e.target);
      q("#popover button")?.focus();
    }
  });

  // Keep the entire title bar inside the desktop when dragging.
  const area = el("desktop");
  let drag = null;
  function place(x,y) {
    const w = box.offsetWidth, h = box.offsetHeight;
    box.style.left = Math.max(w/2,Math.min(area.clientWidth-w/2,x)) + "px";
    box.style.top = Math.max(h/2,Math.min(area.clientHeight-h/2,y)) + "px";
  }
  all("[data-drag]").forEach(handle=>{
    handle.addEventListener("dblclick",e=>{if (!e.target.closest("button")) actions.maximize();});
    handle.addEventListener("pointerdown",e=>{
      if (!e.isPrimary || e.button !== 0 || box.classList.contains("maximized") || e.target.closest("button,a") || innerWidth<626) return;
      drag = {id:e.pointerId,x:e.clientX-box.offsetLeft,y:e.clientY-box.offsetTop};
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener("pointermove",e=>{
      if (drag && drag.id===e.pointerId) place(e.clientX-drag.x,e.clientY-drag.y);
    });
    handle.addEventListener("lostpointercapture",()=>{drag = null;});
  });
  window.addEventListener("resize",()=>{
    box.style.left=box.style.top="";
    hideMenu();
    tick();
  });
  window.addEventListener("hashchange",()=>show(currentHash()));

  // This command prompt only navigates portfolio pages. No code is executed.
  const output = el("output");
  function print(text) {
    output.textContent += text+"\n";
    if (output.textContent.length > 14000) output.textContent = output.textContent.slice(-11000);
  }
  function run(text) {
    const cmd = text.toLowerCase().trim();
    const target = resolve(cmd.replace(/^(open|cd|cat)\s+/, ""));
    print("anurag ~ $ "+text);
    if (cmd==="clear") output.textContent="";
    else if (cmd==="help") print("ls • whoami • skills • pwd • date • clear • exit\nOpen a folder with open projects or cd practice.\nTry open digitlens or open campusroute.");
    else if (cmd==="ls" || cmd==="dir") print("projects/  practice/  about.txt  resume.pdf  contact/");
    else if (cmd==="whoami") print("Anurag Pathak • B.Tech CSE at Lovely Professional University\nLearning Java backend development and looking for a backend internship.");
    else if (cmd==="skills") print("Java · SQL · Python · C++ · Git\nLearning Spring Boot, REST APIs, Spring Data JPA and PostgreSQL.");
    else if (cmd==="pwd") print("/home/anurag");
    else if (cmd==="date") print(new Date().toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST");
    else if (cmd==="cd .." || cmd==="cd" || cmd==="exit") show("home");
    else if (target) show(target);
    else if (cmd) print("Unknown command. Type help to see available commands.");
    if (here === "terminal") pane.scrollTop = pane.scrollHeight;
  }
  el("command-form").addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value.trim();
    input.value="";
    if (text) entries.push(text);
    commandIndex = entries.length;
    run(text);
  });
  input.addEventListener("keydown", e=>{
    if (!["ArrowUp","ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    commandIndex = Math.max(0,Math.min(entries.length,commandIndex + (e.key==="ArrowUp"?-1:1)));
    input.value=entries[commandIndex] || "";
  });
  function tick() {
    const time = new Date();
    const zone = {timeZone:"Asia/Kolkata"};
    const clock = time.toLocaleTimeString("en-US",{...zone,hour:"numeric",minute:"2-digit"});
    const date = time.toLocaleDateString("en-GB",{...zone,weekday:"short",day:"numeric",month:"short"});
    el("clock").textContent = (innerWidth>690 ? date+"  " : "")+clock+" IST";
    el("clock").dateTime = time.toISOString();
  }
  print("Anurag’s portfolio terminal\nType help to see commands or ls to list folders.\n");
  el("tile-digit").innerHTML=raster(examples.stages[0].pixels);
  const quad=examples.routes["000"];
  el("tile-route").innerHTML=routeDiagram(quad.rows,quad.paths[1].moves);
  tick();
  setInterval(tick,15000);
  let dark=false;
  try { dark=localStorage.getItem("ap-theme")==="dark"; } catch {}
  theme(dark);
  let cursor = true;
  try { cursor=localStorage.getItem("ap-cursor")!=="off"; } catch {}
  smartCursor(cursor);
  layout(false);
  const initial=currentHash();
  if (subprojects.includes(initial)) show("projects");
  show(initial);
})();
