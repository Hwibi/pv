/*
  PV 커미션 상세페이지 - 아트머그 페이지용 스크립트
  - iframe 높이를 내용에 맞춰 늘려서 스크롤바를 하나로 만들어요.
  - 아트머그의 '내용 더 보기' 접힘을 풀어요.
  - 위쪽 메뉴를 누르면 아트머그 페이지가 그 위치로 스크롤돼요.
*/
(function () {
  if (window.__pvCommissionParent) return;
  window.__pvCommissionParent = true;

  var CHILD_ORIGIN = "https://hwibi.github.io";
  var CHILD_PATH = "/pv";
  var MIN_HEIGHT = 600;

  function findFrame() {
    var frames = document.getElementsByTagName("iframe");
    for (var i = 0; i < frames.length; i++) {
      var src = frames[i].getAttribute("src") || "";
      if (src.indexOf(CHILD_ORIGIN + CHILD_PATH) === 0) return frames[i];
    }
    return null;
  }

  // 아트머그 '내용 더 보기' 접힘 풀기
  function unfold() {
    if (!document.getElementById("pv-commission-style")) {
      var st = document.createElement("style");
      st.id = "pv-commission-style";
      st.textContent =
        ".detailinfo,.detailinfo.showstep1,.detailinfo .showcontent{max-height:none!important;overflow:visible!important}" +
        ".detailinfo .btn_open_btn,.detailinfo .btn_open,.detailinfo .btn_close{display:none!important}";
      (document.head || document.documentElement).appendChild(st);
    }
    var d = document.querySelector(".detailinfo");
    if (d) d.classList.remove("showstep1");
  }

  function sendViewport() {
    var f = findFrame();
    if (!f || !f.contentWindow) return;
    var r = f.getBoundingClientRect();
    f.contentWindow.postMessage({
      source: "pv-commission-parent",
      type: "viewport",
      iframeTop: r.top,
      viewportHeight: window.innerHeight
    }, CHILD_ORIGIN);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; sendViewport(); });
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
      sendViewport();
    }

    if (d.type === "scrollTo") {
      var top = Number(d.top) || 0, nav = Number(d.navHeight) || 0;
      var y = window.pageYOffset + f.getBoundingClientRect().top + top - nav - 8;
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  function start() {
    unfold();
    sendViewport();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
  [300, 1000, 2500].forEach(function (t) { setTimeout(start, t); });
})();
