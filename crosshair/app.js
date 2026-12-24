(function () {
    'use strict';

    var COLORS = {
        0: { name: 'White', hex: '#ffffff' },
        1: { name: 'Green', hex: '#00ff00' },
        2: { name: 'Yellow Green', hex: '#7fff00' },
        3: { name: 'Green Yellow', hex: '#dfff00' },
        4: { name: 'Yellow', hex: '#ffff00' },
        5: { name: 'Cyan', hex: '#00ffff' },
        6: { name: 'Pink', hex: '#ff00ff' },
        7: { name: 'Red', hex: '#ff0000' }
    };

    var PRESETS = [
        { name: 'TenZ', cat: 'pro', tag: 'Pro · Cyan Cross', code: '0;s;1;P;c;5;h;0;d;1;m;1;0l;7;0o;4;0a;1;0m;1;0s;0.508;1l;4;1o;11;1a;0;1e;0.889;S;c;5;s;0.907;o;0.487' },
        { name: 'yay', cat: 'dot', tag: 'Pro · Crisp Dot', code: '0;s;1;P;o;1;d;1;z;1;0b;0;1b;0;S;o;1' },
        { name: 'Demon1', cat: 'pro', tag: 'Pro · Red Cross', code: '0;s;1;P;c;7;h;0;f;0;0l;4;0o;0;0a;1;0f;0;1b;0;S;c;1;o;1' },
        { name: 'aspas', cat: 'pro', tag: 'Pro · Classic Dot', code: '0;s;1;P;o;1;d;1;0b;0;1b;0;S;c;0' },
        { name: 'ScreaM', cat: 'dot', tag: 'Pro · Cyan Dot', code: '0;s;1;P;c;5;o;1;d;1;f;0;0t;6;0l;0;0a;1;0f;0;1b;0;S;c;6;s;0.949;o;1' },
        { name: 'zekken', cat: 'pro', tag: 'Pro · Micro Square', code: '0;c;1;P;h;0;f;0;0t;6;0l;1;0a;1;0f;0;1b;0' },
        { name: 'ZmjjKK', cat: 'pro', tag: 'Pro · Mini Cross', code: '0;P;h;0;d;1;f;0;0l;2;0v;2;0g;1;0o;1;0f;0;1b;0' },
        { name: 'Chronicle', cat: 'cross', tag: 'Pro · Tight Plus', code: '0;P;h;0;f;0;0t;1;0l;4;0o;0;0a;1;0f;0;1b;0' },
        { name: 'f0rsakeN', cat: 'dot', tag: 'Pro · Green Dot', code: '0;P;c;1;o;1;d;1;0b;0;1b;0' },
        { name: 'Cyan Precision', cat: 'dot', tag: 'Dot · Minimal', code: '0;P;c;5;h;0;d;1;z;2;0b;0;1b;0' },
        { name: 'D-W Violet', cat: 'cross', tag: 'Custom · Magenta', code: '0;P;c;8;u;E879F9FF;b;1;h;0;f;0;0l;4;0o;1;0t;2;0a;1;1b;0' },
        { name: 'Cyan Ring', cat: 'circle', tag: 'Circle · Bold Cyan', code: '0;P;c;5;h;0;f;0;0t;6;0l;2;0o;2;0a;1;0f;0;1b;0' },
        { name: 'White Ring', cat: 'circle', tag: 'Circle · Clean Ring', code: '0;P;c;0;h;0;f;0;0t;4;0l;1;0o;1;0a;1;0f;0;1b;0' },
        { name: 'Layered Circle', cat: 'circle', tag: 'Circle · Dual Ring', code: '0;P;c;5;h;0;0t;1;0l;1;0o;2;0a;1;1t;3;1l;1;1o;3;1a;1' },
        { name: 'Neon Green Ring', cat: 'circle', tag: 'Circle · Hollow', code: '0;P;c;1;h;0;f;0;0t;5;0l;1;0o;2;0a;1;0f;0;1b;0' },
        { name: 'Pink Ring', cat: 'circle', tag: 'Circle · Outlined', code: '0;P;c;6;h;1;o;1;t;1;f;0;0t;4;0l;1;0o;2;0a;1;0f;0;1b;0' },
        { name: 'Violet Ring', cat: 'circle', tag: 'Circle · D-W Custom', code: '0;P;c;8;u;E879F9FF;b;1;h;0;f;0;0t;5;0l;1;0o;2;0a;1;0f;0;1b;0' },
        { name: 'Flower', cat: 'fun', tag: 'Fun · Pink Petal', code: '0;P;c;8;u;FF96AFFF;h;0;b;1;0t;1;0l;5;0o;1;0a;1;0f;0;1t;3;1o;3;1a;1;1m;0;1f;0' },
        { name: 'Hollow Square', cat: 'fun', tag: 'Fun · Box Cross', code: '0;P;c;1;h;0;f;0;0t;3;0l;1;0o;2;0a;1;1b;0' }
    ];

    function defaults() {
        return {
            c: 0,
            u: 'E879F9FF',
            h: 1, o: 0.5, t: 1,
            d: 0, a: 1, z: 2,
            inOn: 1, inA: 0.8, inL: 6, inV: 6, inT: 2, inO: 3, inSplit: 0,
            outOn: 1, outA: 0.35, outL: 2, outV: 2, outT: 2, outO: 10
        };
    }

    function parseCode(str) {
        var cfg = defaults();
        if (!str || typeof str !== 'string') return null;
        var clean = str.trim();
        var tokens = clean.split(';');
        if (tokens.length < 3) return null;

        var section = 'G';
        var sawP = false;
        for (var i = 0; i < tokens.length; i++) {
            var tok = tokens[i];
            if (tok === 'P' || tok === 'A' || tok === 'S') {
                section = tok;
                if (tok === 'P') sawP = true;
                continue;
            }
            if (section !== 'P') {
                if (i + 1 < tokens.length && !/^[PAS]$/.test(tokens[i + 1])) i++;
                continue;
            }
            if (i + 1 >= tokens.length) break;
            var k = tok;
            var v = tokens[i + 1];
            i++;
            var n = parseFloat(v);
            switch (k) {
                case 'c': if (!isNaN(n)) cfg.c = Math.max(0, Math.min(8, Math.round(n))); break;
                case 'u': if (/^[0-9a-fA-F]{6,8}$/.test(v)) cfg.u = v.toUpperCase().padEnd(8, 'F').slice(0, 8); break;
                case 'h': cfg.h = n === 0 ? 0 : 1; break;
                case 'o': if (!isNaN(n)) cfg.o = clamp(n, 0, 1); break;
                case 't': if (!isNaN(n)) cfg.t = clamp(Math.round(n), 1, 6); break;
                case 'd': cfg.d = n === 0 ? 0 : 1; break;
                case 'a': if (!isNaN(n)) cfg.a = clamp(n, 0, 1); break;
                case 'z': if (!isNaN(n)) cfg.z = clamp(Math.round(n), 1, 6); break;
                case '0b': cfg.inOn = n === 0 ? 0 : 1; break;
                case '0a': if (!isNaN(n)) cfg.inA = clamp(n, 0, 1); break;
                case '0l': if (!isNaN(n)) { cfg.inL = clamp(Math.round(n), 0, 20); if (!cfg.inSplit) cfg.inV = cfg.inL; } break;
                case '0v': if (!isNaN(n)) { cfg.inV = clamp(Math.round(n), 0, 20); cfg.inSplit = 1; } break;
                case '0g': cfg.inSplit = n === 0 ? 0 : 1; break;
                case '0t': if (!isNaN(n)) cfg.inT = clamp(Math.round(n), 0, 10); break;
                case '0o': if (!isNaN(n)) cfg.inO = clamp(Math.round(n), 0, 20); break;
                case '1b': cfg.outOn = n === 0 ? 0 : 1; break;
                case '1a': if (!isNaN(n)) cfg.outA = clamp(n, 0, 1); break;
                case '1l': if (!isNaN(n)) { cfg.outL = clamp(Math.round(n), 0, 10); cfg.outV = cfg.outL; } break;
                case '1v': if (!isNaN(n)) cfg.outV = clamp(Math.round(n), 0, 10); break;
                case '1t': if (!isNaN(n)) cfg.outT = clamp(Math.round(n), 0, 10); break;
                case '1o': if (!isNaN(n)) cfg.outO = clamp(Math.round(n), 0, 40); break;
            }
        }
        return sawP ? cfg : null;
    }

    function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

    function fmtNum(n) {
        return Number.isInteger(n) ? String(n) : String(parseFloat(n.toFixed(2)));
    }

    function buildCode(cfg) {
        var parts = ['0', 'P'];
        if (cfg.c !== 0) parts.push('c', String(cfg.c));
        if (cfg.c === 8) parts.push('u', (cfg.u || 'E879F9FF').toUpperCase().slice(0, 6) + 'FF', 'b', '1');
        if (cfg.h === 0) {
            parts.push('h', '0');
        } else {
            if (cfg.o !== 0.5) parts.push('o', fmtNum(cfg.o));
            if (cfg.t !== 1) parts.push('t', String(cfg.t));
        }
        if (cfg.d === 1) {
            parts.push('d', '1');
            if (cfg.a !== 1) parts.push('a', fmtNum(cfg.a));
            if (cfg.z !== 2) parts.push('z', String(cfg.z));
        }
        parts.push('f', '0');
        if (cfg.inOn === 0) {
            parts.push('0b', '0');
        } else {
            parts.push('0t', String(cfg.inT));
            parts.push('0l', String(cfg.inL));
            if (cfg.inV !== cfg.inL) parts.push('0v', String(cfg.inV), '0g', '1');
            parts.push('0o', String(cfg.inO));
            parts.push('0a', fmtNum(cfg.inA));
            parts.push('0f', '0');
        }
        if (cfg.outOn === 0) {
            parts.push('1b', '0');
        } else {
            parts.push('1t', String(cfg.outT));
            parts.push('1l', String(cfg.outL));
            parts.push('1o', String(cfg.outO));
            parts.push('1a', fmtNum(cfg.outA));
            parts.push('1m', '0', '1f', '0');
        }
        return parts.join(';');
    }

    function getHex(cfg) {
        if (cfg.c === 8) return '#' + (cfg.u || 'E879F9').slice(0, 6);
        return (COLORS[cfg.c] || COLORS[0]).hex;
    }

    function drawRect(ctx, x, y, w, h, fill, alpha, outlineOn, ot, oa) {
        if (w <= 0 || h <= 0 || alpha <= 0) return;
        if (outlineOn && ot > 0 && oa > 0) {
            ctx.globalAlpha = oa;
            ctx.fillStyle = '#000000';
            ctx.fillRect(x - ot, y - ot, w + ot * 2, h + ot * 2);
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = fill;
        ctx.fillRect(x, y, w, h);
    }

    function renderCrosshair(canvas, cfg, scale) {
        var ctx = canvas.getContext('2d');
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var host = canvas.parentElement || canvas;
        var rect = canvas === previewCanvas ? host.getBoundingClientRect() : canvas.getBoundingClientRect();
        var cw = Math.max(40, Math.round(rect.width || canvas.width));
        var ch = Math.max(40, Math.round(rect.height || canvas.height));
        if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
            canvas.width = cw * dpr;
            canvas.height = ch * dpr;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);

        var col = getHex(cfg);
        var cx = Math.floor(cw / 2);
        var cy = Math.floor(ch / 2);
        var s = scale;
        var outOn = cfg.h === 1;
        var ot = cfg.t * s;
        var oa = cfg.o;

        // Outer lines
        if (cfg.outOn === 1 && cfg.outT > 0 && cfg.outL > 0) {
            var lt = cfg.outT * s;
            var ll = cfg.outL * s;
            var lo = cfg.outO * s;
            drawRect(ctx, cx - lo - ll, cy - lt / 2, ll, lt, col, cfg.outA, outOn, ot, oa);
            drawRect(ctx, cx + lo, cy - lt / 2, ll, lt, col, cfg.outA, outOn, ot, oa);
            drawRect(ctx, cx - lt / 2, cy - lo - ll, lt, ll, col, cfg.outA, outOn, ot, oa);
            drawRect(ctx, cx - lt / 2, cy + lo, lt, ll, col, cfg.outA, outOn, ot, oa);
        }

        // Inner lines (supports split horizontal 0l & vertical 0v)
        if (cfg.inOn === 1 && cfg.inT > 0 && (cfg.inL > 0 || cfg.inV > 0)) {
            var it = cfg.inT * s;
            var il = cfg.inL * s;
            var iv = cfg.inV * s;
            var io = cfg.inO * s;
            if (il > 0) {
                drawRect(ctx, cx - io - il, cy - it / 2, il, it, col, cfg.inA, outOn, ot, oa);
                drawRect(ctx, cx + io, cy - it / 2, il, it, col, cfg.inA, outOn, ot, oa);
            }
            if (iv > 0) {
                drawRect(ctx, cx - it / 2, cy - io - iv, it, iv, col, cfg.inA, outOn, ot, oa);
                drawRect(ctx, cx - it / 2, cy + io, it, iv, col, cfg.inA, outOn, ot, oa);
            }
        }

        // Center dot
        if (cfg.d === 1 && cfg.z > 0) {
            var dz = cfg.z * s;
            drawRect(ctx, cx - dz / 2, cy - dz / 2, dz, dz, col, cfg.a, outOn, ot, oa);
        }
        ctx.globalAlpha = 1;
    }

    // State
    var state = parseCode(PRESETS[0].code);
    var activeName = PRESETS[0].name;
    var zoom = 3;
    var activeCat = 'all';

    var previewCanvas = document.getElementById('previewCanvas');
    var stage = document.getElementById('stage');
    var stageName = document.getElementById('stageName');
    var stageMeta = document.getElementById('stageMeta');
    var codeField = document.getElementById('codeField');
    var codeMsg = document.getElementById('codeMsg');
    var colorLabel = document.getElementById('colorLabel');
    var customColor = document.getElementById('customColor');
    var toast = document.getElementById('toast');
    var presetList = document.getElementById('presetList');
    var searchInput = document.getElementById('searchInput');

    var toastTimer = null;
    function showToast(text) {
        if (!toast) return;
        toast.textContent = text;
        toast.classList.add('is-show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('is-show'); }, 2200);
    }

    function copyText(text, btn) {
        function done() {
            showToast('Copied! Paste in Valorant → Import Profile Code');
            if (btn) {
                var old = btn.textContent;
                btn.textContent = 'Copied';
                btn.classList.add('is-done');
                setTimeout(function () { btn.textContent = old; btn.classList.remove('is-done'); }, 1400);
            }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(fallback);
        } else {
            fallback();
        }
        function fallback() {
            var ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) {}
            document.body.removeChild(ta);
            done();
        }
    }

    function syncUI(overrideCode) {
        document.getElementById('h').checked = state.h === 1;
        document.getElementById('o').value = state.o;
        document.getElementById('t').value = state.t;
        document.getElementById('d').checked = state.d === 1;
        document.getElementById('a').value = state.a;
        document.getElementById('z').value = state.z;
        document.getElementById('inOn').checked = state.inOn === 1;
        document.getElementById('inA').value = state.inA;
        document.getElementById('inL').value = state.inL;
        document.getElementById('inV').value = state.inV;
        document.getElementById('inT').value = state.inT;
        document.getElementById('inO').value = state.inO;
        document.getElementById('outOn').checked = state.outOn === 1;
        document.getElementById('outA').value = state.outA;
        document.getElementById('outL').value = state.outL;
        document.getElementById('outT').value = state.outT;
        document.getElementById('outO').value = state.outO;

        var map = {
            o: fmtNum(state.o), t: state.t, a: fmtNum(state.a), z: state.z,
            inA: fmtNum(state.inA), inL: state.inL, inV: state.inV, inT: state.inT, inO: state.inO,
            outA: fmtNum(state.outA), outL: state.outL, outT: state.outT, outO: state.outO
        };
        Object.keys(map).forEach(function (k) {
            var el = document.querySelector('[data-out="' + k + '"]');
            if (el) el.textContent = map[k];
        });

        document.querySelectorAll('#colorSwatches .c-dot').forEach(function (b) {
            b.classList.toggle('is-active', Number(b.getAttribute('data-c')) === state.c);
        });
        if (state.c === 8) {
            customColor.value = '#' + (state.u || 'E879F9').slice(0, 6);
            colorLabel.textContent = '#' + (state.u || 'E879F9').slice(0, 6).toUpperCase();
        } else {
            colorLabel.textContent = (COLORS[state.c] || COLORS[0]).name;
        }

        stageName.textContent = activeName;
        stageMeta.textContent = (state.c === 8 ? '#' + state.u.slice(0, 6) : colorLabel.textContent).toUpperCase() + ' · ' + zoom + '×';
        codeField.value = overrideCode || buildCode(state);
        renderCrosshair(previewCanvas, state, zoom);
    }

    // Bind sliders & toggles
    var sliderMap = {
        o: 'o', t: 't', a: 'a', z: 'z',
        inA: 'inA', inL: 'inL', inV: 'inV', inT: 'inT', inO: 'inO',
        outA: 'outA', outL: 'outL', outT: 'outT', outO: 'outO'
    };
    Object.keys(sliderMap).forEach(function (id) {
        var el = document.getElementById(id);
        el.addEventListener('input', function () {
            var v = parseFloat(el.value);
            if (id === 'inL') { state.inL = v; if (!state.inSplit) state.inV = v; }
            else if (id === 'inV') { state.inV = v; state.inSplit = v !== state.inL ? 1 : 0; }
            else state[sliderMap[id]] = v;
            activeName = 'Custom';
            codeMsg.textContent = '';
            syncUI();
        });
    });

    [['h', 'h'], ['d', 'd'], ['inOn', 'inOn'], ['outOn', 'outOn']].forEach(function (pair) {
        document.getElementById(pair[0]).addEventListener('change', function (e) {
            state[pair[1]] = e.target.checked ? 1 : 0;
            activeName = 'Custom';
            syncUI();
        });
    });

    document.querySelectorAll('#colorSwatches .c-dot').forEach(function (btn) {
        btn.addEventListener('click', function () {
            state.c = Number(btn.getAttribute('data-c'));
            activeName = 'Custom';
            syncUI();
        });
    });
    customColor.addEventListener('input', function () {
        state.c = 8;
        state.u = customColor.value.replace('#', '').toUpperCase() + 'FF';
        activeName = 'Custom';
        syncUI();
    });

    // Zoom & background
    document.querySelectorAll('.zoom-group button').forEach(function (btn) {
        btn.addEventListener('click', function () {
            zoom = Number(btn.getAttribute('data-zoom'));
            document.querySelectorAll('.zoom-group button').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
            syncUI(codeField.value);
        });
    });
    document.querySelectorAll('.bg-swatch').forEach(function (btn) {
        btn.addEventListener('click', function () {
            stage.setAttribute('data-bg', btn.getAttribute('data-bg'));
            document.querySelectorAll('.bg-swatch').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
        });
    });

    // Import / Copy / PNG / Random / Reset
    document.getElementById('btnImport').addEventListener('click', function () {
        var parsed = parseCode(codeField.value);
        if (!parsed) {
            codeMsg.textContent = 'Invalid Valorant code';
            codeMsg.style.color = '#fb7185';
            return;
        }
        state = parsed;
        activeName = 'Imported';
        codeMsg.textContent = 'Imported!';
        codeMsg.style.color = '#4ade80';
        syncUI(codeField.value.trim());
    });
    codeField.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') document.getElementById('btnImport').click();
    });

    document.getElementById('btnCopy').addEventListener('click', function () {
        copyText(codeField.value.trim());
    });

    document.getElementById('btnPng').addEventListener('click', function () {
        var exp = document.createElement('canvas');
        exp.width = 256; exp.height = 256;
        renderCrosshair(exp, state, 4);
        var a = document.createElement('a');
        a.download = 'valorant-crosshair-' + activeName.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
        a.href = exp.toDataURL('image/png');
        a.click();
        showToast('Saved transparent PNG');
    });

    document.getElementById('btnRandom').addEventListener('click', function () {
        var isDot = Math.random() < 0.3;
        state = defaults();
        state.c = Math.floor(Math.random() * 8);
        state.h = Math.random() < 0.45 ? 1 : 0;
        state.o = state.h ? parseFloat((0.4 + Math.random() * 0.6).toFixed(2)) : 0.5;
        state.t = 1;
        state.d = isDot || Math.random() < 0.3 ? 1 : 0;
        state.z = 1 + Math.floor(Math.random() * 3);
        state.inOn = isDot ? 0 : 1;
        state.inL = 2 + Math.floor(Math.random() * 6);
        state.inV = state.inL;
        state.inSplit = 0;
        state.inT = 1 + Math.floor(Math.random() * 2);
        state.inO = Math.floor(Math.random() * 5);
        state.inA = 1;
        state.outOn = !isDot && Math.random() < 0.25 ? 1 : 0;
        state.outL = 2 + Math.floor(Math.random() * 3);
        state.outO = 7 + Math.floor(Math.random() * 8);
        activeName = 'Random';
        codeMsg.textContent = '';
        syncUI();
    });

    document.getElementById('btnReset').addEventListener('click', function () {
        state = parseCode(PRESETS[0].code);
        activeName = PRESETS[0].name;
        codeMsg.textContent = '';
        syncUI(PRESETS[0].code);
    });

    // Presets list rendering
    function renderPresets() {
        var q = (searchInput.value || '').trim().toLowerCase();
        var filtered = PRESETS.filter(function (p) {
            if (activeCat !== 'all' && p.cat !== activeCat) return false;
            if (!q) return true;
            return p.name.toLowerCase().indexOf(q) >= 0 || p.tag.toLowerCase().indexOf(q) >= 0 || p.code.toLowerCase().indexOf(q) >= 0;
        });

        presetList.innerHTML = '';
        if (!filtered.length) {
            var empty = document.createElement('p');
            empty.style.cssText = 'color:var(--muted);font-family:var(--mono);font-size:12px;padding:24px 8px;';
            empty.textContent = 'No matching crosshair codes found.';
            presetList.appendChild(empty);
            return;
        }

        filtered.forEach(function (p) {
            var row = document.createElement('div');
            row.className = 'p-row';

            var thumb = document.createElement('div');
            thumb.className = 'p-thumb';
            var cv = document.createElement('canvas');
            cv.width = 76; cv.height = 52;
            thumb.appendChild(cv);

            var nm = document.createElement('div');
            nm.className = 'p-name';
            nm.innerHTML = '<strong></strong><span></span>';
            nm.querySelector('strong').textContent = p.name;
            nm.querySelector('span').textContent = p.tag;

            var cd = document.createElement('div');
            cd.className = 'p-code';
            cd.textContent = p.code;

            var btns = document.createElement('div');
            btns.className = 'p-btns';
            var bLoad = document.createElement('button');
            bLoad.type = 'button'; bLoad.className = 'p-btn'; bLoad.textContent = 'Load';
            bLoad.addEventListener('click', function () {
                var parsed = parseCode(p.code);
                if (!parsed) return;
                state = parsed;
                activeName = p.name;
                codeMsg.textContent = 'Loaded ' + p.name;
                codeMsg.style.color = '#4ade80';
                syncUI(p.code);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            var bCopy = document.createElement('button');
            bCopy.type = 'button'; bCopy.className = 'p-btn p-copy'; bCopy.textContent = 'Copy';
            bCopy.addEventListener('click', function () { copyText(p.code, bCopy); });
            btns.appendChild(bLoad);
            btns.appendChild(bCopy);

            row.appendChild(thumb);
            row.appendChild(nm);
            row.appendChild(cd);
            row.appendChild(btns);
            presetList.appendChild(row);

            var parsed = parseCode(p.code);
            if (parsed) renderCrosshair(cv, parsed, 1.5);
        });
    }

    document.querySelectorAll('.filter-pills button').forEach(function (btn) {
        btn.addEventListener('click', function () {
            activeCat = btn.getAttribute('data-cat');
            document.querySelectorAll('.filter-pills button').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
            renderPresets();
        });
    });
    searchInput.addEventListener('input', renderPresets);

    window.addEventListener('resize', function () { renderCrosshair(previewCanvas, state, zoom); });

    syncUI(PRESETS[0].code);
    renderPresets();
})();
