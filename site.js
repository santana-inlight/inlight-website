(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Gem levels: Rough, Cut, Polished, Brilliant
  var levels = [
    { label: 'Rough', name: 'ROUGH', note: 'Days 1–6 · a raw stone, one tiny spark', src: '/images/gem-rough.png', glow: '0' },
    { label: 'Cut', name: 'CUT', note: 'Day 7 · the shape shows', src: '/images/gem-cut.png', glow: '0' },
    { label: 'Polished', name: 'POLISHED', note: 'Day 14 · the shine appears', src: '/images/gem-polished.png', glow: '0' },
    { label: 'Brilliant', name: 'BRILLIANT', note: 'Day 21 · it glows from inside', src: '/images/gem-brilliant.png', glow: '.6' }
  ];
  levels.forEach(function (l) { var i = new Image(); i.src = l.src; });
  var img = document.getElementById('gem-img');
  var glow = document.getElementById('gem-glow');
  var sparks = document.getElementById('gem-sparks');
  var nameEl = document.getElementById('gem-name');
  var noteEl = document.getElementById('gem-note');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.gem-level'));
  function pick(lv) {
    var cur = levels[lv];
    img.src = cur.src;
    img.alt = 'The Hope gem at ' + cur.label;
    glow.style.background = 'radial-gradient(circle, rgba(242,184,51,' + cur.glow + ') 0%, rgba(242,184,51,0) 68%)';
    sparks.hidden = lv !== 3;
    nameEl.textContent = cur.name;
    noteEl.textContent = cur.note;
    buttons.forEach(function (b, i) {
      b.style.background = i === lv ? '#f1d76c' : '#ffffff';
      b.setAttribute('aria-pressed', i === lv ? 'true' : 'false');
    });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { pick(Number(b.getAttribute('data-level'))); });
  });

  // Sparkles around the footer diamond
  var host = document.getElementById('foot-sparks');
  if (host) {
    var colors = ['#ffffff', '#fff4c8', '#ffffff', '#f6c343', '#ffffff', '#ffd9e6'];
    var recent = [];
    var list = [];
    var els = [];
    var pickSpot = function (k) {
      var cx = 115, cy = 78;
      for (var tries = 0; tries < 40; tries++) {
        var a = Math.random() * Math.PI * 2;
        var r = 62 + Math.random() * 46;
        var x = cx + Math.cos(a) * r * 1.15, y = cy + Math.sin(a) * r * 0.75;
        if (y > 150) continue;
        var near = recent.some(function (q) { return Math.hypot(q.x - x, q.y - y) < 34; }) ||
          list.some(function (q, n) { return n !== k && q && Math.hypot(q.x - x, q.y - y) < 34; });
        if (!near) return { x: Math.round(x), y: Math.round(y) };
      }
      return { x: Math.round(cx + (Math.random() - 0.5) * 200), y: Math.round(10 + Math.random() * 120) };
    };
    var place = function (k) {
      var p = list[k], el = els[k];
      el.setAttribute('width', p.size);
      el.setAttribute('height', p.size);
      el.style.left = p.x + 'px';
      el.style.top = p.y + 'px';
    };
    var NS = 'http://www.w3.org/2000/svg';
    var parent = host.parentNode;
    for (var k = 0; k < 6; k++) {
      var p = pickSpot(k);
      list.push({ x: p.x, y: p.y, size: 10 + Math.round(Math.random() * 10) });
      var svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'fspark');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.style.position = 'absolute';
      svg.style.pointerEvents = 'none';
      svg.style.animationDelay = (k * 0.4).toFixed(1) + 's';
      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', 'M12 2C12.8 8 16 11.2 22 12C16 12.8 12.8 16 12 22C11.2 16 8 12.8 2 12C8 11.2 11.2 8 12 2Z');
      path.setAttribute('fill', colors[k]);
      svg.appendChild(path);
      parent.insertBefore(svg, host);
      els.push(svg);
      place(k);
    }
    parent.removeChild(host);
    recent = list.slice();
    if (!reduce) {
      [0, 1, 2, 3, 4, 5].forEach(function (k) {
        var hop = function () {
          var p = pickSpot(k);
          recent = recent.concat([{ x: list[k].x, y: list[k].y }]).slice(-10);
          list[k] = { x: p.x, y: p.y, size: 10 + Math.round(Math.random() * 10) };
          place(k);
        };
        // each sparkle is invisible at the start of every 2.4 s cycle: move it then
        setTimeout(function () { hop(); setInterval(hop, 2400); }, k * 400 + 2400);
      });
    }
  }

  // Waitlist: sends the email straight into the Inlight waitlist Google Form, and the visitor stays on the page
  var FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScjGibEAYNbTuv-fijjNFFwNI6zscRG9NWwTkBWZHgl1-BtSg/formResponse';
  var EMAIL_FIELD = 'entry.744706284';
  var form = document.getElementById('waitlist-form');
  if (form) {
    var note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.setAttribute('aria-live', 'polite');
    note.style.cssText = 'margin: 12px 0 0; font-size: 17px; font-weight: 700; min-height: 1px';
    form.parentNode.insertBefore(note, form.nextSibling);
    var button = form.querySelector('button[type=submit]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = form.querySelector('input[type=email]');
      var email = input.value.trim();
      if (!email) return;
      button.disabled = true;
      button.style.opacity = '.7';
      note.textContent = 'Adding you to the list…';
      var body = new URLSearchParams();
      body.append(EMAIL_FIELD, email);
      fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () {
          form.style.display = 'none';
          note.textContent = "You're on the list! We'll email you when Inlight opens.";
        })
        .catch(function () {
          button.disabled = false;
          button.style.opacity = '';
          note.textContent = "That didn't go through. Please try again, or email hello@inlightapp.live.";
        });
    });
  }
})();
