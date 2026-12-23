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
    var one = function (s) { return icon.find(s); };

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
        var box = one('.sx-list'), row = box.find('div').removeClass('sel').filter('[sx-patch="' + d.values.patch + '"]').addClass('sel');
        if (!row.length) return;
        var top = row[0].offsetTop, b = box[0];
        if (top < b.scrollTop || top + 22 > b.scrollTop + b.clientHeight) b.scrollTop = top - 88;
    };
    var show = function (symbol, value) {
        d.values[symbol] = value;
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
        } else if (symbol === 'max_notes' || symbol === 'max_unison') {
            one('[sx-show="' + symbol + '"]').text(value > 0 ? Math.round(value) : 'Patch');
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

    d.names.map(function (p) { return p.cat; }).filter(function (c, i, all) { return all.indexOf(c) === i; }).forEach(function (c) {
        one('.sx-cats').append(jQuery('<div>').attr('sx-cat', c).text(c));
    });
    event.ports.forEach(function (p) { show(p.symbol, p.value); });
    if (!d.cat) { d.cat = d.names[0].cat; drawList(); }

    /* Buttons act on press. A touch also sends a mouse press a moment later: skip that one. */
    var touched = 0;
    var press = function (selector, act) {
        icon.on('mousedown touchstart', selector, function (e) {
            if (e.type === 'touchstart') touched = Date.now();
            else if (e.which > 1 || Date.now() - touched < 1000) return;
            e.preventDefault();
            e.stopPropagation();
            act(jQuery(this));
        });
    };
    press('[sx-set]', function (el) { set(el.attr('sx-set'), +el.attr('sx-value')); });
    press('[sx-step]', function (el) {
        var s = el.attr('sx-step'), v = Math.round(d.values[s] || 0) + +el.attr('sx-by');
        set(s, Math.max(0, Math.min(16, v)));
    });
    press('[sx-go]', function (el) {
        var at = d.shown.indexOf(Math.round(d.values.patch)), n = d.shown.length;
        if (n) set('patch', d.shown[at < 0 ? 0 : (at + +el.attr('sx-go') + n) % n]);
    });
    press('[sx-panic]', function (el) {
        funcs.set_port_value('panic', 1);
        el.addClass('hit');
        setTimeout(function () { funcs.set_port_value('panic', 0); el.removeClass('hit'); }, 150);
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
}
