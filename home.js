// ClickClack home page: a stapler you can press, and the app's looks on the page itself.
(function () {
  var root = document.documentElement, $ = function (s) { return document.querySelector(s); };
  var dark = { glass: "blackGlass", classic: "leather", mhz: "afterHours", mono: "monoDark" };
  var names = { glass: "Glass", classic: "Classic", mhz: "90s PC", mono: "128K" };
  var say = {
    glass: ["Blue sky, bubbles and glossy glass, straight out of the early 2000s.", "Black glass, with green light rolling through it."],
    classic: ["A wooden desk and a leather mat. The one that started it all.", "Black leather and dark wood, for working late."],
    mhz: ["Grey windows, chunky buttons and all the megahertz you could want.", "The same PC after hours, when everyone has gone home."],
    mono: ["Black, white and one red stapler, like a computer from the 1980s.", "128K with the lights off."]
  };
  function show() {
    var l = root.dataset.look, d = root.dataset.dark === "yes", k = d ? dark[l] : l;
    document.querySelectorAll("[data-set]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.set === l); });
    var s = l === "mhz" || l === "mono" ? l : "smooth";
    $(".arm").src = "media/arm-" + s + ".webp"; $(".base").src = "media/base-" + s + ".webp";
    $("#shot").src = "media/look-" + k + ".webp";
    $("#shot").alt = "A drawing being stapled in ClickClack, in the " + names[l] + (d ? " look with dark mode on" : " look");
    $("#macshot").src = "media/mac-" + l + ".webp";
    $("#blurb").textContent = say[l][d ? 1 : 0];
    $(".dark").setAttribute("aria-pressed", d); $(".dark").textContent = d ? "Turn on the lights" : "Turn off the lights";
  }
  document.querySelectorAll("[data-set]").forEach(function (b) {
    b.addEventListener("click", function () { root.dataset.look = b.dataset.set; show(); });
  });
  $(".dark").addEventListener("click", function () { root.dataset.dark = root.dataset.dark === "yes" ? "no" : "yes"; show(); });

  var stapler = $(".stapler"), n = 0, up, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // The clack is decoded ahead of time, so it lands with the press instead of a beat later.
  var AC = window.AudioContext || window.webkitAudioContext, ctx, buf, raw;
  if (AC && window.fetch) raw = fetch("media/clack.mp3").then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(function () { return null; });
  function wake() {
    if (ctx || !raw) return;
    ctx = new AC({ latencyHint: "interactive" });
    raw = raw.then(function (d) { return d && new Promise(function (ok) { ctx.decodeAudioData(d, function (x) { buf = x; ok(); }, ok); }); });
  }
  function play() { if (!buf) return; var s = ctx.createBufferSource(); s.buffer = buf; s.connect(ctx.destination); s.start(); }
  function sound() {
    wake(); if (!ctx) return;
    if (ctx.state !== "running") ctx.resume();
    if (buf) play(); else raw.then(play);
  }
  var lines = { 1: "1 staple. Satisfying, isn't it?", 10: "10 staples. You get it now.", 25: "25 staples. The real one has better haptics.", 50: "50 staples. Just download it.", 100: "100 staples. We should talk." };
  function press() {
    n++; sound();
    stapler.classList.add("down"); clearTimeout(up); up = setTimeout(function () { stapler.classList.remove("down"); }, 95);
    $(".count").textContent = lines[n] || n + " staples";
    if (still || !stapler.animate) return;
    var f = document.createElement("span"); f.className = "fly"; stapler.appendChild(f);
    var x = 40 + Math.random() * 130, h = 90 + Math.random() * 90, r = 300 + Math.random() * 500;
    f.animate([{ transform: "translate(0,0) rotate(0)", easing: "cubic-bezier(.2,.7,.5,1)" }, { transform: "translate(" + x * .5 + "px,-" + h + "px) rotate(" + r * .5 + "deg)", easing: "cubic-bezier(.5,0,.9,.5)" }, { transform: "translate(" + x + "px,260px) rotate(" + r + "deg)", opacity: 0 }], 900).onfinish = function () { f.remove(); };
  }
  // A mouse staples on the way down, like the real thing. Fingers and keys staple on the click.
  var byMouse = false;
  stapler.addEventListener("pointerdown", function (e) { byMouse = e.pointerType === "mouse" && e.button === 0; if (byMouse) press(); });
  stapler.addEventListener("click", function (e) { if (byMouse && e.detail) { byMouse = false; return; } byMouse = false; press(); });

  // Fetch the other looks shortly before they're needed, so switching is instant.
  function ready(names) { names.forEach(function (f) { new Image().src = "media/" + f + ".webp"; }); }
  if ("IntersectionObserver" in window && !(navigator.connection && navigator.connection.saveData)) {
    var near = new IntersectionObserver(function (es) {
      if (!es.some(function (e) { return e.isIntersecting; })) return;
      near.disconnect();
      Object.keys(dark).forEach(function (l) { var k = root.dataset.dark === "yes" ? dark[l] : l; ready(["look-" + k, "bg-" + k]); });
      ready(["arm-mhz", "base-mhz", "arm-mono", "base-mono"]);
    }, { rootMargin: "200px" });
    near.observe($(".switch"));
  }
  $(".dark").addEventListener("pointerenter", function () { var k = root.dataset.dark === "yes" ? root.dataset.look : dark[root.dataset.look]; ready(["look-" + k, "bg-" + k]); });

  // On phones, a download bar once the big button has scrolled away.
  if ("IntersectionObserver" in window) {
    var seen = new Map(), o = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
      $(".dock").classList.toggle("up", !Array.from(seen.values()).some(Boolean));
    });
    document.querySelectorAll(".get.big").forEach(function (b) { o.observe(b); });
  }
  show();
})();
