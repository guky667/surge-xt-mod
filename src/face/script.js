function (event, funcs) {
    /* Factory patches by category. */
    var bank = /*PATCHES*/[];
    /* The sound controls on the face: their ranges and choices, and what the engine calls
       the parameters of each oscillator and effect type. */
    var sound = /*SOUND*/{ ports: {} };
    var icon = event.icon, d = event.data;

    if (!d.names) {
        d.names = [];
        bank.forEach(function (group) {
            group[1].split('|').forEach(function (n) {
                d.names.push({ cat: group[0], name: n });
            });
        });
        d.values = {};
    }
    /* mod-ui's performance view shows its own copy of the face and only wires the standard controls
       on it, so draw and listen on every copy. */
    var findFaces = function () {
        var name = icon.attr('mod-instance') || icon.find('[mod-instance]').attr('mod-instance');
        return name ? icon.add(jQuery('.mod-pedal-performance').filter(function () { return jQuery(this).attr('mod-instance') === name; })) : icon;
    };
    if (event.type === 'start' || !d.faces) { d.faces = findFaces(); d.cells = {}; }
    var one = function (s) { return d.faces.find(s); };

    /* A category, or every patch that matches the search. */
    var drawList = function () {
        var q = d.search ? d.search.toLowerCase().split(/\s+/) : null, box = one('.sx-list').empty();
        d.shown = [];
        d.names.forEach(function (p, i) {
            var text = (p.cat + ' ' + p.name).toLowerCase();
            if (q ? !q.every(function (w) { return text.indexOf(w) >= 0; }) : p.cat !== d.cat) return;
            d.shown.push(i);
            var row = jQuery('<div>').attr('sx-patch', i);
            if (q) row.append(jQuery('<span>').text(p.cat));
            box.append(row.append(document.createTextNode(p.name)));
        });
        one('.sx-cats div').each(function () { jQuery(this).toggleClass('sel', !q && jQuery(this).text() === d.cat); });
        mark();
    };
    var mark = function () {
        one('.sx-list').each(function () {
            var b = this, row = jQuery(b).find('div').removeClass('sel').filter('[sx-patch="' + d.values.patch + '"]').addClass('sel');
            if (!row.length) return;
            var top = row[0].offsetTop;
            if (top < b.scrollTop || top + 28 > b.scrollTop + b.clientHeight) b.scrollTop = top - 84;
        });
    };
    var rates = ['1/1', '1/2', '1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32'], REST = -25, TIE = 25;
    var limits = { fixed_velocity: [0, 127], max_notes: [0, 16], max_unison: [0, 16], seq_rate: [0, 7], seq_bpm: [20, 300], seq_length: [1, 64], seq_swing: [50, 75], seq_gate: [5, 100], seq_direction: [0, 3], motion_rate: [0, 8], motion_length: [0, 64] };
    var labels = {
        max_notes: function (v) { return v || 'Patch'; },
        max_unison: function (v) { return v || 'Patch'; },
        fixed_velocity: function (v) { return v === 127 ? 'MAX' : v || 'Dynamic'; },
        seq_rate: function (v) { return rates[v]; },
        seq_length: String,
        seq_swing: function (v) { return v + '%'; },
        seq_gate: function (v) { return v + '%'; },
        seq_direction: function (v) { return ['Forward', 'Backward', 'P.-pong', 'Random'][v]; },
        motion_rate: function (v) { return v ? rates[v - 1] || 'Other' : 'Seq'; },
        motion_length: function (v) { return v || 'Seq'; }
    };
    /* A sound control's value in words. The engine keeps times and rates as powers of two. */
    var time = function (v) { v = Math.pow(2, v); return v < 1 ? Math.round(v * 1000) + ' ms' : v.toFixed(1) + ' s'; };
    var signed = function (v, digits) { return (v > 0 ? '+' : '') + v.toFixed(digits); };
    var units = {
        percent: function (v) { return Math.round(v * 100) + '%'; },
        whole: function (v) { return Math.round(v); },
        plus: function (v) { return signed(v, 0); },
        note: function (v) { v = Math.round(v); return ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'][v % 12] + (Math.floor(v / 12) - 1); },
        pitch: function (v) { return signed(v, 2) + ' st'; },
        semitones: function (v) { return signed(v, 0) + ' st'; },
        decibels: function (v) { return v.toFixed(1) + ' dB'; },
        hertz: function (v) { v = 440 * Math.pow(2, v / 12); return v < 1000 ? Math.round(v) + ' Hz' : (v / 1000).toFixed(1) + ' kHz'; },
        rate: function (v) { v = Math.pow(2, v); return (v < 10 ? v.toFixed(2) : Math.round(v)) + ' Hz'; },
        time: function (v, p) { return v <= p.min ? '0 ms' : time(v); },
        off: function (v, p) { return v <= p.min ? 'Off' : time(v); }
    };
    var inWords = function (s, v) {
        var p = sound.ports[s];
        if (p.names !== undefined) return sound.lists[p.said === undefined ? p.names : p.said][Math.round(v)];
        if (p.of && labelOf(s) === 'Uni voices') return Math.round(1 + 15 * (v - .005) / .99);
        return units[p.unit](v, p);
    };
    /* What a knob does depends on the type of its oscillator or effect. */
    var short = { 'Unison Detune': 'Uni detune', 'Unison Voices': 'Uni voices', 'Skew Horizontal': 'Skew H', 'Skew Vertical': 'Skew V', 'String 1 Decay': 'Decay 1', 'String 2 Decay': 'Decay 2', 'String 2 Detune': 'Detune 2', 'String Balance': 'Balance' };
    var labelOf = function (s) {
        var p = sound.ports[s], type = d.values[p.of] || 0, name = sound[p.fx ? 'fx' : 'osc'][type][p.at + 1];
        return short[name] || name;
    };
    var drawSound = function (s) {
        var cells = d.cells[s] || (d.cells[s] = one('[sx-say=' + s + ']')), v = d.values[s];
        cells.text(inWords(s, v));
        if (!sound.ports[s].type) return;
        for (var k in sound.ports) {
            if (sound.ports[k].of !== s) continue;
            var name = labelOf(k);
            one('[sx-name=' + k + ']').text(name || '-').parent().toggleClass('none', !name);
            if (d.values[k] !== undefined) drawSound(k);
        }
        one('[sx-with=' + s + ']').toggleClass('none', !v);
        fit();
    };
    /* Says so when nothing on the open layer's page can be heard. */
    var drawSilent = function () {
        var b = d.tab === 'layer-b', only = d.values.layer, silent = false, why = '';
        if (d.tab === 'layer-a' || b) {
            /* Lighten leaves a layer out in Dual only. */
            only = d.values.scenemode === 2 && only;
            silent = only ? only !== (b ? 2 : 1) : d.values.scenemode === 0 && d.values.scene_active !== (b ? 1 : 0);
            why = only ? 'Lighten plays only layer ' + (b ? 'A' : 'B') : 'Layers is on Single. Choose Dual to hear both';
        }
        one('.sx-silent').text(silent ? 'Layer ' + (b ? 'B' : 'A') + ' is silent: ' + why : '');
    };
    /* Offers to move the patch's own notes to the sequencer, if it has any, or to take its steps away. */
    var drawOwn = function () {
        var has = d.values.patch_has || 0, box = one('.sx-own').toggleClass('on', d.tab === 'seq' && has > 0);
        box.children('span').text(has % 2 ? 'This patch plays its own notes:' : 'This patch has modulation steps:');
        box.children('[sx-fire=seq_from_patch]').toggleClass('none', !(has % 2));
    };
    /* The face is as tall as the open tab needs. */
    var fit = function () {
        d.faces.each(function () {
            var page = jQuery(this).find('.sx-page.sel'), face = page.parent();
            if (!page.length) return;
            var height = 316 + (page.is('.tall') ? page[0].offsetHeight : 328);
            if (face.data('height') === height) return;
            face.data('height', height).css('height', height + 'px');
            /* Have the pedalboard make room for it. */
            try { desktop.pedalboard.pedalboard('scheduleAdapt', false); } catch (e) {}
        });
    };
    /* One step's bar, from -1 to 1. */
    var drawStep = function (i) {
        var v = d.values['motion_step' + (i + 1)] || 0, up = v * 50, col = one('[sx-bars=motion_step]').children(':nth-child(' + (i + 1) + ')');
        col.find('i').css({ top: 50 - Math.max(up, 0) + '%', height: Math.abs(up) + '%' });
        col.find('span').text(Math.round(v * 100)).css('top', up > 38 ? '2px' : 'auto').css('bottom', up > 38 ? 'auto' : Math.max(50 + Math.max(up, 0), 2) + '%');
    };
    /* One step of a voice: a block at its pitch, from -24 to 24 semitones, and its number. A tie is a thin
       line at the pitch it holds, so what follows it may move too. */
    var drawNote = function (prefix, i) {
        var at = function (n) { return d.values[prefix + (n + 1)]; }, v = at(i), from = i;
        while (from > 0 && at(from) === TIE) from--;
        var pitch = at(from), on = pitch !== REST && pitch !== TIE && pitch !== undefined;
        one('.sx-notes').children(':nth-child(' + (i + 1) + ')').find(prefix === 'seq_step' ? '.v1' : '.v2')
            .toggle(on).toggleClass('tie', v === TIE).css('top', 50 - (on ? pitch : 0) / 24 * 47 + '%');
        one('[sx-kinds=' + prefix + ']').children(':nth-child(' + (i + 1) + ')').toggleClass('off', v === REST)
            .text(v === REST ? '\u00b7' : v === TIE ? 'tie' : (v > 0 ? '+' : '') + v);
        if (i < 63 && at(i + 1) === TIE) drawNote(prefix, i + 1);
    };
    /* The voice that the window draws. */
    var openVoice = function (n) {
        d.voice = n;
        one('.sx-notes').toggleClass('two', n === 2);
        one('[sx-voice]').each(function () { jQuery(this).toggleClass('sel', +jQuery(this).attr('sx-voice') === n); });
    };
    var voice = function () { return d.voice === 2 ? 'seq2_step' : 'seq_step'; };
    /* Steps past the end are dimmed. */
    var drawSteps = function () {
        ['seq', 'motion'].forEach(function (s) {
            var length = d.values[s + '_length'] || d.values.seq_length;
            one('[sx-bars=' + s + '_step]').children('div').each(function (i) {
                jQuery(this).toggleClass('out', i % 64 >= length || (s === 'motion' && !d.values.motion));
            });
        });
    };
    /* The bar on the playing step. It only slides, which costs the browser next to nothing.
       Modulation shows it when it goes along with the notes. */
    var drawHead = function (at) {
        d.at = at;
        var v = d.values, along = !v.motion_rate && !v.motion_length && v.motion && !v.seq_record;
        if (!d.heads) d.heads = one('.sx-head');
        d.heads.each(function () {
            var on = at > 0 && at <= 64 && (along || this.parentNode.getAttribute('sx-bars') === 'seq_step');
            this.style.display = on ? 'block' : 'none';
            if (on) this.style.transform = 'translateX(' + (at - 1) * 100 + '%)';
        });
    };
    /* The Dwarf reports the position in bursts, up to a tenth of a second late. So keep time here,
       and use the reports to stay on the beat. Step n of the run starts at d.origin + startOf(n). */
    var follow = function (at) {
        var v = d.values, now = Date.now(), was = d.reported, len = v.seq_length || 1, dir = v.seq_direction || 0;
        var beats = [4, 2, 1, 1 / 2, 1 / 3, 1 / 4, 1 / 6, 1 / 8][v.seq_rate], even = 60000 / (v.tempo || 120) * beats;
        var startOf = function (n) { return n % 2 ? even * (n - 1 + (v.seq_swing || 50) / 50) : even * n; };
        var stepAt = function (n) {
            if (dir === 1) return len - n % len;
            if (dir !== 2) return n % len + 1;
            var period = Math.max(1, 2 * len - 2), i = n % period;
            return (i < len ? i : period - i) + 1;
        };
        clearTimeout(d.beat);
        d.reported = at;
        d.reportedAt = now;
        if (!at || v.seq_record > 0 || dir === 3 || !(even > 0)) { d.origin = undefined; drawHead(at); return; }
        var n = -1, k;
        if (d.origin !== undefined && d.even === even)
            for (k = Math.max(0, d.count - 4); k <= d.count + 4; k++)
                if (stepAt(k) === at && (n < 0 || Math.abs(k - d.count) < Math.abs(n - d.count))) n = k;
        var late = n < 0 ? 0 : now - d.origin - startOf(n);
        if (n < 0 || late > 300 || late < -300) {
            /* Start over from here. The step before tells which way a ping-pong is going. */
            for (k = 0, n = -1; k < 2 * len && n < 0; k++) if (stepAt(k) === at && (!was || (k && stepAt(k - 1) === was))) n = k;
            for (k = 0; k < 2 * len && n < 0; k++) if (stepAt(k) === at) n = k;
            if (n < 0) { d.origin = undefined; drawHead(at); return; }
            d.origin = now - startOf(n);
            d.count = n;
            late = 0;
        }
        /* The reports that come soonest are the most accurate. */
        d.origin += late < 0 ? late : late * .03;
        d.even = even;
        var tick = function () {
            var t = Date.now();
            while (d.origin + startOf(d.count + 1) <= t + 4) d.count++;
            drawHead(stepAt(d.count));
            /* No reports for a while: the connection is stuck, so wait for it. */
            if (len > 1 && t - d.reportedAt < 1500 + 2 * even) d.beat = setTimeout(tick, Math.max(4, d.origin + startOf(d.count + 1) - t));
        };
        while (d.count > 0 && d.origin + startOf(d.count) > now + 4) d.count--;
        tick();
    };
    var drawMotion = function () {
        var found = d.values.motion_found || 0, box = one('.sx-lanes p').empty();
        for (var i = 0; i < 24; i++) {
            if (Math.floor(found / Math.pow(2, i)) % 2)
                box.append(jQuery('<b>').attr('sx-lane', i + 1).toggleClass('sel', d.values.motion === i + 1).text((i < 12 ? 'A' : 'B') + (i % 12 > 5 ? 's' : '') + (i % 6 + 1)));
        }
        one('.sx-hint').text(d.values.motion ? 'These steps move ' + ['other parts of the sound', 'the filter', 'the pitch', 'the volume'][d.values.motion_moves || 0] + ' while you hold a key.'
            : 'This patch has no modulation steps yet. Add some with the buttons above.');
        drawSteps();
        drawHead(d.at);
    };
    var show = function (symbol, value) {
        var step = /^(seq_step|seq2_step|motion_step)(\d+)$/.exec(symbol);
        d.values[symbol] = (step && step[1] === 'motion_step') || sound.ports[symbol] ? value : Math.round(value);
        if (/^(layer|scenemode|scene_active)$/.test(symbol)) drawSilent();
        if (sound.ports[symbol]) return drawSound(symbol);
        if (step && step[1] === 'motion_step') drawStep(step[2] - 1);
        else if (step) drawNote(step[1], step[2] - 1);
        if (labels[symbol]) one('[sx-show="' + symbol + '"]').text(labels[symbol](d.values[symbol]));
        if (symbol === 'seq_bpm' || symbol === 'tempo') {
            if (symbol === 'tempo') d.values.tempo = Math.round(value * 10) / 10;
            one('[sx-bpm]').text(d.values.seq_bpm || 'Board ' + (d.values.tempo || 120));
        }
        if (symbol === 'fx_disable') one('[sx-bit]').each(function () {
            var off = Math.floor(d.values.fx_disable / Math.pow(2, jQuery(this).attr('sx-bit'))) % 2;
            jQuery(this).toggleClass('on', !!off).toggleClass('off', !off);
        });
        if (symbol === 'patch_has') drawOwn();
        if (symbol === 'fixed_velocity') one('[sx-slide] i').css('width', d.values[symbol] / 1.27 + '%');
        if (symbol === 'seq_length') drawSteps();
        if (symbol === 'seq_record') one('[sx-bars=seq_step]').toggleClass('rec', value > 0);
        if (symbol === 'seq_position') follow(d.values.seq_position);
        if (/^motion(_length|_rate|_found|_moves)?$/.test(symbol)) drawMotion();
        one('[sx-toggle="' + symbol + '"]').toggleClass('sel', value > 0);
        if (symbol === 'patch') {
            var p = d.names[Math.round(value)];
            if (!p) return;
            one('.sx-now small').text(p.cat);
            one('.sx-now strong').text(p.name);
            if (!d.search && d.cat !== p.cat) { d.cat = p.cat; drawList(); }
            else mark();
        } else if (symbol === 'load') {
            one('.sx-load em').text(Math.round(value) + '%');
            one('.sx-bar i').css('transform', 'scaleX(' + Math.min(1, value / 100) + ')');
            one('.sx-load').toggleClass('warm', value >= 55 && value < 75).toggleClass('hot', value >= 75);
        } else if (symbol === 'layer') {
            one('[sx-set="layer"]').each(function () { jQuery(this).toggleClass('sel', +jQuery(this).attr('sx-value') === Math.round(value)); });
        }
    };
    for (var port in sound.ports) if (sound.ports[port].names === undefined) limits[port] = [sound.ports[port].min, sound.ports[port].max];
    var set = function (symbol, value) {
        funcs.set_port_value(symbol, value);
        show(symbol, value);
    };

    if (event.type === 'change') {
        show(event.symbol, event.value);
        return;
    }
    if (event.type !== 'start') return;

    var openTab = function (name) {
        d.tab = name;
        one('[sx-tab]').each(function () { jQuery(this).toggleClass('sel', jQuery(this).attr('sx-tab') === name); });
        one('[sx-page]').each(function () { jQuery(this).toggleClass('sel', jQuery(this).attr('sx-page') === name); });
        mark();
        drawSilent();
        drawOwn();
        fit();
    };

    /* Builds the lists on a copy of the face, and makes its buttons work. */
    var build = function (icon) {
        var one = function (s) { return icon.find(s); };
        icon.data('sx', 1);
        d.names.map(function (p) { return p.cat; }).filter(function (c, i, all) { return all.indexOf(c) === i; }).forEach(function (c) {
            one('.sx-cats').append(jQuery('<div>').attr('sx-cat', c).text(c));
        });
        one('[sx-bars]').addClass('up').each(function () {
            for (var i = 0; i < 64; i++) jQuery(this).append(jQuery(this).is('.sx-notes') ? '<div><i class="v1"></i><i class="v2"></i></div>' : '<div><i></i><span></span></div>');
        });
        one('[sx-bars]').append('<u class="sx-head"></u>');
        d.heads = null;
        one('.sx-kinds').each(function () { for (var i = 0; i < 64; i++) jQuery(this).append('<div></div>'); });
        /* Buttons act on press. A touch also sends a mouse press a moment later: skip that one. */
        var touched = 0, pressed;
        var press = function (selector, act) {
            icon.on('mousedown touchstart', selector, function (e) {
                if (e.type === 'touchstart') touched = Date.now();
                else if (e.which > 1 || Date.now() - touched < 1000) return;
                e.preventDefault();
                e.stopPropagation();
                pressed = e;
                act(jQuery(this));
            });
        };
        press('[sx-set]', function (el) { set(el.attr('sx-set'), +el.attr('sx-value')); });
        /* Plus and minus repeat while held. */
        press('[sx-step]', function (el) {
            var s = el.attr('sx-step');
            var go = function () {
                /* The first press takes over from the pedalboard's tempo. */
                var from = Math.round(d.values[s] || (s === 'seq_bpm' && d.values.tempo) || 0);
                var v = Math.max(limits[s][0], Math.min(limits[s][1], from + +el.attr('sx-by')));
                if (v !== d.values[s]) set(s, v);
            };
            var stop = function () { clearTimeout(d.repeat); clearInterval(d.repeat); jQuery(document).off('.sxhold'); };
            stop();
            go();
            d.repeat = setTimeout(function () { d.repeat = setInterval(go, 50); }, 450);
            jQuery(document).on('mouseup.sxhold touchend.sxhold touchcancel.sxhold', stop);
        });
        press('[sx-go]', function (el) {
            var at = d.shown.indexOf(Math.round(d.values.patch)), n = d.shown.length;
            if (n) set('patch', d.shown[at < 0 ? 0 : (at + +el.attr('sx-go') + n) % n]);
        });
        press('[sx-fire]', function (el) {
            var s = el.attr('sx-fire');
            funcs.set_port_value(s, 1);
            el.addClass('hit');
            setTimeout(function () { funcs.set_port_value(s, 0); el.removeClass('hit'); }, 150);
        });
        /* A list of choices opens over the page, and closes on the next press anywhere. */
        press('[sx-pick]', function (el) {
            var s = el.attr('sx-pick'), box = el.closest('.sx-page').find('.sx-menu').empty().append(jQuery('<h6>').text(sound.ports[s].name));
            sound.lists[sound.ports[s].names].forEach(function (n, i) {
                /* "As patch" only tells that the patch does more than this control can show. */
                if (i || !/_to$/.test(s)) box.append(jQuery('<div>').attr('sx-choice', i).toggleClass('sel', i === Math.round(d.values[s])).text(n));
            });
            box.addClass('open').data('for', s).scrollTop(0);
            /* On a tall page it opens right under the button, or above it if there's no room. */
            var page = box.parent('.tall');
            if (!page.length) return;
            var p = page[0].getBoundingClientRect(), r = el[0].getBoundingClientRect(), zoom = p.height / page[0].offsetHeight;
            var below = (r.bottom - p.top) / zoom + 4, height = box[0].offsetHeight;
            box.css('top', Math.max(4, below + height > page[0].offsetHeight ? (r.top - p.top) / zoom - height - 4 : below) + 'px');
        });
        icon.on('mousedown touchstart', '.sx-menu', function (e) { e.stopPropagation(); });
        icon.on('click', '[sx-choice]', function () { var box = jQuery(this).parent().removeClass('open'); set(box.data('for'), +jQuery(this).attr('sx-choice')); });
        press('[sx-tab]', function (el) { one('.sx-menu').removeClass('open'); openTab(el.attr('sx-tab')); });
        press('[sx-toggle]', function (el) { var s = el.attr('sx-toggle'); set(s, d.values[s] > 0 ? 0 : 1); });
        /* The switches of the effect slots share one control, a bit each. A set bit is off. */
        press('[sx-bit]', function (el) { var bit = Math.pow(2, el.attr('sx-bit')), v = d.values.fx_disable || 0; set('fx_disable', Math.floor(v / bit) % 2 ? v - bit : v + bit); });
        press('[sx-lane]', function (el) { set('motion', +el.attr('sx-lane')); });
        press('[sx-bpm]', function () { set('seq_bpm', d.values.seq_bpm ? 0 : Math.max(20, Math.round(d.values.tempo || 120))); });
        press('.sx-clear', function (el) {
            var s = d.voice === 2 ? 'seq_clear2' : 'seq_clear';
            funcs.set_port_value(s, 1);
            el.addClass('hit');
            setTimeout(function () { funcs.set_port_value(s, 0); el.removeClass('hit'); }, 150);
            for (var i = 1; i <= 64; i++) show(voice() + i, REST);
        });
        press('[sx-slide]', function (box) {
            var s = box.attr('sx-slide');
            drag(function (e) {
                var o = e.originalEvent, p = o.touches && o.touches[0] || o, r = box[0].getBoundingClientRect();
                var v = Math.round(Math.max(0, Math.min(1, (p.clientX - r.left) / r.width)) * limits[s][1]);
                if (v !== d.values[s]) set(s, v);
            });
        });
        press('[sx-voice]', function (el) { openVoice(+el.attr('sx-voice')); });
        /* Which step of a box the pointer is on, from 0, and how high, from -1 to 1. */
        var where = function (box, e) {
            var o = e.originalEvent, p = o.touches && o.touches[0] || o, r = box[0].getBoundingClientRect();
            return { step: Math.floor((p.clientX - r.left) / r.width * 64), up: Math.max(-1, Math.min(1, 1 - 2 * (p.clientY - r.top) / r.height)) };
        };
        var drag = function (draw, done) {
            draw(pressed);
            jQuery(document).on('mousemove.sx touchmove.sx', draw).one('mouseup.sx touchend.sx touchcancel.sx', function () { jQuery(document).off('.sx'); if (done) done(); });
        };
        /* The step being drawn sounds until you let go, and long enough for the plugin to see it. */
        var hear = function (v) {
            clearTimeout(d.hush);
            if (v === d.heard) return;
            if (d.heard === undefined) d.hearing = Date.now();
            d.heard = v;
            funcs.set_port_value('seq_audition', v === TIE ? REST : v);
        };
        var hush = function () {
            clearTimeout(d.hush);
            if (d.heard === undefined) return;
            d.hush = setTimeout(function () { d.heard = undefined; funcs.set_port_value('seq_audition', REST); }, Math.max(0, 150 - (Date.now() - d.hearing)));
        };
        /* Note, tie, rest. A new note in the second voice starts a fifth above the first voice. */
        press('[sx-kinds]', function (box) {
            var prefix = box.attr('sx-kinds'), was = d.values[prefix + (where(box, pressed).step + 1)], last = -1;
            openVoice(prefix === 'seq_step' ? 1 : 2);
            drag(function (e) {
                var i = where(box, e).step, below = d.values['seq_step' + (i + 1)], v = REST;
                if (i < 0 || i > 63 || i === last) return;
                last = i;
                if (was === REST) v = prefix === 'seq_step' || below === REST || below === TIE ? 0 : Math.min(24, below + 7);
                else if (was !== TIE) v = TIE;
                if (v !== d.values[prefix + (i + 1)]) set(prefix + (i + 1), v);
                hear(v);
            }, hush);
        });
        /* Draw the steps: drag up and down, or across several. */
        press('[sx-bars]', function (box) {
            var prefix = box.is('.sx-notes') ? voice() : 'motion_step';
            if (prefix === 'motion_step' && !d.values.motion) return;
            drag(function (e) {
                var at = where(box, e), i = at.step, v;
                if (i < 0 || i > 63) return;
                if (prefix !== 'motion_step') v = Math.max(-24, Math.min(24, Math.round(at.up * 24 / .94)));
                else {
                    /* An octave each way in semitones, or finer for the rest. */
                    var fine = d.values.motion_moves === 2 ? 12 : 24;
                    v = Math.round((d.values.motion_moves === 3 ? Math.min(at.up, 0) : at.up) * fine) / fine;
                }
                if (v !== d.values[prefix + (i + 1)]) set(prefix + (i + 1), v);
                if (prefix !== 'motion_step') hear(v);
            }, hush);
        });
        /* Lists use click, so that a finger can scroll them. */
        icon.on('mousedown touchstart', '.sx-cats, .sx-list, .sx-search', function (e) { e.stopPropagation(); });
        icon.on('click', '[sx-cat]', function () {
            d.cat = jQuery(this).attr('sx-cat');
            d.search = '';
            one('.sx-search').val('');
            drawList();
        });
        icon.on('click', '[sx-patch]', function () { set('patch', +jQuery(this).attr('sx-patch')); });
        one('.sx-search').on('keydown keyup keypress', function (e) { e.stopPropagation(); })
            .on('input', function () { d.search = jQuery.trim(jQuery(this).val()); drawList(); });
    };

    jQuery(document).off('.sxmenu').on('mousedown.sxmenu touchstart.sxmenu', function () { jQuery('.sx-menu').removeClass('open'); });
    build(icon);
    /* After drawing the settings, mod-ui forgets the controls that they leave out. If a pedalboard has a second
       Surge, its face needs them, so put them back before that one starts. */
    setTimeout(function () {
        var effect = (icon.data('gui') || {}).effect;
        if (effect && effect.all_control_in_ports.length > effect.ports.control.input.length) effect.ports.control.input = effect.all_control_in_ports;
    }, 0);
    event.ports.forEach(function (p) { show(p.symbol, p.value); });
    openTab(d.tab || 'patches');
    openVoice(d.voice || 1);
    if (!d.cat) { d.cat = d.names[0].cat; drawList(); }

    /* The performance view builds its copy when it is first shown. */
    clearInterval(d.watch);
    d.watch = setInterval(function () {
        if (!jQuery.contains(document.documentElement, icon[0])) { clearTimeout(d.beat); return clearInterval(d.watch); }
        d.faces = findFaces();
        d.heads = null;
        d.cells = {};
        var fresh = d.faces.filter(function () { return !jQuery(this).data('sx'); });
        if (!fresh.length) return;
        fresh.each(function () { build(jQuery(this)); });
        for (var s in d.values) show(s, d.values[s]);
        drawList();
        openTab(d.tab);
        openVoice(d.voice);
    }, 500);
}
