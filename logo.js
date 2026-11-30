/* BreakBite logo
   - Click "Bite": the cookie chomps, then the site opens (home.html)
   - Click the cookie 3 times (quickly): the secret game opens (game.html) */
(function () {
  var bite = document.getElementById("bbBite");
  var cookie = document.getElementById("bbCookie");
  var hint = document.getElementById("bbHint");
  if (!bite || !cookie) return;

  var HOME = "home.html";
  var GAME = "game.html";
  var TAPS_NEEDED = 3;      // how many cookie clicks open the game
  var TAP_WINDOW = 1500;    // ms: the clicks must come within this time of each other

  var busy = false;
  var taps = 0;
  var tapTimer = null;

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

  // ---- Bite button: open the site ----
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

  // ---- Cookie: 3 quick clicks open the game ----
  cookie.style.cursor = "pointer";
  cookie.addEventListener("click", function () {
    if (busy) return;
    taps++;
    clearTimeout(tapTimer);
    chomp();
    var p = center(cookie);

    if (taps >= TAPS_NEEDED) {
      busy = true;
      if (hint) hint.classList.add("bb-hide");
      crumbs(p.x, p.y, 14);
      setTimeout(function () { window.location.href = GAME; }, 800);
      return;
    }

    crumbs(p.x, p.y, 4);
    // too slow: start counting again
    tapTimer = setTimeout(function () {
      taps = 0;
      cookie.classList.remove("bb-chomp");
    }, TAP_WINDOW);
  });
})();