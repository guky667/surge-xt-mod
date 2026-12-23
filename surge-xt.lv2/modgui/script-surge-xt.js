function (event, funcs) {
    /* Factory patches by category: name, then one digit for its estimated weight. */
    var bank = [["Templates","Init Saw0"],["Basses","Attacky0|Bass 10|Bass 20|Bass 30|Bass 40|Bass 50|Behemoth0|Crush Bass0|Deep End0|Digibass0|Dist Bass 10|Dist Bass 20|Distorted Bass0|Distorted FM0|Distorted MW0|Doomsday0|E-Bass0|Eighties Drone0|Evilous0|FM Bass 10|FM Bass 20|FM Bass 30|FM Bass 40|FM Bass 50|FM Bass 60|FM Combo0|FM Slap0|Fingered0|Helmeto0|Lord Sawtooth0|Mellow0|Metal Square0|Mmm... Pointy!0|Piano Bass0|Plain0|Ring Mayhem0|Rubber Bass0|Rumble0|Saw Lo-Fi3|Schnell0|Slow0|Smoothie0|Square Bass0|Squared0|Stable0|Static 10|Static 20|Stone0|Sub 10|Sub 20|Sub 30|Sub 40|Sub Square0|Tacky 10|Tacky 20|Theme0|WT Bass0|Wide Bassline0|Width0"],["Brass","Brassy2|Buggy Brass1|Crisp Noise Brass1|JX-10 Double Brass2|OB-8 Jump1|Plastic Brass1|Reso Brassy1|Synth Brass 10|Synth Brass 21|Synth Brass 31|Toto Brass1"],["Chords","Inharmonic Stab0|Maj-Min Saw0|Maj-Min Stab0|Major 7 MkI0|Major 7 MkII0|Minor 70|Minor Chord Retro Stab0|Tek Stab0"],["FX","Aggero1|Alarm0|Aliens0|Bork0|Busy0|Chaotry1|Crackling3|DTMF0|Damage Dealer0|Die-ie-ie0|Dishonest0|Evil Sucker Seq0|Fireworks0|Fry's Holophoner0|Geiger0|Harm0|Health Care0|Metal Pluck0|Radio Noise0|Rather Low0|Space Adventure 10|Space Adventure 22|Space Cadet0|Spooky Fish0|Unsettler0|Vinyl0|XG Stardust0"],["Keys","Artificial 10|Artificial 20|Church0|Circus 10|Circus 20|DX EP0|Digi Harpsi0|Dirt1|EP 10|EP 20|Experiment3|House Organ3|Organ 10|Organ 20|Organ 31|Soft Suitcase0"],["Leads","Acidofil0|Agroculture3|Asymptote0|Bad Childhood0|Banjo Remains0|Banter0|Bee0|Bitten0|Boll0|Broken One0|Butter0|Caveman3|Cell0|Chatter0|Classic Lead 10|Classic Lead 20|Classical0|Clean Shit0|Condom0|Cottage0|Cray0|Crisp PWM0|DNA Sequencer3|Digi It0|Digi Portalead0|Distortionworks3|Dome0|Duck and Cover0|Eight0|Etwas0|FM Is Growing On Me0|FM Rock1|Fairy0|Flawed Science0|Fluff3|Formant Pulse0|Fuji0|Fundament0|Fyllo Dual0|Gallium Arsenic3|Generic0|Gliss Lead0|Harsh0|Harsher0|Hippo0|Hof0|In The Distance0|Kilkenny1|Koala 10|Koala 20|Kurasu3|Labcoat0|Later0|Legoland0|Lera0|Light0|Log Log0|Long Stocking0|Markov0|Moogy Saw0|Mosquito0|Motion0|Mundane0|Nastyfication0|Not Nearly As Harsh0|Octave Dodger2|Oldest Trick In The Book MW0|Organ Donor0|Owl0|Panda0|Pet0|Phase Pass0|Photon2|Play Nice0|Probability0|Qealchee0|Quick Basic0|Quirp0|Quiz0|Radon0|Resofest 10|Resofest 20|Resofest 30|Resofest 40|Riemann0|Rough0|Rundfunk Funk3|Saw Octaves0|Scooped3|Scream Lead3|Screamer0|Screamy Verby0|Semi-clip0|Serial0|Shanai0|Sharpish0|Sheep Clothing MW0|Simple ATC1|Simpler Times0|Sine Lead0|Sine-Saw Acidish0|Smoothness World Cup0|Smoothy Hollow0|Somewhere MW0|Square0|Squelch0|Squiggly0|Stepmother0|Sweepy0|Sync Harmonics0|Sync Lead0|Synth Guitar 10|Synth Guitar 20|Talky 1 MW0|Talky 2 MW0|Tank Top0|Tight Bassline0|Tok1|Tolk0|Triple0|Turbo0|Turbo Solo0|Untamed0|Up Down0|Very Chorus0|Violini Solo0|Vocal Lead0|WG 010|Wombat3|Zero Zero One0|µcomputer0"],["MPE","Baritonosaurus Saxus0|Bloom3|Coteaux du Giennois2|Lead With A Bell Attack1|Moving Day In The Caves1|Pad Plink 'n' Move3|Sticky1|The Elephant Told You1|The Shoebox0"],["Pads","Alias Pornography0|Assymetry1|Bell Pad0|Bells and Sweep1|Bright0|Burden0|Canadians0|Choir Pad Thing2|Chowning0|Communication1|Computers In Space2|Death To Gator0|Distant0|Distorted Choir 10|Distorted Choir 20|Endgame0|FM Pad0|Flux Capacitor0|Formants MW1|Ghost Pad1|Gliss Movement0|Growth0|Harmonic Sweep0|Harsh Saw0|Hmm...1|Legacy0|Louder0|MKS-70 Warm Pad0|MW Pulsating0|Moody Statement1|Newton Was Evil0|Ooh1|Pad 11|Pad 2 MW1|Pad 30|Pad 40|Pad 51|Pad 62|Pad 71|Pad 81|Primes0|Retro Choir0|Ringing1|Robochoir 10|Robochoir 21|Safety0|Sawteeth0|Semiconductor1|Semihaunt0|Smooth Dist0|Sparkly1|Sprinkly1|Still1|Stretch0|Subtle Comb Strings1|Sunday0|Super1|Synth Choir MW O-Ah1|Verb Pad0|Well2|Winter Warmer3|Worried1|Xbox 10|Xbox 21|Yeti Funeral0"],["Percussion","Drum One0|Kick 909ish0|Kick Tech 10|Kick Tech 21|Snare Tight2|Synth Tom 10|Synth Tom 21|Synth Tom 31|Verber0"],["Plucks","80s Gliss0|ACME2|Agropop2|Ambient E-Guitar1|Artificial0|Asymmetry1|Battered Beauty0|Bell 10|Bell 21|Belle1|Bite0|Blekinge1|Brut de Bollebygd0|CLRKSWRD1|Clean1|Comb Pluck0|Convex1|Cuto0|Delay Dancer3|Delay Pops 12|Delay Pops 22|Delay Pops 30|Delay Pops 40|Delay Pops 50|Diamonds0|E-Guitar0|East0|Enhanced Forest0|FM Pluck0|FM Poops0|Falling Down0|Fantasy Bell0|Fluortant1|Fog0|Forever0|Freedom Fries0|Friendly0|Frog1|Gliss Pluck0|Gliss Pluck Distorted1|Good Childhood0|Guitar0|Half FM1|Happy0|Harmonics 10|Harmonics 21|Hasselhoff0|Hybrid 10|Hybrid 22|Icebreaker0|Late Fall0|Light 10|Light 20|Lighter0|Lil' Exploders0|Lo-Fi Pluck0|MW Morph0|Magic Music Box0|Magical Guitar0|Man Machine0|Messy0|Metallic0|Mol0|Mollusk0|Mr. Sparkle0|Mystic1|Nice Pluck 10|Nice Pluck 20|Nice Pluck 31|Nice Pluck 40|Nice Pluck 50|Nolla0|Norrland0|Piano Remains 10|Piano Remains 20|Pie1|Pinkerton Tinfurter0|Pol Pot1|Pulsar0|Pulsii0|Pure Square0|Retrofit0|Reverend B0|Rutherford Menskin MW0|Saw Pluck0|Scrape Pluck1|Sharpness0|Simple PW0|Simple Waveguide0|Sinus Verby Pops1|Snap3|Soft Space Oboe Pops2|Soft Sync Saw0|Soift0|Spell0|Square Blinks0|Square Pop0|Sync Echo1|Sync Pluck0|Sync Square Pluck0|That Comb Magic0|The 1980s1|Thingamajob0|Tinker0|Trancy0|Ultra Violet2|VHS Soundtrack0|Wire0|Wire MW0|Woody0|You Fairy0"],["Polysynths","18040|Ahh Polly0|Analyse0|Anthemish 10|Anthemish 20|Anthemish 30|Bolibompa0|Boss0|Call0|Concave0|Dirty Hole0|Disturbing Resonance0|Embarrass1|Eyan1|FM Poly0|Failure0|Fast Poly0|Fat Curtis1|Filter Mod0|Filter Sweep0|Fonk1|Formant Sweep0|Fun With Feedback0|Gentle0|Havoc0|Hombre1|Hugeness0|Instant Coffee PWM0|Japanese Space-ulation Wheel1|Japanese Unison0|Jim0|Juno-60 Strings0|Jupiter-80|Keep 'em Coming1|Korg Triton3|Larger0|Licht0|MG0|MacLaurin0|Mega Mega0|Megasynth 10|Megasynth 20|Megasynth 30|Megasynth 40|Melon0|Messy0|Metal Chonk0|Noise Tone0|Notched Saws0|Oberheim Dreams0|Oiro0|Ol' Sampler0|Old Square1|Oldie0|PPG Choir0|PPG Dreams3|PWM Avenger0|Past Tense0|Phasey0|Play Louder0|Ploppy0|Poly Ahhs0|Poly Lala0|Polymoog1|Prophet VS0|Quantization Choice1|Quasi0|Quote0|Ralph0|Reset0|Retrofit0|Retrograde0|Rez0|Ring Sweep0|Ringo0|Ruler0|Rusty1|Separate Ways1|Serious Distortion0|Shenanigans0|Simplistic0|Sine Saw0|Sine Saw 70|Sizzling Sweep0|Skatteverket0|Slow Poly MW0|Smooth Stabs0|Space FM0|Spacematron0|Spik0|Step Portamento1|Super Jupiter1|Taikonaut0|Tarnce0|Thynchronization0|Uni 10|Uni 21|Uni Saw FB0|Vel 2 Cutoff0|Violini Poly0|Waver0|Xpander 10|Xpander 20|Zizzly Saw2"],["Sequences","Acid Seq 10|Acid Seq 20|Acid Seq 30|Barrelish0|Bell Seq0|Bit Seq0|Burial Ground0|Calm0|Comb Seq0|Damn Aliens0|Distorted Glassy Seq0|Evilish1|FB Seq0|FM Motion Sweep1|FM Seq0|Fifth Seq1|Filter Buildup0|Fold Sseq0|Game On 10|Game On 20|Game On 30|Gate Chord0|Hovercar Championship0|I Want To Get Well0|Madness0|Multi Seq0|Noise Bass0|Noise Seq0|Octave Arp0|One Key Wonder2|Phase 10|Phase 20|Retrig Me0|Ripping Sequence3|S&H Classic0|Seq 12341|Sine Sequencer 10|Step Phaser0|Sync Accident0|Sync Arp0|Table Seq0|Tyskland0|Wabbit MW3|Wavesequence 010|When Good Combs Go Bad0"],["Splits","Bass+Drums0|Future Split0|Game On 4 MW Split0|Sine Sequencer 20|Split Personality0"],["Templates","Audio In Left Osc 1 + Right Osc 20|Audio In Left Scene A + Right Scene B0|Audio In Mono Osc 10|Audio In Stereo Osc 10|Init Arpeggiator0|Init Duophonic0|Init Env Per Osc2|Init Experimental0|Init FM20|Init Karplus-Strong0|Init Modern0|Init Paraphonic1|Init Sine0|Init Square0|Init Wavetable0"],["Tutorials","Formula Modulator/01 A Simple Formula1|Formula Modulator/02 Interacting With LFO Parameters0|Formula Modulator/03 The Init Function And State2|Formula Modulator/04 Vector Valued Formulae1|Formula Modulator/05 The Envelope And Its Parameters3|Formula Modulator/06 Macros And Voice Parameters2|Formula Modulator/07 The Prelude3|Formula Modulator/08 Quis Modulatiet Ipsos Modulates3|Formula Modulator/09 Example - Crossfading Oscillators3|Formula Modulator/10 Example - Both Time And Space3|Formula Modulator/11 Example - Reich - Piano Phase3|Formula Modulator/12 A Slew Limiter1|Formula Modulator/13 Duophony1|Formula Modulator/14 Portamento Using The Shared Table0"],["Vocoder","Noise0|Pop0|Solo0"],["Winds","Clarinet0|Cyber Flute0|Dreamy Flute0|Fake Ethno0|Flute 10|Flute 20|Low0|Tragic Winds0"]];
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
