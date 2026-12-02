/*
  PV 커미션 상세페이지 - 아트머그 페이지용 스크립트
  - iframe 높이를 내용에 맞춰 늘려서 스크롤바를 하나로 만들어요.
  - 아트머그의 '내용 더 보기' 접힘을 풀어요.
  - 스크롤하면 위쪽 메뉴를 아트머그 화면에 고정해서 부드럽게 따라오게 해요.
  - 메뉴를 누르면 아트머그 페이지가 그 위치로 스크롤돼요.
*/
(function () {
  if (window.__pvCommissionParent) return;
  window.__pvCommissionParent = true;

  var CHILD_ORIGIN = "https://hwibi.github.io";
  var CHILD_PATH = "/pv";
  var MIN_HEIGHT = 600;

  var layout = null;   // { navTop, navHeight, sections: [{name, top}] }
  var bar = null, barInner = null, fill = null, buttons = [], active = -1;

  function findFrame() {
    var frames = document.getElementsByTagName("iframe");
    for (var i = 0; i < frames.length; i++) {
      var src = frames[i].getAttribute("src") || "";
      if (src.indexOf(CHILD_ORIGIN + CHILD_PATH) === 0) return frames[i];
    }
    return null;
  }

  function addStyle() {
    if (document.getElementById("pv-commission-style")) return;
    var st = document.createElement("style");
    st.id = "pv-commission-style";
    st.textContent =
      // 아트머그 '내용 더 보기' 접힘 풀기
      ".detailinfo,.detailinfo.showstep1,.detailinfo .showcontent{max-height:none!important;overflow:visible!important}" +
      ".detailinfo .btn_open_btn,.detailinfo .btn_open,.detailinfo .btn_close{display:none!important}" +
      // 고정 메뉴
      ".pvc-bar{position:fixed;top:0;z-index:2147483000;box-sizing:border-box;background:#F3F1FB;" +
      "box-shadow:0 6px 14px -10px rgba(33,27,64,.35);opacity:0;transform:translateY(-100%);pointer-events:none;" +
      "transition:opacity .18s ease,transform .18s ease;" +
      "font-family:'Pretendard Variable',Pretendard,-apple-system,BlinkMacSystemFont,'Apple SD Gothic Neo','Malgun Gothic',sans-serif}" +
      ".pvc-bar.pvc-on{opacity:1;transform:none;pointer-events:auto}" +
      ".pvc-in{position:relative;max-width:880px;margin:0 auto;padding:14px 22px 12px;box-sizing:border-box}" +
      ".pvc-rail{position:relative}" +
      ".pvc-track{position:absolute;top:11px;height:4px;border-radius:4px;background:#DCD7EF}" +
      ".pvc-track i{display:block;height:100%;width:0;border-radius:4px;background:#F0408A;transition:width .3s ease}" +
      ".pvc-marks{position:relative;display:grid;margin:0;padding:0;list-style:none}" +
      ".pvc-marks li{margin:0;padding:0;list-style:none}" +
      ".pvc-marks button{display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;margin:0;padding:0;border:0;background:none;" +
      "font:inherit;font-size:13px;font-weight:600;line-height:1.4;color:#6E6890;cursor:pointer}" +
      ".pvc-dot{width:26px;height:26px;box-sizing:border-box;border-radius:50%;background:#F3F1FB;border:3px solid #DCD7EF;transition:border-color .2s,background .2s}" +
      ".pvc-marks button.pvc-done .pvc-dot{border-color:#F0408A;background:#F0408A}" +
      ".pvc-marks button[aria-current='true']{color:#211B40}" +
      ".pvc-marks button[aria-current='true'] .pvc-dot{border-color:#F0408A;background:#fff;box-shadow:0 0 0 5px #FDE6F0}" +
      ".pvc-marks button:focus-visible{outline:3px solid #F0408A;outline-offset:2px;border-radius:6px}" +
      "@media (max-width:640px){.pvc-in{padding:12px 14px 10px}.pvc-track{top:9px}" +
      ".pvc-marks button{font-size:10.5px;letter-spacing:-.03em}.pvc-dot{width:22px;height:22px}}" +
      "@media (prefers-reduced-motion:reduce){.pvc-bar,.pvc-track i,.pvc-dot{transition:none}}";
    (document.head || document.documentElement).appendChild(st);
  }

  function unfold() {
    addStyle();
    var d = document.querySelector(".detailinfo");
    if (d) d.classList.remove("showstep1");
  }

  function buildBar() {
    if (bar || !layout || !layout.sections.length) return;
    var n = layout.sections.length;
    bar = document.createElement("nav");
    bar.className = "pvc-bar";
    bar.setAttribute("aria-label", "섹션 바로가기");
    barInner = document.createElement("div");
    barInner.className = "pvc-in";
    var track = document.createElement("div");
    track.className = "pvc-track";
    track.style.left = track.style.right = (50 / n) + "%";
    fill = document.createElement("i");
    track.appendChild(fill);
    var ul = document.createElement("ul");
    ul.className = "pvc-marks";
    ul.style.gridTemplateColumns = "repeat(" + n + ",1fr)";
    buttons = [];
    layout.sections.forEach(function (s, i) {
      var li = document.createElement("li");
      var b = document.createElement("button");
      b.type = "button";
      var dot = document.createElement("span");
      dot.className = "pvc-dot";
      b.appendChild(dot);
      b.appendChild(document.createTextNode(String(s.name)));
      b.addEventListener("click", function () { goTo(i); });
      li.appendChild(b);
      ul.appendChild(li);
      buttons.push(b);
    });
    var rail = document.createElement("div");
    rail.className = "pvc-rail";
    rail.appendChild(track);
    rail.appendChild(ul);
    barInner.appendChild(rail);
    bar.appendChild(barInner);
    document.body.appendChild(bar);
  }

  function goTo(i) {
    var f = findFrame();
    if (!f || !layout || !layout.sections[i]) return;
    var barH = bar ? bar.offsetHeight : 0;
    var y = window.pageYOffset + f.getBoundingClientRect().top + layout.sections[i].top - barH - 8;
    var smooth = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? "smooth" : "auto" });
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    buttons.forEach(function (b, j) {
      if (j === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      b.className = j < i ? "pvc-done" : "";
    });
    if (fill) fill.style.width = (i / Math.max(1, buttons.length - 1) * 100) + "%";
  }

  function update() {
    var f = findFrame();
    if (!f) return;
    var r = f.getBoundingClientRect();
    if (f.contentWindow) {
      f.contentWindow.postMessage({
        source: "pv-commission-parent", type: "viewport",
        iframeTop: r.top, viewportHeight: window.innerHeight
      }, CHILD_ORIGIN);
    }
    if (!bar || !layout) return;

    // iframe 안의 원래 메뉴가 화면 위로 지나가면 고정 메뉴를 보여 줘요.
    var barH = bar.offsetHeight || layout.navHeight;
    var show = r.top + layout.navTop + layout.navHeight <= 0 && r.bottom > barH + 40;
    bar.classList.toggle("pvc-on", show);
    bar.style.left = r.left + "px";
    bar.style.width = r.width + "px";

    // 지금 보고 있는 섹션
    var line = -r.top + window.innerHeight * 0.4, idx = 0;
    layout.sections.forEach(function (s, i) { if (s.top <= line) idx = i; });
    if (r.bottom <= window.innerHeight + 4) idx = layout.sections.length - 1;
    setActive(idx);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }

  window.addEventListener("message", function (e) {
    if (e.origin !== CHILD_ORIGIN) return;
    var f = findFrame();
    if (!f || e.source !== f.contentWindow) return;
    var d = e.data;
    if (!d || d.source !== "pv-commission") return;

    if (d.type === "height") {
      var h = Math.max(MIN_HEIGHT, Math.ceil(Number(d.height) || 0));
      if (Math.abs((parseInt(f.style.height, 10) || 0) - h) < 2) return;
      f.style.height = h + "px";
      f.setAttribute("height", h);
      f.setAttribute("scrolling", "no");
      f.style.display = "block";
      f.style.width = "100%";
      f.style.border = "0";
      update();
    }

    if (d.type === "layout" && d.sections && d.sections.length) {
      layout = {
        navTop: Number(d.navTop) || 0,
        navHeight: Number(d.navHeight) || 0,
        sections: d.sections.slice(0, 12).map(function (s) {
          return { name: String(s.name).slice(0, 20), top: Number(s.top) || 0 };
        })
      };
      buildBar();
      update();
    }

    if (d.type === "scrollTo") {
      // iframe 안의 메뉴를 눌렀을 때
      var top = Number(d.top) || 0, nav = Number(d.navHeight) || 0;
      var y = window.pageYOffset + f.getBoundingClientRect().top + top - nav - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  function start() {
    if (!document.body) return;
    unfold();
    update();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  [300, 1000, 2500].forEach(function (t) { setTimeout(start, t); });
})();
