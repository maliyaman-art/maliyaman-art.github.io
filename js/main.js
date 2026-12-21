(function () {
  "use strict";
  var S = window.SITE, W = window.WORKS, SER = window.SERIES, C = window.CATEGORIES;
  var root = document.documentElement;

  /* ---------- language ---------- */
  // The language is chosen before the page draws (script in each page's <head>) and stored in localStorage.
  var LANG = root.lang === "tr" ? "tr" : "en";
  var UI = {
    en: {
      about: "About", aboutContact: "About & contact →", work: "work", works: "works", section: "section", sections: "sections",
      viewWork: "View work →", viewProject: "View project →", readFull: "Read full text", year: "Year", status: "Status",
      medium: "Medium", sketches: "Sketches & Process", allDrawings: "All drawings →", partOf: "Part of the series",
      readSeries: "read the series text", comingSoon: "Coming soon — {x} will be added here.", notFound: "Not found.",
      home: "Home", born: "Born", basedIn: "Based in", currently: "Currently", email: "E-mail", statement: "Statement",
      background: "Background", education: "Education", exhibitions: "Exhibitions", skills: "Skills",
      worksList: "Works", cvSoon: "Full CV coming soon.", close: "CLOSE ✕", play: "Play video",
      dark: "Dark mode", light: "Light mode", switchLang: "Türkçe", seriesOf: "{x} series", otherWorks: "Other works", procVideo: "Process video", projSketches: "Project sketches", sketch: "sketch", sketchesN: "sketches", allDrawings2: "All drawings"
    },
    tr: {
      about: "Hakkında", aboutContact: "Hakkında & iletişim →", work: "iş", works: "iş", section: "bölüm", sections: "bölüm",
      viewWork: "İşi gör →", viewProject: "Projeye git →", readFull: "Metnin tamamını oku", year: "Yıl", status: "Durum",
      medium: "Teknik", sketches: "Eskizler & Süreç", allDrawings: "Tüm çizimler →", partOf: "Serinin parçası:",
      readSeries: "seri metnini oku", comingSoon: "Yakında — {x} buraya eklenecek.", notFound: "Bulunamadı.",
      home: "Ana sayfa", born: "Doğum", basedIn: "Yaşadığı yer", currently: "Şu anda", email: "E-posta", statement: "Sanatçı metni",
      background: "Arka plan", education: "Eğitim", exhibitions: "Sergiler", skills: "Beceriler",
      worksList: "İşler", cvSoon: "Ayrıntılı CV yakında.", close: "KAPAT ✕", play: "Videoyu oynat",
      dark: "Gece modu", light: "Gündüz modu", switchLang: "English", seriesOf: "{x} serisi", otherWorks: "Diğer işler", procVideo: "Süreç videosu", projSketches: "Proje eskizleri", sketch: "eskiz", sketchesN: "eskiz", allDrawings2: "Tüm desenler"
    }
  };
  function u(k) { return UI[LANG][k] || UI.en[k] || k; }
  // t(obj, "title") → obj.title_tr in Turkish (if filled in), otherwise obj.title
  function t(o, k) {
    if (!o) return "";
    if (LANG === "tr") {
      var v = o[k + "_tr"];
      if (v && (!Array.isArray(v) || v.length)) return v;
    }
    return o[k];
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function paras(list) { return (list || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join(""); }
  function $(id) { return document.getElementById(id); }
  function cat(id) { return C.filter(function (c) { return c.id === id; })[0]; }
  function worksIn(id) { return W.filter(function (w) { return w.category === id; }); }
  function catUrl(id) { return "category.html?c=" + encodeURIComponent(id); }
  function workUrl(id) { return "work.html?id=" + encodeURIComponent(id); }
  // cover: if none is chosen, use the first image
  function firstImg(list) { return ((list || []).filter(function (im) { return !/\.(mp4|webm)$/i.test(im.src || "") && im.type !== "video"; })[0] || {}).src; }
  function coverOf(w) { return w.cover || firstImg(w.images) || firstImg(w.process) || ""; }
  function setText(id, v) { var el = $(id); if (el && v) el.textContent = v; }
  function setImg(id, v) { var el = $(id); if (el && v) el.src = v; }
  var params = new URLSearchParams(location.search);

  // fixed texts in the HTML: <span data-i18n="key">
  document.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = u(el.dataset.i18n); });

  setText("landing-name", t(S, "headline") || S.fullName);
  setText("landing-line", t(S, "tagline"));
  setText("landing-loc", (t(S, "location") || "").replace(" / ", " · "));
  setImg("landing-img", S.landingImage);
  setText("about-name", S.fullName);
  setImg("about-portrait", S.portrait);

  // gallery: image grid that opens in the lightbox. offset = position in the lightbox list.
  function isVid(im) { return im && (im.type === "video" || /\.(mp4|webm)$/i.test(im.src || "")); }
  function gallery(list, offset, cls) {
    return '<div class="gallery' + (cls ? " " + cls : "") + '">' + list.map(function (im, i) {
      var cap = t(im, "caption");
      var media = isVid(im)
        ? '<span class="vid"><video src="' + esc(im.src) + '#t=0.1" muted loop playsinline preload="metadata" aria-label="' + esc(t(im, "alt")) + '"></video></span>'
        : '<img src="' + esc(im.src) + '" alt="' + esc(t(im, "alt")) + '" loading="lazy" decoding="async">';
      return '<button type="button" data-i="' + (offset + i) + '">' + media + (cap ? '<span class="cap">' + esc(cap) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }
  // gallery videos play (silently) only while on screen
  function watchVideos() {
    var vids = document.querySelectorAll(".gallery video");
    if (!vids.length) return;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    vids.forEach(function (v) { v.muted = true; });
    if (reduce || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) e.target.play().catch(function () {}); else e.target.pause(); });
    }, { threshold: 0.25 });
    vids.forEach(function (v) { io.observe(v); });
  }

  /* ---------- live reload: only on the local preview (localhost) ---------- */
  if (location.hostname === "localhost") {
    var last = null;
    setInterval(function () {
      fetch("/__mtime", { cache: "no-store" }).then(function (r) { return r.text(); }).then(function (x) {
        if (last !== null && x !== last) location.reload();
        last = x;
      }).catch(function () {});
    }, 1000);
  }

  /* ---------- menu + language / theme switches, every page ---------- */
  var nav = $("nav");
  if (nav) {
    var here = document.body.dataset.page, activeCat = params.get("c");
    if (here === "work") {
      var cw = W.filter(function (w) { return w.id === params.get("id"); })[0];
      activeCat = cw && cw.category;
    }
    nav.innerHTML = C.map(function (c) {
      return '<a href="' + catUrl(c.id) + '"' + (c.id === activeCat ? ' aria-current="page"' : "") + ">" + esc(t(c, "title")) + "</a>";
    }).join("") + '<a href="about.html"' + (here === "about" ? ' aria-current="page"' : "") + ">" + u("about") + "</a>";

    var dark = root.dataset.theme === "dark";
    var tg = document.createElement("div");
    tg.className = "toggles";
    tg.innerHTML =
      '<button type="button" class="tg" id="lang-btn" title="' + u("switchLang") + '" aria-label="' + u("switchLang") + '">' +
      '<span' + (LANG === "en" ? ' class="on"' : "") + ">EN</span>/<span" + (LANG === "tr" ? ' class="on"' : "") + ">TR</span></button>" +
      '<button type="button" class="tg" id="theme-btn" title="' + u(dark ? "light" : "dark") + '" aria-label="' + u(dark ? "light" : "dark") + '">' +
      (dark ? "☀" : "☾") + "</button>";
    nav.parentNode.appendChild(tg);
    $("lang-btn").onclick = function () {
      try { localStorage.setItem("lang", LANG === "tr" ? "en" : "tr"); } catch (e) {}
      location.reload();
    };
    $("theme-btn").onclick = function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) {}
      this.textContent = next === "dark" ? "☀" : "☾";
      this.title = u(next === "dark" ? "light" : "dark");
      this.setAttribute("aria-label", this.title);
    };
  }

  /* ---------- footer, every page ---------- */
  var foot = $("footer");
  if (foot) {
    foot.innerHTML =
      "<span>© " + new Date().getFullYear() + " " + esc(S.fullName) + "</span>" +
      '<a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a>";
  }

  /* ---------- home: categories ---------- */
  var cats = $("categories");
  if (cats) {
    // "home": false → the category stays in the menu but gets no card on the home page
    cats.innerHTML = C.filter(function (c) { return c.home !== false; }).map(function (c, i) {
      // single-section archive (e.g. Paintings): count its images; multiple sections: count the sections
      var single = c.sections && c.sections.length === 1;
      var n = single ? (c.sections[0].items || []).length : c.sections ? c.sections.length : worksIn(c.id).length;
      var unit = c.sections && !single ? u(n === 1 ? "section" : "sections") : u(n === 1 ? "work" : "works");
      var img = c.image || (single && firstImg(c.sections[0].items)) || "";
      return (
        '<a class="cat" href="' + catUrl(c.id) + '">' +
        '<div class="cat-media">' + (img ? '<img src="' + esc(img) + '" alt=""' + (i > 1 ? ' loading="lazy"' : "") + ">" : "") + "</div>" +
        '<div class="cat-body"><span class="cat-num">0' + (i + 1) + "</span>" +
        '<h2 class="cat-title">' + esc(t(c, "title")) + "</h2>" +
        '<p class="cat-intro">' + esc(t(c, "intro")) + "</p>" +
        '<span class="cat-count">' + n + " " + unit + " →</span></div></a>"
      );
    }).join("");
  }

  /* ---------- category page ---------- */
  var catEl = $("category");
  if (catEl) {
    var c = cat(params.get("c"));
    if (!c) { catEl.innerHTML = "<p>" + u("notFound") + ' <a href="index.html">' + u("home") + "</a></p>"; }
    else if (c.sections) { renderSections(c); }
    else {
      document.title = t(c, "title") + " — " + S.name;
      catEl.innerHTML =
        '<header class="page-head"><h1 class="page-title">' + esc(t(c, "title")) + "</h1>" +
        '<p class="page-intro">' + esc(t(c, "intro")) + "</p></header>" +
        '<div class="rows">' + worksIn(c.id).map(function (w, i) {
          return (
            '<a class="row" href="' + workUrl(w.id) + '">' +
            '<div class="row-media"><img src="' + esc(coverOf(w)) + '" alt="' + esc(t(w, "title")) + '"' + (i > 0 ? ' loading="lazy"' : "") + "></div>" +
            '<div class="row-body"><span class="row-year">' + esc(w.year) + "</span>" +
            '<h2 class="row-title">' + esc(t(w, "title")) + "</h2>" +
            (t(w, "status") ? '<span class="tag">' + esc(t(w, "status")) + "</span>" : "") +
            '<p class="row-medium">' + esc(t(w, "medium")) + "</p>" +
            '<span class="more">' + u("viewWork") + "</span></div></a>"
          );
        }).join("") + "</div>";
    }
  }

  /* ---------- category with sub-sections (Drawings & Sketches) ---------- */
  function renderSections(c) {
    var s = c.sections.filter(function (x) { return x.id === params.get("s"); })[0] || c.sections[0];
    var single = c.sections.length === 1; // one section: no tabs, the category name stands for it
    document.title = (single || t(s, "title") === t(c, "title") ? "" : t(s, "title") + " — ") + t(c, "title") + " — " + S.name;
    var lb = [], body = "";

    if (s.fromWorks) {
      var withSketches = W.filter(function (w) { return w.process && w.process.length; });
      var sUrl = catUrl(c.id) + "&s=" + encodeURIComponent(s.id);
      var pw = withSketches.filter(function (w) { return w.id === params.get("p"); })[0];
      if (pw) {
        // one project's sketches on their own view (…&p=<work id>)
        document.title = t(pw, "title") + " — " + u("projSketches") + " — " + S.name;
        body = '<p class="back"><a href="' + sUrl + '">← ' + esc(u("allDrawings2")) + "</a></p>" +
          '<section class="proj"><header class="proj-head">' +
          '<h2 class="proj-title">' + esc(t(pw, "title")) + '</h2><span class="row-year">' + esc(pw.year) + "</span>" +
          '<a class="more" href="' + workUrl(pw.id) + '">' + u("viewProject") + "</a></header>" +
          gallery(pw.process, 0, "paper") + "</section>";
        lb = pw.process;
      } else {
        // first the drawings themselves, then small cards that open each project's sketches
        if (s.items && s.items.length) { body = gallery(s.items, 0, "paper"); lb = s.items; }
        if (withSketches.length) {
          body += '<section class="psk"><h2 class="psk-title">' + esc(u("projSketches")) + "</h2>" +
            '<div class="pcards">' + withSketches.map(function (w) {
              var n = w.process.length;
              return '<a class="pcard" href="' + sUrl + "&p=" + encodeURIComponent(w.id) + '">' +
                '<span class="pcard-img"><img src="' + esc(w.process[0].src) + '" alt="" loading="lazy"></span>' +
                '<span class="pcard-t">' + esc(t(w, "title")) + "</span>" +
                '<span class="pcard-n">' + n + " " + u(n === 1 ? "sketch" : "sketchesN") + " →</span></a>";
            }).join("") + "</div></section>";
        }
      }
    } else if (s.items && s.items.length) {
      // "paper": the drawing blends into the page (good for sketches). Not for paintings/photos.
      body = gallery(s.items, 0, c.paper ? "paper" : "");
      lb = s.items;
    } else {
      body = '<p class="empty">' + esc(u("comingSoon").replace("{x}", t(single ? c : s, "title").toLocaleLowerCase(LANG))) + "</p>";
    }

    catEl.innerHTML =
      '<header class="page-head"><h1 class="page-title">' + esc(t(c, "title")) + "</h1>" +
      '<p class="page-intro">' + esc(t(c, "intro") || "") + "</p></header>" +
      (single ? "" : '<nav class="subnav">' + c.sections.map(function (x) {
        return '<a href="' + catUrl(c.id) + "&s=" + encodeURIComponent(x.id) + '"' +
          (x === s ? ' aria-current="page"' : "") + ">" + esc(t(x, "title")) + "</a>";
      }).join("") + "</nav>") +
      (t(s, "intro") ? '<p class="sub-intro">' + esc(t(s, "intro")) + "</p>" : "") +
      '<div class="sub-body">' + body + "</div>";

    setupLightbox(lb);
    watchVideos();
  }

  /* ---------- work page ---------- */
  var workEl = $("work");
  if (workEl) {
    var idx = W.findIndex(function (w) { return w.id === params.get("id"); });
    if (idx < 0) { workEl.innerHTML = "<p>" + u("notFound") + ' <a href="index.html">' + u("home") + "</a></p>"; }
    else renderWork(W[idx]);
  }

  function renderWork(w) {
    var wc = cat(w.category), title = t(w, "title"), text = t(w, "text") || [];
    document.title = title + " — " + S.name;
    var desc = document.querySelector('meta[name="description"]');
    var summary = t(w, "summary") || text[0] || "";
    var rest = t(w, "summary") ? text : text.slice(1);
    if (desc) desc.setAttribute("content", summary.slice(0, 160));

    // project theme: the work's own theme, otherwise its series' theme ("none" = normal design)
    var ser = w.series && SER[w.series];
    var pt = w.theme || (ser && ser.theme) || "";
    if (pt && pt !== "none") document.body.dataset.ptheme = pt;
    var deco = "";
    if (pt === "crt") deco = "C:\\&gt; RUN " + esc(w.id.toUpperCase().replace(/-/g, "_")) + ".EXE";
    if (pt === "telegraph") deco = esc(morse(w.title));

    var html =
      '<figure class="hero"><img src="' + esc(coverOf(w)) + '" alt="' + esc(title) + '"></figure>' +
      '<section class="work-head">' +
      "<div>" + (wc ? '<a class="crumb" href="' + catUrl(wc.id) + '">← ' + esc(t(wc, "title")) + "</a>" : "") +
      (deco ? '<p class="pt-deco" aria-hidden="true">' + deco + "</p>" : "") +
      '<h1 class="work-title">' + esc(title) + "</h1>" +
      '<dl class="facts"><dt>' + u("year") + "</dt><dd>" + esc(w.year) + "</dd>" +
      (t(w, "status") ? "<dt>" + u("status") + "</dt><dd>" + esc(t(w, "status")) + "</dd>" : "") +
      "<dt>" + u("medium") + "</dt><dd>" + esc(t(w, "medium")) + "</dd></dl></div>" +
      '<div class="prose"><p class="lead">' + esc(summary) + "</p>" +
      (rest.length ? '<details class="fulltext"><summary>' + u("readFull") + "</summary>" + paras(rest) + "</details>" : "") +
      "</div></section>";

    // YouTube player: a thumbnail button, swapped for the real player only on click
    function ytBox(id, cls, label) {
      return '<div class="video' + (cls ? " " + cls : "") + '"><button type="button" data-yt="' + esc(id) +
        '" style="background-image:url(https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg)" aria-label="' + esc(label || u("play")) + '"></button></div>';
    }
    if (w.video) html += ytBox(w.video);

    var imgs = w.images || [], proc = w.process || [];
    if (imgs.length) html += gallery(imgs, 0);

    if (proc.length || w.processVideo) {
      html += '<section class="process"><header class="proc-head"><h2 class="proc-title">' + esc(u("sketches")) + "</h2>" +
        '<a class="more" href="' + catUrl("drawings") + '">' + u("allDrawings") + "</a></header>" +
        (w.processVideo ? '<figure class="proc-video">' + ytBox(w.processVideo, "", u("procVideo")) +
          '<figcaption class="cap">' + esc(u("procVideo")) + "</figcaption></figure>" : "") +
        (proc.length ? gallery(proc, imgs.length, "paper") : "") + "</section>";
    }

    if (ser) {
      html += '<details class="series"><summary>' + u("partOf") + " " + esc(t(ser, "title")) + " — " + u("readSeries") + "</summary>" +
        '<div class="series-body prose">' + paras(t(ser, "text")) + "</div></details>";
    }

    html += pagers(w, ser);

    workEl.innerHTML = html;

    workEl.querySelectorAll("[data-yt]").forEach(function (vb) { vb.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(vb.dataset.yt) + "?autoplay=1&rel=0";
      f.title = title + " video";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      vb.replaceWith(f);
    }); });

    setupLightbox(imgs.concat(proc));
    watchVideos();
  }

  /* ---------- previous / next ----------
     Series row: inside the series, older ← → newer (by year), no wrap-around.
     Projects row: between projects; a series counts as ONE project (placed where its first work is
     in the site order, linked to its newest work). Works without a series get only this row. */
  function yearOf(x) { var m = String(x.year || "").match(/\d{4}/); return m ? +m[0] : 9999; }
  function seriesWorks(id) {
    return W.filter(function (x) { return x.series === id; })
      .sort(function (a, b) { return (yearOf(a) - yearOf(b)) || (W.indexOf(a) - W.indexOf(b)); });
  }
  function pagers(w, ser) {
    var units = [], seen = {};
    W.forEach(function (x) {
      var sw = x.series && SER[x.series] ? seriesWorks(x.series) : [];
      if (sw.length > 1) {
        if (seen[x.series]) return;
        seen[x.series] = true;
        units.push({ works: sw, link: sw[sw.length - 1] });
      } else units.push({ works: [x], link: x });
    });
    var ui = units.findIndex(function (un) { return un.works.indexOf(w) >= 0; });
    var pu = units[(ui - 1 + units.length) % units.length], nu = units[(ui + 1) % units.length];
    function link(x, dir, cls) {
      if (!x) return "<span></span>";
      return '<a' + (cls ? ' class="' + cls + '"' : "") + ' href="' + workUrl(x.id) + '">' +
        (dir < 0 ? "← " : "") + esc(t(x, "title")) + (dir > 0 ? " →" : "") + "</a>";
    }
    var out = "", mine = units[ui].works;
    if (mine.length > 1) {
      var k = mine.indexOf(w);
      out += '<nav class="pager">' + link(mine[k - 1], -1) +
        '<span class="pager-mid">' + esc(u("seriesOf").replace("{x}", t(ser, "title"))) + " · " + (k + 1) + " / " + mine.length + "</span>" +
        link(mine[k + 1], 1, "pager-next") + "</nav>";
    }
    if (units.length > 1) {
      var two = mine.length > 1;
      out += '<nav class="pager' + (two ? " pager-sub" : "") + '">' + link(pu.link, -1) +
        (two ? '<span class="pager-mid">' + esc(u("otherWorks")) + "</span>" : "") +
        link(nu.link, 1, "pager-next") + "</nav>";
    }
    return out;
  }

  // text → Morse code (for the telegraph theme)
  function morse(s) {
    var M = { a: ".-", b: "-...", c: "-.-.", d: "-..", e: ".", f: "..-.", g: "--.", h: "....", i: "..", j: ".---", k: "-.-",
      l: ".-..", m: "--", n: "-.", o: "---", p: ".--.", q: "--.-", r: ".-.", s: "...", t: "-", u: "..-", v: "...-", w: ".--",
      x: "-..-", y: "-.--", z: "--..", "ç": "-.-..", "ğ": "--.-.", "ı": "..", "ö": "---.", "ş": ".--..", "ü": "..--",
      0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----." };
    return String(s).toLocaleLowerCase("tr").split("").map(function (ch) {
      return ch === " " ? "/" : (M[ch] || "");
    }).filter(Boolean).join(" ").replace(/-/g, "−").replace(/\./g, "·");
  }

  function setupLightbox(images) {
    var dlg = $("lightbox");
    if (!dlg || !images.length || typeof dlg.showModal !== "function") return;
    var img = dlg.querySelector("img"), cap = dlg.querySelector(".lb-caption"), cur = 0;
    // short videos open here with sound and controls
    var vid = dlg.querySelector("video");
    if (!vid) { vid = document.createElement("video"); vid.controls = true; vid.playsInline = true; vid.hidden = true; img.after(vid); }
    function show(i) {
      cur = (i + images.length) % images.length;
      var im = images[cur], v = isVid(im);
      vid.pause();
      img.hidden = v; vid.hidden = !v;
      if (v) { vid.src = im.src; vid.setAttribute("aria-label", t(im, "alt") || ""); vid.muted = false; vid.play().catch(function () {}); }
      else { vid.removeAttribute("src"); vid.load(); img.src = im.src; img.alt = t(im, "alt") || ""; }
      cap.textContent = (cur + 1) + " / " + images.length + " — " + (t(im, "caption") || t(im, "alt") || "");
    }
    document.querySelectorAll(".gallery [data-i]").forEach(function (b) {
      b.addEventListener("click", function () { show(+b.dataset.i); dlg.showModal(); });
    });
    dlg.addEventListener("close", function () { vid.pause(); });
    dlg.querySelector(".lb-close").onclick = function () { dlg.close(); };
    dlg.querySelector(".lb-prev").onclick = function () { show(cur - 1); };
    dlg.querySelector(".lb-next").onclick = function () { show(cur + 1); };
    img.onclick = function () { show(cur + 1); };
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });
    var x0 = null;
    dlg.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- about page ---------- */
  var about = $("about-text");
  if (about) {
    var bg = t(S, "background");
    about.innerHTML = paras(t(S, "statement")) +
      (bg && bg.length ? '<p class="section-label" style="margin-top:2em">' + u("background") + "</p>" + paras(bg) : "");
    $("about-facts").innerHTML =
      "<dt>" + u("born") + "</dt><dd>" + esc(t(S, "born")) + "</dd>" +
      "<dt>" + u("basedIn") + "</dt><dd>" + esc(t(S, "location")) + "</dd>" +
      (t(S, "currently") ? "<dt>" + u("currently") + "</dt><dd>" + esc(t(S, "currently")) + "</dd>" : "") +
      "<dt>" + u("email") + '</dt><dd><a href="mailto:' + esc(S.email) + '">' + esc(S.email) + "</a></dd>" +
      (S.social || []).map(function (s) {
        return "<dt>" + esc(s.label) + '</dt><dd><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
          esc(s.url.replace(/^https?:\/\/(www\.)?/, "")) + "</a></dd>";
      }).join("");

    var cv = S.cv || {};
    var blocks = [["education", cv.education], ["exhibitions", cv.exhibitions]];
    var cvHtml = blocks.filter(function (b) { return b[1] && b[1].length; }).map(function (b) {
      return '<p class="section-label">' + u(b[0]) + '</p><ul class="cv-list">' + b[1].map(function (r) {
        return '<li><span class="y">' + esc(r.year) + "</span><span>" + esc(t(r, "text")) + "</span></li>";
      }).join("") + "</ul>";
    }).join("");
    var skills = t(S, "skills");
    if (skills && skills.length) {
      cvHtml += '<p class="section-label">' + u("skills") + '</p><ul class="skills">' + skills.map(function (s) {
        return "<li>" + esc(s) + "</li>";
      }).join("") + "</ul>";
    }
    cvHtml += '<p class="section-label">' + u("worksList") + '</p><ul class="cv-list">' + W.map(function (w) {
      return '<li><span class="y">' + esc(w.year) + '</span><a href="' + workUrl(w.id) + '">' + esc(t(w, "title")) + "</a></li>";
    }).join("") + "</ul>";
    if (!(cv.education || []).length && !(cv.exhibitions || []).length) {
      cvHtml = '<p class="placeholder">' + u("cvSoon") + "</p>" + cvHtml;
    }
    $("cv").innerHTML = cvHtml;
  }
})();
