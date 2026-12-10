// Publication clips. With a mouse the clip plays while the pointer is over the figure. On a phone a tap starts it
// and the next tap stops it. The clip is laid over the figure only once it has a frame to show: a phone paints a clip
// without a frame as a black box, and a clip that the phone does not start would stay black for good.
(function () {
  var lastTouch = 0;
  var fromTouch = function () { return Date.now() - lastTouch < 800; };
  ['touchstart', 'touchend'].forEach(function (ev) {
    document.addEventListener(ev, function () { lastTouch = Date.now(); }, { passive: true, capture: true });
  });
  var clips = [];
  document.querySelectorAll('.pub-teaser--video').forEach(function (wrap) {
    var vid = wrap.querySelector('video');
    if (!vid) return;
    var want = false, hasFrame = false, t0 = -1;
    vid.muted = true;
    vid.setAttribute('webkit-playsinline', '');
    vid.setAttribute('x5-playsinline', '');
    function reveal() {
      hasFrame = true;
      if (want && !vid.paused) wrap.classList.add('is-playing');
    }
    function start() {
      want = true;
      if (!vid.getAttribute('src')) vid.src = wrap.dataset.video;
      var p = vid.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    }
    function stop() {
      want = false;
      vid.pause();
      wrap.classList.remove('is-playing');
    }
    clips.push({ wrap: wrap, stop: stop });
    // the clip is on the screen: two frames in a row while it plays, as the browser reports them where it can
    // (a single frame can be reported before the picture is there); otherwise the playback time is seen to move
    if (vid.requestVideoFrameCallback) {
      var n = 0;
      var wait = function () {
        vid.requestVideoFrameCallback(function () {
          if (hasFrame) return;
          n = (!vid.paused && !vid.seeking) ? n + 1 : 0;
          if (n >= 2) reveal(); else wait();
        });
      };
      wait();
    }
    vid.addEventListener('timeupdate', function () {
      if (hasFrame || vid.paused || vid.seeking || vid.readyState < 2) return;
      if (t0 < 0) t0 = vid.currentTime; else if (vid.currentTime !== t0) reveal();
    });
    vid.addEventListener('playing', function () { if (hasFrame) reveal(); });
    // a tap also sends mouse events; those are left to the tap
    wrap.addEventListener('mouseenter', function () { if (!fromTouch()) start(); });
    wrap.addEventListener('mouseleave', function () { if (!fromTouch()) stop(); });
    wrap.addEventListener('click', function () {
      if (!fromTouch()) return;
      if (want) { stop(); return; }
      clips.forEach(function (c) { if (c.wrap !== wrap) c.stop(); });
      start();
    });
  });
  // a clip that has left the window stops
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) return;
        clips.forEach(function (c) { if (c.wrap === e.target) c.stop(); });
      });
    });
    clips.forEach(function (c) { io.observe(c.wrap); });
  }
})();


// Visitor globe — clean light-blue rotating earth with real visitor dots from
// GoatCounter. Built by visitor-globe.js (shared with visitors.html); data from
// gc-client.js. Vendored globe.gl + local datasets, so the only runtime
// third-party call is the GoatCounter stats API.
if (typeof window.initVisitorGlobe === 'function') {
  window.initVisitorGlobe(
    document.getElementById('visitor-globe'),
    document.getElementById('visitor-caption'),
    'visitors.html'
  );
}
