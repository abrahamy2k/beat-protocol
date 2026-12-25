(function() {
  function run() {
    if (!document.querySelector(".beat-case")) return;
    document.documentElement.classList.add("js");
    (function() {
      "use strict";
      var d = document;
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      var FINE = window.matchMedia("(hover: hover) and (pointer: fine)");
      var hasIO = "IntersectionObserver" in window;
      function all(sel, ctx) {
        return Array.prototype.slice.call(ctx ? ctx.querySelectorAll(sel) : d.querySelectorAll(".beat-case " + sel));
      }
      function inView(el, ratio, cb) {
        if (!hasIO) {
          cb(true);
          return;
        }
        new IntersectionObserver(function(entries) {
          entries.forEach(function(e) {
            cb(e.isIntersecting && e.intersectionRatio >= ratio);
          });
        }, {
          threshold: [ 0, ratio, Math.min(1, ratio + .25) ]
        }).observe(el);
      }
      function near(el, cb) {
        if (!hasIO) {
          cb();
          return;
        }
        var io = new IntersectionObserver(function(entries) {
          if (!entries.some(function(e) { return e.isIntersecting; })) return;
          io.disconnect();
          cb();
        }, {
          rootMargin: "800px 0px"
        });
        io.observe(el);
      }
      all(".vid").forEach(function(box) {
        var v = box.querySelector("video"), b = box.querySelector(".vid__btn");
        if (!v || !b) return;
        near(v, function() {
          var poster = v.getAttribute("data-poster");
          if (!poster) return;
          v.removeAttribute("data-poster");
          var img = new Image();
          img.onload = img.onerror = function() {
            v.poster = poster;
            v.preload = "metadata";
          };
          img.src = poster;
        });
        v.removeAttribute("controls");
        b.hidden = false;
        var paused = RM.matches, visible = false;
        function sync() {
          var on = !v.paused;
          box.classList.toggle("is-playing", on);
          b.setAttribute("aria-label", (on ? "Pause" : "Play") + " video: " + (box.getAttribute("data-name") || ""));
        }
        function apply() {
          if (visible && !paused) {
            var p = v.play();
            if (p && p.catch) p.catch(function() {});
          } else v.pause();
        }
        b.addEventListener("click", function() {
          paused = !v.paused;
          if (!paused) visible = true;
          apply();
        });
        var s = box.querySelector(".vid__snd"), sound = false;
        if (s) {
          s.hidden = false;
          function syncSound() {
            box.classList.toggle("is-sound", sound);
            s.setAttribute("aria-label", (sound ? "Mute" : "Unmute") + " film");
          }
          s.addEventListener("click", function() {
            sound = !sound;
            v.muted = !sound;
            if (sound && v.paused) {
              paused = false;
              visible = true;
              apply();
            }
            syncSound();
          });
          syncSound();
        }
        v.addEventListener("play", sync);
        v.addEventListener("pause", sync);
        inView(box, .35, function(on) {
          visible = on;
          apply();
        });
        sync();
      });
      all(".reveal").forEach(function(el) {
        if (RM.matches) {
          el.classList.add("in");
          return;
        }
        inView(el, .4, function(on) {
          if (on) el.classList.add("in");
        });
      });
      function fmt(n) {
        var s = n.toFixed(2).split(".");
        return [ s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ","), "." + s[1] ];
      }
      all("[data-countup]").forEach(function(el) {
        var target = parseFloat(el.getAttribute("data-countup")), a = el.querySelector("[data-int]"), c = el.querySelector("[data-dec]");
        if (RM.matches || !window.requestAnimationFrame) return;
        var done = false;
        a.textContent = "0";
        c.textContent = ".00";
        inView(el, .6, function(on) {
          if (!on || done) return;
          done = true;
          var t0 = null, dur = 1400;
          function step(t) {
            if (t0 === null) t0 = t;
            var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3), p = fmt(target * e);
            a.textContent = p[0];
            c.textContent = p[1];
            if (k < 1) requestAnimationFrame(step);
          }
          requestAnimationFrame(step);
        });
      });
      all("[data-ticker]").forEach(function(el) {
        if (RM.matches) return;
        var seq = [ [ "approve", 1500 ], [ "approving", 1700 ], [ "deposit", 1500 ], [ "depositing", 1900 ] ], i = 0, timer = null;
        function next() {
          el.setAttribute("data-state", seq[i][0]);
          timer = setTimeout(function() {
            i = (i + 1) % seq.length;
            next();
          }, seq[i][1]);
        }
        inView(el, .3, function(on) {
          if (on && timer === null) next();
          if (!on && timer !== null) {
            clearTimeout(timer);
            timer = null;
          }
        });
      });
      all(".dx").forEach(function(tile) {
        var sw = tile.querySelector(".sw"), stage = tile.querySelector(".dx__stage"), pinned = false;
        function show(rej) {
          if (rej) tile.setAttribute("data-show", "rejected"); else tile.removeAttribute("data-show");
          sw.setAttribute("aria-pressed", rej ? "true" : "false");
        }
        sw.addEventListener("click", function() {
          pinned = !pinned;
          show(pinned);
        });
        if (FINE.matches) {
          stage.addEventListener("pointerenter", function() {
            if (!pinned) show(true);
          });
          stage.addEventListener("pointerleave", function() {
            if (!pinned) show(false);
          });
        }
      });
      all(".bt--shot").forEach(function(shot) {
        if (!FINE.matches || RM.matches) return;
        shot.addEventListener("pointermove", function(e) {
          var r = shot.getBoundingClientRect();
          shot.style.setProperty("--px", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
          shot.style.setProperty("--py", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
        });
        shot.addEventListener("pointerleave", function() {
          shot.style.setProperty("--px", 0);
          shot.style.setProperty("--py", 0);
        });
      });
      function hash(text) {
        var h = 2166136261;
        for (var i = 0; i < text.length; i++) {
          h ^= text.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        return h >>> 0;
      }
      function seeded(seed) {
        var s = seed;
        return function() {
          s = s + 1831565813 | 0;
          var t = Math.imul(s ^ s >>> 15, 1 | s);
          t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
          return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
      }
      function face(addr) {
        var seed = hash(addr.toLowerCase()), next = seeded(seed), cells = [];
        for (var attempt = 0; attempt < 6; attempt++) {
          cells = [];
          for (var y = 0; y < 5; y++) for (var x = 0; x < 3; x++) if (next() < .5) {
            cells.push([ x + 2, y + 2 ]);
            if (x < 2) cells.push([ 6 - x, y + 2 ]);
          }
          if (cells.length >= 9 && cells.length <= 19) break;
        }
        return {
          p: seed % 6,
          cells: cells
        };
      }
      function short(a) {
        return a.slice(0, 6) + "…" + a.slice(-4);
      }
      function pathOf(cells) {
        return cells.map(function(c) {
          return "M" + c[0] + " " + c[1] + "h1v1h-1z";
        }).join("");
      }
      window.beatFace = function(a) {
        var f = face(a);
        return f.p + "|" + f.cells.map(function(c) {
          return c.join(",");
        }).sort().join(";");
      };
      all(".bw").forEach(function(wall) {
        var big = wall.querySelector(".bw__big"), tip = wall.querySelector(".bw__tip"), now = d.querySelector(".beat-case [data-wall-now]");
        var btns = all(".bw__a", wall), home = big.getAttribute("data-addr"), homeText = now ? now.textContent : "";
        function setBtn(b, addr) {
          var f = face(addr), svg = b.querySelector("svg");
          b.setAttribute("data-addr", addr);
          b.setAttribute("aria-label", "Wallet " + short(addr) + ". Show as the large face");
          svg.setAttribute("class", "p" + f.p);
          svg.querySelector("path").setAttribute("d", pathOf(f.cells));
        }
        function setBig(addr) {
          var f = face(addr), on = {};
          f.cells.forEach(function(c) {
            on[c[0] + "," + c[1]] = 1;
          });
          big.setAttribute("data-addr", addr);
          big.querySelector("svg").setAttribute("class", "p" + f.p);
          all("rect", big).forEach(function(r) {
            r.setAttribute("class", on[r.getAttribute("x") + "," + r.getAttribute("y")] ? "on" : "");
          });
          big.setAttribute("aria-label", "Large face: wallet " + short(addr));
          if (now) now.textContent = addr === home ? homeText : short(addr);
        }
        function showTip(b) {
          tip.textContent = short(b.getAttribute("data-addr"));
          tip.style.left = b.offsetLeft + b.offsetWidth / 2 + "px";
          tip.style.top = b.offsetTop + "px";
          tip.classList.add("show");
        }
        function hideTip() {
          tip.classList.remove("show");
        }
        function lift(b) {
          if (!FINE.matches || RM.matches) return;
          var r0 = b.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2, pitch = r0.width * 1.3;
          btns.forEach(function(o) {
            if (o === b) {
              o.style.removeProperty("--lift");
              return;
            }
            var r = o.getBoundingClientRect(), dist = Math.sqrt(Math.pow(r.left + r.width / 2 - cx, 2) + Math.pow(r.top + r.height / 2 - cy, 2)) / pitch;
            if (dist < 2.3) o.style.setProperty("--lift", (1 + .035 * (1 - dist / 2.3)).toFixed(4)); else o.style.removeProperty("--lift");
          });
        }
        function drop() {
          btns.forEach(function(o) {
            o.style.removeProperty("--lift");
          });
        }
        btns.forEach(function(b) {
          b.addEventListener("pointerenter", function() {
            showTip(b);
            lift(b);
          });
          b.addEventListener("pointerleave", function() {
            if (d.activeElement !== b) hideTip();
          });
          b.addEventListener("focus", function() {
            showTip(b);
          });
          b.addEventListener("blur", hideTip);
          b.addEventListener("click", function() {
            var mine = b.getAttribute("data-addr"), old = big.getAttribute("data-addr");
            setBig(mine);
            setBtn(b, old);
            b.classList.remove("is-new");
            void b.offsetWidth;
            b.classList.add("is-new");
            showTip(b);
            if (!FINE.matches) setTimeout(hideTip, 1600);
          });
        });
        wall.addEventListener("pointerleave", function() {
          drop();
          if (!wall.contains(d.activeElement)) hideTip();
        });
      });
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .sys2");
      if (!root || root.classList.contains("sys2--live")) return;
      function all(sel, el) {
        return Array.prototype.slice.call((el || root).querySelectorAll(sel));
      }
      function one(sel, el) {
        return (el || root).querySelector(sel);
      }
      var RM = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : {
        matches: false
      };
      function still() {
        return RM.matches;
      }
      var hero = one(".sys2__hero"), anno = one("[data-anno]"), hl = one(".sys2__hl");
      var pop = one("[data-pop]"), resetBtn = one("[data-reset]"), status = one("[data-status]"), pickOut = one("[data-pick]"), bar = one(".sys2__bar");
      if (!hero || !anno || !hl || !pop || !resetBtn || !bar) return;
      var WORDS = [ "", "Chip", "Decimals", "Number", "Surface", "Corner" ];
      var PROP = [ "", "--color-bg-canvas", "--color-text-secondary", "--color-text-primary", "--color-bg-field", "--radius-md" ];
      var REAL = [ "", "ink-950", "lavender-400", "bone-100", "ink-600", "8" ];
      var map = {
        1: REAL[1],
        2: REAL[2],
        3: REAL[3],
        4: REAL[4]
      };
      var radius = +REAL[5];
      var pins = {}, tags = {};
      all(".sys2__pin").forEach(function(b) {
        pins[+b.getAttribute("data-t")] = b;
      });
      all(".sys2__tag").forEach(function(b) {
        tags[+b.getAttribute("data-t")] = b;
      });
      var swatches = all(".sys2__sw");
      var popColors = all('input[name="sys2-pop-prim"]'), popRadii = all('input[name="sys2-pop-radius"]');
      var FW = parseFloat(hl.getAttribute("data-w")), FH = parseFloat(hl.getAttribute("data-h"));
      var hover = 0, focusT = 0, popT = 0, pinnedT = 0, loopT = 0, looping = false, active = 2;
      function hot() {
        var t = hover || focusT || popT || (looping ? loopT : pinnedT);
        root.setAttribute("data-hot", String(t));
      }
      function say(text) {
        if (status) status.textContent = text;
      }
      function mouse(e) {
        return e.pointerType !== "touch";
      }
      var entered = false, timers = [];
      function later(ms, fn) {
        timers.push(window.setTimeout(fn, ms));
      }
      function parts(t) {
        return all(".sys2__pin.sys2-t" + t + ", .sys2__tag.sys2-t" + t + ", .sys2__lead.sys2-t" + t);
      }
      function enter(done) {
        if (entered) return;
        entered = true;
        if (still()) {
          root.classList.remove("sys2--wait");
          if (done) done();
          return;
        }
        for (var t = 1; t <= 5; t++) (function(t) {
          later((t - 1) * 300, function() {
            parts(t).forEach(function(el) {
              el.classList.add("is-in");
            });
          });
        })(t);
        later(4 * 300 + 460, function() {
          root.classList.remove("sys2--wait");
          if (done) done();
        });
      }
      var STEP = 1200, IDLE = 6e3;
      var inView = false, loopTimer = 0, quiet = 0;
      function stopLoop() {
        looping = false;
        window.clearTimeout(loopTimer);
        hot();
      }
      function tick() {
        if (!looping) return;
        loopT = loopT % 5 + 1;
        hot();
        loopTimer = window.setTimeout(tick, STEP);
      }
      function startLoop() {
        if (looping || still() || !inView || popT) return;
        looping = true;
        pinnedT = 0;
        loopT = 0;
        tick();
      }
      function resume() {
        quiet = 0;
        if (hover || focusT || popT) {
          pause();
          return;
        }
        startLoop();
      }
      function pause() {
        if (still()) return;
        if (looping) stopLoop();
        window.clearTimeout(quiet);
        quiet = window.setTimeout(resume, IDLE);
      }
      function changed() {
        for (var t = 1; t <= 4; t++) if (map[t] !== REAL[t]) return true;
        return radius !== +REAL[5];
      }
      function point(t, prim) {
        map[t] = prim;
        if (prim === REAL[t]) root.style.removeProperty(PROP[t]); else root.style.setProperty(PROP[t], prim.charAt(0) === "#" ? prim : "var(--" + prim + ")");
      }
      function arcs(r) {
        var w = FW - 1, h = FH - 1, x = .5, y = .5, rr = Math.max(0, r - .5);
        return "M" + x + " " + (y + rr) + "A" + rr + " " + rr + " 0 0 1 " + (x + rr) + " " + y + "M" + (x + w - rr) + " " + y + "A" + rr + " " + rr + " 0 0 1 " + (x + w) + " " + (y + rr) + "M" + (x + w) + " " + (y + h - rr) + "A" + rr + " " + rr + " 0 0 1 " + (x + w - rr) + " " + (y + h) + "M" + (x + rr) + " " + (y + h) + "A" + rr + " " + rr + " 0 0 1 " + x + " " + (y + h - rr);
      }
      function round(r) {
        radius = r;
        if (r === +REAL[5]) root.style.removeProperty(PROP[5]); else root.style.setProperty(PROP[5], r + "px");
        all("[data-rx]", hl).forEach(function(el) {
          el.setAttribute("rx", Math.max(0, r - .5));
        });
        all("[data-arcs]", hl).forEach(function(el) {
          el.setAttribute("d", arcs(r));
        });
        all("[data-rmark]", hl).forEach(function(el) {
          el.setAttribute("d", r ? "M" + r + " 0.5H0.5V" + r : "M10 0.5H0.5V10");
        });
      }
      function refresh() {
        for (var t = 1; t <= 5; t++) {
          var b = tags[t], edited = t < 5 ? map[t] !== REAL[t] : radius !== +REAL[5];
          one("[data-val]", b).textContent = t < 5 ? map[t] : radius + "px";
          one("[data-note]", b).textContent = edited ? "Beat " + REAL[t] + (t < 5 ? "" : "px") : "";
          b.classList.toggle("is-edited", edited);
          var now = t < 5 ? map[t] : radius + "px", beat = REAL[t] + (t < 5 ? "" : "px");
          pins[t].setAttribute("aria-label", "0" + t + " " + WORDS[t] + ", " + PROP[t] + ", " + (edited ? now + ", Beat value " + beat : now) + ". Open its control");
        }
        bar.setAttribute("aria-label", "Primitive for " + PROP[active]);
        var hex = "";
        swatches.forEach(function(sw) {
          var prim = sw.getAttribute("data-prim"), input = one("input", sw);
          input.checked = map[active] === prim;
          if (input.checked) hex = sw.getAttribute("data-hex");
          input.setAttribute("aria-label", prim + ", " + sw.getAttribute("data-hex") + (REAL[active] === prim ? ", the Beat value" : ""));
        });
        if (pickOut) pickOut.innerHTML = "<span>0" + active + " " + WORDS[active] + "</span><b>--" + map[active] + "</b><span>" + hex + "</span>";
        var on = changed();
        resetBtn.classList.toggle("is-on", on);
        resetBtn.setAttribute("aria-hidden", on ? "false" : "true");
        resetBtn.tabIndex = on ? 0 : -1;
        if (popT) popFoot();
      }
      var opener = null;
      function popFoot() {
        var t = popT, val = t < 5 ? map[t] : radius + "px", beat = t < 5 ? REAL[t] : REAL[t] + "px";
        one("[data-pop-val]", pop).textContent = (t < 5 && val.charAt(0) !== "#" ? "--" : "") + val;
        one("[data-pop-beat]", pop).textContent = val === beat ? "Beat value" : "Beat: " + beat;
      }
      function place() {
        if (!popT) return;
        var t = popT, pin = pins[t];
        var hr = hero.getBoundingClientRect(), ar = anno.getBoundingClientRect(), pr = one(".sys2__pin-dot", pin).getBoundingClientRect();
        var shift = parseFloat(anno.style.getPropertyValue("--sys2-shift")) || 0;
        var ay = ar.top - hr.top - shift;
        var oy = parseFloat(getComputedStyle(anno).getPropertyValue("--oy"));
        var pw = pop.offsetWidth, ph = pop.offsetHeight, m = 12;
        var cx = pr.left - ar.left + pr.width / 2;
        var left = Math.round(Math.min(Math.max(cx - pw / 2, m - (ar.left - hr.left)), hr.width - m - pw - (ar.left - hr.left)));
        var top = Math.round(oy + FH + 10);
        var need = ay + top + ph + m - hr.height;
        var s = need > 0 ? -Math.ceil(need) : 0;
        pop.style.left = left + "px";
        pop.style.top = top + "px";
        anno.style.setProperty("--sys2-shift", s + "px");
        anno.style.transform = s ? "translateY(" + s + "px)" : "";
        root.classList.toggle("sys2--shifted", s < -20);
        var pl = ar.left + left, pt = ar.top + s - shift + top, pr2 = pl + pw, pb = pt + ph;
        Object.keys(tags).forEach(function(k) {
          var r = tags[k].getBoundingClientRect(), y0 = r.top + s - shift, y1 = r.bottom + s - shift;
          var under = r.left < pr2 && r.right > pl && y0 < pb && y1 > pt;
          tags[k].classList.toggle("is-under", under);
          all(".sys2__lead.sys2-t" + k).forEach(function(el) {
            el.classList.toggle("is-under", under && +k !== t);
          });
        });
      }
      function unhide() {
        all(".is-under").forEach(function(el) {
          el.classList.remove("is-under");
        });
      }
      function openPop(t, from) {
        if (popT === t) {
          closePop(true);
          return;
        }
        if (popT) closePop(false);
        popT = t;
        opener = from || pins[t];
        if (t < 5) active = t;
        pop.setAttribute("data-kind", t < 5 ? "color" : "radius");
        pop.setAttribute("aria-label", "0" + t + " " + WORDS[t] + ", " + PROP[t]);
        one("[data-pop-n]", pop).textContent = "0" + t + " " + WORDS[t];
        one("[data-pop-name]", pop).textContent = PROP[t];
        if (t < 5) {
          popColors.forEach(function(i) {
            i.checked = i.value === map[t];
            i.parentNode.classList.toggle("is-beat", i.value === REAL[t]);
            i.setAttribute("aria-label", i.value + (i.value === REAL[t] ? ", the Beat value" : ""));
          });
        } else {
          popRadii.forEach(function(i) {
            i.checked = +i.value === radius;
          });
        }
        popFoot();
        pop.hidden = false;
        Object.keys(pins).forEach(function(k) {
          pins[k].setAttribute("aria-expanded", String(+k === t));
        });
        place();
        refresh();
        hot();
        var sel = one("input:checked", t < 5 ? one("[data-pop-colors]", pop) : one("[data-pop-radius]", pop)) || one("input", pop);
        if (sel) sel.focus({
          preventScroll: true
        });
      }
      function closePop(restore) {
        if (!popT) return;
        var was = opener;
        popT = 0;
        opener = null;
        pop.hidden = true;
        Object.keys(pins).forEach(function(k) {
          pins[k].setAttribute("aria-expanded", "false");
        });
        anno.style.setProperty("--sys2-shift", "0px");
        anno.style.transform = "";
        root.classList.remove("sys2--shifted");
        unhide();
        hot();
        refresh();
        if (restore && was && document.activeElement && (pop.contains(document.activeElement) || document.activeElement === document.body)) was.focus({
          preventScroll: true
        });
      }
      function wirePick(b, t) {
        b.addEventListener("pointerenter", function(e) {
          if (mouse(e)) {
            hover = t;
            hot();
          }
        });
        b.addEventListener("pointerleave", function(e) {
          if (mouse(e) && hover === t) {
            hover = 0;
            hot();
          }
        });
        b.addEventListener("focus", function() {
          focusT = t;
          hot();
        });
        b.addEventListener("blur", function() {
          if (focusT === t) {
            focusT = 0;
            hot();
          }
        });
        b.addEventListener("click", function() {
          pinnedT = t;
          openPop(t, b);
        });
      }
      Object.keys(pins).forEach(function(k) {
        wirePick(pins[k], +k);
      });
      Object.keys(tags).forEach(function(k) {
        wirePick(tags[k], +k);
      });
      popColors.forEach(function(input) {
        input.addEventListener("change", function() {
          if (!input.checked || !popT || popT > 4) return;
          point(popT, input.value);
          refresh();
          say(PROP[popT] + " points to " + input.value + (input.value === REAL[popT] ? ", the Beat value" : ""));
        });
      });
      popRadii.forEach(function(input) {
        input.addEventListener("change", function() {
          if (!input.checked) return;
          round(+input.value);
          refresh();
          say(PROP[5] + " is " + radius + "px" + (radius === +REAL[5] ? ", the Beat value" : ""));
        });
      });
      swatches.forEach(function(sw) {
        var input = one("input", sw);
        input.disabled = false;
        input.addEventListener("change", function() {
          if (!input.checked) return;
          var prim = sw.getAttribute("data-prim");
          point(active, prim);
          pinnedT = active;
          refresh();
          hot();
          if (popT === active) popColors.forEach(function(i) {
            i.checked = i.value === prim;
          });
          say(PROP[active] + " points to " + prim + (prim === REAL[active] ? ", the Beat value" : ""));
        });
      });
      resetBtn.addEventListener("click", function() {
        if (!changed()) return;
        for (var t = 1; t <= 4; t++) point(t, REAL[t]);
        round(+REAL[5]);
        if (popT) {
          popColors.forEach(function(i) {
            i.checked = i.value === map[popT];
          });
          popRadii.forEach(function(i) {
            i.checked = +i.value === radius;
          });
        }
        refresh();
        say("Back to the Beat values");
      });
      var fieldEl = one(".sys2__field");
      function partAt(e) {
        var el = e.target;
        if (el.closest(".sys2__chip")) return 1;
        if (el.closest(".sys2__dec")) return 2;
        if (el.closest(".sys2__int")) return 3;
        var r = fieldEl.getBoundingClientRect(), k = r.width / FW, c = (radius + 10) * k;
        var dx = Math.min(e.clientX - r.left, r.right - e.clientX), dy = Math.min(e.clientY - r.top, r.bottom - e.clientY);
        return dx < c && dy < c ? 5 : 4;
      }
      fieldEl.addEventListener("pointermove", function(e) {
        if (!mouse(e)) return;
        var t = partAt(e);
        if (hover !== t) {
          hover = t;
          hot();
        }
      });
      fieldEl.addEventListener("pointerleave", function(e) {
        if (mouse(e)) {
          hover = 0;
          hot();
        }
      });
      fieldEl.addEventListener("click", function(e) {
        var t = partAt(e);
        pinnedT = t;
        openPop(t, pins[t]);
      });
      root.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && popT) {
          e.preventDefault();
          closePop(true);
        }
      });
      document.addEventListener("pointerdown", function(e) {
        if (!popT) return;
        var el = e.target;
        if (pop.contains(el)) return;
        for (var k in pins) if (pins[k].contains(el) || tags[k].contains(el)) return;
        closePop(false);
      }, true);
      hero.addEventListener("focusout", function(e) {
        if (!popT || !e.relatedTarget) return;
        if (!hero.contains(e.relatedTarget)) closePop(false);
      });
      window.addEventListener("resize", function() {
        if (popT) place();
      });
      root.classList.add("sys2--live");
      refresh();
      hot();
      var canWatch = "IntersectionObserver" in window;
      if (still() || !canWatch) {
        entered = true;
      } else {
        root.classList.add("sys2--wait");
        new IntersectionObserver(function(entries) {
          entries.forEach(function(entry) {
            inView = entry.isIntersecting;
            if (inView) {
              if (!entered) enter(function() {
                later(400, startLoop);
              }); else if (!quiet) startLoop();
            } else stopLoop();
          });
        }, {
          threshold: .4
        }).observe(hero);
        [ "pointerdown", "pointermove", "touchstart", "keydown", "focusin", "change" ].forEach(function(ev) {
          root.addEventListener(ev, pause, {
            passive: true
          });
        });
        root.addEventListener("focusin", function() {
          if (!entered) enter();
        });
      }
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .dshot");
      if (!root || root.getAttribute("data-live")) return;
      root.setAttribute("data-live", "1");
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      var FINE = window.matchMedia("(hover: hover) and (pointer: fine)");
      if (RM.matches || !("IntersectionObserver" in window)) return;
      var dp = root.querySelector(".dshot__panel .dp");
      var elInt = dp.querySelector("[data-int]"), elDec = dp.querySelector("[data-dec]");
      var elUsd = dp.querySelector("[data-usd]"), elTier = dp.querySelector("[data-tier]");
      var SHARE_PRICE = 2.47;
      function two(n) {
        return n.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      }
      function amount(raw, settled) {
        var n = Number(raw) || 0;
        elInt.textContent = raw === "" ? "0" : n.toLocaleString("en-US");
        elDec.textContent = settled ? ".00" : "";
        elUsd.textContent = "$" + two(n);
        elTier.textContent = two(n / SHARE_PRICE);
      }
      function set(name, value) {
        root.setAttribute("data-" + name, value);
      }
      function rest() {
        amount("", false);
        dp.setAttribute("data-filled", "0");
        dp.setAttribute("data-btn", "enter");
        set("ptr", "off");
        set("caret", "0");
        set("phase", "rest");
      }
      var LOOP = 9500, steps = [ [ 250, function() {
        set("caret", "1");
      } ], [ 560, function() {
        amount("5", false);
        dp.setAttribute("data-filled", "1");
      } ], [ 705, function() {
        amount("50", false);
        dp.setAttribute("data-btn", "deposit");
      } ], [ 810, function() {
        amount("500", false);
      } ], [ 970, function() {
        amount("5000", false);
      } ], [ 1500, function() {
        amount("5000", true);
        set("caret", "0");
      } ], [ 1750, function() {
        set("ptr", "aim");
      } ], [ 2820, function() {
        set("ptr", "press");
      } ], [ 2960, function() {
        dp.setAttribute("data-btn", "pending");
      } ], [ 3180, function() {
        set("ptr", "away");
      } ], [ 4560, function() {
        set("phase", "receipt");
      } ], [ 7800, function() {
        set("phase", "settle");
      } ], [ 8700, function() {
        rest();
      } ] ];
      var timers = [], running = false;
      function clear() {
        timers.forEach(clearTimeout);
        timers = [];
      }
      function play() {
        clear();
        steps.forEach(function(s) {
          timers.push(setTimeout(s[1], s[0]));
        });
        timers.push(setTimeout(play, LOOP));
      }
      function start() {
        if (running) return;
        running = true;
        rest();
        root.classList.add("is-in");
        timers.push(setTimeout(play, root.getAttribute("data-seen") ? 300 : 1300));
        root.setAttribute("data-seen", "1");
      }
      function stop() {
        running = false;
        clear();
        rest();
      }
      var inView = false;
      rest();
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting && e.intersectionRatio >= .25) {
            inView = true;
            start();
          } else if (!e.isIntersecting) {
            inView = false;
            stop();
          }
        });
      }, {
        threshold: [ 0, .25, .5 ]
      }).observe(root);
      document.addEventListener("visibilitychange", function() {
        if (document.hidden) stop(); else if (inView) start();
      });
      if (FINE.matches) {
        root.addEventListener("pointermove", function(e) {
          var r = root.getBoundingClientRect();
          root.style.setProperty("--px", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
          root.style.setProperty("--py", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
        });
        root.addEventListener("pointerleave", function() {
          root.style.setProperty("--px", 0);
          root.style.setProperty("--py", 0);
        });
      }
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .amtx");
      if (!root || root.getAttribute("data-live")) return;
      root.setAttribute("data-live", "1");
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      var input = root.querySelector(".amtx__in"), mirror = root.querySelector(".amtx__mirror");
      var elInt = mirror.querySelector("[data-int]"), elDec = mirror.querySelector("[data-dec]"), caret = mirror.querySelector(".amtx__caret");
      var elUsd = root.querySelector("[data-usd]");
      var chip = root.querySelector(".amtx__chip"), menu = root.querySelector(".amtx__menu");
      var opts = Array.prototype.slice.call(menu.querySelectorAll(".amtx__opt")), pickBox = root.querySelector(".amtx__pick");
      function sanitize(text) {
        var cleaned = text.replace(/,/g, ".").replace(/[^\d.]/g, ""), parts = cleaned.split(".");
        if (parts.length === 1) return parts[0];
        return parts[0] + "." + parts.slice(1).join("").slice(0, 6);
      }
      function two(n) {
        return n.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
        });
      }
      function fit(chars) {
        return chars <= 8 ? 1 : Math.max(16, Math.floor(165 / (.6 * chars))) / 36;
      }
      function usd(n) {
        elUsd.textContent = "$" + two(n);
      }
      var shown = "5000.00";
      function showTyped(raw) {
        shown = raw;
        var parts = raw.split("."), int = parts[0] === "" ? "" : Number(parts[0]).toLocaleString("en-US");
        var dec = raw.indexOf(".") >= 0 ? "." + (parts[1] || "") : "";
        elInt.textContent = int;
        elDec.textContent = dec;
        mirror.classList.toggle("is-empty", raw === "");
        root.style.setProperty("--fit", fit((int + dec).length));
        usd(Number(raw) || 0);
      }
      function showValue(n) {
        showTyped(n > 0 ? n.toFixed(2) : "");
      }
      function solidCaret() {
        caret.style.animation = "none";
        void caret.offsetWidth;
        caret.style.animation = "";
      }
      var FIGURES = [ "250.50", "12800.00", "1463.83", "5000.00" ], next = 0, timer = null, visible = false, held = false, resumeTimer = null;
      function rnd(a, b) {
        return a + Math.random() * (b - a);
      }
      function wait(ms, fn) {
        timer = setTimeout(fn, ms);
      }
      function erase() {
        if (shown === "") {
          wait(rnd(380, 520), type);
          return;
        }
        showTyped(shown.slice(0, -1));
        solidCaret();
        wait(rnd(55, 95), erase);
      }
      function type() {
        var target = FIGURES[next % FIGURES.length];
        if (shown === target) {
          next++;
          input.value = String(Number(target));
          wait(rnd(1500, 1900), function() {
            wait(rnd(420, 560), erase);
          });
          return;
        }
        var ch = target.charAt(shown.length);
        showTyped(shown + ch);
        solidCaret();
        wait(ch === "." || target.charAt(shown.length) === "." ? rnd(170, 240) : rnd(90, 160), type);
      }
      function run() {
        if (timer !== null || RM.matches || !visible || held) return;
        root.classList.add("is-typing");
        wait(rnd(900, 1200), erase);
      }
      function halt() {
        clearTimeout(timer);
        timer = null;
        root.classList.remove("is-typing");
      }
      function hold() {
        held = true;
        clearTimeout(resumeTimer);
        halt();
      }
      function release(ms) {
        clearTimeout(resumeTimer);
        resumeTimer = setTimeout(function() {
          if (document.activeElement === input || root.classList.contains("is-open")) return;
          held = false;
          run();
        }, ms);
      }
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function(entries) {
          entries.forEach(function(e) {
            visible = e.isIntersecting && e.intersectionRatio >= .5;
            if (visible) run(); else if (!e.isIntersecting) halt();
          });
        }, {
          threshold: [ 0, .5, .8 ]
        }).observe(root);
      }
      input.addEventListener("focus", function() {
        hold();
        var n = Number(shown) || 0;
        input.value = shown === "" ? "" : String(n);
        root.classList.add("is-edit");
        root.style.setProperty("--fit", fit(input.value.length));
      });
      input.addEventListener("input", function() {
        var clean = sanitize(input.value);
        if (clean !== input.value) input.value = clean;
        root.style.setProperty("--fit", fit(clean.length));
        usd(Number(clean) || 0);
      });
      input.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.key === "Escape") input.blur();
      });
      input.addEventListener("blur", function() {
        root.classList.remove("is-edit");
        showValue(Number(input.value) || 0);
        release(3500);
      });
      root.querySelector(".amtx__field").addEventListener("pointerdown", function(e) {
        if (e.target !== input && !pickBox.contains(e.target)) {
          e.preventDefault();
          input.focus();
        }
      });
      var active = 0, open = false;
      function selectedIndex() {
        for (var i = 0; i < opts.length; i++) if (opts[i].getAttribute("aria-selected") === "true") return i;
        return 0;
      }
      function mark() {
        opts.forEach(function(o, i) {
          o.classList.toggle("is-active", i === active);
        });
        if (open) chip.setAttribute("aria-activedescendant", opts[active].id); else chip.removeAttribute("aria-activedescendant");
      }
      function setOpen(state) {
        if (open === state) return;
        open = state;
        if (open) {
          hold();
          active = selectedIndex();
        } else release(3500);
        root.classList.toggle("is-open", open);
        chip.setAttribute("aria-expanded", open ? "true" : "false");
        mark();
      }
      function pick(i) {
        var token = opts[i].getAttribute("data-token");
        opts.forEach(function(o, k) {
          o.setAttribute("aria-selected", k === i ? "true" : "false");
        });
        root.setAttribute("data-token", token);
        chip.setAttribute("aria-label", "Token: " + token);
        setOpen(false);
      }
      chip.addEventListener("click", function() {
        setOpen(!open);
      });
      chip.addEventListener("keydown", function(e) {
        var arrow = e.key === "ArrowDown" || e.key === "ArrowUp";
        if (!open) {
          if (arrow) {
            e.preventDefault();
            setOpen(true);
          }
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          setOpen(false);
        } else if (e.key === "Tab") setOpen(false); else if (arrow) {
          e.preventDefault();
          active = (active + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
          mark();
        } else if (e.key === "Home") {
          e.preventDefault();
          active = 0;
          mark();
        } else if (e.key === "End") {
          e.preventDefault();
          active = opts.length - 1;
          mark();
        } else if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          pick(active);
        }
      });
      opts.forEach(function(o, i) {
        o.addEventListener("pointerenter", function() {
          active = i;
          mark();
        });
        o.addEventListener("click", function() {
          pick(i);
          chip.focus({
            preventScroll: true
          });
        });
      });
      menu.addEventListener("pointerdown", function(e) {
        e.preventDefault();
      });
      window.addEventListener("pointerdown", function(e) {
        if (open && !pickBox.contains(e.target)) setOpen(false);
      });
    })();
    (function() {
      "use strict";
      var el = document.querySelector(".beat-case .stp");
      if (!el || el.getAttribute("data-live")) return;
      el.setAttribute("data-live", "1");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
      var seq = [ [ "approve", 1500 ], [ "approving", 1400 ], [ "deposit", 1400 ], [ "depositing", 1600 ], [ "done", 2400 ] ], i = 0, timer = null;
      function next() {
        el.setAttribute("data-state", seq[i][0]);
        timer = setTimeout(function() {
          i = (i + 1) % seq.length;
          next();
        }, seq[i][1]);
      }
      el.setAttribute("data-state", "approve");
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          var on = e.isIntersecting && e.intersectionRatio >= .3;
          if (on && timer === null) next();
          if (!e.isIntersecting && timer !== null) {
            clearTimeout(timer);
            timer = null;
            i = 0;
            el.setAttribute("data-state", "approve");
          }
        });
      }, {
        threshold: [ 0, .3, .6 ]
      }).observe(el);
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .lpc[data-v]");
      if (!root || root.getAttribute("data-live")) return;
      root.setAttribute("data-live", "1");
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      var V = root.getAttribute("data-v").split(",").map(Number), LAST = V.length - 1;
      var T0 = +root.getAttribute("data-t0"), T1 = +root.getAttribute("data-t1"), D0 = +root.getAttribute("data-d0"), D1 = +root.getAttribute("data-d1");
      var frame = root.querySelector(".lpc__frame"), plot = root.querySelector(".lpc__plot"), tip = root.querySelector(".lpc__tip");
      var pi = root.querySelector("[data-pi]"), pd = root.querySelector("[data-pd]"), chg = root.querySelector("[data-chg]"), when = root.querySelector("[data-when]");
      var tv = root.querySelector("[data-tv]"), td = root.querySelector("[data-td]");
      function fmt(o) {
        return new Intl.DateTimeFormat("en-GB", Object.assign({
          timeZone: "UTC"
        }, o));
      }
      var F = {
        hour: fmt({
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }),
        day: fmt({
          day: "numeric",
          month: "short"
        }),
        dayHour: fmt({
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false
        }),
        month: fmt({
          month: "short",
          year: "2-digit"
        }),
        full: fmt({
          day: "numeric",
          month: "short",
          year: "numeric"
        })
      };
      var TF = "1M";
      function moment(t) {
        return TF === "1D" ? F.hour.format(t) : TF === "1W" ? F.dayHour.format(t) : TF === "1M" ? F.day.format(t) : F.full.format(t);
      }
      function tick(t) {
        return TF === "1D" ? F.hour.format(t) : TF === "1W" || TF === "1M" ? F.day.format(t) : F.month.format(t);
      }
      var restLabel = when.textContent;
      function dateAt(i) {
        return moment(T0 + (T1 - T0) * i / LAST);
      }
      function header(i, scrub) {
        var v = V[i], parts = v.toFixed(2).split("."), change = (v - V[0]) / V[0] * 100;
        pi.textContent = "$" + parts[0];
        pd.textContent = "." + parts[1];
        chg.textContent = (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
        when.textContent = scrub ? dateAt(i) : restLabel;
      }
      var index = null;
      function show(i) {
        i = Math.max(0, Math.min(LAST, i));
        var w = plot.offsetWidth, h = plot.offsetHeight, k = h / 200;
        var cx = i / LAST * w, cy = (D1 - V[i]) / (D1 - D0) * h, tw = tip.offsetWidth;
        root.style.setProperty("--cx", cx.toFixed(1) + "px");
        root.style.setProperty("--cy", cy.toFixed(1) + "px");
        root.style.setProperty("--tx", Math.min(Math.max(cx - tw / 2, 0), w - tw).toFixed(1) + "px");
        root.style.setProperty("--ty", Math.max(cy - 40 * k, -12 * k).toFixed(1) + "px");
        tv.textContent = "$" + V[i].toFixed(4);
        td.textContent = dateAt(i);
        header(i, true);
        root.classList.add("is-scrub");
        root.setAttribute("aria-valuenow", i);
        root.setAttribute("aria-valuetext", "$" + V[i].toFixed(2) + " on " + dateAt(i));
        index = i;
      }
      function hide() {
        index = null;
        root.classList.remove("is-scrub");
        header(LAST, false);
        root.setAttribute("aria-valuenow", LAST);
        root.setAttribute("aria-valuetext", "$" + V[LAST].toFixed(2) + " on " + dateAt(LAST));
      }
      function fromPointer(x) {
        var r = plot.getBoundingClientRect();
        return Math.round((x - r.left) / r.width * LAST);
      }
      var raf = null, demoTimer = null, drawTimer = null, dotTimer = null;
      var SERIES = {
        "1D": {
          v: [ 2.4612, 2.4614, 2.4616, 2.4621, 2.4625, 2.4637, 2.464, 2.4628, 2.463, 2.4635, 2.4635, 2.4635, 2.4648, 2.4646, 2.4653, 2.466, 2.4651, 2.4642, 2.4636, 2.4634, 2.4631, 2.4635, 2.4625, 2.4629, 2.4633, 2.4631, 2.4644, 2.4655, 2.4665, 2.466, 2.4666, 2.4659, 2.4646, 2.4655, 2.4672, 2.4666, 2.4656, 2.4666, 2.4662, 2.4665, 2.4669, 2.4681, 2.4671, 2.4684, 2.4695, 2.4693, 2.4679, 2.4667, 2.4679, 2.468, 2.4682, 2.4676, 2.4678, 2.4686, 2.4675, 2.4681, 2.4667, 2.4667, 2.4672, 2.4689, 2.4688, 2.4688, 2.4685, 2.4672, 2.4681, 2.4679, 2.4689, 2.4684, 2.4687, 2.4684, 2.4696, 2.4686, 2.4675, 2.4681, 2.4686, 2.4675, 2.4673, 2.467, 2.4685, 2.4698, 2.4703, 2.4702, 2.4717, 2.4721, 2.472, 2.4715, 2.4717, 2.4702, 2.4716, 2.4711, 2.4709, 2.4698, 2.4686, 2.4695, 2.4698, 2.47 ],
          t0: 179604e7,
          t1: 17961264e5,
          l: "Past day"
        },
        "1W": {
          v: [ 2.432, 2.429, 2.4259, 2.4272, 2.4259, 2.4248, 2.4228, 2.4232, 2.4271, 2.43, 2.4264, 2.4283, 2.4263, 2.4233, 2.4274, 2.4304, 2.4305, 2.4327, 2.4294, 2.4293, 2.4309, 2.435, 2.433, 2.4361, 2.4342, 2.432, 2.4346, 2.4321, 2.4341, 2.4334, 2.4337, 2.4376, 2.44, 2.4435, 2.447, 2.4485, 2.4513, 2.4532, 2.4513, 2.45, 2.4505, 2.4539, 2.4578, 2.4606, 2.462, 2.4609, 2.4644, 2.4623, 2.4618, 2.4645, 2.462, 2.4638, 2.4672, 2.4697, 2.466, 2.467, 2.4675, 2.4698, 2.469, 2.4676, 2.4643, 2.4607, 2.4586, 2.4601, 2.457, 2.4579, 2.4617, 2.4636, 2.4613, 2.459, 2.4611, 2.4618, 2.4606, 2.4574, 2.4603, 2.4625, 2.4655, 2.4674, 2.4639, 2.4615, 2.4631, 2.4644, 2.4625, 2.4621, 2.4603, 2.4585, 2.4592, 2.4634, 2.4599, 2.4618, 2.4621, 2.4592, 2.4632, 2.4642, 2.4659, 2.47 ],
          t0: 17955216e5,
          t1: 17961264e5,
          l: "Past week"
        },
        "1M": {
          v: [ 2.3732, 2.3693, 2.3658, 2.3705, 2.3728, 2.3734, 2.373, 2.3732, 2.3713, 2.3722, 2.3748, 2.3731, 2.3704, 2.3732, 2.3739, 2.3716, 2.3709, 2.3695, 2.3702, 2.3689, 2.3736, 2.3718, 2.3757, 2.3733, 2.3706, 2.3679, 2.3665, 2.3674, 2.3702, 2.3669, 2.371, 2.372, 2.3735, 2.3756, 2.3803, 2.3818, 2.3861, 2.3895, 2.3858, 2.3833, 2.3825, 2.3823, 2.3784, 2.3752, 2.3781, 2.3773, 2.3771, 2.3773, 2.3818, 2.3841, 2.3862, 2.3852, 2.3843, 2.3815, 2.3787, 2.3829, 2.3817, 2.3794, 2.381, 2.38, 2.3764, 2.3785, 2.3827, 2.4243, 2.4277, 2.4296, 2.4338, 2.4308, 2.4316, 2.4334, 2.4374, 2.442, 2.4455, 2.4468, 2.4515, 2.4562, 2.4571, 2.4604, 2.4564, 2.457, 2.456, 2.4585, 2.4594, 2.4621, 2.4669, 2.4679, 2.4713, 2.4711, 2.4729, 2.4755, 2.4764, 2.4752, 2.4733, 2.4694, 2.4655, 2.47 ],
          t0: 17935344e5,
          t1: 17961264e5,
          l: "Past month"
        },
        "6M": {
          v: [ 2.214, 2.2254, 2.2286, 2.2349, 2.2389, 2.2503, 2.2531, 2.2661, 2.2677, 2.2601, 2.2681, 2.2791, 2.278, 2.2772, 2.2912, 2.292, 2.2881, 2.2854, 2.2935, 2.3039, 2.3024, 2.2998, 2.3037, 2.2999, 2.3001, 2.2947, 2.2972, 2.2955, 2.2874, 2.2988, 2.2941, 2.2858, 2.2928, 2.2953, 2.2982, 2.3074, 2.3036, 2.3119, 2.3139, 2.3182, 2.3135, 2.3091, 2.3173, 2.3213, 2.3187, 2.3307, 2.3388, 2.3354, 2.3273, 2.3239, 2.315, 2.3175, 2.3129, 2.3174, 2.3115, 2.3119, 2.324, 2.3335, 2.3339, 2.3448, 2.3381, 2.3339, 2.3384, 2.3512, 2.3641, 2.3695, 2.3836, 2.3814, 2.3869, 2.3849, 2.3905, 2.3883, 2.3856, 2.3987, 2.4048, 2.4024, 2.3984, 2.4125, 2.4121, 2.4205, 2.415, 2.4153, 2.421, 2.4189, 2.4297, 2.4374, 2.443, 2.4552, 2.4473, 2.4607, 2.4582, 2.4616, 2.4541, 2.4672, 2.4729, 2.47 ],
          t0: 17804016e5,
          t1: 17961264e5,
          l: "Past 6 months"
        },
        "1Y": {
          v: [ 1.98, 1.9777, 1.9854, 1.9781, 1.9663, 1.9539, 1.9638, 1.9578, 1.9546, 1.9798, 1.9639, 1.9555, 1.9709, 1.9681, 1.9777, 1.9848, 1.9769, 1.9834, 1.9933, 2.0087, 2.013, 2.0221, 2.0221, 2.0106, 2.0096, 2.0145, 2.0315, 2.0382, 2.0469, 2.0745, 2.0849, 2.1062, 2.1224, 2.1428, 2.1516, 2.1464, 2.1375, 2.1395, 2.1327, 2.1623, 2.1804, 2.1916, 2.1905, 2.1944, 2.2206, 2.2419, 2.2659, 2.2543, 2.2677, 2.2658, 2.2855, 2.2813, 2.289, 2.3015, 2.3225, 2.3471, 2.339, 2.3319, 2.3462, 2.3483, 2.3674, 2.3898, 2.3923, 2.4183, 2.4317, 2.4259, 2.4264, 2.414, 2.4175, 2.4128, 2.4131, 2.4247, 2.4378, 2.4389, 2.4588, 2.4749, 2.4694, 2.4602, 2.4879, 2.4893, 2.4865, 2.482, 2.4877, 2.4751, 2.4678, 2.472, 2.4821, 2.4821, 2.4864, 2.4769, 2.4623, 2.444, 2.4361, 2.4463, 2.4613, 2.47 ],
          t0: 17645904e5,
          t1: 17961264e5,
          l: "Past year"
        },
        ALL: {
          v: [ 1.1, 1.1397, 1.1525, 1.1842, 1.2167, 1.2544, 1.274, 1.2838, 1.3024, 1.3078, 1.3597, 1.3874, 1.4351, 1.4641, 1.4894, 1.4912, 1.5359, 1.5754, 1.6076, 1.6317, 1.6557, 1.665, 1.692, 1.7392, 1.7416, 1.751, 1.7831, 1.7903, 1.8333, 1.8812, 1.9215, 1.9759, 1.9797, 2.0358, 2.0467, 2.0485, 2.1058, 2.1069, 2.1297, 2.1788, 2.2017, 2.2098, 2.2601, 2.2796, 2.2856, 2.3201, 2.3767, 2.3854, 2.4252, 2.4484, 2.4979, 2.5267, 2.5249, 2.5473, 2.6038, 2.6287, 2.643, 2.663, 2.6891, 2.7246, 2.704, 2.6703, 2.6876, 2.657, 2.6596, 2.6411, 2.6138, 2.6245, 2.6453, 2.6597, 2.6547, 2.6589, 2.6777, 2.6592, 2.6411, 2.6553, 2.6688, 2.6807, 2.6801, 2.6528, 2.6233, 2.5915, 2.5549, 2.5616, 2.5666, 2.5584, 2.5783, 2.5851, 2.5598, 2.547, 2.5415, 2.5131, 2.5037, 2.4921, 2.4815, 2.47 ],
          t0: 17310672e5,
          t1: 17961264e5,
          l: "Since launch"
        }
      };
      var svg = root.querySelector(".lpc__draw svg"), paths = svg.querySelectorAll("path"), live = root.querySelector(".lpc__live");
      var xs = root.querySelectorAll(".lpc__x"), XT = [ 0, 24, 48, 71, 95 ];
      function ticksOf(d0, d1, count) {
        var step0 = (d1 - d0) / count, power = Math.floor(Math.log10(step0)), err = step0 / Math.pow(10, power);
        var step = (err >= Math.sqrt(50) ? 10 : err >= Math.sqrt(10) ? 5 : err >= Math.sqrt(2) ? 2 : 1) * Math.pow(10, power), out = [];
        for (var k = Math.ceil(d0 / step); k * step <= d1 + 1e-9; k++) out.push(+(k * step).toFixed(6));
        out.step = step;
        return out;
      }
      function setRange(tf) {
        var s = SERIES[tf];
        if (!s) return;
        TF = tf;
        V = s.v;
        LAST = V.length - 1;
        T0 = s.t0;
        T1 = s.t1;
        restLabel = s.l;
        var mn = Math.min.apply(null, V), mx = Math.max.apply(null, V), pad = (mx - mn) * .18 || .01;
        D0 = mn - pad;
        D1 = mx + pad;
        var yf = function(v) {
          return (D1 - v) / (D1 - D0);
        };
        var line = "M" + V.map(function(v, i) {
          return i * 10 + " " + +(yf(v) * 200).toFixed(2);
        }).join("L");
        paths[0].setAttribute("d", line + "L950 200L0 200Z");
        paths[1].setAttribute("d", line);
        Array.prototype.forEach.call(plot.querySelectorAll(".lpc__grid"), function(g) {
          g.parentNode.removeChild(g);
        });
        var tk = ticksOf(D0, D1, 4), dp = Math.max(2, -Math.floor(Math.log10(tk.step)));
        tk.slice().reverse().forEach(function(t) {
          var g = document.createElement("i");
          g.className = "lpc__grid";
          g.style.top = (yf(t) * 100).toFixed(3) + "%";
          var b = document.createElement("b");
          b.textContent = "$" + t.toFixed(dp);
          g.appendChild(b);
          plot.insertBefore(g, plot.firstChild);
        });
        Array.prototype.forEach.call(xs, function(el, k) {
          el.textContent = tick(T0 + (T1 - T0) * XT[k] / LAST);
        });
        live.style.top = (yf(V[LAST]) * 100).toFixed(3) + "%";
        root.setAttribute("aria-label", "TIER share price, " + restLabel.toLowerCase() + ". Use the arrow keys to read values.");
        hide();
      }
      var tabs = root.querySelectorAll(".lpc__tabs span");
      root.querySelector(".lpc__tabs").setAttribute("role", "tablist");
      Array.prototype.forEach.call(tabs, function(tab) {
        var tf = tab.textContent.trim();
        tab.setAttribute("role", "tab");
        tab.tabIndex = 0;
        tab.setAttribute("aria-selected", tab.classList.contains("on") ? "true" : "false");
        function pick() {
          if (tf === TF) return;
          cancelDemo();
          Array.prototype.forEach.call(tabs, function(t) {
            var on = t === tab;
            t.classList.toggle("on", on);
            t.setAttribute("aria-selected", on ? "true" : "false");
          });
          setRange(tf);
          if (!RM.matches) {
            root.classList.remove("is-drawing");
            root.classList.add("is-armed", "is-nodot");
            void root.offsetWidth;
            root.classList.add("is-drawing");
            root.classList.remove("is-armed");
            clearTimeout(dotTimer);
            clearTimeout(drawTimer);
            dotTimer = setTimeout(function() {
              root.classList.remove("is-nodot");
            }, 1050);
            drawTimer = setTimeout(function() {
              root.classList.remove("is-drawing");
            }, 1450);
          }
        }
        tab.addEventListener("click", pick);
        tab.addEventListener("keydown", function(e) {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick();
          }
        });
      });
      function cancelDemo() {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        clearTimeout(demoTimer);
        demoTimer = null;
      }
      function ease(t) {
        return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }
      function sweep(legs, done) {
        var leg = 0, t0 = null;
        function frameStep(now) {
          if (t0 === null) t0 = now;
          var l = legs[leg], t = Math.min(1, (now - t0) / l[2]);
          show(Math.round(l[0] + (l[1] - l[0]) * ease(t)));
          if (t < 1) {
            raf = requestAnimationFrame(frameStep);
            return;
          }
          leg++;
          t0 = null;
          if (leg < legs.length) raf = requestAnimationFrame(frameStep); else {
            raf = null;
            done();
          }
        }
        raf = requestAnimationFrame(frameStep);
      }
      function demo() {
        sweep([ [ 86, 86, 350 ], [ 86, 60, 1500 ], [ 60, 60, 450 ], [ 60, 74, 1e3 ] ], function() {
          demoTimer = setTimeout(hide, 900);
        });
      }
      var touchTimer = null;
      frame.addEventListener("pointermove", function(e) {
        if (e.pointerType === "touch" && e.buttons === 0) return;
        cancelDemo();
        clearTimeout(touchTimer);
        show(fromPointer(e.clientX));
      });
      frame.addEventListener("pointerdown", function(e) {
        cancelDemo();
        clearTimeout(touchTimer);
        show(fromPointer(e.clientX));
      });
      frame.addEventListener("pointerleave", function(e) {
        if (e.pointerType !== "touch") {
          cancelDemo();
          hide();
        }
      });
      function touchEnd(e) {
        if (e.pointerType === "touch") {
          clearTimeout(touchTimer);
          touchTimer = setTimeout(hide, 1400);
        }
      }
      frame.addEventListener("pointerup", touchEnd);
      frame.addEventListener("pointercancel", touchEnd);
      root.addEventListener("keydown", function(e) {
        var step = e.shiftKey ? 8 : 1, cur = index === null ? LAST : index;
        if (e.key === "ArrowLeft") show(cur - step); else if (e.key === "ArrowRight") show(cur + step); else if (e.key === "Home") show(0); else if (e.key === "End") show(LAST); else if (e.key === "Escape") hide(); else return;
        cancelDemo();
        e.preventDefault();
      });
      root.addEventListener("blur", function() {
        if (index !== null) hide();
      });
      if (RM.matches || !("IntersectionObserver" in window)) return;
      root.classList.add("is-armed");
      var drawn = false;
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting && e.intersectionRatio >= .45 && !drawn) {
            drawn = true;
            root.classList.add("is-drawing", "is-nodot");
            void root.offsetWidth;
            root.classList.remove("is-armed");
            dotTimer = setTimeout(function() {
              root.classList.remove("is-nodot");
            }, 1050);
            drawTimer = setTimeout(function() {
              root.classList.remove("is-drawing");
              demoTimer = setTimeout(demo, 700);
            }, 1450);
          } else if (!e.isIntersecting && drawn) {
            drawn = false;
            clearTimeout(drawTimer);
            clearTimeout(dotTimer);
            cancelDemo();
            hide();
            root.classList.remove("is-drawing", "is-nodot");
            root.classList.add("is-armed");
          }
        });
      }, {
        threshold: [ 0, .45, .7 ]
      }).observe(root);
    })();
    (function() {
      "use strict";
      var heart = document.querySelector(".beat-case .sgn-heart");
      if (!heart || heart.getAttribute("data-live") || !("IntersectionObserver" in window)) return;
      heart.setAttribute("data-live", "1");
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          heart.classList.toggle("is-live", e.isIntersecting);
        });
      }, {
        threshold: 0
      }).observe(heart);
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .decisions");
      if (!root || root.getAttribute("data-live")) return;
      root.setAttribute("data-live", "1");
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      var all = function(sel, el) {
        return Array.prototype.slice.call((el || root).querySelectorAll(sel));
      };
      var RESERVES = {
        BEAT: 829836.33,
        USDC: 1219859.41
      }, SWAP_FEE = .003, SLIPPAGE = .005;
      function getQuote(amountIn) {
        var x = RESERVES.BEAT, y = RESERVES.USDC, fee = amountIn * SWAP_FEE, net = Math.max(amountIn - fee, 0);
        var out = y * net / (x + net);
        return {
          amountIn: amountIn,
          amountOut: out,
          rate: y / x,
          fee: fee,
          priceImpact: net / (x + net),
          minReceived: out * (1 - SLIPPAGE)
        };
      }
      function sanitizeAmount(input) {
        var cleaned = input.replace(/,/g, ".").replace(/[^\d.]/g, ""), parts = cleaned.split("."), int = parts.shift();
        if (parts.length === 0) return int;
        return int + "." + parts.join("").slice(0, 6);
      }
      var fmts = {};
      function formatNumber(v, min, max) {
        min = min === undefined ? 2 : min;
        max = max === undefined ? min : max;
        var k = min + "-" + max;
        if (!fmts[k]) fmts[k] = new Intl.NumberFormat("en-US", {
          minimumFractionDigits: min,
          maximumFractionDigits: max
        });
        return fmts[k].format(v);
      }
      function splitDecimals(v) {
        var p = formatNumber(v).split(".");
        return [ p[0], p[1] ? "." + p[1] : "" ];
      }
      function formatPercent(v) {
        return formatNumber(v * 100) + "%";
      }
      function amountSize(chars) {
        return chars <= 8 ? "" : Math.max(16, Math.floor(165 / (.6 * chars))) + "px";
      }
      var ruler = null;
      function fit(mirror, input, text) {
        if (!ruler) {
          ruler = document.createElement("span");
          ruler.className = "af__ruler";
          ruler.setAttribute("aria-hidden", "true");
        }
        if (ruler.parentNode !== mirror.parentNode) mirror.parentNode.appendChild(ruler);
        var size = parseFloat(getComputedStyle(mirror).fontSize);
        ruler.style.fontSize = size + "px";
        ruler.textContent = text;
        var box = mirror.parentNode.clientWidth, w = ruler.offsetWidth;
        if (box && w > box) {
          var px = Math.max(16, Math.floor(size * box / w)) + "px";
          mirror.style.fontSize = px;
          if (input) input.style.fontSize = px;
        }
      }
      function roller(intEl, decEl, zero) {
        var shown = 0, raf = null;
        function paint(v) {
          var p = v > 0 ? splitDecimals(v) : [ zero || "0", "" ];
          intEl.textContent = p[0];
          decEl.textContent = p[1];
        }
        paint(0);
        return function(target) {
          if (raf) cancelAnimationFrame(raf);
          if (RM.matches || Math.abs(target - shown) < .005) {
            shown = target;
            paint(target);
            return;
          }
          var from = shown, t0 = performance.now();
          function ease(t) {
            var c = 1 - t;
            return 1 - c * c * c * (1 - .3 * c);
          }
          (function step(now) {
            var t = Math.min(1, (now - t0) / 450);
            shown = from + (target - from) * ease(t);
            paint(shown);
            if (t < 1) raf = requestAnimationFrame(step); else raf = null;
          })(t0);
        };
      }
      var S = {
        amount: "",
        balances: {
          BEAT: 7590.81943,
          USDC: 46553.9
        }
      }, subs = [];
      function emit() {
        subs.forEach(function(f) {
          f();
        });
      }
      function setAmount(raw) {
        S.amount = sanitizeAmount(raw);
        emit();
      }
      function numeric() {
        return Number(S.amount) || 0;
      }
      function tokenMenu(tp, onPick) {
        var chip = tp.querySelector(".tp__chip"), menu = tp.querySelector(".tp__menu"), opts = all(".tp__opt", tp), side = tp.getAttribute("data-side");
        var active = 0, open = false;
        function selectedIndex() {
          for (var i = 0; i < opts.length; i++) if (opts[i].getAttribute("aria-selected") === "true") return i;
          return 0;
        }
        function mark() {
          opts.forEach(function(o, i) {
            o.classList.toggle("is-active", i === active);
          });
          if (open) chip.setAttribute("aria-activedescendant", opts[active].id); else chip.removeAttribute("aria-activedescendant");
        }
        function setOpen(state) {
          if (open === state) return;
          open = state;
          if (open) active = selectedIndex();
          tp.classList.toggle("is-open", open);
          chip.setAttribute("aria-expanded", open ? "true" : "false");
          mark();
        }
        function pick(i) {
          var token = opts[i].getAttribute("data-token");
          opts.forEach(function(o, k) {
            o.setAttribute("aria-selected", k === i ? "true" : "false");
          });
          tp.setAttribute("data-token", token);
          chip.setAttribute("aria-label", side.charAt(0).toUpperCase() + side.slice(1) + " token: " + token);
          setOpen(false);
          onPick(token);
        }
        chip.addEventListener("click", function() {
          setOpen(!open);
        });
        chip.addEventListener("keydown", function(e) {
          var arrow = e.key === "ArrowDown" || e.key === "ArrowUp";
          if (!open) {
            if (arrow) {
              e.preventDefault();
              setOpen(true);
            }
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
          } else if (e.key === "Tab") setOpen(false); else if (arrow) {
            e.preventDefault();
            active = (active + (e.key === "ArrowDown" ? 1 : -1) + opts.length) % opts.length;
            mark();
          } else if (e.key === "Home") {
            e.preventDefault();
            active = 0;
            mark();
          } else if (e.key === "End") {
            e.preventDefault();
            active = opts.length - 1;
            mark();
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            pick(active);
          }
        });
        opts.forEach(function(o, i) {
          o.addEventListener("pointerenter", function() {
            active = i;
            mark();
          });
          o.addEventListener("click", function() {
            pick(i);
            chip.focus({
              preventScroll: true
            });
          });
        });
        menu.addEventListener("pointerdown", function(e) {
          e.preventDefault();
        });
        window.addEventListener("pointerdown", function(e) {
          if (open && !tp.contains(e.target)) setOpen(false);
        });
        return {
          close: function() {
            setOpen(false);
          }
        };
      }
      function panel(el) {
        var old = el.classList.contains("ov");
        var af = el.querySelector(".af"), input = el.querySelector(".af__in"), mInt = el.querySelector("[data-int]"), mDec = el.querySelector("[data-dec]");
        var usd = el.querySelector("[data-usd]"), err = el.querySelector("[data-err]"), bal = el.querySelector("[data-bal]");
        var btn = el.querySelector(".sp__form .sp__btn"), ctaText = el.querySelector("[data-cta-text]");
        var done = el.querySelector(".sp__done"), form = el.querySelector(".sp__form"), newBtn = el.querySelector(".sp__done .sp__btn");
        var sold = el.querySelector("[data-sold]"), bought = el.querySelector("[data-bought]");
        var out = el.querySelector(".af--out"), oUsd = el.querySelector("[data-ousd]"), oBal = el.querySelector("[data-obal]"), roll = roller(el.querySelector("[data-oint]"), el.querySelector("[data-odec]"), old ? "0.0" : "0");
        var states = el.parentNode.querySelector(".sp__states"), quote = el.parentNode.querySelector("[data-quote]");
        var status = "idle", focused = false;
        var tok = {
          sell: "BEAT",
          buy: "USDC"
        };
        var LABEL = {
          enter: "Enter amount",
          insufficient: "Insufficient BEAT",
          swap: "Swap",
          pending: "Swapping"
        };
        if (!old) all(".tp", el).forEach(function(tp) {
          tokenMenu(tp, function(token) {
            tok[tp.getAttribute("data-side")] = token;
            el.setAttribute("data-sell", tok.sell);
            el.setAttribute("data-buy", tok.buy);
            all("[data-sell-sym]", el).forEach(function(s) {
              s.textContent = tok.sell;
            });
            all("[data-buy-sym]", el).forEach(function(s) {
              s.textContent = tok.buy;
            });
            LABEL.insufficient = "Insufficient " + tok.sell;
            if (states) states.querySelector("[data-s=insufficient]").textContent = LABEL.insufficient;
            if (quote) quote.hidden = tok.sell === "BEAT" && tok.buy === "USDC";
            render();
          });
        });
        function cta() {
          var n = numeric();
          if (status === "pending") return "pending";
          if (n <= 0) return "enter";
          if (n > S.balances.BEAT) return "insufficient";
          return "swap";
        }
        function render() {
          var n = numeric(), c = cta(), shown = focused ? S.amount : formatNumber(n);
          if (input.value !== S.amount) input.value = S.amount;
          var parts = splitDecimals(n);
          mInt.textContent = parts[0];
          mDec.textContent = parts[1];
          var fs = amountSize(shown.length);
          input.style.fontSize = fs;
          mInt.parentNode.style.fontSize = fs;
          fit(mInt.parentNode, input, shown);
          af.classList.toggle("is-mirror", !focused && n > 0);
          af.classList.toggle("is-error", !old && c === "insufficient");
          if (err) err.textContent = c === "insufficient" ? "Insufficient " + tok.sell + ". Balance: " + formatNumber(S.balances.BEAT) + " " + tok.sell : "";
          usd.textContent = old ? formatNumber(n * 1.47) : "$" + formatNumber(n * 1.47);
          bal.textContent = formatNumber(S.balances.BEAT, 2, 5);
          var quote = getQuote(n);
          roll(quote.amountOut);
          out.classList.toggle("is-zero", n <= 0);
          var om = out.querySelector(".af__mirror");
          om.style.fontSize = amountSize(formatNumber(quote.amountOut).length);
          fit(om, null, formatNumber(quote.amountOut));
          oUsd.textContent = (old ? "" : "$") + formatNumber(quote.amountOut);
          oBal.textContent = formatNumber(S.balances.USDC);
          if (old) {
            el.querySelector("[data-bal-h]").textContent = formatNumber(S.balances.BEAT, 2, 5);
            el.querySelector("[data-obal-h]").textContent = formatNumber(S.balances.USDC);
            el.querySelector("[data-slip]").textContent = formatPercent(n <= 0 ? 0 : quote.priceImpact + SLIPPAGE);
            el.querySelector("[data-min]").textContent = formatNumber(quote.amountOut);
          }
          el.setAttribute("data-cta", old ? c === "pending" ? "pending" : "swap" : c);
          el.setAttribute("data-status", status);
          var busy = status === "pending";
          input.disabled = busy;
          all(".af__pct", el).forEach(function(b) {
            b.disabled = busy;
          });
          if (old) {
            btn.disabled = busy;
            btn.setAttribute("aria-label", busy ? "Swapping" : "Swap");
          } else {
            btn.disabled = c !== "swap";
            ctaText.textContent = LABEL[c];
          }
          btn.setAttribute("aria-busy", busy ? "true" : "false");
          if (status === "success") {
            done.removeAttribute("inert");
            form.setAttribute("inert", "");
          } else {
            form.removeAttribute("inert");
            done.setAttribute("inert", "");
          }
          if (states) all("li", states).forEach(function(li) {
            li.classList.toggle("is-live", li.getAttribute("data-s") === (c === "pending" ? "swap" : c));
          });
        }
        function submit() {
          if (status !== "idle") return;
          var q = getQuote(numeric()), doneSwap = {
            sold: q.amountIn,
            bought: q.amountOut
          };
          status = "pending";
          render();
          setTimeout(function() {
            S.balances.BEAT -= doneSwap.sold;
            S.balances.USDC += doneSwap.bought;
            sold.textContent = formatNumber(doneSwap.sold);
            bought.textContent = formatNumber(doneSwap.bought);
            el.querySelector("[data-rbal-beat]").textContent = formatNumber(S.balances.BEAT, 2, 5);
            el.querySelector("[data-rbal-usdc]").textContent = formatNumber(S.balances.USDC);
            status = "success";
            emit();
          }, 1600);
        }
        function shake() {
          if (RM.matches) return;
          btn.classList.remove("is-shake");
          void btn.offsetWidth;
          btn.classList.add("is-shake");
        }
        btn.addEventListener("animationend", function() {
          btn.classList.remove("is-shake");
        });
        btn.addEventListener("click", function() {
          var c = cta();
          if (old) {
            if (c === "swap") submit(); else if (c !== "pending") shake();
          } else if (c === "swap") submit();
        });
        newBtn.addEventListener("click", function() {
          status = "idle";
          S.amount = "";
          emit();
          input.focus({
            preventScroll: true
          });
        });
        input.addEventListener("input", function() {
          setAmount(input.value);
        });
        input.addEventListener("focus", function() {
          focused = true;
          render();
        });
        input.addEventListener("blur", function() {
          focused = false;
          render();
        });
        el.querySelector(".af__field").addEventListener("pointerdown", function(e) {
          if (e.target === e.currentTarget || e.target.classList.contains("af__num")) {
            input.focus();
            e.preventDefault();
          }
        });
        all(".af__pct", el).forEach(function(b) {
          b.addEventListener("click", function() {
            setAmount(String(Math.floor(S.balances.BEAT * Number(b.getAttribute("data-share")) * 100) / 100));
          });
        });
        subs.push(render);
        render();
        return {
          el: el,
          af: af,
          input: input,
          render: render,
          isIdle: function() {
            return status === "idle";
          }
        };
      }
      var panels = all(".sp, .ov").map(panel);
      all(".sm").forEach(function(el) {
        var old = el.classList.contains("sm--old"), input = el.querySelector(".sm__amt"), focused = false;
        var roll = roller(el.querySelector("[data-oint]"), el.querySelector("[data-odec]"), old ? "0.0" : "0");
        var q = function(sel) {
          return el.querySelector(sel);
        };
        function render() {
          var n = numeric(), quote = getQuote(n), empty = n <= 0;
          if (focused) {
            if (input.value !== S.amount) input.value = S.amount;
          } else input.value = empty ? "" : formatNumber(n);
          roll(quote.amountOut);
          el.classList.toggle("is-empty", empty);
          if (old) {
            q("[data-slip]").textContent = formatPercent(empty ? 0 : quote.priceImpact + SLIPPAGE);
            q("[data-min]").textContent = formatNumber(quote.amountOut);
          } else {
            q("[data-rate]").textContent = formatNumber(quote.rate, 2, 4);
            q("[data-impact]").textContent = formatPercent(empty ? 0 : quote.priceImpact);
            q("[data-min]").textContent = formatNumber(quote.minReceived);
            q("[data-fee]").textContent = formatNumber(quote.fee, 0, 2);
          }
        }
        input.addEventListener("input", function() {
          setAmount(input.value);
          if (input.value !== S.amount) input.value = S.amount;
        });
        input.addEventListener("focus", function() {
          focused = true;
          input.value = S.amount;
        });
        input.addEventListener("blur", function() {
          focused = false;
          render();
        });
        subs.push(render);
        render();
      });
      all(".oc__c").forEach(function(b) {
        b.addEventListener("click", function() {
          b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
        });
      });
      all(".dc").forEach(function(tile) {
        var group = tile.querySelector(".dsw"), radios = all("[role=radio]", group), views = all(".dc__v", tile);
        function thumb() {
          var on = group.querySelector("[aria-checked=true]");
          group.style.setProperty("--tx", on.offsetLeft - 2 + "px");
          group.style.setProperty("--tw", on.offsetWidth + "px");
        }
        function show(v, focus) {
          tile.setAttribute("data-show", v);
          radios.forEach(function(r) {
            var on = r.getAttribute("data-v") === v;
            r.setAttribute("aria-checked", on ? "true" : "false");
            r.tabIndex = on ? 0 : -1;
            if (on && focus) r.focus({
              preventScroll: true
            });
          });
          views.forEach(function(view) {
            var on = view.getAttribute("data-v") === v;
            if (!on && view.contains(document.activeElement)) group.querySelector("[aria-checked=true]").focus({
              preventScroll: true
            });
            view.classList.toggle("is-on", on);
            if (on) view.removeAttribute("inert"); else view.setAttribute("inert", "");
          });
          thumb();
        }
        radios.forEach(function(r, i) {
          r.addEventListener("click", function() {
            show(r.getAttribute("data-v"), false);
          });
          r.addEventListener("keydown", function(e) {
            var j = null;
            if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % radios.length; else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + radios.length) % radios.length; else if (e.key === "Home") j = 0; else if (e.key === "End") j = radios.length - 1; else if (e.key === " " || e.key === "Enter") j = i;
            if (j === null) return;
            e.preventDefault();
            show(radios[j].getAttribute("data-v"), true);
          });
        });
        thumb();
        requestAnimationFrame(function() {
          thumb();
          group.classList.add("is-ready");
        });
        window.addEventListener("resize", thumb);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(thumb);
      });
      var tile1 = root.querySelector(".dc--1"), kept = panels[0];
      if (RM.matches || !("IntersectionObserver" in window) || !kept) return;
      var demoTimers = [], demoRan = false, demoOn = false;
      function stopDemo() {
        if (!demoOn) return;
        demoOn = false;
        demoTimers.forEach(clearTimeout);
        demoTimers = [];
        kept.af.classList.remove("is-demo");
        kept.render();
      }
      function type(raw) {
        if (demoOn && kept.isIdle()) {
          S.amount = raw;
          emit();
        }
      }
      function demo() {
        if (demoRan || !kept.isIdle() || numeric() > 0 || tile1.contains(document.activeElement)) return;
        demoRan = true;
        demoOn = true;
        kept.af.classList.add("is-demo");
        var steps = [ [ 500, "1" ], [ 640, "10" ], [ 770, "100" ], [ 930, "1000" ], [ 2300, "10000" ], [ 3900, "1000" ], [ 5200, null ] ];
        steps.forEach(function(s) {
          demoTimers.push(setTimeout(function() {
            if (s[1] === null) stopDemo(); else type(s[1]);
          }, s[0]));
        });
      }
      [ "pointerdown", "keydown", "focusin", "touchstart" ].forEach(function(ev) {
        tile1.addEventListener(ev, stopDemo, {
          passive: true
        });
      });
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          if (e.isIntersecting && e.intersectionRatio >= .4 && !demoRan) demoTimers.push(setTimeout(demo, 250)); else if (!e.isIntersecting && demoOn) stopDemo();
        });
      }, {
        threshold: [ 0, .4, .7 ]
      }).observe(tile1);
    })();
    (function() {
      "use strict";
      var root = document.querySelector(".beat-case .xt");
      if (!root || root.getAttribute("data-live")) return;
      root.setAttribute("data-live", "1");
      var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (RM.matches || !("IntersectionObserver" in window)) return;
      var DAYS = 14, LOOP = 12e3, END = DAYS + 1;
      var panels = {}, i;
      root.querySelectorAll(".xt__p").forEach(function(p) {
        panels[p.getAttribute("data-s")] = p;
      });
      var cool = panels.cool, left = cool.querySelector("[data-left]"), dayline = cool.querySelector("[data-dayline]");
      var bar = cool.querySelector("[data-bar]"), bars = bar.querySelectorAll("i");
      var spine = root.querySelector(".xt__spine"), track = root.querySelector(".xt__track");
      var segs = track.querySelectorAll(".xt__seg"), ph = root.querySelector(".xt__ph");
      var mkA = root.querySelector(".xt__mk--a"), mkB = root.querySelector(".xt__mk--b");
      var caps = {};
      root.querySelectorAll(".xt__c").forEach(function(c) {
        caps[c.getAttribute("data-c")] = c;
      });
      var PATH = [ [ 0, 2600, 0, 0 ], [ 2600, 3e3, 0, 1 ], [ 3e3, 5400, 1, 1 ], [ 5400, 7e3, 1, 7 ], [ 7e3, 8600, 7, 7 ], [ 8600, 10200, 7, 14 ], [ 10200, 10900, 14, 14 ], [ 10900, 11400, 14, 15 ], [ 11400, 12e3, 15, 15 ] ];
      function io(x) {
        return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
      }
      function pos(t) {
        for (var k = 0; k < PATH.length; k++) {
          var s = PATH[k];
          if (t < s[1]) return s[2] + (s[3] - s[2]) * io((t - s[0]) / (s[1] - s[0]));
        }
        return END;
      }
      var START = [];
      for (var t = 0; t <= LOOP; t += 10) {
        var d = Math.floor(pos(t) + 1e-6);
        if (START[d] === undefined) START[d] = t;
      }
      function capKey(day) {
        return day <= 0 ? "0" : day === 1 ? "1" : day >= END ? "15" : day === DAYS ? "14" : "mid";
      }
      function x(p) {
        var tr = track.getBoundingClientRect();
        function at(k) {
          if (k <= 0) {
            var a = mkA.getBoundingClientRect();
            return a.left + a.width / 2 - tr.left;
          }
          if (k >= END) {
            var b = mkB.getBoundingClientRect();
            return b.left + b.width / 2 - tr.left;
          }
          var r = segs[k - 1].getBoundingClientRect();
          return r.right + 2 - tr.left;
        }
        var k0 = Math.floor(p), k1 = Math.min(END, k0 + 1), f = p - k0;
        return at(k0) + (at(k1) - at(k0)) * f - 1;
      }
      var shownDay = 7, shownBtn = "idle", shownCap = "mid";
      function render(p, t) {
        var day = Math.max(0, Math.min(END, Math.floor(p + 1e-6)));
        ph.style.transform = "translateX(" + x(p).toFixed(2) + "px)";
        ph.style.opacity = t !== undefined && (t > LOOP - 200 || t < 200) ? "0" : "1";
        var btn = t === undefined || day > 0 ? "idle" : t < 1500 ? "idle" : t < 1650 ? "pressed" : "busy";
        if (btn !== shownBtn) {
          shownBtn = btn;
          root.setAttribute("data-btn", btn);
        }
        if (day === shownDay) return;
        shownDay = day;
        root.setAttribute("data-day", day);
        var state = day <= 0 ? "form" : day >= END ? "ready" : "cool";
        for (var k in panels) panels[k].classList.toggle("is-on", k === state);
        if (state === "cool") {
          left.textContent = DAYS + 1 - day;
          dayline.textContent = "Day " + day + " of " + DAYS;
          bar.setAttribute("aria-label", "Day " + day + " of " + DAYS);
          for (i = 0; i < DAYS; i++) bars[i].classList.toggle("on", i < day);
        }
        for (i = 0; i < DAYS; i++) segs[i].classList.toggle("on", i < day);
        mkB.classList.toggle("on", day >= END);
        var ck = capKey(day);
        if (ck !== shownCap) {
          shownCap = ck;
          for (var c in caps) caps[c].classList.toggle("is-on", c === ck);
        }
        spine.setAttribute("aria-valuenow", day);
        spine.setAttribute("aria-valuetext", day <= 0 ? "Unstake, before the cooldown" : day >= END ? "Withdraw, 15 Dec 2026" : "Day " + day + " of " + DAYS);
      }
      var elapsed = START[7], last = 0, raf = 0, running = false, inView = false, hovered = false, focused = false, held = false, idle = 0;
      function tick(now) {
        if (!running) return;
        elapsed = (elapsed + Math.min(50, now - last)) % LOOP;
        last = now;
        render(pos(elapsed), elapsed);
        raf = requestAnimationFrame(tick);
      }
      function update() {
        var should = inView && !hovered && !focused && !held && !document.hidden;
        if (should === running) return;
        running = should;
        if (running) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } else cancelAnimationFrame(raf);
      }
      function seek(day) {
        day = Math.max(0, Math.min(END, Math.round(day)));
        elapsed = START[day] === undefined ? START[END] : START[day];
        render(day, undefined);
      }
      function dayFrom(clientX) {
        var tr = track.getBoundingClientRect(), f = (clientX - tr.left) / tr.width;
        if (f < -.02) return 0;
        if (f > 1.02) return END;
        return Math.min(DAYS, Math.max(1, Math.ceil(f * DAYS)));
      }
      function holdFor(ms) {
        held = true;
        update();
        clearTimeout(idle);
        idle = setTimeout(function() {
          held = false;
          update();
        }, ms);
      }
      spine.addEventListener("pointerenter", function(e) {
        if (e.pointerType === "mouse") {
          hovered = true;
          update();
        }
      });
      spine.addEventListener("pointerleave", function(e) {
        if (e.pointerType === "mouse") {
          hovered = false;
          update();
        }
      });
      root.querySelector(".xt__stage").addEventListener("pointerenter", function(e) {
        if (e.pointerType === "mouse") {
          hovered = true;
          update();
        }
      });
      root.querySelector(".xt__stage").addEventListener("pointerleave", function(e) {
        if (e.pointerType === "mouse") {
          hovered = false;
          update();
        }
      });
      spine.addEventListener("pointerdown", function(e) {
        seek(dayFrom(e.clientX));
        holdFor(4e3);
        try {
          spine.setPointerCapture(e.pointerId);
        } catch {}
      });
      spine.addEventListener("pointermove", function(e) {
        if (e.buttons) {
          seek(dayFrom(e.clientX));
          holdFor(4e3);
        }
      });
      spine.addEventListener("focus", function() {
        focused = true;
        update();
      });
      spine.addEventListener("blur", function() {
        focused = false;
        update();
      });
      spine.addEventListener("keydown", function(e) {
        var step = {
          ArrowRight: 1,
          ArrowUp: 1,
          ArrowLeft: -1,
          ArrowDown: -1,
          Home: -99,
          End: 99,
          PageUp: 7,
          PageDown: -7
        }[e.key];
        if (!step) return;
        e.preventDefault();
        seek(shownDay + step);
      });
      document.addEventListener("visibilitychange", update);
      window.addEventListener("resize", function() {
        render(shownDay, undefined);
      });
      root.classList.add("is-live");
      render(7, undefined);
      new IntersectionObserver(function(entries) {
        entries.forEach(function(e) {
          inView = e.isIntersecting && e.intersectionRatio >= .35;
          update();
        });
      }, {
        threshold: [ 0, .35, .7 ]
      }).observe(root.querySelector(".xt__piece"));
    })();
    (function() {
      var tile = document.querySelector(".beat-case .bt--coin");
      if (!tile) return;
      var img = tile.querySelector(":scope > img");
      if (!img) return;
      var fx = document.createElement("span"), flip = document.createElement("i");
      fx.className = "coin-fx";
      fx.appendChild(flip);
      img.parentNode.insertBefore(fx, img);
      flip.appendChild(img);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tile.addEventListener("pointermove", function(e) {
        if (e.pointerType !== "mouse") return;
        var r = fx.getBoundingClientRect();
        var dx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
        var dy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
        fx.style.setProperty("--cx", (dx * 16).toFixed(1) + "deg");
        fx.style.setProperty("--cy", (-dy * 16).toFixed(1) + "deg");
      });
      tile.addEventListener("pointerleave", function() {
        fx.style.removeProperty("--cx");
        fx.style.removeProperty("--cy");
      });
      function down() {
        flip.classList.add("is-down");
        fx.classList.add("is-down");
      }
      function up() {
        flip.classList.remove("is-down");
        fx.classList.remove("is-down");
      }
      var CELLS = [ [ 1, 0 ], [ 3, 0 ], [ 0, 1 ], [ 2, 1 ], [ 4, 1 ], [ 1, 2 ], [ 3, 2 ], [ 2, 3 ] ];
      var mark = '<svg viewBox="0 0 32 26" aria-hidden="true">' + CELLS.map(function(c) {
        return '<rect x="' + c[0] * 6.4 + '" y="' + (.2 + c[1] * 6.4) + '" width="6.4" height="6.4"/>';
      }).join("") + "</svg>";
      function burst() {
        var t = tile.getBoundingClientRect(), r = fx.getBoundingClientRect();
        var n = 5 + Math.floor(Math.random() * 3);
        for (var k = 0; k < n; k++) {
          var h = document.createElement("span");
          h.className = "coin-heart" + (Math.random() < .5 ? " is-ink" : "");
          h.innerHTML = mark;
          var w = 14 + Math.random() * 16;
          h.style.width = w.toFixed(0) + "px";
          h.style.left = (r.left - t.left + r.width * (.18 + Math.random() * .64) - w / 2).toFixed(0) + "px";
          h.style.top = (r.top - t.top + r.height * (.3 + Math.random() * .3)).toFixed(0) + "px";
          h.style.setProperty("--hx", ((Math.random() - .5) * 60).toFixed(0) + "px");
          h.style.setProperty("--hr", ((Math.random() - .5) * 40).toFixed(0) + "deg");
          h.style.animationDelay = (k * 60 + Math.random() * 80).toFixed(0) + "ms";
          h.style.animationDuration = (1100 + Math.random() * 600).toFixed(0) + "ms";
          h.addEventListener("animationend", function() {
            this.remove();
          });
          tile.appendChild(h);
        }
      }
      fx.addEventListener("pointerdown", down);
      fx.addEventListener("pointerdown", burst);
      window.addEventListener("pointerup", up);
      window.addEventListener("pointercancel", up);
    })();
    (function() {
      if (!window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var SEL = [ ".wrap > *", ".wrap > .grid > *", ".sys2__wrap > *", ".sys2__grid > *", ".sys2__lab > *", ".figures > li", ".bets > li", ".method__ex > li", ".sys2__type > li" ];
      var found = [];
      document.querySelectorAll(".beat-case section").forEach(function(sec) {
        var set = [];
        SEL.forEach(function(s) {
          sec.querySelectorAll(s).forEach(function(e) {
            if (set.indexOf(e) < 0) set.push(e);
          });
        });
        set.forEach(function(e) {
          if (set.some(function(o) {
            return o !== e && e.contains(o);
          })) return;
          if (e.closest(".poster")) return;
          var cs = getComputedStyle(e);
          if (cs.display === "none" || cs.position === "absolute" || cs.position === "fixed" || cs.position === "sticky" || cs.transform !== "none") return;
          if (e.getBoundingClientRect().height < 2) return;
          found.push(e);
        });
      });
      found.forEach(function(e) {
        e.setAttribute("data-rv", "");
      });
      var io = new IntersectionObserver(function(entries) {
        var i = 0;
        entries.forEach(function(en) {
          if (!en.isIntersecting) return;
          en.target.style.setProperty("--rv-d", Math.min(i++, 5) * 90 + "ms");
          en.target.classList.add("rv-in");
          io.unobserve(en.target);
          setTimeout(function() {
            en.target.removeAttribute("data-rv");
            en.target.style.removeProperty("--rv-d");
          }, 1600);
        });
      }, {
        rootMargin: "0px 0px -8% 0px",
        threshold: .08
      });
      found.forEach(function(e) {
        io.observe(e);
      });
    })();
    (function() {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var root = document.documentElement;
      root.classList.add("bp-beat");
      var seams = Array.prototype.slice.call(document.querySelectorAll(".beat-case .seam .beat-strip"));
      function scrub() {
        var vh = window.innerHeight;
        seams.forEach(function(s) {
          var r = s.getBoundingClientRect();
          if (r.bottom < -50 || r.top > vh + 50) return;
          var p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
          s.style.setProperty("--beat-x", Math.round(-200 + p * (r.width + 400)) + "px");
        });
      }
      var ticking = false;
      window.addEventListener("scroll", function() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function() {
          ticking = false;
          scrub();
        });
      }, {
        passive: true
      });
      window.addEventListener("resize", scrub);
      scrub();
    })();
    (function() {
      var n = 0, m = '<defs><clipPath id="{id}"><circle cx="12" cy="12" r="10.6"/></clipPath></defs><circle cx="12" cy="12" r="12" fill="#e8e8e8"/><circle cx="12" cy="12" r="10.6" fill="#a9a9d6"/><g clip-path="url(#{id})"><g transform="rotate(20 12 12)" fill="#03040f"><rect x="-4.5" y="-6" width="1.9" height="36"/><rect x="-1.5" y="-6" width="1.9" height="36"/><rect x="1.5" y="-6" width="1.9" height="36"/><rect x="4.5" y="-6" width="1.9" height="36"/><rect x="7.5" y="-6" width="1.9" height="36"/><rect x="10.5" y="-6" width="1.9" height="36"/><rect x="13.5" y="-6" width="1.9" height="36"/><rect x="16.5" y="-6" width="1.9" height="36"/><rect x="19.5" y="-6" width="1.9" height="36"/><rect x="22.5" y="-6" width="1.9" height="36"/><rect x="25.5" y="-6" width="1.9" height="36"/></g></g>';
      document.querySelectorAll(".beat-case svg").forEach(function(s) {
        if (!s.querySelector('rect[x="15"][y="7"][height="10"]')) return;
        s.innerHTML = m.split("{id}").join("tier-r" + ++n);
      });
    })();
    (function() {
      var sec = document.querySelector(".beat-case .poster");
      if (!sec || !window.IntersectionObserver || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var i = 0;
      sec.querySelectorAll(".poster__text .h2, .poster__text .body").forEach(function(el) {
        var words = el.textContent.trim().split(/\s+/);
        el.textContent = "";
        words.forEach(function(w, k) {
          var s = document.createElement("span");
          s.className = "pw";
          s.textContent = w;
          s.style.setProperty("--i", i++);
          el.appendChild(s);
          if (k < words.length - 1) el.appendChild(document.createTextNode(" "));
        });
      });
      sec.classList.add("bp-wait");
      var io = new IntersectionObserver(function(en) {
        if (!en[0].isIntersecting) return;
        sec.classList.add("bp-in");
        io.disconnect();
      }, {
        threshold: .35
      });
      io.observe(sec);
    })();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
})();