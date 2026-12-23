(function () {
    'use strict';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var previewNoAnim = /[?&]noboot\b/.test(location.search);

    /* ===== MINIMAL CINEMATIC ENTRY SCREEN (ONLY DW LABS -> WARP REVEAL) ===== */
    var preloader = document.getElementById('preloader');
    var plCanvas = document.getElementById('plCanvas');
    var plFillWord = document.getElementById('plFillWord');
    var plHalo = document.getElementById('plHalo');
    var plDone = false;
    var warpSpeed = 0.008;
    var warpAlive = true;

    function finishLoad() {
        if (plDone) return;
        plDone = true;
        if (preloader) preloader.classList.add('is-flash');
        setTimeout(function () {
            document.body.classList.remove('is-loading');
            document.body.classList.add('is-ready');
            if (preloader) {
                preloader.classList.add('is-leaving');
                setTimeout(function () {
                    warpAlive = false;
                    preloader.classList.add('is-gone');
                }, 900);
            } else {
                warpAlive = false;
            }
            initScrollTriggers();
        }, 160);
    }

    if (reduceMotion || previewNoAnim || !preloader) {
        warpAlive = false;
        if (preloader) preloader.classList.add('is-gone');
        if (previewNoAnim) document.body.classList.add('no-anim');
        document.body.classList.add('is-ready');
        initScrollTriggers();
    } else {
        document.body.classList.add('is-loading');

        // 3D Starfield Warp Engine (ignites softly after DW LABS fills in)
        if (plCanvas) {
            var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
            var plCtx = plCanvas.getContext('2d');
            var warpStars = [];
            var STAR_COUNT = 190;

            function initWarp() {
                W = window.innerWidth; H = window.innerHeight;
                plCanvas.width = W * DPR; plCanvas.height = H * DPR;
                plCtx.setTransform(DPR, 0, 0, DPR, 0, 0);
                warpStars = [];
                for (var i = 0; i < STAR_COUNT; i++) {
                    warpStars.push({
                        x: (Math.random() - 0.5) * 2,
                        y: (Math.random() - 0.5) * 2,
                        z: Math.random() * 1.2 + 0.05,
                        pz: 1,
                        hue: i % 5 === 0 ? '232,121,249' : (i % 3 === 0 ? '196,181,253' : '255,255,255')
                    });
                }
            }
            initWarp();
            window.addEventListener('resize', function () { if (warpAlive) initWarp(); });

            function drawWarp() {
                if (!warpAlive) return;
                plCtx.fillStyle = 'rgba(4, 3, 8, 0.28)';
                plCtx.fillRect(0, 0, W, H);

                var cx = W * 0.5, cy = H * 0.5;
                var scale = Math.max(W, H) * 0.55;

                var coreR = 70 + warpSpeed * 2200;
                var cg = plCtx.createRadialGradient(cx, cy, 4, cx, cy, coreR);
                cg.addColorStop(0, 'rgba(245, 208, 254,' + Math.min(0.45, 0.08 + warpSpeed * 3.8).toFixed(3) + ')');
                cg.addColorStop(0.45, 'rgba(139, 92, 246, 0.16)');
                cg.addColorStop(1, 'rgba(4, 3, 8, 0)');
                plCtx.fillStyle = cg;
                plCtx.beginPath(); plCtx.arc(cx, cy, coreR, 0, Math.PI * 2); plCtx.fill();

                for (var i = 0; i < warpStars.length; i++) {
                    var st = warpStars[i];
                    st.pz = st.z;
                    st.z -= warpSpeed;
                    if (st.z <= 0.02) {
                        st.x = (Math.random() - 0.5) * 2;
                        st.y = (Math.random() - 0.5) * 2;
                        st.z = 1.2; st.pz = 1.2;
                    }
                    var sx = cx + (st.x / st.z) * scale;
                    var sy = cy + (st.y / st.z) * scale;
                    var px = cx + (st.x / st.pz) * scale;
                    var py = cy + (st.y / st.pz) * scale;
                    var alpha = Math.min(1, (1.2 - st.z) * 1.15);
                    plCtx.strokeStyle = 'rgba(' + st.hue + ',' + alpha.toFixed(3) + ')';
                    plCtx.lineWidth = Math.max(0.8, (1.25 - st.z) * 2.2);
                    plCtx.lineCap = 'round';
                    plCtx.beginPath(); plCtx.moveTo(px, py); plCtx.lineTo(sx, sy); plCtx.stroke();
                }
                requestAnimationFrame(drawWarp);
            }
            requestAnimationFrame(drawWarp);
        }

        // Pure blank + DW LABS first (0..0.95s), then warp stars ignite and burst open (0.95..1.85s)
        var startTs = performance.now();
        var dur = 1850;
        var warpStarted = false;

        // Hard safety release so the loader can never block visitors
        setTimeout(finishLoad, 3100);

        (function tickLoader(now) {
            var t = Math.min(1, (now - startTs) / dur);
            // Smooth feathered liquid sweep across DW LABS (no sharp clip-path box)
            var fillP = Math.min(1, t / 0.68);
            var fillEased = 1 - Math.pow(1 - fillP, 2.2);
            if (plFillWord) {
                var sweep = -25 + fillEased * 155;
                plFillWord.style.setProperty('--sweep', sweep.toFixed(1) + '%');
            }
            if (plHalo) {
                plHalo.style.opacity = (fillEased * 0.85).toFixed(3);
            }

            // Keep canvas totally blank on initial entry, ignite warp streaks at t=0.45
            if (t >= 0.45 && !warpStarted) {
                warpStarted = true;
                preloader.classList.add('is-warping');
            }
            if (t >= 0.45) {
                var wp = (t - 0.45) / 0.55;
                warpSpeed = 0.008 + Math.pow(wp, 2.3) * 0.1;
            }

            if (t < 1) {
                requestAnimationFrame(tickLoader);
            } else {
                finishLoad();
            }
        })(startTs);
    }

    function fitCanvas(c) {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var r = c.getBoundingClientRect();
        var w = Math.max(1, Math.round(r.width));
        var h = Math.max(1, Math.round(r.height));
        if (c.width !== w * dpr || c.height !== h * dpr) {
            c.width = w * dpr;
            c.height = h * dpr;
        }
        var ctx = c.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return { ctx: ctx, w: w, h: h };
    }

    /* ===== HERO PARALLAX + TWINKLING COSMIC DUST ===== */
    var heroArt = document.getElementById('heroArt');
    if (heroArt && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
        var mx = 0, my = 0, sx = 0, sy = 0;
        window.addEventListener('pointermove', function (e) {
            mx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
            my = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
        }, { passive: true });
        (function drift() {
            sx += (mx - sx) * 0.04;
            sy += (my - sy) * 0.04;
            heroArt.style.transform = 'translate(calc(-50% + ' + (-sx * 14).toFixed(1) + 'px), calc(-50% + ' + (-sy * 10).toFixed(1) + 'px)) scale(1.04)';
            requestAnimationFrame(drift);
        })();
    }

    var starCanvas = document.getElementById('starCanvas');
    if (starCanvas) {
        var stars = [];
        for (var s = 0; s < 58; s++) {
            stars.push({
                x: Math.random(),
                y: Math.random(),
                r: 0.6 + Math.random() * 1.6,
                sp: 0.00018 + Math.random() * 0.00035,
                ph: Math.random() * Math.PI * 2,
                hot: Math.random() > 0.68
            });
        }
        var st = 0;
        function drawStars() {
            var c = fitCanvas(starCanvas);
            var ctx = c.ctx, w = c.w, h = c.h;
            st += 0.025;
            ctx.clearRect(0, 0, w, h);
            for (var i = 0; i < stars.length; i++) {
                var p = stars[i];
                p.y -= p.sp;
                if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
                var a = 0.25 + (Math.sin(st * 1.8 + p.ph) + 1) * 0.35;
                ctx.fillStyle = p.hot ? 'rgba(245, 208, 254,' + a.toFixed(3) + ')' : 'rgba(255, 255, 255,' + a.toFixed(3) + ')';
                if (p.hot && a > 0.6) {
                    ctx.shadowColor = '#e879f9';
                    ctx.shadowBlur = 10;
                }
                ctx.beginPath();
                ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
                ctx.fill();
                ctx.shadowBlur = 0;
            }
            if (!reduceMotion) requestAnimationFrame(drawStars);
        }
        drawStars();
    }

    /* ===== TOP PILL NAV + RIGHT-EDGE SECTION RAIL ACTIVE SPY ===== */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.pill-nav a[data-nav]'));
    var navTargets = navLinks.map(function (a) { return document.getElementById(a.getAttribute('data-nav')); });
    var railLinks = Array.prototype.slice.call(document.querySelectorAll('.section-rail a[data-rail]'));
    var railTargets = railLinks.map(function (a) { return document.getElementById(a.getAttribute('data-rail')); });
    function updateNavSpy() {
        var pivot = window.scrollY + window.innerHeight * 0.4;
        var active = 0;
        for (var i = 0; i < navTargets.length; i++) {
            if (navTargets[i] && navTargets[i].offsetTop <= pivot) active = i;
        }
        navLinks.forEach(function (a, i) { a.classList.toggle('is-active', i === active); });

        var atBottom = (window.scrollY + window.innerHeight) >= (document.documentElement.scrollHeight - 60);
        var railActive = 0;
        if (atBottom && railTargets.length) {
            railActive = railTargets.length - 1;
        } else {
            for (var r = 0; r < railTargets.length; r++) {
                if (railTargets[r] && railTargets[r].offsetTop <= pivot) railActive = r;
            }
        }
        railLinks.forEach(function (a, r) { a.classList.toggle('is-active', r === railActive); });
    }
    window.addEventListener('scroll', updateNavSpy, { passive: true });
    updateNavSpy();

    /* ===== VH CLOUD: AESTHETIC COSMIC CONFIG-STREAM MOTION GRAPHIC ===== */
    var vhCanvas = document.getElementById('vhCanvas');
    var vhReadout = document.getElementById('vhReadout');
    var txPayload = document.getElementById('txPayload');
    var txA = document.getElementById('txA');
    var txB = document.getElementById('txB');
    var txC = document.getElementById('txC');
    var txAVal = document.getElementById('txAVal');
    var txBVal = document.getElementById('txBVal');
    var txCVal = document.getElementById('txCVal');
    var txSendBtn = document.getElementById('txSendBtn');

    if (vhCanvas) {
        var vhT = 0, packetsTx = [], acks = [], rxRings = [], sparks = [], wakeDust = [];
        var txGlow = 0, rxGlow = 0, appliedTimer = 0;
        var lastAuto = 0, userInteracted = false, sendDebounce = null, txSeq = 0;

        // Soft drifting nebula stars floating inside the live config field
        var bgDust = [];
        for (var d = 0; d < 42; d++) {
            bgDust.push({
                x: Math.random(),
                y: Math.random(),
                r: 0.6 + Math.random() * 1.4,
                vx: (Math.random() - 0.5) * 0.0005,
                vy: -(0.0002 + Math.random() * 0.0005),
                ph: Math.random() * Math.PI * 2,
                pink: Math.random() > 0.5
            });
        }

        function setRangePct(el) {
            if (!el) return;
            var pct = ((parseFloat(el.value) - parseFloat(el.min)) / (parseFloat(el.max) - parseFloat(el.min))) * 100;
            el.style.setProperty('--pct', pct.toFixed(1) + '%');
        }
        function syncLabels() {
            if (txA && txAVal) { txAVal.textContent = txA.value + '%'; setRangePct(txA); }
            if (txB && txBVal) { txBVal.textContent = txB.value + '%'; setRangePct(txB); }
            if (txC && txCVal) { txCVal.textContent = txC.value + '%'; setRangePct(txC); }
        }
        syncLabels();

        function randomPacketId() {
            return '0x' + Math.floor(Math.random() * 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
        }

        function fireConfigPulse(isManual) {
            txSeq++;
            var pid = randomPacketId();
            txGlow = 1;
            var strands = [
                { idx: 0, speed: 0.022, color: '#ffffff', size: 5.0, main: true, delay: 0 },
                { idx: 1, speed: 0.019, color: '#f0abfc', size: 3.4, main: false, delay: 0.05 },
                { idx: -1, speed: 0.020, color: '#c4b5fd', size: 3.4, main: false, delay: 0.09 },
                { idx: 2, speed: 0.017, color: '#e879f9', size: 2.6, main: false, delay: 0.14 },
                { idx: -2, speed: 0.018, color: '#a78bfa', size: 2.6, main: false, delay: 0.18 }
            ];
            strands.forEach(function (st) {
                packetsTx.push({ p: -st.delay, idx: st.idx, speed: st.speed, color: st.color, size: st.size, main: st.main, trail: [], pid: pid });
            });
            if (txPayload) {
                txPayload.classList.remove('is-applied'); txPayload.classList.add('is-sending');
                txPayload.textContent = 'TX ' + pid + ' · STREAMING ENCRYPTED';
            }
            if (vhReadout) { vhReadout.textContent = isManual ? 'STREAMING' : 'SYNCING'; vhReadout.style.color = '#f5d0fe'; }
        }

        function onSliderInput() {
            userInteracted = true;
            syncLabels();
            if (txPayload) { txPayload.classList.remove('is-sending', 'is-applied'); txPayload.textContent = 'PACKET · MODIFIED'; }
            clearTimeout(sendDebounce);
            sendDebounce = setTimeout(function () { fireConfigPulse(true); }, 85);
        }
        [txA, txB, txC].forEach(function (el) { if (el) el.addEventListener('input', onSliderInput); });
        if (txSendBtn) txSendBtn.addEventListener('click', function () { userInteracted = true; fireConfigPulse(true); });
        vhCanvas.addEventListener('click', function () { userInteracted = true; fireConfigPulse(true); });

        // Flowing sinusoidal ribbon point linking left orb -> right orb
        function silkPoint(t, x0, x1, cy, strandIdx, ampBase) {
            var x = x0 + (x1 - x0) * t;
            var env = Math.pow(Math.sin(t * Math.PI), 0.92);
            var wave = Math.sin(t * Math.PI * 2.2 - vhT * 2.4 + strandIdx * 0.85) * ampBase * (0.45 + Math.abs(strandIdx) * 0.28);
            var offset = strandIdx * 16 * env;
            return { x: x, y: cy + offset + wave * env };
        }

        // Ethereal frosted glass energy orb (echoes the hero's iconic Launch orb!)
        function drawEnergyOrb(ctx, x, y, label, sub, glow, isApplied, t) {
            var pulse = (Math.sin(t * 2.4 + (isApplied ? 1.5 : 0)) + 1) * 0.5;
            var baseCol = isApplied ? '74, 222, 128' : '232, 121, 249';
            var altCol = isApplied ? '134, 239, 172' : '167, 139, 250';

            // Outer volumetric bloom
            var bloom = ctx.createRadialGradient(x, y, 4, x, y, 68 + glow * 16);
            bloom.addColorStop(0, 'rgba(255,255,255,' + (0.34 + glow * 0.26).toFixed(3) + ')');
            bloom.addColorStop(0.28, 'rgba(' + baseCol + ',' + (0.32 + glow * 0.24).toFixed(3) + ')');
            bloom.addColorStop(0.6, 'rgba(' + altCol + ',0.08)');
            bloom.addColorStop(1, 'rgba(10, 6, 22, 0)');
            ctx.fillStyle = bloom;
            ctx.beginPath(); ctx.arc(x, y, 68 + glow * 16, 0, Math.PI * 2); ctx.fill();

            // Outer delicate concentric halo
            ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 + pulse * 0.14 + glow * 0.2).toFixed(3) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.arc(x, y, 36 + pulse * 4, 0, Math.PI * 2); ctx.stroke();

            // Frosted middle ring
            ctx.fillStyle = 'rgba(255,255,255,' + (0.06 + glow * 0.08).toFixed(3) + ')';
            ctx.strokeStyle = 'rgba(' + baseCol + ',' + (0.45 + glow * 0.45).toFixed(3) + ')';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(x, y, 25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

            // Luminous inner pearl core
            var core = ctx.createRadialGradient(x - 4, y - 4, 1, x, y, 16);
            core.addColorStop(0, '#ffffff');
            core.addColorStop(0.65, isApplied ? '#bbf7d0' : '#f5d0fe');
            core.addColorStop(1, isApplied ? '#22c55e' : '#a855f7');
            ctx.fillStyle = core;
            ctx.shadowColor = isApplied ? '#4ade80' : '#e879f9';
            ctx.shadowBlur = 18 + glow * 14;
            ctx.beginPath(); ctx.arc(x, y, 12.5 + glow * 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;

            // Checkmark inside target orb when applied
            if (isApplied) {
                ctx.strokeStyle = '#052e16';
                ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                ctx.beginPath(); ctx.moveTo(x - 5, y + 0.5); ctx.lineTo(x - 1.5, y + 4); ctx.lineTo(x + 5.5, y - 4); ctx.stroke();
            }

            // Crisp micro labels
            ctx.font = '700 10px "Space Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = isApplied ? '#86efac' : '#f5f0ff';
            ctx.fillText(label, x, y + 54);
            ctx.font = '400 8.5px "Space Mono", monospace';
            ctx.fillStyle = 'rgba(226, 212, 245, 0.55)';
            ctx.fillText(sub, x, y + 67);
        }

        var presets = [{ a: 40, b: 65, c: 50 }, { a: 72, b: 38, c: 82 }, { a: 28, b: 84, c: 44 }, { a: 58, b: 52, c: 68 }];
        var pIdx = 0;
        fireConfigPulse(false);

        function drawVh() {
            var s = fitCanvas(vhCanvas);
            var ctx = s.ctx, w = s.w, h = s.h;
            vhT += 0.017;
            txGlow = Math.max(0, txGlow - 0.024);
            rxGlow = Math.max(0, rxGlow - 0.02);
            if (appliedTimer > 0) appliedTimer = Math.max(0, appliedTimer - 1);

            var now = performance.now();
            if (!userInteracted && now - lastAuto > 2600) {
                lastAuto = now; pIdx = (pIdx + 1) % presets.length;
                var pr = presets[pIdx];
                if (txA) txA.value = pr.a; if (txB) txB.value = pr.b; if (txC) txC.value = pr.c;
                syncLabels(); fireConfigPulse(false);
            } else if (userInteracted && now - lastAuto > 7200) { userInteracted = false; }

            ctx.clearRect(0, 0, w, h);

            // Dynamic channel energy influences wave richness smoothly
            var cA = txA ? parseFloat(txA.value) / 100 : 0.4;
            var cB = txB ? parseFloat(txB.value) / 100 : 0.65;
            var cC = txC ? parseFloat(txC.value) / 100 : 0.5;
            var ampBase = 16 + cA * 18 + cB * 10;

            var x0 = Math.max(66, w * 0.16);
            var x1 = Math.min(w - 66, w * 0.84);
            var cy = h * 0.45;

            // Ambient moving volumetric nebula clouds
            var n1x = w * (0.35 + Math.sin(vhT * 0.4) * 0.14);
            var n2x = w * (0.68 + Math.cos(vhT * 0.35) * 0.12);
            [
                { x: n1x, y: cy - 20, r: 160, col: 'rgba(139, 92, 246, 0.22)' },
                { x: n2x, y: cy + 28, r: 170, col: appliedTimer > 0 ? 'rgba(74, 222, 128, 0.14)' : 'rgba(232, 121, 249, 0.2)' }
            ].forEach(function (nb) {
                var ng = ctx.createRadialGradient(nb.x, nb.y, 10, nb.x, nb.y, nb.r);
                ng.addColorStop(0, nb.col); ng.addColorStop(1, 'rgba(10, 6, 22, 0)');
                ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(nb.x, nb.y, nb.r, 0, Math.PI * 2); ctx.fill();
            });

            // Twinkling drifting cosmic dust
            for (var d = 0; d < bgDust.length; d++) {
                var pt = bgDust[d];
                pt.x += pt.vx; pt.y += pt.vy;
                if (pt.y < -0.04) { pt.y = 1.04; pt.x = Math.random(); }
                if (pt.x < -0.04) pt.x = 1.04; if (pt.x > 1.04) pt.x = -0.04;
                var alpha = 0.18 + (Math.sin(vhT * 2.2 + pt.ph) + 1) * 0.26;
                ctx.fillStyle = pt.pink ? 'rgba(245, 208, 254,' + alpha.toFixed(3) + ')' : 'rgba(255, 255, 255,' + alpha.toFixed(3) + ')';
                ctx.beginPath(); ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2); ctx.fill();
            }

            // Soft shimmering harmonic wave ribbon along bottom third
            for (var wv = 0; wv < 3; wv++) {
                ctx.strokeStyle = 'rgba(232, 121, 249,' + (0.08 + wv * 0.04).toFixed(3) + ')';
                ctx.lineWidth = 1;
                ctx.beginPath();
                for (var wx = 0; wx <= w; wx += 6) {
                    var u = wx / w;
                    var env = Math.sin(u * Math.PI);
                    var wy = h - 22 + Math.sin(u * (5 + cC * 4) + vhT * (1.8 + wv * 0.4) + wv) * (8 + cB * 8) * env;
                    if (wx === 0) ctx.moveTo(wx, wy); else ctx.lineTo(wx, wy);
                }
                ctx.stroke();
            }

            // 7 braided iridescent silk aurora strands between left & right orbs
            for (var si = -3; si <= 3; si++) {
                var sg = ctx.createLinearGradient(x0, cy, x1, cy);
                var op = si === 0 ? 0.85 : (0.52 - Math.abs(si) * 0.1);
                sg.addColorStop(0, 'rgba(196, 181, 253,' + (op * 0.7).toFixed(3) + ')');
                sg.addColorStop(0.5, si === 0 ? 'rgba(255, 255, 255,' + op.toFixed(3) + ')' : 'rgba(232, 121, 249,' + op.toFixed(3) + ')');
                sg.addColorStop(1, appliedTimer > 0 ? 'rgba(74, 222, 128,' + (op * 0.9).toFixed(3) + ')' : 'rgba(245, 208, 254,' + (op * 0.8).toFixed(3) + ')');

                ctx.strokeStyle = sg;
                ctx.lineWidth = si === 0 ? 1.8 : 0.95;
                if (si === 0) {
                    ctx.shadowColor = appliedTimer > 0 ? 'rgba(74,222,128,0.65)' : 'rgba(232,121,249,0.75)';
                    ctx.shadowBlur = 12;
                }
                ctx.beginPath();
                for (var step = 0; step <= 48; step++) {
                    var q = silkPoint(step / 48, x0, x1, cy, si, ampBase);
                    if (step === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
                }
                ctx.stroke();
                ctx.shadowBlur = 0;
            }

            // Aurora arrival nova rings at right orb
            for (var r = rxRings.length - 1; r >= 0; r--) {
                var rng = rxRings[r]; rng.rad += 1.9; rng.alpha -= 0.022;
                if (rng.alpha <= 0) { rxRings.splice(r, 1); continue; }
                ctx.strokeStyle = rng.col.replace('A', rng.alpha.toFixed(3));
                ctx.lineWidth = rng.w; ctx.beginPath(); ctx.arc(x1, cy, rng.rad, 0, Math.PI * 2); ctx.stroke();
            }

            // Stardust wake particles shed along the shooting comets
            for (var wd = wakeDust.length - 1; wd >= 0; wd--) {
                var dp = wakeDust[wd];
                dp.x += dp.vx; dp.y += dp.vy; dp.alpha -= 0.028;
                if (dp.alpha <= 0) { wakeDust.splice(wd, 1); continue; }
                ctx.fillStyle = dp.col.replace('A', dp.alpha.toFixed(3));
                ctx.beginPath(); ctx.arc(dp.x, dp.y, dp.r, 0, Math.PI * 2); ctx.fill();
            }

            // Impact starburst sparks
            for (var sp = sparks.length - 1; sp >= 0; sp--) {
                var sk = sparks[sp];
                sk.x += sk.vx; sk.y += sk.vy; sk.vx *= 0.93; sk.vy *= 0.93; sk.alpha -= 0.026;
                if (sk.alpha <= 0) { sparks.splice(sp, 1); continue; }
                ctx.fillStyle = sk.col.replace('A', sk.alpha.toFixed(3));
                ctx.beginPath(); ctx.arc(sk.x, sk.y, sk.r, 0, Math.PI * 2); ctx.fill();
            }

            // Luminous surfing comet packets
            for (var i = packetsTx.length - 1; i >= 0; i--) {
                var pk = packetsTx[i]; pk.p += pk.speed;
                if (pk.p < 0) continue;
                if (pk.p >= 1) {
                    if (pk.main) {
                        rxGlow = 1; appliedTimer = 66;
                        rxRings.push(
                            { rad: 24, alpha: 0.95, w: 2.2, col: 'rgba(74,222,128,A)' },
                            { rad: 16, alpha: 0.72, w: 1.4, col: 'rgba(245,208,254,A)' },
                            { rad: 10, alpha: 0.55, w: 1.0, col: 'rgba(255,255,255,A)' }
                        );
                        for (var k = 0; k < 18; k++) {
                            var ang = (k / 18) * Math.PI * 2 + Math.random() * 0.3;
                            var spd = 1.4 + Math.random() * 3.1;
                            sparks.push({
                                x: x1, y: cy, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
                                r: 1.2 + Math.random() * 1.4, alpha: 0.95,
                                col: k % 2 === 0 ? 'rgba(74,222,128,A)' : 'rgba(245,208,254,A)'
                            });
                        }
                        acks.push({ p: 0, trail: [] });
                        if (txPayload) {
                            txPayload.classList.remove('is-sending'); txPayload.classList.add('is-applied');
                            txPayload.textContent = '✦ PACKET #' + txSeq + ' APPLIED';
                        }
                        if (vhReadout) { vhReadout.textContent = 'APPLIED'; vhReadout.style.color = '#4ade80'; }
                    }
                    packetsTx.splice(i, 1); continue;
                }
                var pos = silkPoint(pk.p, x0, x1, cy, pk.idx, ampBase);
                pk.trail.push(pos); if (pk.trail.length > 26) pk.trail.shift();

                if (Math.random() < 0.45 && wakeDust.length < 70) {
                    wakeDust.push({
                        x: pos.x + (Math.random() - 0.5) * 4,
                        y: pos.y + (Math.random() - 0.5) * 4,
                        vx: (Math.random() - 0.5) * 0.6,
                        vy: (Math.random() - 0.5) * 0.8 - 0.25,
                        r: 0.8 + Math.random() * 1.3,
                        alpha: 0.8,
                        col: pk.main ? 'rgba(255,255,255,A)' : 'rgba(232,121,249,A)'
                    });
                }

                for (var t = 1; t < pk.trail.length; t++) {
                    var ratio = t / pk.trail.length;
                    ctx.strokeStyle = pk.color; ctx.globalAlpha = ratio * 0.92;
                    ctx.lineWidth = pk.size * ratio * 1.25; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(pk.trail[t - 1].x, pk.trail[t - 1].y); ctx.lineTo(pk.trail[t].x, pk.trail[t].y); ctx.stroke();
                }
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#fff'; ctx.shadowColor = pk.color; ctx.shadowBlur = 20;
                ctx.beginPath(); ctx.arc(pos.x, pos.y, pk.size * 0.85, 0, Math.PI * 2); ctx.fill();
                ctx.shadowBlur = 0;
            }

            // Returning silky emerald ACK wave (right -> left)
            for (var a = acks.length - 1; a >= 0; a--) {
                var ak = acks[a]; ak.p += 0.028;
                if (ak.p >= 1) { acks.splice(a, 1); continue; }
                var ap = silkPoint(1 - ak.p, x0, x1, cy, 0, ampBase * 0.6);
                ak.trail.push(ap); if (ak.trail.length > 18) ak.trail.shift();
                for (var j = 1; j < ak.trail.length; j++) {
                    ctx.strokeStyle = '#4ade80'; ctx.globalAlpha = (j / ak.trail.length) * 0.72;
                    ctx.lineWidth = 2.4 * (j / ak.trail.length); ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(ak.trail[j - 1].x, ak.trail[j - 1].y); ctx.lineTo(ak.trail[j].x, ak.trail[j].y); ctx.stroke();
                }
                ctx.globalAlpha = 1; ctx.fillStyle = '#bbf7d0'; ctx.shadowColor = '#4ade80'; ctx.shadowBlur = 14;
                ctx.beginPath(); ctx.arc(ap.x, ap.y, 2.8, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
            }

            drawEnergyOrb(ctx, x0, cy, 'SENDER', 'WEB / APK', txGlow, false, vhT);
            drawEnergyOrb(ctx, x1, cy, appliedTimer > 0 ? 'APPLIED' : 'CLIENT', appliedTimer > 0 ? 'SYNCED' : 'PC NODE', rxGlow, appliedTimer > 0, vhT);

            if (!reduceMotion) requestAnimationFrame(drawVh);
        }
        drawVh();
    }

    /* ===== XTR TRACKING OVERLAY ON COSMIC MOUSE ART ===== */
    var xtrCanvas = document.getElementById('xtrCanvas');
    var xtrReadout = document.getElementById('xtrReadout');
    var xtrHint = document.getElementById('xtrHint');
    if (xtrHint && window.matchMedia('(hover: none)').matches) {
        xtrHint.textContent = 'Tap to test smooth lock-on';
    }
    if (xtrCanvas) {
        var xt = 0, ptr = { active: false, x: 0, y: 0 }, aim = { x: 240, y: 240, trail: [] }, tgt = { x: 240, y: 240 };
        function setXtrPtr(e) {
            var r = xtrCanvas.getBoundingClientRect();
            ptr.active = true; ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top;
        }
        xtrCanvas.addEventListener('pointermove', setXtrPtr);
        xtrCanvas.addEventListener('pointerdown', setXtrPtr);
        xtrCanvas.addEventListener('pointerleave', function () { ptr.active = false; });

        function drawXtr() {
            var s = fitCanvas(xtrCanvas);
            var ctx = s.ctx, w = s.w, h = s.h;
            xt += 0.022; ctx.clearRect(0, 0, w, h);
            var cx = w / 2, cy = h / 2;
            if (ptr.active) {
                tgt.x = Math.max(24, Math.min(w - 24, ptr.x));
                tgt.y = Math.max(24, Math.min(h - 24, ptr.y));
            } else {
                tgt.x = cx + Math.sin(xt * 1.1) * (w * 0.28);
                tgt.y = cy + Math.sin(xt * 1.6) * (h * 0.22);
            }
            var dx = tgt.x - aim.x, dy = tgt.y - aim.y;
            aim.x += dx * 0.13; aim.y += dy * 0.13;
            aim.trail.push({ x: aim.x, y: aim.y }); if (aim.trail.length > 24) aim.trail.shift();

            if (xtrReadout) {
                var sx = (dx >= 0 ? '+' : '') + String(Math.round(dx)).padStart(2, '0');
                var sy = (dy >= 0 ? '+' : '') + String(Math.round(dy)).padStart(2, '0');
                xtrReadout.textContent = Math.hypot(dx, dy) < 8 ? 'LOCKED · 00/00' : 'ΔX ' + sx + ' · ΔY ' + sy;
            }
            ctx.setLineDash([4, 5]); ctx.strokeStyle = 'rgba(245, 208, 254, 0.55)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(aim.x, aim.y); ctx.lineTo(tgt.x, tgt.y); ctx.stroke(); ctx.setLineDash([]);
            for (var i = 1; i < aim.trail.length; i++) {
                ctx.strokeStyle = 'rgba(232, 121, 249,' + ((i / aim.trail.length) * 0.7).toFixed(3) + ')';
                ctx.lineWidth = 2 * (i / aim.trail.length);
                ctx.beginPath(); ctx.moveTo(aim.trail[i - 1].x, aim.trail[i - 1].y); ctx.lineTo(aim.trail[i].x, aim.trail[i].y); ctx.stroke();
            }
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.shadowColor = '#e879f9'; ctx.shadowBlur = 16;
            ctx.beginPath(); ctx.arc(aim.x, aim.y, 18, 0, Math.PI * 2);
            ctx.moveTo(aim.x - 25, aim.y); ctx.lineTo(aim.x - 12, aim.y);
            ctx.moveTo(aim.x + 12, aim.y); ctx.lineTo(aim.x + 25, aim.y);
            ctx.moveTo(aim.x, aim.y - 25); ctx.lineTo(aim.x, aim.y - 12);
            ctx.moveTo(aim.x, aim.y + 12); ctx.lineTo(aim.x, aim.y + 25);
            ctx.stroke(); ctx.shadowBlur = 0;

            ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.arc(tgt.x, tgt.y, 4, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(tgt.x, tgt.y, 10, 0, Math.PI * 2); ctx.stroke();
            if (!reduceMotion) requestAnimationFrame(drawXtr);
        }
        drawXtr();
    }

    /* ===== CONTINUOUS SCROLL PROGRESS + PARALLAX MOTIONS ===== */
    var scrollProgress = document.getElementById('scrollProgress');
    var wordmarkEl = document.querySelector('.wordmark');
    var orbEl = document.querySelector('.orb-cta');
    var shiftCueEl = document.querySelector('.shift-cue');
    var heroEl = document.getElementById('home');
    var xtrArtEl = document.querySelector('.xtr-art');
    var xtrBoxEl = document.querySelector('.xtr-art-box');
    var scrollTick = false;

    function updateScrollMotion() {
        scrollTick = false;
        var sy = window.scrollY;
        var vh = window.innerHeight || 1;
        var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

        // Top glowing progress beam
        if (scrollProgress) {
            scrollProgress.style.width = Math.min(100, (sy / maxScroll) * 100).toFixed(2) + '%';
        }

        if (reduceMotion || previewNoAnim) return;

        // Hero depth parallax as user scrolls out of the opening frame
        if (heroEl && sy < heroEl.offsetHeight + 120) {
            var hp = Math.max(0, Math.min(1, sy / Math.max(1, heroEl.offsetHeight)));
            if (wordmarkEl) {
                wordmarkEl.style.transform = 'translate3d(0,' + (-hp * 54).toFixed(1) + 'px,0)';
                wordmarkEl.style.opacity = (1 - hp * 1.15).toFixed(3);
            }
            if (orbEl) {
                orbEl.style.transform = 'translate3d(0,' + (-hp * 78).toFixed(1) + 'px,0) scale(' + (1 - hp * 0.14).toFixed(3) + ')';
                orbEl.style.opacity = (1 - hp * 1.25).toFixed(3);
            }
            if (shiftCueEl) {
                shiftCueEl.style.transform = 'translate3d(0,' + (-hp * 72).toFixed(1) + 'px,0)';
                shiftCueEl.style.opacity = Math.max(0, 1 - hp * 2.2).toFixed(3);
            }
            if (heroArt) {
                heroArt.style.filter = 'brightness(' + (0.95 - hp * 0.25).toFixed(3) + ') contrast(1.06) saturate(1.12)';
            }
        }

        // XTR cosmic prism image subtle continuous vertical parallax
        if (xtrArtEl && xtrBoxEl) {
            var rect = xtrBoxEl.getBoundingClientRect();
            if (rect.bottom > 0 && rect.top < vh) {
                var progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
                xtrArtEl.style.transform = 'translate3d(0,' + (progress * 28).toFixed(1) + 'px,0)';
            }
        }
    }

    window.addEventListener('scroll', function () {
        if (!scrollTick) {
            scrollTick = true;
            requestAnimationFrame(updateScrollMotion);
        }
    }, { passive: true });
    updateScrollMotion();

    /* ===== TACTILE KEY SOUND + SHIFT KEY SHORTCUT ===== */
    var keyAudioCtx = null;
    function playKeyClick() {
        try {
            if (navigator.vibrate) navigator.vibrate(14);
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            if (!keyAudioCtx) keyAudioCtx = new AC();
            if (keyAudioCtx.state === 'suspended') keyAudioCtx.resume();
            var t = keyAudioCtx.currentTime;

            // Soft low bottom-out thock
            var osc = keyAudioCtx.createOscillator();
            var og = keyAudioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(190, t);
            osc.frequency.exponentialRampToValueAtTime(68, t + 0.042);
            og.gain.setValueAtTime(0.085, t);
            og.gain.exponentialRampToValueAtTime(0.001, t + 0.048);
            osc.connect(og); og.connect(keyAudioCtx.destination);
            osc.start(t); osc.stop(t + 0.05);

            // Crisp muted switch click transient
            var len = Math.floor(keyAudioCtx.sampleRate * 0.016);
            var buf = keyAudioCtx.createBuffer(1, len, keyAudioCtx.sampleRate);
            var data = buf.getChannelData(0);
            for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
            var noise = keyAudioCtx.createBufferSource();
            noise.buffer = buf;
            var bp = keyAudioCtx.createBiquadFilter();
            bp.type = 'bandpass'; bp.frequency.value = 1950; bp.Q.value = 1.6;
            var ng = keyAudioCtx.createGain();
            ng.gain.setValueAtTime(0.09, t);
            ng.gain.exponentialRampToValueAtTime(0.001, t + 0.016);
            noise.connect(bp); bp.connect(ng); ng.connect(keyAudioCtx.destination);
            noise.start(t);
        } catch (err) { /* ignore blocked audio policies */ }
    }

    var shiftBtn = document.querySelector('.shift-key-cta');
    var shiftRedirecting = false;
    function fireShiftRedirect() {
        if (shiftRedirecting || !shiftBtn) return;
        shiftRedirecting = true;
        shiftBtn.classList.add('is-pressed');
        playKeyClick();
        setTimeout(function () {
            window.location.href = shiftBtn.href;
        }, 140);
    }

    if (shiftBtn) {
        shiftBtn.addEventListener('click', function (e) {
            if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            fireShiftRedirect();
        });
        window.addEventListener('keydown', function (e) {
            if (e.key !== 'Shift' || e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
            if (shiftRedirecting) return;
            var el = e.target;
            if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)) return;
            if (!document.body.classList.contains('is-ready') || document.body.classList.contains('is-loading')) return;
            if (document.hidden) return;
            var r = shiftBtn.getBoundingClientRect();
            var vh = window.innerHeight || document.documentElement.clientHeight;
            var op = parseFloat(window.getComputedStyle(shiftBtn).opacity || '1');
            if (r.width <= 0 || r.height <= 0 || r.top < 0 || r.bottom > vh || op <= 0.5) return;
            fireShiftRedirect();
        });
        window.addEventListener('pageshow', function () {
            shiftRedirecting = false;
            shiftBtn.classList.remove('is-pressed');
        });
    }

    /* ===== MAGNETIC BUTTONS (DESKTOP FINE POINTER ONLY) ===== */
    if (!reduceMotion && !previewNoAnim && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        function bindMagnet(hitEl, moveEl, strength, maxX, maxY) {
            if (!hitEl || !moveEl) return;
            hitEl.addEventListener('pointermove', function (e) {
                var r = hitEl.getBoundingClientRect();
                var dx = Math.max(-maxX, Math.min(maxX, (e.clientX - (r.left + r.width * 0.5)) * strength));
                var dy = Math.max(-maxY, Math.min(maxY, (e.clientY - (r.top + r.height * 0.5)) * strength));
                moveEl.style.transition = 'translate 0.08s linear';
                moveEl.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
            });
            hitEl.addEventListener('pointerleave', function () {
                moveEl.style.transition = 'translate 0.42s cubic-bezier(.16, 1, .3, 1)';
                moveEl.style.translate = '0px 0px';
            });
        }
        document.querySelectorAll('.pill-cta, .btn-solid, .btn-hair, .double-pill, .footer-tg').forEach(function (btn) {
            bindMagnet(btn, btn, 0.22, 8, 5);
        });
        var magShiftWrap = document.querySelector('.shift-key-cta');
        var magShiftCore = document.querySelector('.shift-key-core');
        bindMagnet(magShiftWrap, magShiftCore, 0.18, 7, 5);
    }

    /* ===== SCROLL REVEAL TRIGGERS ===== */
    function initScrollTriggers() {
        var items = document.querySelectorAll('.reveal');
        if (!('IntersectionObserver' in window) || previewNoAnim || reduceMotion) {
            items.forEach(function (el) { el.classList.add('is-in'); });
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                var el = en.target;
                var delay = parseInt(el.getAttribute('data-delay') || '0', 10);
                setTimeout(function () { el.classList.add('is-in'); }, delay);
                io.unobserve(el);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        items.forEach(function (el) { io.observe(el); });
    }
})();
