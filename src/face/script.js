function (event, funcs) {
    /* Factory patches by category: name, then one digit for its estimated weight. */
    var bank = /*PATCHES*/[];
    var icon = event.icon, d = event.data;

    if (!d.names) {
        d.names = [];
        bank.forEach(function (group) {
            group[1].split('|').forEach(function (n) {
                d.names.push({ cat: group[0], name: n.slice(0, -1), weight: n.slice(-1) });
            });
        });
        d.values = {};
    }
    /* mod-ui's performance view shows its own copy of the face and only wires the standard controls
       on it, so draw and listen on every copy. */
    var faces = function () {
        var name = icon.attr('mod-instance') || icon.find('[mod-instance]').attr('mod-instance');
        return name ? icon.add(jQuery('.mod-pedal-performance').filter(function () { return jQuery(this).attr('mod-instance') === name; })) : icon;
    };
    var one = function (s) { return faces().find(s); };

    /* A category, or every patch that matches the search. */
    var drawList = function () {
        var q = d.search ? d.search.toLowerCase().split(/\s+/) : null, box = one('.sx-list').empty();
        d.shown = [];
        d.names.forEach(function (p, i) {
            var text = (p.cat + ' ' + p.name).toLowerCase();
            if (q ? !q.every(function (w) { return text.indexOf(w) >= 0; }) : p.cat !== d.cat) return;
            d.shown.push(i);
            var row = jQuery('<div>').attr('sx-patch', i).append(jQuery('<i>').addClass('w' + p.weight));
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
            if (top < b.scrollTop || top + 22 > b.scrollTop + b.clientHeight) b.scrollTop = top - 88;
        });
    };
    var rates = ['1/1', '1/2', '1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32'], REST = -25, TIE = 25;
    var limits = { max_notes: [0, 16], max_unison: [0, 16], seq_rate: [0, 7], seq_length: [1, 64], seq_swing: [50, 75], seq_gate: [5, 100], seq_direction: [0, 3], motion_rate: [0, 8], motion_length: [1, 16] };
    var labels = {
        max_notes: function (v) { return v || 'Patch'; },
        max_unison: function (v) { return v || 'Patch'; },
        seq_rate: function (v) { return rates[v]; },
        seq_length: String,
        seq_swing: function (v) { return v + '%'; },
        seq_gate: function (v) { return v + '%'; },
        seq_direction: function (v) { return ['Forward', 'Backward', 'P.-pong', 'Random'][v]; },
        motion_rate: function (v) { return v ? rates[v - 1] : 'Patch'; },
        motion_length: String
    };
    /* One step's bar. Notes run from -24 to 24 semitones, motion from -1 to 1. */
    var drawStep = function (prefix, i) {
        var notes = prefix === 'seq_step', v = d.values[prefix + (i + 1)] || 0, plain = !notes || (v !== REST && v !== TIE);
        var up = plain ? (notes ? v / 24 : v) * 50 : 0, col = one('[sx-bars=' + prefix + ']').children(':nth-child(' + (i + 1) + ')');
        col.find('i').toggle(plain).css({ top: 50 - Math.max(up, 0) + '%', height: Math.abs(up) + '%' });
        col.find('span').text(plain ? (notes ? (v > 0 ? '+' : '') + v : Math.round(v * 100)) : '').css('top', up > 38 ? '2px' : 'auto').css('bottom', up > 38 ? 'auto' : Math.max(50 + Math.max(up, 0), 2) + '%');
        if (notes) one('.sx-kinds').children(':nth-child(' + (i + 1) + ')').text(v === REST ? 'Rest' : v === TIE ? 'Tie' : 'Note');
    };
    /* The 64 notes are shown 16 at a time. The page being played is outlined. */
    var openPart = function (n) {
        d.part = n;
        one('[sx-bars=seq_step], .sx-kinds').each(function () {
            jQuery(this).children().each(function (i) { jQuery(this).toggle(Math.floor(i / 16) === n); });
        });
        one('[sx-part]').each(function () { jQuery(this).toggleClass('sel', +jQuery(this).attr('sx-part') === n); });
    };
    /* Steps past the end are dimmed, the playing one is lit. */
    var drawSteps = function () {
        ['seq', 'motion'].forEach(function (s) {
            var at = s === 'seq' ? d.values.seq_position : 0;
            one('[sx-bars=' + s + '_step]').toggleClass('rec', d.values.seq_record > 0).children().each(function () {
                var i = jQuery(this).index();
                jQuery(this).toggleClass('out', i >= d.values[s + '_length'] || (s === 'motion' && !d.values.motion)).toggleClass('now', i + 1 === at);
            });
        });
    };
    var drawParts = function () {
        var at = d.values.seq_position, playing = at ? Math.floor((Math.min(at, 64) - 1) / 16) : -1;
        if (d.values.seq_record > 0 && playing >= 0 && playing !== d.part) openPart(playing);
        one('[sx-part]').each(function (i) {
            var n = +jQuery(this).attr('sx-part');
            jQuery(this).toggleClass('at', n === playing).toggleClass('out', n * 16 >= d.values.seq_length);
        });
    };
    var drawMotion = function () {
        var found = d.values.motion_found || 0, box = one('.sx-lanes p').empty();
        for (var i = 0; i < 24; i++) {
            if (Math.floor(found / Math.pow(2, i)) % 2)
                box.append(jQuery('<b>').attr('sx-lane', i + 1).toggleClass('sel', d.values.motion === i + 1).text((i < 12 ? 'A' : 'B') + (i % 12 > 5 ? 's' : '') + (i % 6 + 1)));
        }
        one('.sx-hint').text(d.values.motion ? 'This sequence moves ' + ['other parts of the sound', 'the filter', 'the pitch', 'the volume'][d.values.motion_moves || 0] + ' while you hold a key.'
            : 'This patch has no motion yet. Add some with the buttons above.');
        drawSteps();
    };
    var show = function (symbol, value) {
        var step = /^(seq_step|motion_step)(\d+)$/.exec(symbol);
        d.values[symbol] = step && step[1] === 'motion_step' ? value : Math.round(value);
        if (step) drawStep(step[1], step[2] - 1);
        if (labels[symbol]) one('[sx-show="' + symbol + '"]').text(labels[symbol](d.values[symbol]));
        if (/^seq_(position|record|length)$/.test(symbol)) { drawSteps(); drawParts(); }
        if (/^motion(_length|_found|_moves)?$/.test(symbol)) drawMotion();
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
            one('.sx-bar i').css('width', Math.min(100, value) + '%');
            one('.sx-load').toggleClass('warm', value >= 55 && value < 75).toggleClass('hot', value >= 75);
        } else if (symbol === 'layer') {
            one('[sx-set="layer"]').each(function () { jQuery(this).toggleClass('sel', +jQuery(this).attr('sx-value') === Math.round(value)); });
        }
    };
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
    };

    /* Builds the lists on a copy of the face, and makes its buttons work. */
    var build = function (icon) {
        var one = function (s) { return icon.find(s); };
        icon.data('sx', 1);
        d.names.map(function (p) { return p.cat; }).filter(function (c, i, all) { return all.indexOf(c) === i; }).forEach(function (c) {
            one('.sx-cats').append(jQuery('<div>').attr('sx-cat', c).text(c));
        });
        one('[sx-bars]').addClass('up').each(function () {
            for (var i = 0; i < (jQuery(this).attr('sx-bars') === 'seq_step' ? 64 : 16); i++) jQuery(this).append('<div><i></i><span></span></div>');
        });
        for (var k = 0; k < 64; k++) one('.sx-kinds').append(jQuery('<div>').attr('sx-kind', k));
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
                var v = Math.max(limits[s][0], Math.min(limits[s][1], Math.round(d.values[s] || 0) + +el.attr('sx-by')));
                if (v !== d.values[s]) set(s, v);
            };
            var stop = function () { clearTimeout(d.repeat); clearInterval(d.repeat); jQuery(document).off('.sxhold'); };
            stop();
            go();
            d.repeat = setTimeout(function () { d.repeat = setInterval(go, 80); }, 450);
            jQuery(document).on('mouseup.sxhold touchend.sxhold touchcancel.sxhold', stop);
        });
        press('[sx-part]', function (el) { openPart(+el.attr('sx-part')); });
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
        press('[sx-tab]', function (el) { openTab(el.attr('sx-tab')); });
        press('[sx-toggle]', function (el) { var s = el.attr('sx-toggle'); set(s, d.values[s] > 0 ? 0 : 1); });
        press('[sx-lane]', function (el) { set('motion', +el.attr('sx-lane')); });
        press('[sx-kind]', function (el) {
            var s = 'seq_step' + (+el.attr('sx-kind') + 1), v = d.values[s];
            set(s, v === REST ? TIE : v === TIE ? 0 : REST);
        });
        /* Draw the steps: drag up and down, or across several. */
        press('[sx-bars]', function (box) {
            var prefix = box.attr('sx-bars');
            if (prefix === 'motion_step' && !d.values.motion) return;
            var draw = function (e) {
                var o = e.originalEvent, p = o.touches && o.touches[0] || o, r = box[0].getBoundingClientRect();
                var i = Math.floor((p.clientX - r.left) / r.width * 16), up = Math.max(-1, Math.min(1, 1 - 2 * (p.clientY - r.top) / r.height)), v;
                if (i < 0 || i > 15) return;
                if (prefix === 'seq_step') { i += 16 * d.part; v = Math.round(up * 24); }
                else {
                    /* An octave each way in semitones, or finer for the rest. */
                    var fine = d.values.motion_moves === 2 ? 12 : 24;
                    v = Math.round((d.values.motion_moves === 3 ? Math.min(up, 0) : up) * fine) / fine;
                }
                if (v !== d.values[prefix + (i + 1)]) set(prefix + (i + 1), v);
            };
            draw(pressed);
            jQuery(document).on('mousemove.sx touchmove.sx', draw).one('mouseup.sx touchend.sx touchcancel.sx', function () { jQuery(document).off('.sx'); });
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

    build(icon);
    event.ports.forEach(function (p) { show(p.symbol, p.value); });
    openPart(d.part || 0);
    openTab(d.tab || 'patches');
    if (!d.cat) { d.cat = d.names[0].cat; drawList(); }

    /* The performance view builds its copy when it is first shown. */
    clearInterval(d.watch);
    d.watch = setInterval(function () {
        if (!jQuery.contains(document.documentElement, icon[0])) return clearInterval(d.watch);
        var fresh = faces().filter(function () { return !jQuery(this).data('sx'); });
        if (!fresh.length) return;
        fresh.each(function () { build(jQuery(this)); });
        for (var s in d.values) show(s, d.values[s]);
        drawList();
        openPart(d.part);
        openTab(d.tab);
    }, 500);
}
