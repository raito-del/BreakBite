/* BreakBite logo
   - Click "Bite": the cookie chomps, then the site opens (home.html)
   - Click the cookie 3 times quickly (hidden feature, nothing is shown on screen):
     the cookie flies to the middle, grows, pops, small cookies rain from the top,
     a gold "iris" closes over the screen and opens again on the game (game.html).
   Only this file is needed. The styles for the intro are added from here. */
(function () {
  var bite = document.getElementById("bbBite");
  var cookie = document.getElementById("bbCookie");
  var hint = document.getElementById("bbHint");
  if (!bite || !cookie) return;

  var HOME = "home.html";
  var GAME = "game.html";
  var TAPS_NEEDED = 3;      // cookie clicks that open the game
  var TAP_WINDOW = 1500;    // ms: the clicks must come close together
  var RAIN_COUNT = 48;      // small cookies that fall

  var busy = false;
  var taps = 0;
  var tapTimer = null;
  var COLORS = ["#f2b33d", "#3b2314", "#d9482b", "#cfeab0"];
  var REDUCE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* ---------- styles for the intro (added once, from here) ---------- */
  var st = document.createElement("style");
  st.textContent =
    ".bbx-mc{position:fixed;top:0;border-radius:50%;border:3px solid #3b2314;z-index:65;pointer-events:none;" +
      "background:radial-gradient(circle at 30% 35%,#3b2314 0 7%,transparent 8%),radial-gradient(circle at 66% 30%,#3b2314 0 7%,transparent 8%),radial-gradient(circle at 48% 68%,#3b2314 0 7%,transparent 8%),#f2b33d}" +
    ".bbx-pc{position:fixed;left:50%;top:50%;z-index:68;pointer-events:none;border:3px solid #3b2314;border-radius:5px}" +
    ".bbx-ring{position:fixed;left:50%;top:50%;width:80px;height:80px;margin:-40px 0 0 -40px;border:7px solid #3b2314;border-radius:50%;z-index:67;pointer-events:none}" +
    ".bbx-flash{position:fixed;inset:0;background:#fff;z-index:66;pointer-events:none}" +
    ".bbx-iris{position:fixed;inset:0;background:#f2b33d;z-index:90;display:none;align-items:center;justify-content:center;pointer-events:none}" +
    ".bbx-tc{display:flex;flex-direction:column;align-items:center;gap:12px;color:#3b2314;font-family:'Trebuchet MS','Segoe UI',system-ui,sans-serif;transition:opacity .25s}" +
    ".bbx-tc b{font-size:clamp(34px,7vw,60px);font-weight:900;letter-spacing:-2px}" +
    ".bbx-dots{display:flex;gap:8px}" +
    ".bbx-dots i{width:14px;height:14px;border-radius:50%;background:#3b2314;animation:bbx-bob .7s ease-in-out infinite}" +
    ".bbx-dots i:nth-child(2){animation-delay:.12s}.bbx-dots i:nth-child(3){animation-delay:.24s}" +
    "@keyframes bbx-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}" +
    ".bbx-game{position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff3dc;z-index:40;visibility:hidden}";
  document.head.appendChild(st);

  /* ---------- small helpers ---------- */
  function crumbs(x, y, n) {
    for (var i = 0; i < n; i++) {
      var c = document.createElement("span");
      c.className = "bb-crumb";
      var angle = (Math.PI * 2 / n) * i + Math.random() * 0.4;
      var dist = 60 + Math.random() * 60;
      c.style.left = x + "px";
      c.style.top = y + "px";
      c.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      c.style.setProperty("--dy", Math.sin(angle) * dist + "px");
      document.body.appendChild(c);
      setTimeout(function (el) { el.remove(); }.bind(null, c), 900);
    }
  }
  function center(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  function chomp() {
    cookie.classList.remove("bb-chomp");
    void cookie.getBoundingClientRect(); // restart the animation
    cookie.classList.add("bb-chomp");
  }
  function removeOnFinish(anim, el) { anim.onfinish = function () { el.remove(); }; }

  /* ---------- the pop ---------- */
  function pop(vw, vh) {
    var fl = document.createElement("div");
    fl.className = "bbx-flash";
    document.body.appendChild(fl);
    removeOnFinish(fl.animate([{ opacity: 0.85 }, { opacity: 0 }], { duration: 300, easing: "ease-out" }), fl);

    var ring = document.createElement("div");
    ring.className = "bbx-ring";
    document.body.appendChild(ring);
    removeOnFinish(ring.animate(
      [{ transform: "scale(.5)", opacity: 1 }, { transform: "scale(" + (Math.max(vw, vh) / 40) + ")", opacity: 0 }],
      { duration: 700, easing: "cubic-bezier(.1,.7,.3,1)" }), ring);

    for (var i = 0; i < 26; i++) {
      var p = document.createElement("div");
      p.className = "bbx-pc";
      var s = rnd(14, 40);
      p.style.width = s + "px";
      p.style.height = s * rnd(0.5, 1) + "px";
      p.style.background = COLORS[i % COLORS.length];
      p.style.marginLeft = -s / 2 + "px";
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2;
      var d = rnd(0.25, 0.7) * Math.min(vw, vh) * 1.3;
      removeOnFinish(p.animate([
        { transform: "translate(0,0) rotate(0) scale(1)", opacity: 1 },
        { transform: "translate(" + Math.cos(a) * d + "px," + Math.sin(a) * d + "px) rotate(" + rnd(-540, 540) + "deg) scale(.6)", opacity: 0 }
      ], { duration: rnd(700, 1100), easing: "cubic-bezier(.1,.8,.3,1)" }), p);
    }
    document.body.animate([
      { transform: "translate(0,0)" }, { transform: "translate(-7px,5px)" },
      { transform: "translate(6px,-5px)" }, { transform: "translate(-3px,2px)" }, { transform: "none" }
    ], { duration: 350 });
  }

  /* ---------- the rain of small cookies ---------- */
  function rain(vh) {
    var end = 0;
    for (var i = 0; i < RAIN_COUNT; i++) {
      var m = document.createElement("div");
      m.className = "bbx-mc";
      var s = rnd(22, 48);
      m.style.width = m.style.height = s + "px";
      m.style.left = rnd(-2, 100) + "vw";
      document.body.appendChild(m);
      var delay = rnd(0, 900), dur = rnd(1100, 1900);
      end = Math.max(end, delay + dur);
      removeOnFinish(m.animate([
        { transform: "translate(0,-90px) rotate(0)" },
        { transform: "translate(" + rnd(-60, 60) + "px," + (vh + 120) + "px) rotate(" + rnd(-540, 540) + "deg)" }
      ], { duration: dur, delay: delay, easing: "cubic-bezier(.45,0,.9,.55)", fill: "both" }), m);
    }
    return end;
  }

  /* ---------- the game page is loaded behind the gold screen ---------- */
  var frame = null, frameLoaded = false;
  function preloadGame() {
    frame = document.createElement("iframe");
    frame.className = "bbx-game";
    frame.title = "Break Dish";
    frame.onload = function () { frameLoaded = true; };
    frame.src = GAME;
    document.body.appendChild(frame);
  }

  // Links inside the game (Order, Home...) should open in the whole window, not inside the frame.
  // This works when the site is on a web server (GitHub Pages). If it is not possible, we simply
  // open game.html normally.
  function frameReady() {
    try {
      var d = frame.contentDocument;
      if (!d || !d.head) return false;
      var b = d.createElement("base");
      b.target = "_top";
      d.head.insertBefore(b, d.head.firstChild);
      return true;
    } catch (e) { return false; }
  }

  /* ---------- the gold iris: closes over the screen, then opens on the game ---------- */
  function irisTo(iris, from, to, ms, ease, done) {
    var t0 = null;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min((t - t0) / ms, 1);
      var r = from + (to - from) * ease(k);
      var m = "radial-gradient(circle at 50% 50%, transparent " + r + "px, #000 " + (r + 1) + "px)";
      iris.style.webkitMaskImage = m;
      iris.style.maskImage = m;
      if (k < 1) requestAnimationFrame(step); else if (done) done();
    })(performance.now());
  }

  function irisSequence(vw, vh) {
    var R0 = Math.hypot(vw, vh) / 2 + 30;
    var iris = document.createElement("div");
    iris.className = "bbx-iris";
    iris.setAttribute("aria-hidden", "true");
    iris.innerHTML =
      '<div class="bbx-tc">' +
        '<svg width="84" height="84" viewBox="0 0 100 100"><circle cx="50" cy="50" r="42" fill="#fff5e6" stroke="#3b2314" stroke-width="6"/>' +
        '<circle cx="34" cy="40" r="5" fill="#3b2314"/><circle cx="58" cy="32" r="5" fill="#3b2314"/>' +
        '<circle cx="52" cy="62" r="5" fill="#3b2314"/><circle cx="72" cy="52" r="5" fill="#3b2314"/></svg>' +
        '<b>Break Dish</b><div class="bbx-dots"><i></i><i></i><i></i></div></div>';
    var tc = iris.firstChild;
    var m0 = "radial-gradient(circle at 50% 50%, transparent " + R0 + "px, #000 " + (R0 + 1) + "px)";
    iris.style.webkitMaskImage = m0;
    iris.style.maskImage = m0;
    iris.style.display = "flex";
    document.body.appendChild(iris);

    irisTo(iris, R0, 0, 650, function (k) { return k * k; }, function () {
      // the screen is gold now. Wait for the game to be ready (max 6 seconds).
      var waited = 0;
      (function check() {
        if (frameLoaded && frameReady()) { reveal(); return; }
        waited += 100;
        if (waited >= 6000 || frameLoaded) { window.location.href = GAME; return; }
        setTimeout(check, 100);
      })();
    });

    function reveal() {
      setTimeout(function () {
        frame.style.visibility = "visible";
        tc.style.opacity = 0;
        setTimeout(function () {
          irisTo(iris, 0, R0, 800, function (k) { return 1 - Math.pow(1 - k, 3); }, function () {
            iris.remove();
            try { history.replaceState(null, "", GAME); } catch (e) {}
            try { frame.contentWindow.focus(); } catch (e) {}
          });
        }, 250);
      }, 700);
    }
  }

  /* ---------- the whole intro ---------- */
  function runIntro() {
    busy = true;
    if (hint) hint.classList.add("bb-hide");
    if (REDUCE) { window.location.href = GAME; return; }

    var vw = window.innerWidth, vh = window.innerHeight;
    document.body.style.overflow = "hidden";

    var wrap = cookie.closest(".bb-logo-wrap") || cookie.parentNode;
    wrap.style.transition = "opacity .45s ease";
    wrap.style.opacity = "0";

    var r = cookie.getBoundingClientRect();
    var clone = cookie.cloneNode(true);
    clone.removeAttribute("id");
    clone.setAttribute("class", "");
    clone.style.cssText = "position:fixed;left:" + r.left + "px;top:" + r.top + "px;width:" + r.width +
      "px;height:" + r.height + "px;z-index:70;overflow:visible;transform-origin:50% 50%";
    document.body.appendChild(clone);
    cookie.style.opacity = "0";

    var S = Math.min(vw, vh) * 0.62 / r.width;
    var dx = vw / 2 - (r.left + r.width / 2);
    var dy = vh / 2 - (r.top + r.height / 2);
    function T(s, rot) { return "translate(" + dx + "px," + dy + "px) scale(" + s + ") rotate(" + (rot || 0) + "deg)"; }

    // 1. fly to the middle and grow
    var grow = clone.animate([
      { transform: "translate(0,0) scale(1) rotate(0)" },
      { transform: T(S * 1.08, -10), offset: 0.72 },
      { transform: T(S, 0) }
    ], { duration: 850, easing: "cubic-bezier(.25,.9,.3,1.1)", fill: "forwards" });

    grow.onfinish = function () {
      // 2. swell and shake
      var swell = clone.animate([
        { transform: T(S, 0) }, { transform: T(S * 1.06, -3) }, { transform: T(S * 1.12, 3) },
        { transform: T(S * 1.2, -5) }, { transform: T(S * 1.34, 5) }
      ], { duration: 750, easing: "ease-in", fill: "forwards" });

      swell.onfinish = function () {
        // 3. pop
        clone.remove();
        pop(vw, vh);
        // 4. rain, and start loading the game behind the scenes
        setTimeout(function () {
          preloadGame();
          var total = rain(vh);
          // 5. gold iris closes, then opens on the game
          setTimeout(function () { irisSequence(vw, vh); }, Math.max(1200, total - 500));
        }, 250);
      };
    };
  }

  /* ---------- Bite button: open the site ---------- */
  bite.addEventListener("click", function () {
    if (busy) return;
    busy = true;
    if (hint) hint.classList.add("bb-hide");
    bite.classList.add("bb-pressed");
    chomp();
    var p = center(bite);
    crumbs(p.x, p.y, 9);
    setTimeout(function () { window.location.href = HOME; }, 800);
  });

  /* ---------- Cookie: 3 quick clicks start the intro (hidden, nothing on screen) ---------- */
  cookie.style.cursor = "pointer";
  cookie.addEventListener("click", function () {
    if (busy) return;
    taps++;
    clearTimeout(tapTimer);
    chomp();
    var p = center(cookie);

    if (taps >= TAPS_NEEDED) {
      busy = true;
      crumbs(p.x, p.y, 10);
      setTimeout(runIntro, 250);
      return;
    }

    crumbs(p.x, p.y, 4);
    tapTimer = setTimeout(function () {   // too slow: start counting again
      taps = 0;
      cookie.classList.remove("bb-chomp");
    }, TAP_WINDOW);
  });
})();