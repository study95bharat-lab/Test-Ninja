(() => {
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyBANF-1dfLsTcMyHPsGxqzSguvpWEtJuWQ",
    authDomain: "test-ninja-8c60d.firebaseapp.com",
    databaseURL: "https://test-ninja-8c60d-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "test-ninja-8c60d",
    storageBucket: "test-ninja-8c60d.firebasestorage.app",
    appId: "1:220301686733:web:d83444881ba742a4103684"
  };

  const FALLBACK_SVG_DATA = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="28" fill="#172554"/><rect x="8" y="8" width="112" height="112" rx="22" fill="none" stroke="#facc15" stroke-width="5"/><text x="64" y="56" text-anchor="middle" fill="#facc15" font-family="sans-serif" font-weight="900" font-size="22">TEST</text><text x="64" y="84" text-anchor="middle" fill="#fff" font-family="sans-serif" font-weight="900" font-size="22">NINJA</text></svg>');
  const OFFICIAL_LOGO = "./test-ninja-logo.png";

  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[m]));
  const safeHex = (v, fb) => /^#[0-9a-fA-F]{6}$/.test(String(v || "").trim()) ? v.trim() : fb;
  const safeHttpUrl = u => /^https:\/\/[^\s<>"']+$/i.test(String(u || "").trim());
  const todayStr = () => new Date().toISOString().slice(0, 10);

  const K = { fb:"tn_fb_v2", theme:"tn_theme_v6", countdown:"tn_cd_v1", tests:"tn_tests_v4", results:"tn_results_v2", learn:"tn_learn_v4", notices:"tn_notices_v2", wallet:"tn_wallet_v2", batches:"tn_batches_v4", readNotices:"tn_read_notices_v2", unlocks:"tn_unlocks_v2", fs:"tn_fs_v1", lang:"tn_lang_v1", dashFolders:"tn_dfolders_v6", testFolders:"tn_tfolders_v6", learnFolders:"tn_lfolders_v1", students:"tn_students_v1", session:"tn_session_v1" };
  const loadLS = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || "null"); return v ?? fb; } catch { return fb; } };
  const saveLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

  let localStudents = loadLS(K.students, {}), activeStudent = loadLS(K.session, null);
  const currentTrack = () => activeStudent?.track === "Academic" ? "Academic" : "Competitive";
  const matchesTrack = t => !t || t === "Both" || t === currentTrack();

  function updateGreeting() {
    const now = new Date(), h = now.getHours();
    let label = "Good Night", emoji = "🌙";
    if (h >= 5 && h < 12) { label = "Good Morning"; emoji = "🌅"; }
    else if (h >= 12 && h < 17) { label = "Good Afternoon"; emoji = "☀️"; }
    else if (h >= 17 && h < 21) { label = "Good Evening"; emoji = "🌇"; }
    const time = now.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" }), who = activeStudent?.name || "Student";
    $("topGreeting").textContent = `${label}, ${who} ${emoji}`;
    $("heroGreetText").textContent = `${label}, ${who} ${emoji}`;
    $("liveClockPill").textContent = time;
  }
  updateGreeting(); setInterval(updateGreeting, 20000);

  const defaultCdTarget = () => { const d=new Date(Date.now()+3*86400000); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16); };
  let cdCfg = loadLS(K.countdown, { title:"🔥 Next Mega All-India Mock Test Starts In:", target:defaultCdTarget(), enabled:true });
  function updateCountdown() {
    $("countdownBar").classList.toggle("hidden", !cdCfg.enabled); if (!cdCfg.enabled) return;
    $("cdLabel").textContent = cdCfg.title || "⏳ Countdown:";
    const diff = new Date(cdCfg.target).getTime() - Date.now();
    if (isNaN(diff) || diff <= 0) { $("cdTimerBoxes").innerHTML = `<span class="cd-box">LIVE NOW 🎉</span>`; return; }
    const d=Math.floor(diff/86400000), h=Math.floor((diff%86400000)/3600000), m=Math.floor((diff%3600000)/60000), s=Math.floor((diff%60000)/1000);
    $("cdTimerBoxes").innerHTML = `<span class="cd-box">${String(d).padStart(2,"0")}d</span><span class="cd-box">${String(h).padStart(2,"0")}h</span><span class="cd-box">${String(m).padStart(2,"0")}m</span><span class="cd-box">${String(s).padStart(2,"0")}s</span>`;
  }
  updateCountdown(); setInterval(updateCountdown, 1000);

  const hideSplash = () => { $("appSplash")?.classList.add("is-hidden"); document.body.classList.remove("splash-active"); };
  $("skipSplashBtn").onclick = hideSplash; setTimeout(hideSplash, 1500);
  if (location.protocol.startsWith("http") && "serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  let deferredInstall = null;
  window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstall = e; $("installAppBtn").classList.remove("hidden"); });
  $("installAppBtn").onclick = async () => { if (!deferredInstall) return; deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null; $("installAppBtn").classList.add("hidden"); };
  window.addEventListener("appinstalled", () => $("installAppBtn").classList.add("hidden"));

  let fontPx = Math.min(22, Math.max(12, Number(loadLS(K.fs, 15)) || 15));
  const applyFontSize = px => { fontPx = Math.min(22, Math.max(12, px)); document.documentElement.style.setProperty("--fs", fontPx + "px"); saveLS(K.fs, fontPx); };
  document.addEventListener("click", e => { const b = e.target.closest(".fs-btn[data-fs]"); if (b) applyFontSize(fontPx + Number(b.dataset.fs)); });
  applyFontSize(fontPx);

  const defaultTheme = { appName:"TEST NINJA", tagline:"Learn • Practice • Succeed", logoText:"TN", logoUrl:OFFICIAL_LOGO, primary:"#172554", secondary:"#0b1536", accent:"#facc15", bg:"#f4f7fb", surface:"#ffffff", text:"#172033", headerStart:"#172554", headerEnd:"#0b1536", headerText:"#ffffff", footerBg:"#ffffff", footerText:"#475569" };
  let theme = loadLS(K.theme, { ...defaultTheme }), selectedLogoData = "", fbApp = null, auth = null, db = null, fbMod = null, currentUser = null, isAdmin = false;

  const isSafeImg = u => { const t=String(u||"").trim(); return /^(\.\/|\/)[^/\\]/.test(t)||/^https:\/\//i.test(t)||/^data:image\/(png|jpeg|webp|svg\+xml)/i.test(t); };
  function renderLogoInto(el, url, fbTxt, alt) {
    el.replaceChildren();
    const img = document.createElement("img");
    img.src = isSafeImg(url) ? url.trim() : FALLBACK_SVG_DATA;
    img.alt = alt; img.style.cssText = "width:100%;height:100%;object-fit:cover;border-radius:inherit";
    img.onerror = () => { if (img.src !== FALLBACK_SVG_DATA) img.src = FALLBACK_SVG_DATA; else el.textContent = fbTxt || "TN"; };
    el.appendChild(img);
  }
  function applyTheme(t) {
    theme = { appName:String(t.appName||defaultTheme.appName).slice(0,32), tagline:String(t.tagline||defaultTheme.tagline).slice(0,90), logoText:String(t.logoText||"TN").slice(0,8), logoUrl:isSafeImg(t.logoUrl)?t.logoUrl:OFFICIAL_LOGO, primary:safeHex(t.primary,defaultTheme.primary), secondary:safeHex(t.secondary,defaultTheme.secondary), accent:safeHex(t.accent,defaultTheme.accent), bg:safeHex(t.bg,defaultTheme.bg), surface:safeHex(t.surface,defaultTheme.surface), text:safeHex(t.text,defaultTheme.text), headerStart:safeHex(t.headerStart,defaultTheme.headerStart), headerEnd:safeHex(t.headerEnd,defaultTheme.headerEnd), headerText:safeHex(t.headerText,defaultTheme.headerText), footerBg:safeHex(t.footerBg,defaultTheme.footerBg), footerText:safeHex(t.footerText,defaultTheme.footerText) };
    const r = document.documentElement;
    [["--primary",theme.primary],["--secondary",theme.secondary],["--accent",theme.accent],["--bg",theme.bg],["--surface",theme.surface],["--text",theme.text],["--header-start",theme.headerStart],["--header-end",theme.headerEnd],["--header-text",theme.headerText],["--footer-bg",theme.footerBg],["--footer-text",theme.footerText]].forEach(([k,v])=>r.style.setProperty(k,v));
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme.headerStart);
    $("brandTitle").textContent = "Test Ninja by Subhash Gupta"; $("heroName").textContent = theme.appName; $("heroSubTag").textContent = theme.tagline;
    $("footerText").textContent = `Test Ninja by Subhash Gupta · ${theme.tagline}`;
    $("previewName").textContent = `${theme.appName} by Subhash Gupta`; $("previewTagline").textContent = theme.tagline;
    renderLogoInto($("brandMark"), theme.logoUrl, theme.logoText, theme.appName); renderLogoInto($("splashLogoBox"), theme.logoUrl, theme.logoText, theme.appName); renderLogoInto($("previewLogo"), theme.logoUrl, theme.logoText, "Preview");
  }
  const readForm = () => ({ appName:$("cfgName").value.trim(), tagline:$("cfgTagline").value.trim(), primary:$("cfgPrimary").value, secondary:$("cfgSecondary").value, accent:$("cfgAccent").value, bg:$("cfgBg").value, surface:$("cfgSurface").value, text:$("cfgText").value, headerStart:$("cfgHeaderStart").value, headerEnd:$("cfgHeaderEnd").value, headerText:$("cfgHeaderText").value, footerBg:$("cfgFooterBg").value, footerText:$("cfgFooterText").value, logoText:$("logoText").value.trim()||"TN", logoUrl:selectedLogoData||theme.logoUrl });
  const fillForm = t => { $("cfgName").value=t.appName; $("cfgTagline").value=t.tagline; $("cfgPrimary").value=t.primary; $("cfgSecondary").value=t.secondary; $("cfgAccent").value=t.accent; $("cfgBg").value=t.bg; $("cfgSurface").value=t.surface; $("cfgText").value=t.text; $("cfgHeaderStart").value=t.headerStart; $("cfgHeaderEnd").value=t.headerEnd; $("cfgHeaderText").value=t.headerText; $("cfgFooterBg").value=t.footerBg; $("cfgFooterText").value=t.footerText; $("logoText").value=t.logoText||"TN"; $("cdTitleInput").value=cdCfg.title||""; $("cdTargetInput").value=cdCfg.target||defaultCdTarget(); $("cdEnabledSelect").value=cdCfg.enabled?"1":"0"; };
  const message = (id, msg, kind="") => { const el=$(id); el.textContent=msg; el.className="notice"+(kind?" "+kind:""); el.classList.remove("hidden"); };

  const defaultDashFolders = [
    { id:"df1", icon:"🏆", title:"Competitive Mock Tests", desc:"SSC, RRB, Banking & State", target:"tests", track:"Competitive", color:"#2563eb" },
    { id:"df2", icon:"📚", title:"Competitive Notes", desc:"GK, Maths & Reasoning PDFs", target:"learning", track:"Competitive", color:"#7c3aed" },
    { id:"df3", icon:"👥", title:"Competitive Batches", desc:"Target Govt. Exam Groups", target:"batches", track:"Competitive", color:"#059669" },
    { id:"df4", icon:"🎓", title:"Academic Mock Tests", desc:"Class 9–12 & Board Practice", target:"tests", track:"Academic", color:"#0284c7" },
    { id:"df5", icon:"📘", title:"Academic Study Notes", desc:"NCERT & Chapter-wise PDFs", target:"learning", track:"Academic", color:"#9333ea" },
    { id:"df6", icon:"🏫", title:"Board Exam Batches", desc:"School & College Foundation", target:"batches", track:"Academic", color:"#0d9488" },
    { id:"df7", icon:"📊", title:"Results & Analytics", desc:"Scorecard & topic accuracy", target:"results", track:"Both", color:"#d97706" },
    { id:"df8", icon:"🪙", title:"Gold Coin Wallet", desc:"Daily rewards & unlocks", target:"wallet", track:"Both", color:"#ca8a04" }
  ];
  const defaultTestFolders = { Competitive:[{name:"SSC & RRB",color:"#2563eb"},{name:"Banking",color:"#7c3aed"},{name:"State & Police",color:"#059669"},{name:"Current Affairs",color:"#e11d48"}], Academic:[{name:"Class 10–12",color:"#0284c7"},{name:"Science & Maths",color:"#16a34a"},{name:"Board PYQ",color:"#d97706"}] };
  const starterTests = [
    { id:"t1", ts:1, title:"RRB & SSC General Awareness Set 1", track:"Competitive", category:"SSC & RRB", minutes:5, pos:2, neg:0.5, questions:[
      { topic:"Polity", q_en:"Which article describes 'Right to Equality'?", q_hi:"संविधान के किस अनुच्छेद में 'समानता का अधिकार' है?", opts_en:["Articles 14–18","Articles 19–22","Articles 25–28","Article 32"], opts_hi:["अनुच्छेद 14–18","अनुच्छेद 19–22","अनुच्छेद 25–28","अनुच्छेद 32"], ans:0 },
      { topic:"Maths", q_en:"Selling for ₹600 gives 20% profit. Cost Price?", q_hi:"₹600 में बेचने पर 20% लाभ हो, तो क्रय मूल्य?", opts_en:["₹480","₹500","₹520","₹450"], opts_hi:["₹480","₹500","₹520","₹450"], ans:1 }
    ]},
    { id:"t2", ts:2, title:"Class 10–12 Science & Maths Booster", track:"Academic", category:"Class 10–12", minutes:5, pos:2, neg:0, questions:[
      { topic:"Physics", q_en:"SI unit of Electric Current?", q_hi:"विद्युत धारा का SI मात्रक?", opts_en:["Volt","Ampere","Ohm","Watt"], opts_hi:["वोल्ट","एम्पियर","ओम","वाट"], ans:1 },
      { topic:"Chemistry", q_en:"pH value of pure water?", q_hi:"शुद्ध जल का pH मान?", opts_en:["5","7","9","14"], opts_hi:["5","7","9","14"], ans:1 }
    ]}
  ];
  const starterLearn = [
    { id:"l1", title:"Indian Constitution Quick Notes", track:"Competitive", type:"PDF", url:"https://legislative.gov.in/constitution-of-india/", coins:0 },
    { id:"l2", title:"NCERT Official Textbooks & Notes", track:"Academic", type:"PDF", url:"https://ncert.nic.in/textbook.php", coins:0 }
  ];
  const starterBatches = [
    { id:"b1", name:"SSC & RRB Foundation 2026", desc:"Bilingual Competitive Mock Tests + PDF Notes", track:"Competitive", joined:false },
    { id:"b2", name:"Board Exam Achievers Batch", desc:"Class 10 & 12 Practice", track:"Academic", joined:false }
  ];
  const starterNotices = [{ id:"n1", ts:1, title:"Welcome to Test Ninja!", body:"Learn • Practice • Succeed — अपना सही Track चुनें।", track:"Both", date:"Today" }];

  let dashFolders = loadLS(K.dashFolders, defaultDashFolders), testFolders = loadLS(K.testFolders, defaultTestFolders), learnFolders = loadLS(K.learnFolders, ["PDF","Video"]);
  let testsData = loadLS(K.tests, starterTests), learnData = loadLS(K.learn, starterLearn), batchesData = loadLS(K.batches, starterBatches), noticesData = loadLS(K.notices, starterNotices);
  let readNoticeIds = loadLS(K.readNotices, []), resultsHistory = loadLS(K.results, []);
  let walletData = loadLS(K.wallet, { coins:0, lastClaimDate:"", todayEarned:0, todayDate:"", ledger:[] });
  let unlockedLearn = loadLS(K.unlocks, []), testFilter = "All", learnFilter = "All", testLang = loadLS(K.lang, "both");
  $("cbtLang").value = testLang;

  let knownNoticeIds = new Set(noticesData.map(n => n.id)), notifsSyncedOnce = false, activeToastNotice = null, toastTimer = null;
  function playAlertBeep() {
    try { const ctx = new (window.AudioContext || window.webkitAudioContext)(), osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type="sine"; osc.frequency.setValueAtTime(880, ctx.currentTime); osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime+0.14); gain.gain.setValueAtTime(0.12, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+0.35); osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime+0.35); } catch {}
  }
  function triggerInstantAlert(notice) {
    if (!notice || !matchesTrack(notice.track || "Both")) return;
    activeToastNotice = notice; $("toastTitle").textContent = notice.title || "🔔 New Update!"; $("toastBody").textContent = notice.body || "";
    $("toastActionBtn").classList.toggle("hidden", !notice.testId); $("liveAlertToast").classList.remove("hidden"); playAlertBeep();
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $("liveAlertToast").classList.add("hidden"), 12000);
    if ("Notification" in window && Notification.permission === "granted") { try { new Notification(notice.title, { body: notice.body, icon: FALLBACK_SVG_DATA }); } catch {} }
  }
  $("toastCloseBtn").onclick = () => $("liveAlertToast").classList.add("hidden");
  $("toastViewNoticesBtn").onclick = () => { $("liveAlertToast").classList.add("hidden"); showView("notifications"); };
  $("toastActionBtn").onclick = () => {
    const tid = activeToastNotice?.testId;
    if (activeToastNotice && !readNoticeIds.includes(activeToastNotice.id)) { readNoticeIds.push(activeToastNotice.id); saveLS(K.readNotices, readNoticeIds); renderNotifications(); }
    $("liveAlertToast").classList.add("hidden"); if (tid) { showView("tests"); startCBT(tid); }
  };
  function updateAlertBtnUI() {
    if (!("Notification" in window)) { $("enableAlertsBtn").classList.add("hidden"); return; }
    if (Notification.permission === "granted") { $("enableAlertsBtn").textContent = "🔔 Device Alerts On ✓"; $("enableAlertsBtn").disabled = true; }
  }
  $("enableAlertsBtn").onclick = async () => {
    if (!("Notification" in window)) return;
    const perm = await Notification.requestPermission(); updateAlertBtnUI();
    if (perm === "granted") triggerInstantAlert({ id:"demo_"+Date.now(), title:"🔔 Alerts Activated!", body:"अब नया Test अपलोड होते ही Notification मिलेगा।", track:"Both" });
  };
  updateAlertBtnUI();

  async function syncFoldersToCloud() { if (db && isAdmin && fbMod) { try { await fbMod.set(fbMod.ref(db, "folders"), { dashFolders, testFolders, learnFolders }); } catch {} } }
  async function syncBatchesToCloud() { if (db && isAdmin && fbMod) { try { await fbMod.set(fbMod.ref(db, "batches"), batchesData); } catch {} } }
  async function syncWalletToCloud() { if (db && currentUser && fbMod) { try { await fbMod.set(fbMod.ref(db, `wallets/${currentUser.uid}`), walletData); } catch {} } }

  function renderAllTrackViews() {
    const tr = currentTrack(), icon = tr === "Academic" ? "🎓" : "🏆";
    $("activeTrackBadge").textContent = `${icon} ${tr}`; $("heroTrackPill").textContent = `${icon} ${tr}`;
    $("homeFolderTrackLabel").textContent = tr; $("testsTrackTitle").textContent = tr; $("learnTrackTitle").textContent = tr; $("batchTrackTitle").textContent = tr;
    $("trackTestsHint").textContent = `${tr} Tests Ready`;
    $("guestRegisterBanner").classList.toggle("hidden", Boolean(activeStudent));
    $("accountBtn").classList.toggle("hidden", Boolean(activeStudent));
    $("logoutBtn").classList.toggle("hidden", !activeStudent);
    testFilter = "All"; learnFilter = "All";
    updateGreeting(); renderDashboardFolders(); renderTestFolderTiles(); renderTestsCatalog(); renderLearnTabs(); renderLearning(); renderBatches(); renderNotifications(); updateDashboardStats();
  }

  function showView(name) {
    document.querySelectorAll("main > section").forEach(s => s.classList.add("hidden"));
    $("view-" + name)?.classList.remove("hidden");
    document.querySelectorAll("#nav button").forEach(b => b.classList.toggle("active", b.dataset.view === name));
    window.scrollTo({ top:0, behavior:"smooth" });
  }
  $("nav").onclick = e => { const b = e.target.closest("button[data-view]"); if (b) showView(b.dataset.view); };
  $("topNoticeBtn").onclick = () => showView("notifications");
  $("heroStartTestBtn").onclick = () => showView("tests");
  $("quickCustomizeFoldersBtn").onclick = () => { if (!db && !isAdmin) { isAdmin = true; updateAuthUI(); } showView("admin"); switchAdminTab("folders"); };

  let editingDashId = null;
  function renderDashboardFolders() {
    const visible = dashFolders.filter(f => matchesTrack(f.track || "Both"));
    $("moduleCards").innerHTML = visible.length
      ? visible.map(f => { const c = safeHex(f.color,"#2563eb"); return `<div class="card clickable folder-card" style="border-top-color:${c}" data-goto="${esc(f.target)}" role="button" tabindex="0"><div class="folder-ico-badge" style="background:${c}">${esc(f.icon)}</div><h3>${esc(f.title)}</h3><div class="muted">${esc(f.desc)}</div></div>`; }).join("")
      : `<div class="panel"><p class="muted">इस Track के लिए कोई folder नहीं है।</p></div>`;
  }
  $("moduleCards").onclick = e => { const c = e.target.closest("[data-goto]"); if (c) showView(c.dataset.goto); };
  function renderDashFolderManager() {
    $("dfList").innerHTML = dashFolders.map(f => `<div class="manage-row" style="border-left:5px solid ${safeHex(f.color,"#2563eb")}"><div><strong>${esc(f.icon)} ${esc(f.title)}</strong> <span class="pill gold">${esc(f.track||"Both")}</span> <span class="pill">${esc(f.target)}</span><div class="muted">${esc(f.desc)}</div></div><div class="manage-actions"><button type="button" class="ghost sm-btn df-edit" data-id="${esc(f.id)}">✏️</button><button type="button" class="danger-btn sm-btn df-del" data-id="${esc(f.id)}">🗑️</button></div></div>`).join("") || `<p class="muted">No folders.</p>`;
  }
  $("dfSaveBtn").onclick = () => {
    const icon=$("dfIcon").value.trim()||"📁", title=$("dfTitle").value.trim(), desc=$("dfDesc").value.trim(), color=safeHex($("dfColor").value,"#2563eb"), track=$("dfTrack").value, target=$("dfTarget").value;
    if (!title) return message("dfMsg", "Folder Name लिखें।", "danger");
    if (editingDashId) { dashFolders=dashFolders.map(f=>f.id===editingDashId?{...f,icon,title,desc,color,track,target}:f); editingDashId=null; $("dfSaveBtn").textContent="+ Add Dashboard Folder"; $("dfCancelBtn").classList.add("hidden"); message("dfMsg","Folder अपडेट हो गया!","ok"); }
    else { dashFolders.push({id:"df_"+Date.now(),icon,title,desc,color,track,target}); message("dfMsg","नया Folder जुड़ गया!","ok"); }
    saveLS(K.dashFolders, dashFolders); syncFoldersToCloud(); $("dfIcon").value=""; $("dfTitle").value=""; $("dfDesc").value=""; renderDashboardFolders(); renderDashFolderManager();
  };
  $("dfCancelBtn").onclick = () => { editingDashId=null; $("dfIcon").value=""; $("dfTitle").value=""; $("dfDesc").value=""; $("dfSaveBtn").textContent="+ Add Dashboard Folder"; $("dfCancelBtn").classList.add("hidden"); };
  $("dfList").onclick = e => {
    const ed=e.target.closest(".df-edit"), dl=e.target.closest(".df-del");
    if (ed) { const f=dashFolders.find(x=>x.id===ed.dataset.id); if(!f)return; editingDashId=f.id; $("dfIcon").value=f.icon; $("dfTitle").value=f.title; $("dfDesc").value=f.desc; $("dfColor").value=safeHex(f.color,"#2563eb"); $("dfTrack").value=f.track||"Both"; $("dfTarget").value=f.target; $("dfSaveBtn").textContent="💾 Save"; $("dfCancelBtn").classList.remove("hidden"); }
    else if (dl) { dashFolders=dashFolders.filter(x=>x.id!==dl.dataset.id); saveLS(K.dashFolders,dashFolders); syncFoldersToCloud(); renderDashboardFolders(); renderDashFolderManager(); }
  };
  $("resetDashFoldersBtn").onclick = () => { dashFolders=[...defaultDashFolders]; saveLS(K.dashFolders,dashFolders); syncFoldersToCloud(); renderDashboardFolders(); renderDashFolderManager(); message("dfMsg","Default folders वापस आ गए।","ok"); };

  function syncTestCatOptions() { const tr=$("newTestTrack").value; $("newTestCat").innerHTML=(testFolders[tr]||[{name:"General"}]).map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join(""); }
  $("newTestTrack").onchange = syncTestCatOptions;
  function renderCategoryManagers() {
    syncTestCatOptions(); $("resType").innerHTML = learnFolders.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
    const renderTF = (elId, arr, tr) => { $(elId).innerHTML = arr.map((f,i) => `<div class="manage-row" style="border-left:5px solid ${safeHex(f.color,"#2563eb")}"><strong>📁 ${esc(f.name)}</strong><div class="manage-actions"><input type="color" class="color-chip tf-color" value="${safeHex(f.color,"#2563eb")}" data-tr="${tr}" data-idx="${i}"><button type="button" class="ghost sm-btn tf-ren" data-tr="${tr}" data-idx="${i}">✏️</button><button type="button" class="danger-btn sm-btn tf-del" data-tr="${tr}" data-idx="${i}">🗑️</button></div></div>`).join("") || `<p class="muted">No folders.</p>`; };
    renderTF("tfCompList", testFolders.Competitive||[], "Competitive"); renderTF("tfAcadList", testFolders.Academic||[], "Academic");
    $("lfList").innerHTML = learnFolders.map((name,i) => `<div class="manage-row"><strong>📁 ${esc(name)}</strong><div class="manage-actions"><button type="button" class="ghost sm-btn lf-ren" data-idx="${i}">✏️</button><button type="button" class="danger-btn sm-btn lf-del" data-idx="${i}">🗑️</button></div></div>`).join("");
  }
  const addTestFolder = tr => { const inp=tr==="Competitive"?$("tfCompName"):$("tfAcadName"), col=tr==="Competitive"?$("tfCompColor").value:$("tfAcadColor").value, v=inp.value.trim(); if(!v) return; testFolders[tr]=testFolders[tr]||[]; if(!testFolders[tr].some(x=>x.name===v)) testFolders[tr].push({name:v,color:safeHex(col,"#2563eb")}); saveLS(K.testFolders,testFolders); syncFoldersToCloud(); inp.value=""; renderCategoryManagers(); renderTestFolderTiles(); };
  $("tfCompAddBtn").onclick = () => addTestFolder("Competitive"); $("tfAcadAddBtn").onclick = () => addTestFolder("Academic");
  document.addEventListener("change", e => { const c=e.target.closest(".tf-color"); if(!c)return; testFolders[c.dataset.tr][Number(c.dataset.idx)].color=safeHex(c.value,"#2563eb"); saveLS(K.testFolders,testFolders); syncFoldersToCloud(); renderCategoryManagers(); renderTestFolderTiles(); });
  document.addEventListener("click", e => {
    const r=e.target.closest(".tf-ren"), d=e.target.closest(".tf-del");
    if(r){ const tr=r.dataset.tr, i=Number(r.dataset.idx), old=testFolders[tr][i].name, nw=prompt("Rename Test Folder:",old)?.trim(); if(nw&&nw!==old){ testFolders[tr][i].name=nw; testsData=testsData.map(t=>(t.track===tr&&t.category===old)?{...t,category:nw}:t); saveLS(K.testFolders,testFolders); saveLS(K.tests,testsData); syncFoldersToCloud(); renderCategoryManagers(); renderTestFolderTiles(); renderTestsCatalog(); } }
    else if(d){ const tr=d.dataset.tr; if((testFolders[tr]||[]).length<=1) return alert("कम से कम 1 folder रहना चाहिए।"); testFolders[tr].splice(Number(d.dataset.idx),1); saveLS(K.testFolders,testFolders); syncFoldersToCloud(); renderCategoryManagers(); renderTestFolderTiles(); }
  });
  $("lfAddBtn").onclick = () => { const v=$("lfName").value.trim(); if(!v||learnFolders.includes(v))return; learnFolders.push(v); saveLS(K.learnFolders,learnFolders); syncFoldersToCloud(); $("lfName").value=""; renderCategoryManagers(); renderLearnTabs(); };
  $("lfList").onclick = e => {
    const r=e.target.closest(".lf-ren"), d=e.target.closest(".lf-del");
    if(r){ const i=Number(r.dataset.idx), old=learnFolders[i], nw=prompt("Rename Folder:",old)?.trim(); if(nw&&nw!==old){ learnFolders[i]=nw; learnData=learnData.map(l=>l.type===old?{...l,type:nw}:l); saveLS(K.learnFolders,learnFolders); saveLS(K.learn,learnData); syncFoldersToCloud(); renderCategoryManagers(); renderLearnTabs(); renderLearning(); } }
    else if(d){ if(learnFolders.length<=1)return; learnFolders.splice(Number(d.dataset.idx),1); saveLS(K.learnFolders,learnFolders); syncFoldersToCloud(); renderCategoryManagers(); renderLearnTabs(); }
  };

  function refreshToday(){const t=todayStr();if(walletData.todayDate!==t){walletData.todayDate=t;walletData.todayEarned=0;}}
  function creditCoins(amt, reason){ refreshToday(); const g=Math.min(amt,Math.max(0,50-(walletData.todayEarned||0))); if(g<=0)return 0; walletData.coins=(walletData.coins||0)+g; walletData.todayEarned=(walletData.todayEarned||0)+g; walletData.ledger=[{amt:g,type:"credit",reason,time:new Date().toLocaleString()},...(walletData.ledger||[])].slice(0,30); saveLS(K.wallet,walletData); syncWalletToCloud(); renderWallet(); updateDashboardStats(); return g; }
  function spendCoins(amt, reason){ if((walletData.coins||0)<amt)return false; walletData.coins-=amt; walletData.ledger=[{amt,type:"debit",reason,time:new Date().toLocaleString()},...(walletData.ledger||[])].slice(0,30); saveLS(K.wallet,walletData); syncWalletToCloud(); renderWallet(); updateDashboardStats(); return true; }
  function renderWallet(){ refreshToday(); $("coinStat").textContent=walletData.coins||0; $("walletStat").textContent=`${walletData.coins||0} Coins`; $("coinModeHint").textContent=`Today ${walletData.todayEarned||0}/50`; const claimed=walletData.lastClaimDate===todayStr(); $("dailyClaimBtn").disabled=claimed; $("dailyClaimBtn").textContent=claimed?"Claimed Today ✓":"Claim Daily +5 Coins"; $("walletLedger").innerHTML=(walletData.ledger||[]).length?walletData.ledger.map(x=>`<div class="list-row" style="display:flex;justify-content:space-between;align-items:center"><div><strong>${esc(x.reason)}</strong><div class="muted">${esc(x.time)}</div></div><span class="pill ${x.type==="debit"?"":"gold"}">${x.type==="debit"?"-":"+"}${x.amt} 🪙</span></div>`).join(""):`<p class="muted">No activity yet.</p>`; }
  $("dailyClaimBtn").onclick=()=>{if(walletData.lastClaimDate===todayStr())return;if(creditCoins(5,"Daily Check-in Bonus")>0){walletData.lastClaimDate=todayStr();saveLS(K.wallet,walletData);syncWalletToCloud();renderWallet();}else alert("आज की 50 Coins लिमिट पूरी हो चुकी है।");};
  function updateDashboardStats(){$("coinStat").textContent=walletData.coins||0;$("testsCompletedStat").textContent=resultsHistory.length;$("avgAccuracyStat").textContent=resultsHistory.length?Math.round(resultsHistory.reduce((s,r)=>s+(r.accuracy||0),0)/resultsHistory.length)+"%":"--";}

  let activeTest=null, cbtIndex=0, cbtAnswers=[], cbtMarked=[], cbtVisited=[], cbtTimerId=null, cbtSecondsLeft=0, cbtTotalSeconds=0;
  function renderTestFolderTiles(){
    const tr=currentTrack(), folders=testFolders[tr]||[], trackTests=testsData.filter(t=>(t.track||"Competitive")===tr);
    const allTile=`<button type="button" class="tf-tile ${testFilter==="All"?"active":""}" data-cat="All" style="background:#1e293b"><span>📂 All Folders</span><strong>All ${esc(tr)}</strong><small>${trackTests.length} Tests</small></button>`;
    const folderTiles=folders.map(f=>{const c=safeHex(f.color,"#2563eb"),cnt=trackTests.filter(t=>t.category===f.name).length;return `<button type="button" class="tf-tile ${testFilter===f.name?"active":""}" data-cat="${esc(f.name)}" style="background:${c}"><span>📁 Folder</span><strong>${esc(f.name)}</strong><small>${cnt} Test${cnt===1?"":"s"}</small></button>`;}).join("");
    $("testFolderTiles").innerHTML=allTile+folderTiles;
  }
  function renderTestsCatalog(){
    const trackTests=testsData.filter(t=>(t.track||"Competitive")===currentTrack()).sort((a,b)=>(b.ts||0)-(a.ts||0));
    const list=trackTests.filter(t=>testFilter==="All"||t.category===testFilter);
    $("testCountPill").textContent=`${trackTests.length} Tests`;
    $("testCatalog").innerHTML=list.length?list.map(t=>{const fObj=(testFolders[currentTrack()]||[]).find(f=>f.name===t.category), col=safeHex(fObj?.color,"#2563eb"); return `<div class="card folder-card" style="border-top-color:${col}"><span class="pill" style="background:${col};color:#fff">${esc(t.category)}</span><h3>${esc(t.title)}</h3><div class="muted">${t.questions.length} Qs · ${t.minutes} Mins · +${t.pos??2}/-${t.neg??0}</div><button type="button" class="primary start-test-btn" data-tid="${esc(t.id)}" style="margin-top:12px;width:100%;background:${col}">Start Test →</button></div>`;}).join(""):`<div class="panel"><p class="muted">इस folder में अभी कोई टेस्ट नहीं है।</p></div>`;
  }
  $("testFolderTiles").onclick=e=>{const b=e.target.closest(".tf-tile[data-cat]");if(!b)return;testFilter=b.dataset.cat;renderTestFolderTiles();renderTestsCatalog();};
  $("testCatalog").onclick=e=>{const b=e.target.closest(".start-test-btn[data-tid]");if(b)startCBT(b.dataset.tid);};

  function startCBT(tid){
    const t=testsData.find(x=>x.id===tid);if(!t?.questions?.length)return;
    activeTest=t;const n=t.questions.length;cbtIndex=0;cbtAnswers=Array(n).fill(null);cbtMarked=Array(n).fill(false);cbtVisited=Array(n).fill(false);cbtVisited[0]=true;
    cbtTotalSeconds=Math.max(60,(Number(t.minutes)||5)*60);cbtSecondsLeft=cbtTotalSeconds;
    $("testLobby").classList.add("hidden");$("cbtEngine").classList.remove("hidden");$("cbtTestTitle").textContent=t.title;
    renderCBTQuestion();clearInterval(cbtTimerId);
    const tick=()=>{$("cbtTimer").textContent=`${String(Math.floor(cbtSecondsLeft/60)).padStart(2,"0")}:${String(cbtSecondsLeft%60).padStart(2,"0")}`;};
    tick();cbtTimerId=setInterval(()=>{cbtSecondsLeft--;tick();if(cbtSecondsLeft<=0){clearInterval(cbtTimerId);finalizeCBT();}},1000);
  }
  const getQHtml=q=>{const en=q.q_en||q.q||"",hi=q.q_hi||"";return testLang==="en"?`<span>${esc(en||hi)}</span>`:testLang==="hi"?`<span>${esc(hi||en)}</span>`:`<span>${esc(en)}</span>`+(hi&&hi!==en?`<span class="q-hi">${esc(hi)}</span>`:"");};
  const getOptHtml=(q,i)=>{const en=(q.opts_en||q.opts||[])[i]??"",hi=(q.opts_hi||[])[i]??"";return testLang==="en"?`<span>${esc(en||hi)}</span>`:testLang==="hi"?`<span>${esc(hi||en)}</span>`:`<span>${esc(en)}</span>`+(hi&&hi!==en?`<span class="opt-hi">${esc(hi)}</span>`:"");};
  function renderCBTQuestion(){
    if(!activeTest)return;cbtVisited[cbtIndex]=true;const q=activeTest.questions[cbtIndex],letters=["A","B","C","D"];
    $("cbtQNumber").textContent=`Q${cbtIndex+1}/${activeTest.questions.length}`;$("cbtTopic").textContent=q.topic||"General";$("cbtQuestionText").innerHTML=getQHtml(q);
    $("cbtOptions").innerHTML=[0,1,2,3].map(i=>`<button type="button" class="opt-btn ${cbtAnswers[cbtIndex]===i?"selected":""}" data-opt="${i}"><strong>(${letters[i]})</strong><div>${getOptHtml(q,i)}</div></button>`).join("");
    $("cbtPalette").innerHTML=activeTest.questions.map((_,i)=>{const a=cbtAnswers[i]!==null,m=cbtMarked[i],v=cbtVisited[i];let c="pal-btn";if(a&&m)c+=" answered-marked";else if(m)c+=" marked";else if(a)c+=" answered";else if(v)c+=" not-answered";if(i===cbtIndex)c+=" current";return `<button type="button" class="${c}" data-qi="${i}">${i+1}</button>`;}).join("");
  }
  $("cbtLang").onchange=()=>{testLang=$("cbtLang").value;saveLS(K.lang,testLang);if(activeTest)renderCBTQuestion();};
  $("cbtOptions").onclick=e=>{const b=e.target.closest(".opt-btn[data-opt]");if(b){cbtAnswers[cbtIndex]=Number(b.dataset.opt);renderCBTQuestion();}};
  $("cbtPalette").onclick=e=>{const b=e.target.closest(".pal-btn[data-qi]");if(b){cbtIndex=Number(b.dataset.qi);renderCBTQuestion();}};
  $("prevQBtn").onclick=()=>{if(cbtIndex>0){cbtIndex--;renderCBTQuestion();}};
  $("clearRespBtn").onclick=()=>{cbtAnswers[cbtIndex]=null;cbtMarked[cbtIndex]=false;renderCBTQuestion();};
  $("markReviewBtn").onclick=()=>{cbtMarked[cbtIndex]=true;if(cbtIndex<activeTest.questions.length-1)cbtIndex++;renderCBTQuestion();};
  $("saveNextBtn").onclick=()=>{cbtMarked[cbtIndex]=false;if(cbtIndex<activeTest.questions.length-1)cbtIndex++;renderCBTQuestion();};
  $("submitTestBtn").onclick=()=>{if(!activeTest)return;const a=cbtAnswers.filter(x=>x!==null).length;$("submitSummaryText").textContent=`Answered: ${a} · Unanswered: ${activeTest.questions.length-a}. टेस्ट सबमिट करें?`;$("submitConfirmModal").classList.remove("hidden");};
  $("cancelSubmitBtn").onclick=()=>$("submitConfirmModal").classList.add("hidden");
  $("confirmSubmitBtn").onclick=()=>{$("submitConfirmModal").classList.add("hidden");finalizeCBT();};

  async function finalizeCBT(){
    if(!activeTest)return;clearInterval(cbtTimerId);const t=activeTest,pos=Number(t.pos??2),neg=Number(t.neg??0);
    let correct=0,wrong=0,unattempted=0,score=0;const topicStats={};
    const review=t.questions.map((q,i)=>{const ua=cbtAnswers[i],tp=q.topic||"General";if(!topicStats[tp])topicStats[tp]={total:0,correct:0};topicStats[tp].total++;if(ua===null)unattempted++;else if(ua===Number(q.ans)){correct++;score+=pos;topicStats[tp].correct++;}else{wrong++;score-=neg;}return{q_en:q.q_en||q.q||"",q_hi:q.q_hi||"",opts_en:q.opts_en||q.opts||[],opts_hi:q.opts_hi||[],ans:Number(q.ans),userAns:ua,topic:tp};});
    const maxScore=t.questions.length*pos,accuracy=(correct+wrong)?Math.round((correct/(correct+wrong))*100):0,pct=maxScore?Math.round((Math.max(0,score)/maxScore)*100):0;
    let reward=0;if(pct>=90)reward=creditCoins(3,`Mastery (${t.title})`);else if(pct>=80)reward=creditCoins(2,`Great Score (${t.title})`);else if(pct>=50)reward=creditCoins(1,`Passed (${t.title})`);
    const resObj={id:"r_"+Date.now(),title:t.title,date:new Date().toLocaleString(),score:Math.round(score*100)/100,maxScore,correct,wrong,unattempted,accuracy,timeTakenSec:cbtTotalSeconds-cbtSecondsLeft,reward,topicStats,review};
    resultsHistory=[resObj,...resultsHistory].slice(0,25);saveLS(K.results,resultsHistory);
    if(db&&currentUser&&fbMod){try{await fbMod.set(fbMod.ref(db,`results/${currentUser.uid}/${resObj.id}`),resObj);}catch{}}
    activeTest=null;$("cbtEngine").classList.add("hidden");$("testLobby").classList.remove("hidden");renderResults();updateDashboardStats();showView("results");
  }

  function renderResults(){
    $("clearResultsBtn").classList.toggle("hidden",!resultsHistory.length);$("downloadResultHtmlBtn").classList.toggle("hidden",!resultsHistory.length);
    if(!resultsHistory.length){$("resultsContent").innerHTML=`<p class="muted">अभी कोई टेस्ट सबमिट नहीं हुआ है।</p>`;return;}
    const l=resultsHistory[0],letters=["A","B","C","D"];
    const bars=Object.entries(l.topicStats||{}).map(([tp,s])=>{const p=s.total?Math.round(s.correct/s.total*100):0;return `<div style="margin-top:8px"><div style="display:flex;justify-content:space-between;font-size:13px"><strong>${esc(tp)}</strong><span>${s.correct}/${s.total} (${p}%)</span></div><div class="bar-bg"><div class="bar-fill" style="width:${p}%"></div></div></div>`;}).join("");
    const rev=(l.review||[]).map((q,i)=>{const ok=q.userAns===q.ans,badge=q.userAns===null?`<span class="pill">Skipped</span>`:ok?`<span class="pill" style="background:#dcfce7;color:#14532d">Correct ✓</span>`:`<span class="pill" style="background:#fee2e2;color:#991b1b">Wrong ✕</span>`;const uT=q.userAns===null?"Not Answered":`(${letters[q.userAns]}) ${esc(q.opts_en[q.userAns]||q.opts_hi[q.userAns]||"")}`,cT=`(${letters[q.ans]}) ${esc(q.opts_en[q.ans]||q.opts_hi[q.ans]||"")}`;return `<div class="review-item"><div style="display:flex;justify-content:space-between"><strong>Q${i+1} · ${esc(q.topic)}</strong>${badge}</div><div style="margin:5px 0;font-weight:600">${esc(q.q_en)}${q.q_hi&&q.q_hi!==q.q_en?`<div class="muted">${esc(q.q_hi)}</div>`:""}</div><div class="muted">Your Answer: <b>${uT}</b> · Correct: <b style="color:var(--success)">${cT}</b></div></div>`;}).join("");
    $("resultsContent").innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><div><h3 style="margin:0">${esc(l.title)}</h3><div class="muted">${esc(l.date)}</div></div>${l.reward?`<span class="pill gold">+${l.reward} Coins 🪙</span>`:""}</div><div class="grid" style="margin:12px 0"><div class="card"><div class="muted">Score</div><div class="stat">${l.score}/${l.maxScore}</div></div><div class="card"><div class="muted">Accuracy</div><div class="stat">${l.accuracy}%</div></div><div class="card"><div class="muted">Summary</div><div style="font-weight:700;margin-top:6px">✓ ${l.correct} · ✕ ${l.wrong} · ⏭ ${l.unattempted}</div></div></div><h3>Topic Performance</h3>${bars}<h3 style="margin-top:18px">Question Review</h3>${rev}`;
  }
  $("clearResultsBtn").onclick=()=>{resultsHistory=[];saveLS(K.results,resultsHistory);renderResults();updateDashboardStats();};
  $("downloadResultHtmlBtn").onclick=()=>{
    if(!resultsHistory.length)return;const l=resultsHistory[0],who=activeStudent?.name||"Student";
    const doc=`<!doctype html><html lang="hi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Result - ${esc(l.title)}</title><style>body{font-family:system-ui,sans-serif;max-width:800px;margin:20px auto;padding:16px;background:#f8fafc;color:#0f172a}.head{background:#172554;color:#fff;padding:18px;border-radius:14px}.box{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-top:14px}</style></head><body><div class="head"><h2 style="margin:0">Test Ninja by Subhash Gupta</h2><div>Student: ${esc(who)} · ${esc(l.title)} (${esc(l.date)})</div></div><div class="box">${$("resultsContent").innerHTML}</div></body></html>`;
    const b=new Blob([doc],{type:"text/html;charset=utf-8"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`Test-Ninja-Result-${who.replace(/\s+/g,"-")}.html`;a.click();URL.revokeObjectURL(a.href);
  };

  function renderLearnTabs(){$("learnTabs").innerHTML=["All",...learnFolders].map(c=>`<button type="button" class="tab-btn ${learnFilter===c?"active":""}" data-type="${esc(c)}">${c==="All"?"All Folders":esc(c)}</button>`).join("");}
  function renderLearning(){const list=learnData.filter(x=>(x.track||"Competitive")===currentTrack()&&(learnFilter==="All"||x.type===learnFilter));$("learningGrid").innerHTML=list.length?list.map(item=>{const unlocked=!item.coins||unlockedLearn.includes(item.id);return `<div class="card"><span class="pill">${esc(item.type)}</span><h3>${esc(item.title)}</h3><div class="muted">${item.coins>0?(unlocked?"Unlocked ✓":`Unlock: ${item.coins} 🪙`):"Free"}</div><button type="button" class="${unlocked?"primary":"accent"} learn-open-btn" data-lid="${esc(item.id)}" style="margin-top:12px;width:100%">${unlocked?`Open ${esc(item.type)} →`:`Unlock (${item.coins} 🪙)`}</button></div>`;}).join(""):`<div class="panel"><p class="muted">${esc(currentTrack())} में कोई नोट्स नहीं हैं।</p></div>`;}
  $("learnTabs").onclick=e=>{const b=e.target.closest(".tab-btn[data-type]");if(!b)return;learnFilter=b.dataset.type;renderLearnTabs();renderLearning();};
  $("learningGrid").onclick=e=>{const b=e.target.closest(".learn-open-btn[data-lid]");if(!b)return;const item=learnData.find(x=>x.id===b.dataset.lid);if(!item)return;if(item.coins>0&&!unlockedLearn.includes(item.id)){if(!spendCoins(item.coins,`Unlocked: ${item.title}`))return alert(`इसके लिए ${item.coins} Gold Coins चाहिए।`);unlockedLearn.push(item.id);saveLS(K.unlocks,unlockedLearn);renderLearning();}if(safeHttpUrl(item.url))window.open(item.url,"_blank","noopener,noreferrer");else alert("Invalid HTTPS URL");};

  function renderBatches(){const list=batchesData.filter(b=>(b.track||"Competitive")===currentTrack());$("batchesGrid").innerHTML=list.length?list.map(b=>`<div class="card"><span class="pill gold">${esc(b.track)}</span><h3>${esc(b.name)}</h3><p class="muted">${esc(b.desc)}</p><button type="button" class="${b.joined?"success-btn":"primary"} join-batch-btn" data-bid="${esc(b.id)}" style="width:100%">${b.joined?"Enrolled ✓":"Join Batch"}</button></div>`).join(""):`<div class="panel"><p class="muted">${esc(currentTrack())} के लिए कोई Batch नहीं है।</p></div>`;}
  $("batchesGrid").onclick=e=>{const b=e.target.closest(".join-batch-btn[data-bid]");if(!b)return;const bt=batchesData.find(x=>x.id===b.dataset.bid);if(bt){bt.joined=!bt.joined;saveLS(K.batches,batchesData);renderBatches();}};

  function renderNotifications(){
    const visible=noticesData.filter(n=>matchesTrack(n.track||"Both")),unread=visible.filter(n=>!readNoticeIds.includes(n.id)).length;
    $("notifBadge").textContent=unread;$("notifBadge").classList.toggle("hidden",unread===0);
    $("notificationsList").innerHTML=visible.length?visible.map(n=>`<div class="panel" style="margin-bottom:10px;border-left:4px solid ${readNoticeIds.includes(n.id)?"var(--border)":"var(--accent)"}"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><strong>${esc(n.title)}</strong><div>${n.track&&n.track!=="Both"?`<span class="pill gold">${esc(n.track)}</span> `:""}<span class="pill">${esc(n.date||"New")}</span></div></div><p class="muted" style="margin:6px 0 0">${esc(n.body)}</p>${n.testId?`<button type="button" class="primary sm-btn open-notice-test-btn" data-tid="${esc(n.testId)}" data-nid="${esc(n.id)}" style="margin-top:8px">Start This Test →</button>`:""}</div>`).join(""):`<div class="panel"><p class="muted">कोई सूचना नहीं है।</p></div>`;
  }
  $("notificationsList").onclick=e=>{const b=e.target.closest(".open-notice-test-btn");if(!b)return;if(!readNoticeIds.includes(b.dataset.nid)){readNoticeIds.push(b.dataset.nid);saveLS(K.readNotices,readNoticeIds);renderNotifications();}showView("tests");startCBT(b.dataset.tid);};
  $("markReadBtn").onclick=()=>{readNoticeIds=noticesData.map(n=>n.id);saveLS(K.readNotices,readNoticeIds);renderNotifications();};

  function switchAdminTab(tab){document.querySelectorAll(".admin-tab-btn").forEach(b=>b.classList.toggle("active",b.dataset.atab===tab));["folders","theme","tests","content","firebase"].forEach(k=>$("atab-"+k).classList.toggle("hidden",k!==tab));}
  $("adminTabs").onclick=e=>{const b=e.target.closest(".admin-tab-btn[data-atab]");if(b)switchAdminTab(b.dataset.atab);};
  function renderAdminLists(){
    renderDashFolderManager();renderCategoryManagers();
    $("adminTestsList").innerHTML=testsData.map(t=>`<div class="manage-row"><div><strong>${esc(t.title)}</strong> <span class="pill gold">${esc(t.track||"Competitive")}</span> <span class="pill">${esc(t.category)}</span> (${t.questions.length} Qs)</div><button type="button" class="danger-btn sm-btn del-test" data-id="${esc(t.id)}">🗑️</button></div>`).join("")||`<p class="muted">No tests.</p>`;
    $("adminLearnList").innerHTML=learnData.map(l=>`<div class="manage-row"><div><strong>${esc(l.title)}</strong> <span class="pill gold">${esc(l.track||"Competitive")}</span> <span class="pill">${esc(l.type)}</span></div><button type="button" class="danger-btn sm-btn del-learn" data-id="${esc(l.id)}">🗑️</button></div>`).join("")||`<p class="muted">No resources.</p>`;
    $("adminBatchList").innerHTML=batchesData.map(b=>`<div class="manage-row"><div><strong>${esc(b.name)}</strong> <span class="pill gold">${esc(b.track||"Competitive")}</span></div><button type="button" class="danger-btn sm-btn del-batch" data-id="${esc(b.id)}">🗑️</button></div>`).join("")||`<p class="muted">No batches.</p>`;
    $("adminNoticeList").innerHTML=noticesData.map(n=>`<div class="manage-row"><div><strong>${esc(n.title)}</strong> <span class="pill">${esc(n.track||"Both")}</span></div><button type="button" class="danger-btn sm-btn del-notice" data-id="${esc(n.id)}">🗑️</button></div>`).join("")||`<p class="muted">No notices.</p>`;
  }
  document.addEventListener("click", async e => {
    const dt=e.target.closest(".del-test"), dl=e.target.closest(".del-learn"), dbBtn=e.target.closest(".del-batch"), dn=e.target.closest(".del-notice");
    if(dt){testsData=testsData.filter(x=>x.id!==dt.dataset.id);saveLS(K.tests,testsData);if(db&&isAdmin&&fbMod){try{await fbMod.remove(fbMod.ref(db,`tests/${dt.dataset.id}`));}catch{}}renderTestsCatalog();renderAdminLists();}
    if(dl){learnData=learnData.filter(x=>x.id!==dl.dataset.id);saveLS(K.learn,learnData);if(db&&isAdmin&&fbMod){try{await fbMod.remove(fbMod.ref(db,`learning/${dl.dataset.id}`));}catch{}}renderLearning();renderAdminLists();}
    if(dbBtn){batchesData=batchesData.filter(x=>x.id!==dbBtn.dataset.id);saveLS(K.batches,batchesData);syncBatchesToCloud();renderBatches();renderAdminLists();}
    if(dn){noticesData=noticesData.filter(x=>x.id!==dn.dataset.id);saveLS(K.notices,noticesData);if(db&&isAdmin&&fbMod){try{await fbMod.remove(fbMod.ref(db,`notifications/${dn.dataset.id}`));}catch{}}renderNotifications();renderAdminLists();}
  });

  $("palette").onclick=e=>{const sw=e.target.closest(".swatch");if(!sw)return;$("palette").querySelectorAll(".swatch").forEach(x=>x.classList.remove("selected"));sw.classList.add("selected");$("cfgPrimary").value=sw.dataset.primary;$("cfgSecondary").value=sw.dataset.secondary;$("cfgAccent").value=sw.dataset.accent;$("cfgHeaderStart").value=sw.dataset.primary;$("cfgHeaderEnd").value=sw.dataset.secondary;applyTheme(readForm());};
  $("logoFile").onchange=e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>1024*1024)return message("themeMessage","Logo 1MB से छोटा रखें।","danger");const r=new FileReader();r.onload=()=>{selectedLogoData=String(r.result||"");applyTheme(readForm());};r.readAsDataURL(f);};
  $("previewBtn").onclick=()=>applyTheme(readForm());
  $("useOfficialLogoBtn").onclick=()=>{selectedLogoData=OFFICIAL_LOGO;const t=readForm();t.logoUrl=OFFICIAL_LOGO;applyTheme(t);};
  $("resetThemeBtn").onclick=()=>{selectedLogoData=OFFICIAL_LOGO;fillForm(defaultTheme);applyTheme(defaultTheme);saveLS(K.theme,defaultTheme);message("themeMessage","Default theme reset हो गया।","ok");};
  $("saveThemeBtn").onclick=async()=>{const t=readForm();applyTheme(t);saveLS(K.theme,t);if(db&&isAdmin&&fbMod){try{await fbMod.set(fbMod.ref(db,"appConfig"),t);}catch{}}message("themeMessage","Header, Footer और App Colors सेव हो गए!","ok");};
  $("saveCountdownBtn").onclick=async()=>{cdCfg={title:$("cdTitleInput").value.trim()||"⏳ Countdown:",target:$("cdTargetInput").value||defaultCdTarget(),enabled:$("cdEnabledSelect").value==="1"};saveLS(K.countdown,cdCfg);if(db&&isAdmin&&fbMod){try{await fbMod.set(fbMod.ref(db,"countdown"),cdCfg);}catch{}}updateCountdown();message("cdMsg","Countdown अपडेट हो गया!","ok");};

  function parseCSVLine(line){const out=[];let cur="",inQ=false;for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(inQ&&line[i+1]==='"'){cur+='"';i++;}else inQ=!inQ;}else if(ch===","&&!inQ){out.push(cur.trim());cur="";}else cur+=ch;}out.push(cur.trim());return out;}
  function parseQuestions(raw){const text=raw.trim();if(!text)throw new Error("CSV या JSON प्रश्न डालें।");if(text.startsWith("["))return JSON.parse(text).map((q,idx)=>({topic:String(q.topic||"General"),q_en:String(q.q_en||q.q||`Q${idx+1}`),q_hi:String(q.q_hi||""),opts_en:q.opts_en||q.opts||["A","B","C","D"],opts_hi:q.opts_hi||[],ans:Math.min(3,Math.max(0,Number(q.ans??0)))}));const qs=[];text.split(/\r?\n/).map(l=>l.trim()).filter(Boolean).forEach((l,i)=>{const c=parseCSVLine(l);if(i===0&&/^question/i.test(c[0]))return;if(c.length<6)return;const m={A:0,B:1,C:2,D:3},a=m[c[5].toUpperCase()];qs.push({topic:c[6]||"General",q_en:c[0],q_hi:"",opts_en:[c[1],c[2],c[3],c[4]],opts_hi:[],ans:a!==undefined?a:Math.min(3,Math.max(0,Number(c[5])||0))});});if(!qs.length)throw new Error("कोई मान्य प्रश्न नहीं मिला।");return qs;}
  $("newTestFile").onchange=e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>{$("bulkText").value=String(r.result||"");};r.readAsText(f);};
  $("downloadSampleCsvBtn").onclick=()=>{const b=new Blob(['question,optA,optB,optC,optD,ansIndex,topic\n"Capital of India?","Mumbai","New Delhi","Kolkata","Chennai",1,GK'],{type:"text/csv"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="sample-test.csv";a.click();URL.revokeObjectURL(a.href);};

  $("publishTestBtn").onclick = async () => {
    try {
      const title = $("newTestTitle").value.trim(); if (!title) throw new Error("Test Title लिखें।");
      const questions = parseQuestions($("bulkText").value), now = Date.now();
      const nt = { id:"t_"+now, ts:now, title, track:$("newTestTrack").value, category:$("newTestCat").value, minutes:Math.max(1,Number($("newTestMins").value)||10), pos:2, neg:0.5, questions };
      testsData = [nt, ...testsData]; saveLS(K.tests, testsData);
      if (db && isAdmin && fbMod) { try { await fbMod.set(fbMod.ref(db, `tests/${nt.id}`), nt); } catch {} }
      if ($("autoNotifyTestChk").checked) {
        const notice = { id:"n_"+now, ts:now, track:nt.track, testId:nt.id, title:`📝 New Test Live: ${nt.title}`, body:`${nt.track} (${nt.category}) · ${nt.questions.length} Qs · ${nt.minutes} Mins. अभी प्रयास करें!`, date:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}) };
        noticesData = [notice, ...noticesData]; saveLS(K.notices, noticesData); knownNoticeIds.add(notice.id);
        if (db && isAdmin && fbMod) { try { await fbMod.set(fbMod.ref(db, `notifications/${notice.id}`), notice); } catch {} }
        else triggerInstantAlert(notice);
        renderNotifications();
      }
      $("newTestTitle").value=""; $("bulkText").value=""; renderTestsCatalog(); renderTestFolderTiles(); renderAdminLists();
      message("bulkMsg", `Test "${title}" Publish हो गया और Alert भेज दिया गया!`, "ok");
    } catch (err) { message("bulkMsg", err.message, "danger"); }
  };

  $("addResBtn").onclick=async()=>{const title=$("resTitle").value.trim(),url=$("resUrl").value.trim();if(!title||!safeHttpUrl(url))return message("contentMsg","सही Title और HTTPS URL डालें।","danger");const item={id:"l_"+Date.now(),title,track:$("resTrack").value,type:$("resType").value,url,coins:Math.max(0,Number($("resCoins").value)||0)};learnData=[item,...learnData];saveLS(K.learn,learnData);if(db&&isAdmin&&fbMod){try{await fbMod.set(fbMod.ref(db,`learning/${item.id}`),item);}catch{}}$("resTitle").value="";$("resUrl").value="";renderLearning();renderAdminLists();message("contentMsg","Note/Video जुड़ गया!","ok");};
  $("addBatchBtn").onclick=()=>{const name=$("batchName").value.trim(),desc=$("batchDesc").value.trim(),track=$("batchTrack").value;if(!name)return message("contentMsg","Batch Name लिखें।","danger");batchesData=[{id:"b_"+Date.now(),name,desc:desc||"Structured Practice Batch",track,joined:false},...batchesData];saveLS(K.batches,batchesData);syncBatchesToCloud();$("batchName").value="";$("batchDesc").value="";renderBatches();renderAdminLists();message("contentMsg","नया Batch जुड़ गया!","ok");};
  $("postNoticeBtn").onclick=async()=>{const title=$("noticeTitle").value.trim(),body=$("noticeBody").value.trim();if(!title||!body)return message("contentMsg","Notice Title और Message भरें।","danger");const now=Date.now(), n={id:"n_"+now,ts:now,track:"Both",title,body,date:todayStr()};noticesData=[n,...noticesData];saveLS(K.notices,noticesData);knownNoticeIds.add(n.id);if(db&&isAdmin&&fbMod){try{await fbMod.set(fbMod.ref(db,`notifications/${n.id}`),n);}catch{}}else triggerInstantAlert(n);$("noticeTitle").value="";$("noticeBody").value="";renderNotifications();renderAdminLists();message("contentMsg","Announcement पोस्ट हो गया!","ok");};
  $("copyRulesBtn").onclick=()=>{navigator.clipboard?.writeText($("rulesBox").textContent);$("copyRulesBtn").textContent="Copied ✓";setTimeout(()=>$("copyRulesBtn").textContent="Copy Rules",1400);};

  let authMode="register", chosenTrack="Competitive";
  function setAuthMode(mode){authMode=mode;$("tabRegMode").classList.toggle("active",mode==="register");$("tabSignMode").classList.toggle("active",mode==="login");$("regFields").classList.toggle("hidden",mode!=="register");$("authSubmitBtn").textContent=mode==="register"?"Register & Enter App":"Sign In";$("loginError").classList.add("hidden");}
  $("tabRegMode").onclick=()=>setAuthMode("register");$("tabSignMode").onclick=()=>setAuthMode("login");
  $("trackPicker").onclick=e=>{const b=e.target.closest(".track-opt[data-track]");if(!b)return;chosenTrack=b.dataset.track;$("trackPicker").querySelectorAll(".track-opt").forEach(x=>x.classList.toggle("active",x===b));};
  const openAuthModal=(mode="register")=>{setAuthMode(mode);$("loginModal").classList.remove("hidden");};
  $("accountBtn").onclick=()=>openAuthModal("register");$("bannerRegBtn").onclick=()=>openAuthModal("register");$("closeLoginBtn").onclick=()=>$("loginModal").classList.add("hidden");
  $("togglePwdBtn").onclick=()=>{const p=$("authPassword");p.type=p.type==="password"?"text":"password";$("togglePwdBtn").textContent=p.type==="password"?"Show":"Hide";};

  $("authForm").onsubmit=async e=>{
    e.preventDefault();$("loginError").classList.add("hidden");
    const email=$("authEmail").value.trim().toLowerCase(), pwd=$("authPassword").value;
    if(authMode==="register"){
      const name=$("regName").value.trim();if(!name){$("loginError").textContent="कृपया अपना नाम लिखें।";$("loginError").classList.remove("hidden");return;}
      if(auth&&db&&fbMod){try{const cred=await fbMod.createUserWithEmailAndPassword(auth,email,pwd);const p={name,email,track:chosenTrack};await fbMod.set(fbMod.ref(db,`users/${cred.user.uid}`),p);activeStudent=p;saveLS(K.session,activeStudent);$("loginModal").classList.add("hidden");renderAllTrackViews();}catch(err){$("loginError").textContent=err.message;$("loginError").classList.remove("hidden");}return;}
      localStudents[email]={name,email,track:chosenTrack,pwd};saveLS(K.students,localStudents);activeStudent={name,email,track:chosenTrack};saveLS(K.session,activeStudent);$("loginModal").classList.add("hidden");renderAllTrackViews();
    }else{
      if(auth&&db&&fbMod){try{const cred=await fbMod.signInWithEmailAndPassword(auth,email,pwd);const snap=await fbMod.get(fbMod.ref(db,`users/${cred.user.uid}`));activeStudent=snap.exists()?snap.val():{name:email.split("@")[0],email,track:"Competitive"};saveLS(K.session,activeStudent);$("loginModal").classList.add("hidden");renderAllTrackViews();}catch(err){$("loginError").textContent=err.message;$("loginError").classList.remove("hidden");}return;}
      const st=localStudents[email];if(!st||st.pwd!==pwd){$("loginError").textContent="गलत Email या Password।";$("loginError").classList.remove("hidden");return;}
      activeStudent={name:st.name,email:st.email,track:st.track};saveLS(K.session,activeStudent);$("loginModal").classList.add("hidden");renderAllTrackViews();
    }
  };
  $("logoutBtn").onclick=async()=>{if(auth&&fbMod){try{await fbMod.signOut(auth);}catch{}}activeStudent=null;currentUser=null;isAdmin=false;localStorage.removeItem(K.session);updateAuthUI();renderAllTrackViews();};

  function updateAuthUI(){$("cloudBadge").textContent=db?(isAdmin?"Admin Live":"Cloud Live"):"Offline";$("adminGate").classList.toggle("hidden",isAdmin);$("adminStudio").classList.toggle("hidden",!isAdmin);if(isAdmin)renderAdminLists();}
  $("adminLoginBtn").onclick=()=>{if(!db){isAdmin=true;updateAuthUI();return;}openAuthModal("login");};

  async function initFirebase(cfg){
    if(!cfg?.apiKey||!cfg?.projectId||!cfg?.databaseURL) return false;
    try{
      const VER="10.14.1";
      const [appM,authM,dbM]=await Promise.all([import(`https://www.gstatic.com/firebasejs/${VER}/firebase-app.js`),import(`https://www.gstatic.com/firebasejs/${VER}/firebase-auth.js`),import(`https://www.gstatic.com/firebasejs/${VER}/firebase-database.js`)]);
      fbMod={...appM,...authM,...dbM};if(fbApp){try{await appM.deleteApp(fbApp);}catch{}}
      fbApp=appM.initializeApp(cfg);auth=authM.getAuth(fbApp);db=dbM.getDatabase(fbApp);
      notifsSyncedOnce=false;
      dbM.onValue(dbM.ref(db,"appConfig"),s=>{if(s.exists()){applyTheme(s.val());fillForm(theme);saveLS(K.theme,theme);}});
      dbM.onValue(dbM.ref(db,"countdown"),s=>{if(s.exists()){cdCfg=s.val();saveLS(K.countdown,cdCfg);updateCountdown();fillForm(theme);}});
      dbM.onValue(dbM.ref(db,"folders"),s=>{if(s.exists()){const v=s.val();if(v.dashFolders)dashFolders=v.dashFolders;if(v.testFolders)testFolders=v.testFolders;if(v.learnFolders)learnFolders=v.learnFolders;renderDashboardFolders();renderTestFolderTiles();renderLearnTabs();if(isAdmin)renderAdminLists();}});
      dbM.onValue(dbM.ref(db,"tests"),s=>{if(s.exists()){testsData=Object.values(s.val()).sort((a,b)=>(b.ts||0)-(a.ts||0));renderTestsCatalog();renderTestFolderTiles();if(isAdmin)renderAdminLists();}});
      dbM.onValue(dbM.ref(db,"learning"),s=>{if(s.exists()){learnData=Object.values(s.val());renderLearning();if(isAdmin)renderAdminLists();}});
      dbM.onValue(dbM.ref(db,"batches"),s=>{if(s.exists()){const arr=Array.isArray(s.val())?s.val():Object.values(s.val());batchesData=arr.map(b=>({...b,joined:batchesData.find(x=>x.id===b.id)?.joined||false}));renderBatches();if(isAdmin)renderAdminLists();}});
      dbM.onValue(dbM.ref(db,"notifications"),s=>{
        if(!s.exists()){notifsSyncedOnce=true;return;}
        const list=Object.values(s.val()).sort((a,b)=>(b.ts||0)-(a.ts||0));noticesData=list;saveLS(K.notices,noticesData);
        if(!notifsSyncedOnce){list.forEach(n=>knownNoticeIds.add(n.id));notifsSyncedOnce=true;}
        else{list.filter(n=>!knownNoticeIds.has(n.id)).forEach(n=>{knownNoticeIds.add(n.id);triggerInstantAlert(n);});}
        renderNotifications();if(isAdmin)renderAdminLists();
      });
      authM.onAuthStateChanged(auth,async u=>{
        currentUser=u;isAdmin=false;
        if(u){
          try{isAdmin=(await dbM.get(dbM.ref(db,`admins/${u.uid}`))).val()===true;}catch{}
          try{const ws=await dbM.get(dbM.ref(db,`wallets/${u.uid}`));if(ws.exists()){walletData=ws.val();saveLS(K.wallet,walletData);renderWallet();}}catch{}
          try{const rs=await dbM.get(dbM.ref(db,`results/${u.uid}`));if(rs.exists()){resultsHistory=Object.values(rs.val()).reverse();saveLS(K.results,resultsHistory);renderResults();updateDashboardStats();}}catch{}
        }
        updateAuthUI();
      });
      updateAuthUI(); return true;
    }catch(err){message("firebaseMessage",err.message,"danger");return false;}
  }
  $("connectFirebaseBtn").onclick=async()=>{const cfg={apiKey:$("fbApiKey").value.trim(),authDomain:$("fbAuthDomain").value.trim(),databaseURL:$("fbDatabaseURL").value.trim(),projectId:$("fbProjectId").value.trim(),storageBucket:$("fbStorageBucket").value.trim(),appId:$("fbAppId").value.trim()};if(!cfg.apiKey||!cfg.databaseURL||!cfg.projectId)return message("firebaseMessage","API Key, Database URL और Project ID भरें।","danger");saveLS(K.fb,cfg);if(await initFirebase(cfg))message("firebaseMessage","Firebase Connect और Live Sync चालू हो गया!","ok");};
  $("clearFirebaseBtn").onclick=()=>{localStorage.removeItem(K.fb);db=null;auth=null;isAdmin=false;["fbApiKey","fbAuthDomain","fbDatabaseURL","fbProjectId","fbStorageBucket","fbAppId"].forEach(id=>$(id).value="");updateAuthUI();message("firebaseMessage","Config हटा दी गई।");};

  applyTheme(theme); fillForm(theme); renderAllTrackViews(); renderResults(); renderWallet(); updateAuthUI();
  const activeFb = (FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.databaseURL) ? FIREBASE_CONFIG : loadLS(K.fb, null);
  if (activeFb?.apiKey) {
    $("fbApiKey").value=activeFb.apiKey||""; $("fbAuthDomain").value=activeFb.authDomain||""; $("fbDatabaseURL").value=activeFb.databaseURL||"";
    $("fbProjectId").value=activeFb.projectId||""; $("fbStorageBucket").value=activeFb.storageBucket||""; $("fbAppId").value=activeFb.appId||"";
    initFirebase(activeFb);
  }
})();