function (event, funcs) {
    /* Factory patches by category: name, then one digit for its estimated weight. */
    var bank = [["Templates","Init Saw0"],["Basses","Attacky0|Bass 10|Bass 20|Bass 30|Bass 40|Bass 50|Behemoth0|Crush Bass0|Deep End0|Digibass0|Dist Bass 10|Dist Bass 20|Distorted Bass0|Distorted FM0|Distorted MW0|E-Bass0|Eighties Drone0|Evilous0|FM Bass 10|FM Bass 20|FM Bass 30|FM Bass 40|FM Bass 50|FM Bass 60|FM Combo0|FM Slap0|Fingered0|Helmeto0|Lord Sawtooth0|Mellow0|Metal Square0|Mmm... Pointy!0|Piano Bass0|Plain0|Ring Mayhem0|Rubber Bass0|Rumble0|Saw Lo-Fi3|Schnell0|Slow0|Smoothie0|Square Bass0|Squared0|Stable0|Static 10|Static 20|Stone0|Sub 10|Sub 20|Sub 30|Sub 40|Sub Square0|Tacky 10|Tacky 20|Theme0|WT Bass0|Wide Bassline0|Width0"],["Brass","Buggy Brass1|Crisp Noise Brass1|OB-8 Jump1|Plastic Brass1|Reso Brassy1|Synth Brass 10|Synth Brass 21|Synth Brass 31|Toto Brass1"],["Chords","Inharmonic Stab0|Maj-Min Saw0|Maj-Min Stab0|Minor Chord Retro Stab0|Tek Stab0"],["FX","Aggero1|Alarm0|Aliens0|Bork0|Busy0|Chaotry1|Crackling3|DTMF0|Damage Dealer0|Die-ie-ie0|Dishonest0|Evil Sucker Seq0|Fireworks0|Fry's Holophoner0|Geiger0|Harm0|Health Care0|Metal Pluck0|Radio Noise0|Rather Low0|Space Adventure 10|Space Cadet0|Unsettler0|Vinyl0"],["Keys","Artificial 10|Artificial 20|Church0|Circus 10|Circus 20|DX EP0|Digi Harpsi0|Dirt1|EP 10|Organ 10|Organ 20|Organ 31|Soft Suitcase0"],["Leads","Acidofil0|Agroculture3|Asymptote0|Bad Childhood0|Banjo Remains0|Banter0|Bee0|Bitten0|Boll0|Broken One0|Butter0|Caveman3|Chatter0|Classic Lead 10|Classic Lead 20|Classical0|Clean Shit0|Condom0|Cottage0|Cray0|Crisp PWM0|DNA Sequencer3|Digi It0|Digi Portalead0|Dome0|Duck and Cover0|Eight0|Etwas0|FM Is Growing On Me0|FM Rock1|Fairy0|Flawed Science0|Fluff3|Formant Pulse0|Fuji0|Fundament0|Gallium Arsenic3|Generic0|Gliss Lead0|Harsh0|Harsher0|Hippo0|Hof0|In The Distance0|Koala 10|Koala 20|Kurasu3|Labcoat0|Later0|Legoland0|Lera0|Light0|Log Log0|Long Stocking0|Markov0|Moogy Saw0|Mosquito0|Motion0|Mundane0|Nastyfication0|Not Nearly As Harsh0|Octave Dodger2|Oldest Trick In The Book MW0|Organ Donor0|Owl0|Panda0|Pet0|Phase Pass0|Play Nice0|Probability0|Qealchee0|Quick Basic0|Quirp0|Quiz0|Radon0|Resofest 10|Resofest 20|Resofest 30|Resofest 40|Riemann0|Rough0|Rundfunk Funk3|Saw Octaves0|Scooped3|Scream Lead3|Screamer0|Screamy Verby0|Semi-clip0|Serial0|Shanai0|Sharpish0|Sheep Clothing MW0|Simple ATC1|Simpler Times0|Sine Lead0|Sine-Saw Acidish0|Smoothness World Cup0|Smoothy Hollow0|Somewhere MW0|Square0|Squelch0|Squiggly0|Stepmother0|Sweepy0|Sync Harmonics0|Sync Lead0|Synth Guitar 10|Synth Guitar 20|Talky 1 MW0|Tank Top0|Tight Bassline0|Tolk0|Triple0|Turbo0|Turbo Solo0|Untamed0|Up Down0|Very Chorus0|Violini Solo0|Vocal Lead0|WG 010|Zero Zero One0|µcomputer0"],["MPE","Baritonosaurus Saxus0|Coteaux du Giennois2|Moving Day In The Caves1|The Elephant Told You1|The Shoebox0"],["Pads","Alias Pornography0|Bell Pad0|Bright0|Burden0|Canadians0|Choir Pad Thing2|Chowning0|Computers In Space2|Death To Gator0|Distant0|Distorted Choir 10|Distorted Choir 20|Endgame0|FM Pad0|Flux Capacitor0|Formants MW1|Gliss Movement0|Harsh Saw0|Hmm...1|Louder0|MKS-70 Warm Pad0|Newton Was Evil0|Ooh1|Pad 11|Pad 30|Pad 40|Pad 51|Pad 62|Pad 71|Primes0|Retro Choir0|Ringing1|Robochoir 10|Robochoir 21|Sawteeth0|Semiconductor1|Semihaunt0|Smooth Dist0|Sparkly1|Sprinkly1|Still1|Stretch0|Subtle Comb Strings1|Sunday0|Winter Warmer3|Worried1|Xbox 10|Xbox 21"],["Percussion","Drum One0|Kick 909ish0|Kick Tech 10|Kick Tech 21|Synth Tom 10|Synth Tom 21|Synth Tom 31|Verber0"],["Plucks","80s Gliss0|ACME2|Agropop2|Artificial0|Asymmetry1|Battered Beauty0|Bell 10|Bell 21|Belle1|Bite0|Blekinge1|Brut de Bollebygd0|CLRKSWRD1|Clean1|Comb Pluck0|Convex1|Delay Dancer3|Delay Pops 12|Delay Pops 22|Delay Pops 30|Delay Pops 40|Delay Pops 50|Diamonds0|E-Guitar0|East0|Enhanced Forest0|FM Pluck0|FM Poops0|Falling Down0|Fantasy Bell0|Fluortant1|Forever0|Freedom Fries0|Frog1|Gliss Pluck0|Gliss Pluck Distorted1|Guitar0|Half FM1|Harmonics 10|Harmonics 21|Hybrid 10|Hybrid 22|Icebreaker0|Late Fall0|Light 10|Light 20|Lighter0|Lil' Exploders0|Lo-Fi Pluck0|MW Morph0|Magic Music Box0|Magical Guitar0|Man Machine0|Messy0|Metallic0|Mol0|Mollusk0|Mystic1|Nice Pluck 10|Nice Pluck 20|Nice Pluck 31|Nice Pluck 40|Nice Pluck 50|Norrland0|Piano Remains 10|Pie1|Pinkerton Tinfurter0|Pol Pot1|Pulsar0|Pulsii0|Pure Square0|Retrofit0|Reverend B0|Rutherford Menskin MW0|Saw Pluck0|Sharpness0|Simple PW0|Simple Waveguide0|Sinus Verby Pops1|Snap3|Soft Space Oboe Pops2|Soft Sync Saw0|Soift0|Spell0|Square Blinks0|Square Pop0|Sync Pluck0|Sync Square Pluck0|That Comb Magic0|The 1980s1|Thingamajob0|Tinker0|Trancy0|Ultra Violet2|VHS Soundtrack0|Wire0|Wire MW0|Woody0|You Fairy0"],["Polysynths","18040|Ahh Polly0|Analyse0|Anthemish 20|Anthemish 30|Bolibompa0|Boss0|Call0|Concave0|Dirty Hole0|Disturbing Resonance0|Embarrass1|Eyan1|FM Poly0|Failure0|Fast Poly0|Filter Mod0|Filter Sweep0|Fonk1|Formant Sweep0|Fun With Feedback0|Gentle0|Havoc0|Hugeness0|Instant Coffee PWM0|Japanese Space-ulation Wheel1|Japanese Unison0|Jim0|Juno-60 Strings0|Jupiter-80|Larger0|Licht0|MG0|MacLaurin0|Mega Mega0|Megasynth 10|Megasynth 20|Megasynth 30|Megasynth 40|Melon0|Messy0|Metal Chonk0|Noise Tone0|Oberheim Dreams0|Oiro0|Ol' Sampler0|Oldie0|PPG Choir0|PWM Avenger0|Past Tense0|Phasey0|Play Louder0|Ploppy0|Poly Ahhs0|Poly Lala0|Prophet VS0|Quantization Choice1|Quasi0|Quote0|Ralph0|Reset0|Retrofit0|Retrograde0|Rez0|Ring Sweep0|Ringo0|Ruler0|Rusty1|Serious Distortion0|Shenanigans0|Simplistic0|Sine Saw0|Sine Saw 70|Sizzling Sweep0|Skatteverket0|Slow Poly MW0|Smooth Stabs0|Space FM0|Spacematron0|Spik0|Step Portamento1|Taikonaut0|Tarnce0|Thynchronization0|Uni 10|Uni 21|Uni Saw FB0|Vel 2 Cutoff0|Violini Poly0|Waver0|Xpander 10|Xpander 20|Zizzly Saw2"],["Sequences","Acid Seq 10|Acid Seq 20|Acid Seq 30|Bell Seq0|Bit Seq0|Comb Seq0|Damn Aliens0|FB Seq0|FM Motion Sweep1|FM Seq0|Fifth Seq1|Filter Buildup0|Fold Sseq0|Game On 10|Game On 20|Game On 30|Gate Chord0|Hovercar Championship0|I Want To Get Well0|Madness0|Multi Seq0|Noise Bass0|Noise Seq0|Octave Arp0|Phase 10|Phase 20|Retrig Me0|Ripping Sequence3|S&H Classic0|Seq 12341|Sine Sequencer 10|Step Phaser0|Sync Accident0|Sync Arp0|Table Seq0|Tyskland0|Wabbit MW3|Wavesequence 010|When Good Combs Go Bad0"],["Templates","Audio In Left Osc 1 + Right Osc 20|Audio In Mono Osc 10|Audio In Stereo Osc 10|Init Arpeggiator0|Init Duophonic0|Init Experimental0|Init FM20|Init Karplus-Strong0|Init Modern0|Init Sine0|Init Square0|Init Wavetable0"],["Tutorials","Formula Modulator/01 A Simple Formula1|Formula Modulator/02 Interacting With LFO Parameters0|Formula Modulator/03 The Init Function And State2|Formula Modulator/04 Vector Valued Formulae1|Formula Modulator/05 The Envelope And Its Parameters3|Formula Modulator/06 Macros And Voice Parameters2|Formula Modulator/07 The Prelude3|Formula Modulator/08 Quis Modulatiet Ipsos Modulates3|Formula Modulator/09 Example - Crossfading Oscillators3|Formula Modulator/11 Example - Reich - Piano Phase3|Formula Modulator/12 A Slew Limiter1|Formula Modulator/13 Duophony1|Formula Modulator/14 Portamento Using The Shared Table0"],["Vocoder","Noise0|Solo0"],["Winds","Clarinet0|Cyber Flute0|Dreamy Flute0|Fake Ethno0|Flute 10|Flute 20|Low0|Tragic Winds0"]];
    /* Surge XT-S has its sound controls on the face: their ranges and choices, and what the engine calls
       the parameters of each oscillator and effect type. */
    var sound = {"ports":{"osc1_type":{"name":"Osc 1 Type","min":0.0,"max":11.0,"names":["Classic","Sine","Wavetable","S&H Noise","Audio Input","FM3","FM2","Window","Modern","String","Twist","Alias"]},"osc1_octave":{"name":"Osc 1 Octave","min":-3.0,"max":3.0},"osc1_pitch":{"name":"Osc 1 Pitch","min":-7.0,"max":7.0},"osc1_p1":{"name":"Osc 1 Param 1","min":0.0,"max":1.0},"osc1_p2":{"name":"Osc 1 Param 2","min":0.0,"max":1.0},"osc1_p3":{"name":"Osc 1 Param 3","min":0.0,"max":1.0},"osc1_p4":{"name":"Osc 1 Param 4","min":0.0,"max":1.0},"osc1_p5":{"name":"Osc 1 Param 5","min":0.0,"max":1.0},"osc1_p6":{"name":"Osc 1 Param 6","min":0.0,"max":1.0},"osc1_p7":{"name":"Osc 1 Param 7","min":0.0,"max":1.0},"osc1_level":{"name":"Osc 1 Level","min":0.0,"max":1.0},"osc1_mute":{"name":"Osc 1 Mute","min":0.0,"max":1.0},"osc2_type":{"name":"Osc 2 Type","min":0.0,"max":11.0,"names":["Classic","Sine","Wavetable","S&H Noise","Audio Input","FM3","FM2","Window","Modern","String","Twist","Alias"]},"osc2_octave":{"name":"Osc 2 Octave","min":-3.0,"max":3.0},"osc2_pitch":{"name":"Osc 2 Pitch","min":-7.0,"max":7.0},"osc2_p1":{"name":"Osc 2 Param 1","min":0.0,"max":1.0},"osc2_p2":{"name":"Osc 2 Param 2","min":0.0,"max":1.0},"osc2_p3":{"name":"Osc 2 Param 3","min":0.0,"max":1.0},"osc2_p4":{"name":"Osc 2 Param 4","min":0.0,"max":1.0},"osc2_p5":{"name":"Osc 2 Param 5","min":0.0,"max":1.0},"osc2_p6":{"name":"Osc 2 Param 6","min":0.0,"max":1.0},"osc2_p7":{"name":"Osc 2 Param 7","min":0.0,"max":1.0},"osc2_level":{"name":"Osc 2 Level","min":0.0,"max":1.0},"osc2_mute":{"name":"Osc 2 Mute","min":0.0,"max":1.0},"osc3_type":{"name":"Osc 3 Type","min":0.0,"max":11.0,"names":["Classic","Sine","Wavetable","S&H Noise","Audio Input","FM3","FM2","Window","Modern","String","Twist","Alias"]},"osc3_octave":{"name":"Osc 3 Octave","min":-3.0,"max":3.0},"osc3_pitch":{"name":"Osc 3 Pitch","min":-7.0,"max":7.0},"osc3_p1":{"name":"Osc 3 Param 1","min":0.0,"max":1.0},"osc3_p2":{"name":"Osc 3 Param 2","min":0.0,"max":1.0},"osc3_p3":{"name":"Osc 3 Param 3","min":0.0,"max":1.0},"osc3_p4":{"name":"Osc 3 Param 4","min":0.0,"max":1.0},"osc3_p5":{"name":"Osc 3 Param 5","min":0.0,"max":1.0},"osc3_p6":{"name":"Osc 3 Param 6","min":0.0,"max":1.0},"osc3_p7":{"name":"Osc 3 Param 7","min":0.0,"max":1.0},"osc3_level":{"name":"Osc 3 Level","min":0.0,"max":1.0},"osc3_mute":{"name":"Osc 3 Mute","min":0.0,"max":1.0},"noise_level":{"name":"Noise Level","min":0.0,"max":1.0},"noise_mute":{"name":"Noise Mute","min":0.0,"max":1.0},"noise_color":{"name":"Noise Color","min":-1.0,"max":1.0},"ring_level":{"name":"Ring Mod Level","min":0.0,"max":1.0},"ring_mute":{"name":"Ring Mod Mute","min":0.0,"max":1.0},"fm_mode":{"name":"FM Routing","min":0.0,"max":3.0,"names":["Off","2 > 1","3 > 2 > 1","2 > 1 < 3"]},"fm_depth":{"name":"FM Depth","min":-48.0,"max":24.0},"filter1_type":{"name":"Filter 1 Type","min":0.0,"max":35.0,"names":["Off","LP 12 dB","LP 24 dB","LP Legacy Ladder","HP 12 dB","HP 24 dB","BP 12 dB","N 12 dB","FX Comb +","FX Sample & Hold","LP Vintage Ladder","LP OB-Xd 12 dB","LP OB-Xd 24 dB","LP K35","HP K35","LP Diode Ladder","LP Cutoff Warp","HP Cutoff Warp","N Cutoff Warp","BP Cutoff Warp","HP OB-Xd 12 dB","N OB-Xd 12 dB","BP OB-Xd 12 dB","BP 24 dB","N 24 dB","FX Comb -","FX Allpass","FX Cutoff Warp AP","LP Res Warp","HP Res Warp","N Res Warp","BP Res Warp","FX Res Warp AP","MULTI Tri-pole","MULTI Fast SVF","MULTI Xpander"]},"filter1_cutoff":{"name":"Filter 1 Cutoff","min":-60.0,"max":70.0},"filter1_resonance":{"name":"Filter 1 Resonance","min":0.0,"max":1.0},"filter1_envmod":{"name":"Filter 1 Env Amount","min":-96.0,"max":96.0},"filter1_keytrack":{"name":"Filter 1 Key Track","min":-1.0,"max":1.0},"filter2_type":{"name":"Filter 2 Type","min":0.0,"max":35.0,"names":["Off","LP 12 dB","LP 24 dB","LP Legacy Ladder","HP 12 dB","HP 24 dB","BP 12 dB","N 12 dB","FX Comb +","FX Sample & Hold","LP Vintage Ladder","LP OB-Xd 12 dB","LP OB-Xd 24 dB","LP K35","HP K35","LP Diode Ladder","LP Cutoff Warp","HP Cutoff Warp","N Cutoff Warp","BP Cutoff Warp","HP OB-Xd 12 dB","N OB-Xd 12 dB","BP OB-Xd 12 dB","BP 24 dB","N 24 dB","FX Comb -","FX Allpass","FX Cutoff Warp AP","LP Res Warp","HP Res Warp","N Res Warp","BP Res Warp","FX Res Warp AP","MULTI Tri-pole","MULTI Fast SVF","MULTI Xpander"]},"filter2_cutoff":{"name":"Filter 2 Cutoff","min":-60.0,"max":70.0},"filter2_resonance":{"name":"Filter 2 Resonance","min":0.0,"max":1.0},"filter2_envmod":{"name":"Filter 2 Env Amount","min":-96.0,"max":96.0},"filter2_keytrack":{"name":"Filter 2 Key Track","min":-1.0,"max":1.0},"filter_routing":{"name":"Filter Routing","min":0.0,"max":7.0,"names":["Serial 1","Serial 2","Serial 3","Dual 1","Dual 2","Stereo","Ring","Wide"]},"filter_balance":{"name":"Filter Balance","min":-1.0,"max":1.0},"shaper_type":{"name":"Shaper Type","min":0.0,"max":42.0,"names":["Off","Soft","Hard","Asymmetric","Sine","Digital","Soft Harmonic 2","Soft Harmonic 3","Soft Harmonic 4","Soft Harmonic 5","Full Wave","Half Wave Positive","Half Wave Negative","Soft Rectifier","Single Fold","Double Fold","West Coast Fold","Additive 1+2","Additive 1+3","Additive 1+4","Additive 1+5","Additive 12345","Additive Saw 3","Additive Square 3","Fuzz","Fuzz Soft Clip","Heavy Fuzz","Fuzz Center","Fuzz Soft Edge","Sin+x","Sin 2x + x","Sin 3x + x","Sin 7x + x","Sin 10x + x","2 Cycle","7 Cycle","10 Cycle","2 Cycle Bound","7 Cycle Bound","10 Cycle Bound","Medium","OJD","Soft Single Fold"]},"shaper_drive":{"name":"Shaper Drive","min":-24.0,"max":24.0},"amp_attack":{"name":"Amp Attack","min":-8.0,"max":5.0},"amp_decay":{"name":"Amp Decay","min":-8.0,"max":5.0},"amp_sustain":{"name":"Amp Sustain","min":0.0,"max":1.0},"amp_release":{"name":"Amp Release","min":-8.0,"max":5.0},"fenv_attack":{"name":"Filter Env Attack","min":-8.0,"max":5.0},"fenv_decay":{"name":"Filter Env Decay","min":-8.0,"max":5.0},"fenv_sustain":{"name":"Filter Env Sustain","min":0.0,"max":1.0},"fenv_release":{"name":"Filter Env Release","min":-8.0,"max":5.0},"velocity":{"name":"Velocity Sense","min":-48.0,"max":0.0},"octave":{"name":"Octave","min":-3.0,"max":3.0},"glide":{"name":"Glide","min":-8.0,"max":2.0},"play_mode":{"name":"Play Mode","min":0.0,"max":5.0,"names":["Poly","Mono","Mono (Single Trigger)","Mono (Fingered Portamento)","Mono (Single Trigger & Fingered Portamento)","Latch (Monophonic)"]},"drift":{"name":"Drift","min":0.0,"max":1.0},"bend_up":{"name":"Bend Up","min":0.0,"max":24.0},"bend_down":{"name":"Bend Down","min":0.0,"max":24.0},"width":{"name":"Width","min":-1.0,"max":1.0},"lfo1_shape":{"name":"LFO 1 Shape","min":0.0,"max":9.0,"names":["Sine","Triangle","Square","Sawtooth","Noise","Sample & Hold","Envelope","Step Sequencer","MSEG","Formula"]},"lfo1_rate":{"name":"LFO 1 Rate","min":-7.0,"max":9.0},"lfo1_to":{"name":"LFO 1 To","min":0.0,"max":14.0,"names":["As patch","Off","Pitch","Osc 1 Pitch","Osc 2 Pitch","Osc 3 Pitch","Osc 1 Shape","Osc 2 Shape","Osc 3 Shape","Filter 1","Filter 2","Resonance","Volume","Pan","FM"]},"lfo1_amount":{"name":"LFO 1 Amount","min":0.0,"max":1.0},"lfo1_deform":{"name":"LFO 1 Deform","min":-1.0,"max":1.0},"lfo1_trigger":{"name":"LFO 1 Trigger","min":0.0,"max":2.0,"names":["Freerun","Keytrigger","Random"]},"lfo1_fade":{"name":"LFO 1 Fade In","min":-8.0,"max":5.0},"lfo2_shape":{"name":"LFO 2 Shape","min":0.0,"max":9.0,"names":["Sine","Triangle","Square","Sawtooth","Noise","Sample & Hold","Envelope","Step Sequencer","MSEG","Formula"]},"lfo2_rate":{"name":"LFO 2 Rate","min":-7.0,"max":9.0},"lfo2_to":{"name":"LFO 2 To","min":0.0,"max":14.0,"names":["As patch","Off","Pitch","Osc 1 Pitch","Osc 2 Pitch","Osc 3 Pitch","Osc 1 Shape","Osc 2 Shape","Osc 3 Shape","Filter 1","Filter 2","Resonance","Volume","Pan","FM"]},"lfo2_amount":{"name":"LFO 2 Amount","min":0.0,"max":1.0},"lfo2_deform":{"name":"LFO 2 Deform","min":-1.0,"max":1.0},"lfo2_trigger":{"name":"LFO 2 Trigger","min":0.0,"max":2.0,"names":["Freerun","Keytrigger","Random"]},"lfo2_fade":{"name":"LFO 2 Fade In","min":-8.0,"max":5.0},"lfo3_shape":{"name":"LFO 3 Shape","min":0.0,"max":9.0,"names":["Sine","Triangle","Square","Sawtooth","Noise","Sample & Hold","Envelope","Step Sequencer","MSEG","Formula"]},"lfo3_rate":{"name":"LFO 3 Rate","min":-7.0,"max":9.0},"lfo3_to":{"name":"LFO 3 To","min":0.0,"max":14.0,"names":["As patch","Off","Pitch","Osc 1 Pitch","Osc 2 Pitch","Osc 3 Pitch","Osc 1 Shape","Osc 2 Shape","Osc 3 Shape","Filter 1","Filter 2","Resonance","Volume","Pan","FM"]},"lfo3_amount":{"name":"LFO 3 Amount","min":0.0,"max":1.0},"lfo3_deform":{"name":"LFO 3 Deform","min":-1.0,"max":1.0},"lfo3_trigger":{"name":"LFO 3 Trigger","min":0.0,"max":2.0,"names":["Freerun","Keytrigger","Random"]},"lfo3_fade":{"name":"LFO 3 Fade In","min":-8.0,"max":5.0},"fx1_type":{"name":"FX 1 Type","min":0.0,"max":31.0,"names":["Off","Delay","Reverb 1","Phaser","Rotary","Distortion","EQ","Freq Shift","Conditioner","Chorus","Vocoder","Reverb 2","Flanger","Ring Mod","Airwindows","Neuron","Graphic EQ","Resonator","CHOW","Exciter","Ensemble","Combulator","Nimbus","Tape","Treemonster","Waveshaper","Mid-Side Tool","Spring Reverb","Bonsai","Audio In","Floaty Delay","Convolution"]},"fx1_amount":{"name":"FX 1 Amount","min":0.0,"max":1.0},"fx1_knob1":{"name":"FX 1 Knob 1","min":0.0,"max":1.0},"fx1_knob2":{"name":"FX 1 Knob 2","min":0.0,"max":1.0},"fx1_knob3":{"name":"FX 1 Knob 3","min":0.0,"max":1.0},"fx1_knob4":{"name":"FX 1 Knob 4","min":0.0,"max":1.0},"fx2_type":{"name":"FX 2 Type","min":0.0,"max":31.0,"names":["Off","Delay","Reverb 1","Phaser","Rotary","Distortion","EQ","Freq Shift","Conditioner","Chorus","Vocoder","Reverb 2","Flanger","Ring Mod","Airwindows","Neuron","Graphic EQ","Resonator","CHOW","Exciter","Ensemble","Combulator","Nimbus","Tape","Treemonster","Waveshaper","Mid-Side Tool","Spring Reverb","Bonsai","Audio In","Floaty Delay","Convolution"]},"fx2_amount":{"name":"FX 2 Amount","min":0.0,"max":1.0},"fx2_knob1":{"name":"FX 2 Knob 1","min":0.0,"max":1.0},"fx2_knob2":{"name":"FX 2 Knob 2","min":0.0,"max":1.0},"fx2_knob3":{"name":"FX 2 Knob 3","min":0.0,"max":1.0},"fx2_knob4":{"name":"FX 2 Knob 4","min":0.0,"max":1.0},"fx3_type":{"name":"FX 3 Type","min":0.0,"max":31.0,"names":["Off","Delay","Reverb 1","Phaser","Rotary","Distortion","EQ","Freq Shift","Conditioner","Chorus","Vocoder","Reverb 2","Flanger","Ring Mod","Airwindows","Neuron","Graphic EQ","Resonator","CHOW","Exciter","Ensemble","Combulator","Nimbus","Tape","Treemonster","Waveshaper","Mid-Side Tool","Spring Reverb","Bonsai","Audio In","Floaty Delay","Convolution"]},"fx3_amount":{"name":"FX 3 Amount","min":0.0,"max":1.0},"fx3_knob1":{"name":"FX 3 Knob 1","min":0.0,"max":1.0},"fx3_knob2":{"name":"FX 3 Knob 2","min":0.0,"max":1.0},"fx3_knob3":{"name":"FX 3 Knob 3","min":0.0,"max":1.0},"fx3_knob4":{"name":"FX 3 Knob 4","min":0.0,"max":1.0}},"osc":[["Classic","Shape","Width 1","Width 2","Sub Mix","Sync","Unison Detune","Unison Voices"],["Sine","Shape","Feedback","Behavior","Low Cut","High Cut","Unison Detune","Unison Voices"],["Wavetable","Morph","Skew Vertical","Saturate","Formant","Skew Horizontal","Unison Detune","Unison Voices"],["S&H Noise","Correlation","Width","Low Cut","High Cut","Sync","Unison Detune","Unison Voices"],["Audio Input","Audio In Channel","Audio In Gain","","","","Low Cut","High Cut"],["FM3","M1 Amount","M1 Ratio","M2 Amount","M2 Ratio","M3 Amount","M3 Frequency","Feedback"],["FM2","M1 Amount","M1 Ratio","M2 Amount","M2 Ratio","M1/2 Offset","M1/2 Phase","Feedback"],["Window","Morph","Formant","Window","Low Cut","High Cut","Unison Detune","Unison Voices"],["Modern","Sawtooth","Pulse","Triangle","Width","Sync","Unison Detune","Unison Voices"],["String","Exciter","Exciter Level","String 1 Decay","String 2 Decay","String 2 Detune","String Balance","Stiffness"],["Twist","Engine","Harmonics","Timbre","Morph","Aux mix","LPG Response","LPG Decay"],["Alias","Shape","Wrap","Mask","Threshold","Bitcrush","Unison Detune","Unison Voices"]],"fx":[["Off","","","","","","","","","","","",""],["Delay","Left","Right","Feedback","Crossfeed","Low Cut","High Cut","Rate","Depth","Channel","","Mix","Width"],["Reverb 1","Pre-Delay","Room Shape","Size","Decay Time","HF Damping","Low Cut","Peak Freq","Peak Gain","High Cut","Mix","Width",""],["Phaser","Center","Feedback","Sharpness","Rate","Depth","Stereo","Mix","Width","Count","Spread","Waveform","Tone"],["Rotary Speaker","Horn Rate","Doppler","Tremolo","Rotor Rate","Drive","Model","Width","Mix","","","",""],["Distortion","Gain","Frequency","Bandwidth","High Cut","Drive","Feedback","Gain","Frequency","Bandwidth","High Cut","Gain","Model"],["EQ","Gain 1","Frequency 1","Bandwidth 1","Gain 2","Frequency 2","Bandwidth 2","Gain 3","Frequency 3","Bandwidth 3","Gain","Mix",""],["Frequency Shifter","Left","Right","Time","Feedback","Mix","","","","","","",""],["Conditioner","Bass","Treble","Width","Balance","Threshold","Attack Rate","Release Rate","Gain","Side Low Cut","","",""],["Chorus","Time","Rate","Depth","Feedback","Low Cut","High Cut","Mix","Width","","","",""],["Vocoder","Gain","Gate","Env Follow","Q","","Bands","Min Frequency","Max Frequency","Input","Range","Center","Mix"],["Reverb 2","Pre-Delay","Room Size","Decay Time","Diffusion","Buildup","Modulation","LF Damping","HF Damping","Width","Mix","",""],["Flanger","Mode","Waveform","Rate","Depth","Count","Base Pitch","Spacing","Feedback","HF Damping","Width","Mix",""],["Ring Modulator","Shape","Frequency","Unison Detune","Unison Voices","Forward Bias","Linear Region","Low Cut","High Cut","Mix","","",""],["Airwindows","FX","Param 0","Param 1","Param 2","Param 3","Param 4","Param 5","Param 6","Param 7","Param 8","Param 9","Param 10"],["Neuron","Drive","Squash","Stab","Asymmetry","Bias","Frequency","Separation","Waveform","Rate","Depth","Width","Gain"],["Graphic EQ","30 Hz","60 Hz","120 Hz","250 Hz","500 Hz","1 kHz","2 kHz","4 kHz","8 kHz","12 kHz","16 kHz","Gain"],["Resonator","Frequency 1","Resonance 1","Gain 1","Frequency 2","Resonance 2","Gain 2","Frequency 3","Resonance 3","Gain 3","Mode","Gain","Mix"],["CHOW","Threshold","Ratio","Flip","Mix","","","","","","","",""],["Exciter","Drive","Tone","Attack","Release","Mix","","","","","","",""],["Ensemble","Anti-Alias Filter","Frequency 1","Depth 1","Frequency 2","Depth 2","Type","Clock Rate","Saturation","Feedback","Width","Mix","Reconstruction Filter"],["Combulator","Extra Noise","Center","Offset 2","Offset 3","Feedback","Tone","Comb 1","Comb 2","Comb 3","Pan 2","Pan 3","Mix"],["Nimbus","Mode","Quality","Position","Size","Pitch","Density","Texture","Spread","Freeze","Feedback","Reverb","Mix"],["Tape","Drive","Saturation","Bias","Tone","Speed","Gap","Spacing","Thickness","Depth","Amount","Variance","Mix"],["Treemonster","Threshold","Speed","High Cut","Low Cut","Pitch","Ring Modulation","Width","Mix","","","",""],["Waveshaper","Low Cut","High Cut","Shape","Bias","Drive","Low Cut","High Cut","Gain","Mix","","",""],["Mid-Side Tool","Matrix","Low Cut","Gain","Frequency","High Cut","Low Cut","Gain","Frequency","High Cut","Mid Gain","Side Gain","Balance"],["Spring Reverb","Size","Decay","Reflections","HF Damping","Spin","Chaos","Knock","Mix","","","",""],["Bonsai","Gain","Amount","Distort","Bias Filter","Type","Amount","Sensitivity","Gain","Dull","Gain","Mix",""],["Audio Input","Channel","Pan","Level","Channel","Pan","Level","Channel","Pan","Level","Width","Mix",""],["Floaty Delay","Time","Playrate","Feedback","Cutoff","Resonance","Rate","Width","Pitch Depth","Filter Depth","Low Cut","Mix",""],["Convolution","Pre-Delay","Size","Start","Reverse From","Tilt Center","Tilt Slope","Low Cut","High Cut","Mix","","",""]],"knobs":[[-1,-1,-1,-1,-1],[0,1,2,5,10],[1,2,3,4,9],[3,4,1,0,6],[0,1,2,4,7],[4,5,11,10,-1],[0,3,6,9,10],[0,1,2,3,4],[0,1,2,4,-1],[0,1,2,3,6],[0,1,2,3,11],[1,2,5,7,9],[0,2,3,7,10],[0,1,2,4,8],[0,1,2,3,-1],[0,1,2,5,-1],[1,3,6,8,-1],[0,3,6,10,11],[0,1,2,-1,3],[0,1,2,3,4],[1,2,3,4,10],[1,2,3,4,11],[2,3,4,10,11],[0,1,3,8,11],[0,1,4,5,7],[2,3,4,7,8],[9,10,11,0,-1],[0,1,3,4,7],[0,1,2,9,10],[0,2,9,-1,10],[0,1,2,7,10],[1,2,4,7,8]]};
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
            if (top < b.scrollTop || top + 28 > b.scrollTop + b.clientHeight) b.scrollTop = top - 84;
        });
    };
    var rates = ['1/1', '1/2', '1/4', '1/8', '1/8T', '1/16', '1/16T', '1/32'], REST = -25, TIE = 25;
    var limits = { max_notes: [0, 16], max_unison: [0, 16], seq_rate: [0, 7], seq_bpm: [20, 300], seq_length: [1, 64], seq_swing: [50, 75], seq_gate: [5, 100], seq_direction: [0, 3], motion_rate: [0, 8], motion_length: [0, 64] };
    var labels = {
        max_notes: function (v) { return v || 'Patch'; },
        max_unison: function (v) { return v || 'Patch'; },
        seq_rate: function (v) { return rates[v]; },
        seq_length: String,
        seq_swing: function (v) { return v + '%'; },
        seq_gate: function (v) { return v + '%'; },
        seq_direction: function (v) { return ['Forward', 'Backward', 'P.-pong', 'Random'][v]; },
        motion_rate: function (v) { return v ? rates[v - 1] || 'Other' : 'Seq'; },
        motion_length: function (v) { return v || 'Seq'; }
    };
    /* A sound control's value in words. The engine keeps times and rates as powers of two. */
    var percent = function (v) { return Math.round(v * 100) + '%'; };
    var time = function (v) { v = Math.pow(2, v); return v < 1 ? Math.round(v * 1000) + ' ms' : v.toFixed(1) + ' s'; };
    var inWords = function (s, v) {
        var p = sound.ports[s], part = s.replace(/^[a-z]*\d?_/, '');
        if (s === 'play_mode') return ['Poly', 'Mono', 'Mono ST', 'Mono FP', 'Mono ST+FP', 'Latch'][Math.round(v)];
        if (p.names) return p.names[Math.round(v)];
        if (/^bend/.test(s)) return Math.round(v);
        if (/octave$/.test(s)) return (v > 0 ? '+' : '') + Math.round(v);
        if (/^p\d$/.test(part) && d.values[s.slice(0, 4) + '_type'] !== undefined && labelOf(s) === 'Uni voices') return Math.round(1 + 15 * (v - .005) / .99);
        if (part === 'pitch' || part === 'envmod') return (v > 0 ? '+' : '') + v.toFixed(part === 'pitch' ? 2 : 0) + ' st';
        if (part === 'cutoff') { v = 440 * Math.pow(2, v / 12); return v < 1000 ? Math.round(v) + ' Hz' : (v / 1000).toFixed(1) + ' kHz'; }
        if (part === 'rate') { v = Math.pow(2, v); return (v < 10 ? v.toFixed(2) : Math.round(v)) + ' Hz'; }
        if (s === 'glide' || part === 'fade') return v <= p.min ? 'Off' : time(v);
        if (/^(attack|decay|release)$/.test(part)) return v <= p.min ? '0 ms' : time(v);
        if (p.max > 1 || p.min < -1) return v.toFixed(1) + ' dB';
        return percent(v);
    };
    /* What a knob does depends on the type of its oscillator or effect. */
    var short = { 'Unison Detune': 'Uni detune', 'Unison Voices': 'Uni voices', 'Skew Horizontal': 'Skew H', 'Skew Vertical': 'Skew V', 'String 1 Decay': 'Decay 1', 'String 2 Decay': 'Decay 2', 'String 2 Detune': 'Detune 2', 'String Balance': 'Balance', 'Resonance 1': 'Reso 1', 'Unison Modes': 'Uni modes' };
    var labelOf = function (s) {
        var m = /^(osc|fx)(\d)_(?:p|knob)(\d)$/.exec(s), type = d.values[m[1] + m[2] + '_type'] || 0;
        var names = sound[m[1]][type], at = m[1] === 'osc' ? m[3] - 1 : sound.knobs[type][m[3] - 1];
        var name = at < 0 ? '' : names[at + 1];
        return short[name] || name;
    };
    var drawSound = function (s) {
        var cells = d.cells[s] || (d.cells[s] = one('[sx-say=' + s + ']')), v = d.values[s];
        cells.text(inWords(s, v));
        if (/^(osc|fx)\d_type$/.test(s)) Object.keys(sound.ports).forEach(function (k) {
            if (k.slice(0, s.length - 4) !== s.slice(0, -4) || !/_(p|knob)\d$/.test(k)) return;
            var name = labelOf(k);
            one('[sx-name=' + k + ']').text(name || '-').parent().toggleClass('none', !name);
            if (d.values[k] !== undefined) drawSound(k);
        });
        if (/^fx\d_amount$/.test(s) || /^fx\d_type$/.test(s)) {
            var fx = s.slice(0, 4);
            one('[sx-say=' + fx + 'amount]').parent().toggleClass('none', !d.values[fx + 'type']);
        }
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
        if (sound.ports[symbol]) return drawSound(symbol);
        if (step && step[1] === 'motion_step') drawStep(step[2] - 1);
        else if (step) drawNote(step[1], step[2] - 1);
        if (labels[symbol]) one('[sx-show="' + symbol + '"]').text(labels[symbol](d.values[symbol]));
        if (symbol === 'seq_bpm' || symbol === 'tempo') {
            if (symbol === 'tempo') d.values.tempo = Math.round(value * 10) / 10;
            one('[sx-bpm]').text(d.values.seq_bpm || 'Board ' + (d.values.tempo || 120));
        }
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
    for (var port in sound.ports) if (!sound.ports[port].names) limits[port] = [sound.ports[port].min, sound.ports[port].max];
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
            sound.ports[s].names.forEach(function (n, i) {
                /* "As patch" only tells that the patch does more than this control can show. */
                if (i || !/_to$/.test(s)) box.append(jQuery('<div>').attr('sx-choice', i).toggleClass('sel', i === Math.round(d.values[s])).text(n));
            });
            box.addClass('open').data('for', s).scrollTop(0);
        });
        icon.on('mousedown touchstart', '.sx-menu', function (e) { e.stopPropagation(); });
        icon.on('click', '[sx-choice]', function () { var box = jQuery(this).parent().removeClass('open'); set(box.data('for'), +jQuery(this).attr('sx-choice')); });
        press('[sx-tab]', function (el) { one('.sx-menu').removeClass('open'); openTab(el.attr('sx-tab')); });
        press('[sx-toggle]', function (el) { var s = el.attr('sx-toggle'); set(s, d.values[s] > 0 ? 0 : 1); });
        press('[sx-lane]', function (el) { set('motion', +el.attr('sx-lane')); });
        press('[sx-bpm]', function () { set('seq_bpm', d.values.seq_bpm ? 0 : Math.max(20, Math.round(d.values.tempo || 120))); });
        press('.sx-clear', function (el) {
            var s = d.voice === 2 ? 'seq_clear2' : 'seq_clear';
            funcs.set_port_value(s, 1);
            el.addClass('hit');
            setTimeout(function () { funcs.set_port_value(s, 0); el.removeClass('hit'); }, 150);
            for (var i = 1; i <= 64; i++) show(voice() + i, REST);
        });
        press('[sx-voice]', function (el) { openVoice(+el.attr('sx-voice')); });
        /* Which step of a box the pointer is on, from 0, and how high, from -1 to 1. */
        var where = function (box, e) {
            var o = e.originalEvent, p = o.touches && o.touches[0] || o, r = box[0].getBoundingClientRect();
            return { step: Math.floor((p.clientX - r.left) / r.width * 64), up: Math.max(-1, Math.min(1, 1 - 2 * (p.clientY - r.top) / r.height)) };
        };
        var drag = function (draw) {
            draw(pressed);
            jQuery(document).on('mousemove.sx touchmove.sx', draw).one('mouseup.sx touchend.sx touchcancel.sx', function () { jQuery(document).off('.sx'); });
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
            });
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
            });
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

    jQuery(document).off('.sxmenu').on('mousedown.sxmenu touchstart.sxmenu', function () { jQuery('.surge-xt .sx-menu').removeClass('open'); });
    build(icon);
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
