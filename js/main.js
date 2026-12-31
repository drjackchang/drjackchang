(function () {
  "use strict";

  var UI = {
    zh: {
      navAbout: "關於", navResearch: "研究", navPortfolio: "作品", navGrants: "計畫", navCourses: "課程", navPublications: "著作", navNews: "動態",
      sectionAbout: "關於我 About", sectionResearch: "重點研究與專案 Featured Projects",
      sectionGrants: "研究計畫與產學合作 Grants & Industry Collaboration",
      sectionPortfolio: "作品與平台 Platforms, Tools & Games",
      pf_platform: "學會與組織平台", pf_response: "救災與緊急應變系統", pf_teaching: "教學與研究工具", pf_game: "教育遊戲",
      needLogin: "需登入", linkSoon: "連結待補",
      groupNstc: "科技部／國科會計畫", groupIndustry: "產學合作",
      sectionCourses: "教學課程 Courses",
      sectionPublications: "學術著作 Publications", sectionNews: "媒體與動態 News & Updates",
      showAll: "全部展開", showLess: "收合",
      tabAll: "全部", tabJournal: "期刊論文", tabConference: "研討會論文", tabBook: "專書與專章",
      orcidBadge: "ORCID 同步", footerNote: "內容以 JSON 資料檔維護，著作清單定期與 ORCID 同步。",
      visitSite: "前往網站 →", viewProject: "查看 →",
      mapHint: "點地圖上的地標，直接前往下方對應內容",
      langBtn: "EN"
    },
    en: {
      navAbout: "About", navResearch: "Research", navPortfolio: "Portfolio", navGrants: "Grants", navCourses: "Courses", navPublications: "Publications", navNews: "News",
      sectionAbout: "About", sectionResearch: "Featured Projects",
      sectionGrants: "Grants & Industry Collaboration",
      sectionPortfolio: "Platforms, Tools & Games",
      pf_platform: "Association Platforms", pf_response: "Emergency Response Systems", pf_teaching: "Teaching & Research Tools", pf_game: "Educational Games",
      needLogin: "Login required", linkSoon: "Link coming soon",
      groupNstc: "NSTC Grants", groupIndustry: "Industry Collaboration",
      sectionCourses: "Courses",
      sectionPublications: "Publications", sectionNews: "News & Updates",
      showAll: "Show all", showLess: "Show less",
      tabAll: "All", tabJournal: "Journal Articles", tabConference: "Conference Papers", tabBook: "Books & Chapters",
      orcidBadge: "ORCID synced", footerNote: "Content is maintained via JSON data files; publications sync with ORCID on a schedule.",
      visitSite: "Visit site →", viewProject: "View →",
      mapHint: "Tap a landmark on the map to jump to that section",
      langBtn: "中文"
    }
  };

  var state = {
    lang: localStorage.getItem("lang") || (navigator.language.indexOf("zh") === 0 ? "zh" : "en"),
    data: null,
    pubFilter: "all",
    place: "hq",
    pubExpanded: false
  };

  var PUB_PAGE_SIZE = 8;

  function pick(obj, field) {
    if (!obj) return "";
    var val = obj[field + "_" + state.lang];
    if (val) return val;
    var other = state.lang === "zh" ? "en" : "zh";
    return obj[field + "_" + other] || "";
  }

  function el(tag, className, html) {
    var e = document.createElement(tag);
    if (className) e.className = className;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function applyStaticStrings() {
    var strings = UI[state.lang];
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n");
      if (strings[key]) node.textContent = strings[key];
    });
    document.getElementById("langToggle").textContent = strings.langBtn;
    document.documentElement.lang = state.lang === "zh" ? "zh-Hant" : "en";
  }

  function renderHero(site) {
    document.querySelector(".brand").textContent = pick(site, "name");
    document.getElementById("heroName").textContent = pick(site, "name");
    var sub = document.getElementById("heroNameSub");
    if (sub) sub.textContent = state.lang === "zh" ? (site.name_en || "") : (site.name_zh || "");
    // one role per line
    document.getElementById("heroTitle").textContent = pick(site, "title").split(/\s*[‧·]\s*/).join("\n");
    document.getElementById("footerAffil").textContent = pick(site, "affiliation");

    var tags = state.lang === "zh" ? site.tags_zh : site.tags_en;
    var tagWrap = document.getElementById("heroTags");
    tagWrap.innerHTML = "";
    (tags || []).forEach(function (t) {
      tagWrap.appendChild(el("li", null, t));
    });

    var contact = site.contact || {};
    var contactWrap = document.getElementById("heroContact");
    contactWrap.innerHTML = "";
    var links = [];
    if (contact.email) links.push({ label: "Email", href: "mailto:" + contact.email });
    if (contact.orcid) links.push({ label: "ORCID", href: "https://orcid.org/" + contact.orcid });
    if (contact.researchgate) links.push({ label: "ResearchGate", href: contact.researchgate });
    if (contact.podcast) links.push({ label: "Podcast", href: contact.podcast });
    links.forEach(function (l) {
      var a = el("a", null, l.label);
      a.href = l.href;
      if (l.href.indexOf("http") === 0) a.target = "_blank";
      if (l.href.indexOf("http") === 0) a.rel = "noopener";
      var li = el("li");
      li.appendChild(a);
      contactWrap.appendChild(li);
    });
  }

  function renderAbout(site) {
    document.getElementById("aboutText").textContent = pick(site, "about");
  }

  // Small preview image; falls back to a lettered tile when missing or broken.
  function thumb(src, title, url, cls) {
    var box = el(url ? "a" : "div", cls);
    if (url) { box.href = url; box.target = "_blank"; box.rel = "noopener"; box.tabIndex = -1; box.setAttribute("aria-hidden", "true"); }
    var fallback = function () {
      box.innerHTML = "";
      box.classList.add("thumb-empty");
      box.appendChild(el("span", null, (title || "").replace(/^[\s\d"“「(（]+/, "").charAt(0)));
    };
    if (!src) { fallback(); return box; }
    var img = document.createElement("img");
    img.src = src;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.referrerPolicy = "no-referrer";
    img.onerror = fallback;
    box.appendChild(img);
    return box;
  }

  function renderPortfolio(items) {
    var strings = UI[state.lang];
    var wrap = document.getElementById("portfolioGroups");
    if (!wrap) return;
    wrap.innerHTML = "";
    ["platform", "response", "teaching", "game"].forEach(function (g) {
      var list = (items || []).filter(function (it) { return it.group === g; });
      if (!list.length) return;
      wrap.appendChild(el("h3", "pf-group", strings["pf_" + g]));
      var grid = el("div", "pf-grid");
      list.forEach(function (it) {
        var card = el(it.url ? "a" : "div", "pf-card" + (it.url ? "" : " pf-nolink"));
        if (it.url) { card.href = it.url; card.target = "_blank"; card.rel = "noopener"; }
        card.appendChild(el("span", "pf-title", pick(it, "title")));
        card.appendChild(el("p", "pf-desc", pick(it, "desc")));
        var foot = el("div", "pf-foot");
        foot.appendChild(el("span", "pf-url", it.url ? it.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : strings.linkSoon));
        if (it.login) foot.appendChild(el("span", "pf-tag", strings.needLogin));
        card.appendChild(foot);
        grid.appendChild(card);
      });
      wrap.appendChild(grid);
    });
  }

  function renderProjects(projects) {
    var strings = UI[state.lang];
    var grid = document.getElementById("projectGrid");
    grid.innerHTML = "";
    (projects || []).forEach(function (p) {
      var card = el("div", "card has-thumb");
      card.appendChild(thumb(p.image, pick(p, "title"), p.url, "card-thumb"));
      var body = el("div", "card-body");
      card.appendChild(body);
      body.appendChild(el("h3", null, pick(p, "title")));
      body.appendChild(el("p", null, pick(p, "desc")));
      if (p.url) {
        var a = el("a", "card-link", strings.viewProject);
        a.href = p.url;
        a.target = "_blank";
        a.rel = "noopener";
        body.appendChild(a);
      }
      grid.appendChild(card);
    });
  }

  function renderCourses(courses) {
    var strings = UI[state.lang];
    var grid = document.getElementById("courseGrid");
    grid.innerHTML = "";
    (courses || []).forEach(function (c) {
      var card = el("div", "card");
      card.appendChild(el("h3", null, pick(c, "title")));
      card.appendChild(el("p", null, pick(c, "desc")));
      if (c.url) {
        var a = el("a", "card-link", strings.visitSite);
        a.href = (state.lang === "en" && c.url_en) || c.url;
        a.target = "_blank";
        a.rel = "noopener";
        card.appendChild(a);
      }
      grid.appendChild(card);
    });
  }

  function renderGrants(grants) {
    var nstcList = document.getElementById("nstcGrantList");
    var indList = document.getElementById("industryGrantList");
    nstcList.innerHTML = "";
    indList.innerHTML = "";
    (grants || []).forEach(function (g) {
      var li = el("li");
      li.appendChild(el("p", "pub-title", pick(g, "name")));
      var meta = el("p", "pub-meta");
      var metaText = g.number || "";
      if (g.type === "industry" && (g.partner_zh || g.partner_en)) {
        metaText += " · " + pick(g, "partner");
      }
      meta.appendChild(document.createTextNode(metaText));
      li.appendChild(meta);
      if (g.type === "nstc") {
        nstcList.appendChild(li);
      } else {
        indList.appendChild(li);
      }
    });
  }

  function renderPubTabs() {
    var strings = UI[state.lang];
    var tabs = [
      { id: "all", label: strings.tabAll },
      { id: "journal", label: strings.tabJournal },
      { id: "conference", label: strings.tabConference },
      { id: "book", label: strings.tabBook }
    ];
    var wrap = document.getElementById("pubTabs");
    wrap.innerHTML = "";
    tabs.forEach(function (t) {
      var btn = el("button", null, t.label);
      btn.type = "button";
      btn.setAttribute("aria-pressed", String(state.pubFilter === t.id));
      btn.addEventListener("click", function () {
        state.pubFilter = t.id;
        state.pubExpanded = false;
        renderPubTabs();
        renderPublications(state.data.publications);
      });
      wrap.appendChild(btn);
    });
  }

  var SELF_RE = /(Yu-Tung Chang|Chang,? Y\.? ?-?T\.?|Chang YT|張育通)/;
  function hasCJK(t) { return /[\u3400-\u9fff]/.test(t || ""); }

  // Authors (all, original order), year, title, venue — NSTC C302 order.
  function nstcCitation(p) {
    var box = el("p", "pub-cite");
    var title = pick(p, "title") || "";
    var zh = hasCJK(title) || hasCJK(p.authors);
    var stop = zh ? "。" : ". ";
    var corr = p.role_zh === "通訊作者";
    var parts = (p.authors || "").split(/\s*[,，、]\s*/).filter(Boolean);
    parts.forEach(function (name, i) {
      if (i) box.appendChild(document.createTextNode(zh ? "、" : ", "));
      var m = name.match(SELF_RE);
      if (m && !/Chia|Chung/.test(name)) {
        var pre = name.slice(0, m.index).trim();
        if (pre) box.appendChild(document.createTextNode(pre + " "));
        box.appendChild(el("strong", "pub-self", m[0] + (corr ? "*" : "")));
      } else {
        box.appendChild(document.createTextNode(name.trim()));
      }
    });
    if (p.year) box.appendChild(document.createTextNode(zh ? "（" + p.year + "）。" : " (" + p.year + "). "));
    else box.appendChild(document.createTextNode(stop));
    if (title) box.appendChild(el("span", "pub-title-text", title.replace(/[.。]$/, "") + stop));
    if (p.venue) box.appendChild(el("em", null, p.venue.replace(/[.。]$/, "") + (zh ? "。" : ".")));
    return box;
  }

  function renderPublications(pubs) {
    var strings = UI[state.lang];
    var list = document.getElementById("pubList");
    list.innerHTML = "";

    var filtered = (pubs || []).filter(function (p) {
      return state.pubFilter === "all" || p.type === state.pubFilter;
    });
    filtered.sort(function (a, b) { return (b.year || 0) - (a.year || 0); });

    var visible = state.pubExpanded ? filtered : filtered.slice(0, PUB_PAGE_SIZE);

    // NSTC (C302) style: grouped by category, numbered, own name highlighted,
    // * marks corresponding author.
    var GROUPS = {
      journal: { zh: "（A）期刊論文", en: "(A) Journal Papers" },
      conference: { zh: "（B）研討會論文", en: "(B) Conference Papers" },
      book: { zh: "（C）專書及專書論文", en: "(C) Books and Book Chapters" }
    };
    var ORDER = ["journal", "conference", "book"];
    if (state.pubFilter === "all") {
      filtered.sort(function (a, b) { return ORDER.indexOf(a.type) - ORDER.indexOf(b.type); });
      visible = state.pubExpanded ? filtered : filtered.slice(0, PUB_PAGE_SIZE);
    }
    var counters = {};
    var lastType = null;
    visible.forEach(function (p) {
      if (p.type !== lastType && GROUPS[p.type]) {
        var h = el("li", "pub-group", GROUPS[p.type][state.lang]);
        list.appendChild(h);
        lastType = p.type;
      }
      counters[p.type] = (counters[p.type] || 0) + 1;
      var li = el("li", "pub-item");
      li.appendChild(el("span", "pub-num", counters[p.type] + "."));
      li.appendChild(nstcCitation(p));
      var meta = el("p", "pub-meta");
      if (p.role_zh) {
        meta.appendChild(el("span", "role-badge", state.lang === "zh" ? p.role_zh :
          (p.role_zh === "通訊作者" ? "Corresponding author" : "First author")));
      }
      if (p.source === "orcid-sync") {
        meta.appendChild(el("span", "badge", strings.orcidBadge));
      }
      if (p.doi) {
        var a = el("a", null, "DOI");
        a.href = "https://doi.org/" + p.doi;
        a.target = "_blank";
        a.rel = "noopener";
        meta.appendChild(a);
      }
      if (meta.childNodes.length) li.appendChild(meta);
      list.appendChild(li);
    });

    var showAllBtn = document.getElementById("pubShowAll");
    if (filtered.length <= PUB_PAGE_SIZE) {
      showAllBtn.style.display = "none";
    } else {
      showAllBtn.style.display = "";
      showAllBtn.textContent = state.pubExpanded ? strings.showLess : strings.showAll;
    }
  }

  function renderNews(news) {
    var wrap = document.getElementById("newsList");
    wrap.innerHTML = "";
    (news || []).forEach(function (n) {
      var item = el("div", "news-item");
      item.appendChild(thumb(n.image, pick(n, "title"), n.url, "news-thumb"));
      var body = el("div", "news-body");
      item.appendChild(body);
      body.appendChild(el("span", "news-date", n.date || ""));
      body.appendChild(el("h3", null, pick(n, "title")));
      if (pick(n, "excerpt")) body.appendChild(el("p", null, pick(n, "excerpt")));
      if (n.url) {
        var a = el("a", null, state.lang === "zh" ? "閱讀全文 →" : "Read more →");
        a.href = n.url;
        a.target = "_blank";
        a.rel = "noopener";
        body.appendChild(a);
      }
      wrap.appendChild(item);
    });
  }



  function placeTag(p) {
    var d = state.data;
    return pick(p, "tag")
      .replace("{courses}", (d.courses || []).length)
      .replace("{pubs}", (d.publications || []).length)
      .replace("{portfolio}", (d.portfolio || []).length);
  }

  function goTo(anchor) {
    var target = document.getElementById(anchor);
    if (target) target.scrollIntoView({ behavior: window.TOWN && window.TOWN.reduced ? "auto" : "smooth", block: "start" });
  }

  // the town animation reports each ambulance stop; the matching landmark gets a pulse ring
  window.TOWN_EVENT = function (id) {
    if (id && window.TOWN) window.TOWN.setRing(id);
  };

  function renderMap() {
    var places = (state.data.map || {}).places || [];
    var wrap = document.getElementById("mapPins");
    wrap.innerHTML = "";
    places.forEach(function (p) {
      var b = el("a", p.id === "abroad" ? "pin intl" : "pin");
      b.href = "#" + p.anchor;
      b.setAttribute("data-id", p.id);
      var nm = el("span", "pin-name"); nm.textContent = pick(p, "name");
      var tg = el("span", "pin-tag"); tg.textContent = placeTag(p);
      b.appendChild(nm); b.appendChild(tg);
      b.setAttribute("aria-label", pick(p, "name") + " · " + placeTag(p) + " · " + pick(p, "cta"));
      b.addEventListener("click", function (e) { e.preventDefault(); goTo(p.anchor); });
      wrap.appendChild(b);
    });
    document.getElementById("mapHint").textContent = UI[state.lang].mapHint;
    if (window.TOWN) window.TOWN.placePins();
  }

  function renderAll() {
    applyStaticStrings();
    if (!state.data) return;
    renderHero(state.data.site);
    renderAbout(state.data.site);
    renderProjects(state.data.projects);
    renderPortfolio(state.data.portfolio);
    renderGrants(state.data.grants);
    renderCourses(state.data.courses);
    renderPubTabs();
    renderPublications(state.data.publications);
    renderNews(state.data.news);
    renderMap();
  }

  function init() {
    document.getElementById("langToggle").addEventListener("click", function () {
      state.lang = state.lang === "zh" ? "en" : "zh";
      localStorage.setItem("lang", state.lang);
      renderAll();
    });

    document.getElementById("pubShowAll").addEventListener("click", function () {
      state.pubExpanded = !state.pubExpanded;
      renderPublications(state.data.publications);
    });

    Promise.all([
      fetch("data/site.json").then(function (r) { return r.json(); }),
      fetch("data/projects.json").then(function (r) { return r.json(); }),
      fetch("data/grants.json").then(function (r) { return r.json(); }),
      fetch("data/courses.json").then(function (r) { return r.json(); }),
      fetch("data/publications.json").then(function (r) { return r.json(); }),
      fetch("data/news.json").then(function (r) { return r.json(); }),
      fetch("data/map.json").then(function (r) { return r.json(); }),
      fetch("data/portfolio.json").then(function (r) { return r.json(); }).catch(function () { return []; })
    ]).then(function (results) {
      state.data = {
        site: results[0],
        projects: results[1],
        grants: results[2],
        courses: results[3],
        publications: results[4],
        news: results[5],
        map: results[6],
        portfolio: results[7]
      };
      renderAll();
    }).catch(function (err) {
      console.error("內容載入失敗 / Failed to load content:", err);
      document.getElementById("aboutText").textContent =
        "內容載入失敗，請確認是透過網頁伺服器（例如 GitHub Pages）而非直接開啟檔案來瀏覽。";
    });
  }

  applyStaticStrings();
  document.addEventListener("DOMContentLoaded", init);
})();
