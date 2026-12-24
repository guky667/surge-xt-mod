function (event, funcs) {
    /* Factory patches by category. */
    var bank = [["Templates","Init Saw"],["Basses","Attacky|Bass 1|Bass 2|Bass 3|Bass 4|Bass 5|Behemoth|Crush Bass|Deep End|Digibass|Dist Bass 1|Dist Bass 2|Distorted Bass|Distorted FM|Distorted MW|Doomsday|E-Bass|Eighties Drone|Evilous|FM Bass 1|FM Bass 2|FM Bass 3|FM Bass 4|FM Bass 5|FM Bass 6|FM Combo|FM Slap|Fingered|Helmeto|Lord Sawtooth|Mellow|Metal Square|Mmm... Pointy!|Piano Bass|Plain|Ring Mayhem|Rubber Bass|Rumble|Saw Lo-Fi|Schnell|Slow|Smoothie|Square Bass|Squared|Stable|Static 1|Static 2|Stone|Sub 1|Sub 2|Sub 3|Sub 4|Sub Square|Tacky 1|Tacky 2|Theme|WT Bass|Wide Bassline|Width"],["Brass","Brassy|Buggy Brass|Crisp Noise Brass|JX-10 Double Brass|OB-8 Jump|Plastic Brass|Reso Brassy|Synth Brass 1|Synth Brass 2|Synth Brass 3|Toto Brass"],["Chords","Inharmonic Stab|Maj-Min Saw|Maj-Min Stab|Major 7 MkI|Major 7 MkII|Minor 7|Minor Chord Retro Stab|Tek Stab"],["FX","Aggero|Alarm|Aliens|Bork|Busy|Chaotry|Crackling|DTMF|Damage Dealer|Die-ie-ie|Dishonest|Evil Sucker Seq|Fireworks|Fry's Holophoner|Geiger|Harm|Health Care|Metal Pluck|Radio Noise|Rather Low|Space Adventure 1|Space Adventure 2|Space Cadet|Spooky Fish|Unsettler|Vinyl|XG Stardust"],["Keys","Artificial 1|Artificial 2|Church|Circus 1|Circus 2|DX EP|Digi Harpsi|Dirt|EP 1|EP 2|Experiment|House Organ|Organ 1|Organ 2|Organ 3|Soft Suitcase"],["Leads","Acidofil|Agroculture|Asymptote|Bad Childhood|Banjo Remains|Banter|Bee|Bitten|Boll|Broken One|Butter|Caveman|Cell|Chatter|Classic Lead 1|Classic Lead 2|Classical|Clean Shit|Condom|Cottage|Cray|Crisp PWM|DNA Sequencer|Digi It|Digi Portalead|Distortionworks|Dome|Duck and Cover|Eight|Etwas|FM Is Growing On Me|FM Rock|Fairy|Flawed Science|Fluff|Formant Pulse|Fuji|Fundament|Fyllo Dual|Gallium Arsenic|Generic|Gliss Lead|Harsh|Harsher|Hippo|Hof|In The Distance|Kilkenny|Koala 1|Koala 2|Kurasu|Labcoat|Later|Legoland|Lera|Light|Log Log|Long Stocking|Markov|Moogy Saw|Mosquito|Motion|Mundane|Nastyfication|Not Nearly As Harsh|Octave Dodger|Oldest Trick In The Book MW|Organ Donor|Owl|Panda|Pet|Phase Pass|Photon|Play Nice|Probability|Qealchee|Quick Basic|Quirp|Quiz|Radon|Resofest 1|Resofest 2|Resofest 3|Resofest 4|Riemann|Rough|Rundfunk Funk|Saw Octaves|Scooped|Scream Lead|Screamer|Screamy Verby|Semi-clip|Serial|Shanai|Sharpish|Sheep Clothing MW|Simple ATC|Simpler Times|Sine Lead|Sine-Saw Acidish|Smoothness World Cup|Smoothy Hollow|Somewhere MW|Square|Squelch|Squiggly|Stepmother|Sweepy|Sync Harmonics|Sync Lead|Synth Guitar 1|Synth Guitar 2|Talky 1 MW|Talky 2 MW|Tank Top|Tight Bassline|Tok|Tolk|Triple|Turbo|Turbo Solo|Untamed|Up Down|Very Chorus|Violini Solo|Vocal Lead|WG 01|Wombat|Zero Zero One|µcomputer"],["MPE","Baritonosaurus Saxus|Bloom|Coteaux du Giennois|Lead With A Bell Attack|Moving Day In The Caves|Pad Plink 'n' Move|Sticky|The Elephant Told You|The Shoebox"],["Pads","Alias Pornography|Assymetry|Bell Pad|Bells and Sweep|Bright|Burden|Canadians|Choir Pad Thing|Chowning|Communication|Computers In Space|Death To Gator|Distant|Distorted Choir 1|Distorted Choir 2|Endgame|FM Pad|Flux Capacitor|Formants MW|Ghost Pad|Gliss Movement|Growth|Harmonic Sweep|Harsh Saw|Hmm...|Legacy|Louder|MKS-70 Warm Pad|MW Pulsating|Moody Statement|Newton Was Evil|Ooh|Pad 1|Pad 2 MW|Pad 3|Pad 4|Pad 5|Pad 6|Pad 7|Pad 8|Primes|Retro Choir|Ringing|Robochoir 1|Robochoir 2|Safety|Sawteeth|Semiconductor|Semihaunt|Smooth Dist|Sparkly|Sprinkly|Still|Stretch|Subtle Comb Strings|Sunday|Super|Synth Choir MW O-Ah|Verb Pad|Well|Winter Warmer|Worried|Xbox 1|Xbox 2|Yeti Funeral"],["Percussion","Drum One|Kick 909ish|Kick Tech 1|Kick Tech 2|Snare Tight|Synth Tom 1|Synth Tom 2|Synth Tom 3|Verber"],["Plucks","80s Gliss|ACME|Agropop|Ambient E-Guitar|Artificial|Asymmetry|Battered Beauty|Bell 1|Bell 2|Belle|Bite|Blekinge|Brut de Bollebygd|CLRKSWRD|Clean|Comb Pluck|Convex|Cuto|Delay Dancer|Delay Pops 1|Delay Pops 2|Delay Pops 3|Delay Pops 4|Delay Pops 5|Diamonds|E-Guitar|East|Enhanced Forest|FM Pluck|FM Poops|Falling Down|Fantasy Bell|Fluortant|Fog|Forever|Freedom Fries|Friendly|Frog|Gliss Pluck|Gliss Pluck Distorted|Good Childhood|Guitar|Half FM|Happy|Harmonics 1|Harmonics 2|Hasselhoff|Hybrid 1|Hybrid 2|Icebreaker|Late Fall|Light 1|Light 2|Lighter|Lil' Exploders|Lo-Fi Pluck|MW Morph|Magic Music Box|Magical Guitar|Man Machine|Messy|Metallic|Mol|Mollusk|Mr. Sparkle|Mystic|Nice Pluck 1|Nice Pluck 2|Nice Pluck 3|Nice Pluck 4|Nice Pluck 5|Nolla|Norrland|Piano Remains 1|Piano Remains 2|Pie|Pinkerton Tinfurter|Pol Pot|Pulsar|Pulsii|Pure Square|Retrofit|Reverend B|Rutherford Menskin MW|Saw Pluck|Scrape Pluck|Sharpness|Simple PW|Simple Waveguide|Sinus Verby Pops|Snap|Soft Space Oboe Pops|Soft Sync Saw|Soift|Spell|Square Blinks|Square Pop|Sync Echo|Sync Pluck|Sync Square Pluck|That Comb Magic|The 1980s|Thingamajob|Tinker|Trancy|Ultra Violet|VHS Soundtrack|Wire|Wire MW|Woody|You Fairy"],["Polysynths","1804|Ahh Polly|Analyse|Anthemish 1|Anthemish 2|Anthemish 3|Bolibompa|Boss|Call|Concave|Dirty Hole|Disturbing Resonance|Embarrass|Eyan|FM Poly|Failure|Fast Poly|Fat Curtis|Filter Mod|Filter Sweep|Fonk|Formant Sweep|Fun With Feedback|Gentle|Havoc|Hombre|Hugeness|Instant Coffee PWM|Japanese Space-ulation Wheel|Japanese Unison|Jim|Juno-60 Strings|Jupiter-8|Keep 'em Coming|Korg Triton|Larger|Licht|MG|MacLaurin|Mega Mega|Megasynth 1|Megasynth 2|Megasynth 3|Megasynth 4|Melon|Messy|Metal Chonk|Noise Tone|Notched Saws|Oberheim Dreams|Oiro|Ol' Sampler|Old Square|Oldie|PPG Choir|PPG Dreams|PWM Avenger|Past Tense|Phasey|Play Louder|Ploppy|Poly Ahhs|Poly Lala|Polymoog|Prophet VS|Quantization Choice|Quasi|Quote|Ralph|Reset|Retrofit|Retrograde|Rez|Ring Sweep|Ringo|Ruler|Rusty|Separate Ways|Serious Distortion|Shenanigans|Simplistic|Sine Saw|Sine Saw 7|Sizzling Sweep|Skatteverket|Slow Poly MW|Smooth Stabs|Space FM|Spacematron|Spik|Step Portamento|Super Jupiter|Taikonaut|Tarnce|Thynchronization|Uni 1|Uni 2|Uni Saw FB|Vel 2 Cutoff|Violini Poly|Waver|Xpander 1|Xpander 2|Zizzly Saw"],["Sequences","Acid Seq 1|Acid Seq 2|Acid Seq 3|Barrelish|Bell Seq|Bit Seq|Burial Ground|Calm|Comb Seq|Damn Aliens|Distorted Glassy Seq|Evilish|FB Seq|FM Motion Sweep|FM Seq|Fifth Seq|Filter Buildup|Fold Sseq|Game On 1|Game On 2|Game On 3|Gate Chord|Hovercar Championship|I Want To Get Well|Madness|Multi Seq|Noise Bass|Noise Seq|Octave Arp|One Key Wonder|Phase 1|Phase 2|Retrig Me|Ripping Sequence|S&H Classic|Seq 1234|Sine Sequencer 1|Step Phaser|Sync Accident|Sync Arp|Table Seq|Tyskland|Wabbit MW|Wavesequence 01|When Good Combs Go Bad"],["Splits","Bass+Drums|Future Split|Game On 4 MW Split|Sine Sequencer 2|Split Personality"],["Templates","Audio In Left Osc 1 + Right Osc 2|Audio In Left Scene A + Right Scene B|Audio In Mono Osc 1|Audio In Stereo Osc 1|Init Arpeggiator|Init Duophonic|Init Env Per Osc|Init Experimental|Init FM2|Init Karplus-Strong|Init Modern|Init Paraphonic|Init Sine|Init Square|Init Wavetable"],["Tutorials","Formula Modulator/01 A Simple Formula|Formula Modulator/02 Interacting With LFO Parameters|Formula Modulator/03 The Init Function And State|Formula Modulator/04 Vector Valued Formulae|Formula Modulator/05 The Envelope And Its Parameters|Formula Modulator/06 Macros And Voice Parameters|Formula Modulator/07 The Prelude|Formula Modulator/08 Quis Modulatiet Ipsos Modulates|Formula Modulator/09 Example - Crossfading Oscillators|Formula Modulator/10 Example - Both Time And Space|Formula Modulator/11 Example - Reich - Piano Phase|Formula Modulator/12 A Slew Limiter|Formula Modulator/13 Duophony|Formula Modulator/14 Portamento Using The Shared Table"],["Vocoder","Noise|Pop|Solo"],["Winds","Clarinet|Cyber Flute|Dreamy Flute|Fake Ethno|Flute 1|Flute 2|Low|Tragic Winds"]];
    /* The sound controls on the face: their ranges and choices, and what the engine calls
       the parameters of each oscillator and effect type. */
    var sound = {"ports":{"volume_FX1":{"min":0.0,"max":1.0,"unit":"percent"},"volume_FX2":{"min":0.0,"max":1.0,"unit":"percent"},"volume_FX3":{"min":0.0,"max":1.0,"unit":"percent"},"volume_FX4":{"min":0.0,"max":1.0,"unit":"percent"},"scene_active":{"min":0.0,"max":1.0,"names":0,"name":"Active Scene"},"scenemode":{"min":0.0,"max":3.0,"names":1,"name":"Scene Mode"},"splitkey":{"min":0.0,"max":127.0,"unit":"note"},"polylimit":{"min":2.0,"max":64.0,"unit":"whole"},"fx_bypass":{"min":0.0,"max":3.0,"names":2,"name":"FX Chain Bypass"},"fx1_type":{"min":0.0,"max":31.0,"names":3,"name":"FX A1 FX Type","type":1},"fx1_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":0},"fx1_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":1},"fx1_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":2},"fx1_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":3},"fx1_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":4},"fx1_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":5},"fx1_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":6},"fx1_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":7},"fx1_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":8},"fx1_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":9},"fx1_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":10},"fx1_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx1_type","fx":1,"at":11},"fx2_type":{"min":0.0,"max":31.0,"names":3,"name":"FX A2 FX Type","type":1},"fx2_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":0},"fx2_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":1},"fx2_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":2},"fx2_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":3},"fx2_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":4},"fx2_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":5},"fx2_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":6},"fx2_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":7},"fx2_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":8},"fx2_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":9},"fx2_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":10},"fx2_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx2_type","fx":1,"at":11},"fx3_type":{"min":0.0,"max":31.0,"names":3,"name":"FX B1 FX Type","type":1},"fx3_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":0},"fx3_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":1},"fx3_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":2},"fx3_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":3},"fx3_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":4},"fx3_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":5},"fx3_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":6},"fx3_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":7},"fx3_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":8},"fx3_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":9},"fx3_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":10},"fx3_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx3_type","fx":1,"at":11},"fx4_type":{"min":0.0,"max":31.0,"names":3,"name":"FX B2 FX Type","type":1},"fx4_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":0},"fx4_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":1},"fx4_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":2},"fx4_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":3},"fx4_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":4},"fx4_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":5},"fx4_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":6},"fx4_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":7},"fx4_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":8},"fx4_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":9},"fx4_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":10},"fx4_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx4_type","fx":1,"at":11},"fx5_type":{"min":0.0,"max":31.0,"names":3,"name":"FX S1 FX Type","type":1},"fx5_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":0},"fx5_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":1},"fx5_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":2},"fx5_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":3},"fx5_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":4},"fx5_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":5},"fx5_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":6},"fx5_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":7},"fx5_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":8},"fx5_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":9},"fx5_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":10},"fx5_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx5_type","fx":1,"at":11},"fx6_type":{"min":0.0,"max":31.0,"names":3,"name":"FX S2 FX Type","type":1},"fx6_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":0},"fx6_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":1},"fx6_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":2},"fx6_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":3},"fx6_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":4},"fx6_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":5},"fx6_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":6},"fx6_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":7},"fx6_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":8},"fx6_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":9},"fx6_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":10},"fx6_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx6_type","fx":1,"at":11},"fx7_type":{"min":0.0,"max":31.0,"names":3,"name":"FX G1 FX Type","type":1},"fx7_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":0},"fx7_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":1},"fx7_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":2},"fx7_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":3},"fx7_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":4},"fx7_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":5},"fx7_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":6},"fx7_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":7},"fx7_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":8},"fx7_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":9},"fx7_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":10},"fx7_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx7_type","fx":1,"at":11},"fx8_type":{"min":0.0,"max":31.0,"names":3,"name":"FX G2 FX Type","type":1},"fx8_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":0},"fx8_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":1},"fx8_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":2},"fx8_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":3},"fx8_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":4},"fx8_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":5},"fx8_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":6},"fx8_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":7},"fx8_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":8},"fx8_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":9},"fx8_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":10},"fx8_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx8_type","fx":1,"at":11},"fx9_type":{"min":0.0,"max":31.0,"names":3,"name":"FX A3 FX Type","type":1},"fx9_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":0},"fx9_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":1},"fx9_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":2},"fx9_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":3},"fx9_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":4},"fx9_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":5},"fx9_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":6},"fx9_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":7},"fx9_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":8},"fx9_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":9},"fx9_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":10},"fx9_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx9_type","fx":1,"at":11},"fx10_type":{"min":0.0,"max":31.0,"names":3,"name":"FX A4 FX Type","type":1},"fx10_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":0},"fx10_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":1},"fx10_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":2},"fx10_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":3},"fx10_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":4},"fx10_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":5},"fx10_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":6},"fx10_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":7},"fx10_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":8},"fx10_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":9},"fx10_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":10},"fx10_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx10_type","fx":1,"at":11},"fx11_type":{"min":0.0,"max":31.0,"names":3,"name":"FX B3 FX Type","type":1},"fx11_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":0},"fx11_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":1},"fx11_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":2},"fx11_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":3},"fx11_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":4},"fx11_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":5},"fx11_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":6},"fx11_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":7},"fx11_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":8},"fx11_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":9},"fx11_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":10},"fx11_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx11_type","fx":1,"at":11},"fx12_type":{"min":0.0,"max":31.0,"names":3,"name":"FX B4 FX Type","type":1},"fx12_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":0},"fx12_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":1},"fx12_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":2},"fx12_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":3},"fx12_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":4},"fx12_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":5},"fx12_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":6},"fx12_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":7},"fx12_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":8},"fx12_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":9},"fx12_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":10},"fx12_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx12_type","fx":1,"at":11},"fx13_type":{"min":0.0,"max":31.0,"names":3,"name":"FX S3 FX Type","type":1},"fx13_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":0},"fx13_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":1},"fx13_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":2},"fx13_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":3},"fx13_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":4},"fx13_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":5},"fx13_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":6},"fx13_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":7},"fx13_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":8},"fx13_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":9},"fx13_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":10},"fx13_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx13_type","fx":1,"at":11},"fx14_type":{"min":0.0,"max":31.0,"names":3,"name":"FX S4 FX Type","type":1},"fx14_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":0},"fx14_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":1},"fx14_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":2},"fx14_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":3},"fx14_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":4},"fx14_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":5},"fx14_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":6},"fx14_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":7},"fx14_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":8},"fx14_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":9},"fx14_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":10},"fx14_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx14_type","fx":1,"at":11},"fx15_type":{"min":0.0,"max":31.0,"names":3,"name":"FX G3 FX Type","type":1},"fx15_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":0},"fx15_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":1},"fx15_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":2},"fx15_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":3},"fx15_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":4},"fx15_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":5},"fx15_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":6},"fx15_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":7},"fx15_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":8},"fx15_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":9},"fx15_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":10},"fx15_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx15_type","fx":1,"at":11},"fx16_type":{"min":0.0,"max":31.0,"names":3,"name":"FX G4 FX Type","type":1},"fx16_p0":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":0},"fx16_p1":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":1},"fx16_p2":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":2},"fx16_p3":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":3},"fx16_p4":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":4},"fx16_p5":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":5},"fx16_p6":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":6},"fx16_p7":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":7},"fx16_p8":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":8},"fx16_p9":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":9},"fx16_p10":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":10},"fx16_p11":{"min":0.0,"max":1.0,"unit":"percent","of":"fx16_type","fx":1,"at":11},"a_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"a_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"a_portamento":{"min":-8.0,"max":2.0,"unit":"off"},"a_osc1_type":{"min":0.0,"max":11.0,"names":4,"name":"A Osc 1 Type","type":1},"a_osc1_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"a_osc1_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"a_osc1_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":0},"a_osc1_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":1},"a_osc1_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":2},"a_osc1_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":3},"a_osc1_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":4},"a_osc1_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":5},"a_osc1_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc1_type","at":6},"a_osc2_type":{"min":0.0,"max":11.0,"names":4,"name":"A Osc 2 Type","type":1},"a_osc2_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"a_osc2_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"a_osc2_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":0},"a_osc2_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":1},"a_osc2_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":2},"a_osc2_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":3},"a_osc2_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":4},"a_osc2_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":5},"a_osc2_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc2_type","at":6},"a_osc3_type":{"min":0.0,"max":11.0,"names":4,"name":"A Osc 3 Type","type":1},"a_osc3_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"a_osc3_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"a_osc3_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":0},"a_osc3_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":1},"a_osc3_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":2},"a_osc3_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":3},"a_osc3_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":4},"a_osc3_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":5},"a_osc3_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"a_osc3_type","at":6},"a_polymode":{"min":0.0,"max":5.0,"names":5,"said":6,"name":"A Play Mode"},"a_fm_switch":{"min":0.0,"max":3.0,"names":7,"name":"A FM Routing"},"a_fm_depth":{"min":-48.0,"max":24.0,"unit":"decibels"},"a_drift":{"min":0.0,"max":1.0,"unit":"percent"},"a_noisecol":{"min":-1.0,"max":1.0,"unit":"percent"},"a_ktrkroot":{"min":0.0,"max":127.0,"unit":"note"},"a_volume":{"min":0.0,"max":1.0,"unit":"percent"},"a_pan":{"min":-1.0,"max":1.0,"unit":"percent"},"a_pan2":{"min":-1.0,"max":1.0,"unit":"percent"},"a_send_fx_1":{"min":0.0,"max":1.587401,"unit":"percent"},"a_send_fx_2":{"min":0.0,"max":1.587401,"unit":"percent"},"a_send_fx_3":{"min":0.0,"max":1.587401,"unit":"percent"},"a_send_fx_4":{"min":0.0,"max":1.587401,"unit":"percent"},"a_level_o1":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_o1":{"min":0.0,"max":2.0,"names":8,"name":"A Osc 1 Route"},"a_level_o2":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_o2":{"min":0.0,"max":2.0,"names":8,"name":"A Osc 2 Route"},"a_level_o3":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_o3":{"min":0.0,"max":2.0,"names":8,"name":"A Osc 3 Route"},"a_level_ring12":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_ring12":{"min":0.0,"max":2.0,"names":8,"name":"A Ring Modulation 1x2 Route"},"a_level_ring23":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_ring23":{"min":0.0,"max":2.0,"names":8,"name":"A Ring Modulation 2x3 Route"},"a_level_noise":{"min":0.0,"max":1.0,"unit":"percent"},"a_route_noise":{"min":0.0,"max":2.0,"names":8,"name":"A Noise Route"},"a_level_pfg":{"min":-48.0,"max":48.0,"unit":"decibels"},"a_pbrange_up":{"min":0.0,"max":24.0,"unit":"whole"},"a_pbrange_dn":{"min":0.0,"max":24.0,"unit":"whole"},"a_vca_level":{"min":-48.0,"max":48.0,"unit":"decibels"},"a_vca_velsense":{"min":-48.0,"max":0.0,"unit":"decibels"},"a_feedback":{"min":-1.0,"max":1.0,"unit":"percent"},"a_fb_config":{"min":0.0,"max":7.0,"names":9,"name":"A Filter Configuration"},"a_f_balance":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lowcut":{"min":-72.0,"max":15.0,"unit":"hertz"},"a_ws_type":{"min":0.0,"max":42.0,"names":10,"name":"A Waveshaper Type"},"a_ws_drive":{"min":-24.0,"max":24.0,"unit":"decibels"},"a_filter1_type":{"min":0.0,"max":35.0,"names":11,"name":"A Filter 1 Type"},"a_filter1_subtype":{"min":0.0,"max":15.0,"unit":"whole"},"a_filter1_cutoff":{"min":-60.0,"max":70.0,"unit":"hertz"},"a_filter1_resonance":{"min":0.0,"max":1.0,"unit":"percent"},"a_filter1_envmod":{"min":-96.0,"max":96.0,"unit":"semitones"},"a_filter1_keytrack":{"min":-1.0,"max":1.0,"unit":"percent"},"a_filter2_type":{"min":0.0,"max":35.0,"names":11,"name":"A Filter 2 Type"},"a_filter2_subtype":{"min":0.0,"max":15.0,"unit":"whole"},"a_filter2_cutoff":{"min":-60.0,"max":70.0,"unit":"hertz"},"a_filter2_resonance":{"min":0.0,"max":1.0,"unit":"percent"},"a_filter2_envmod":{"min":-96.0,"max":96.0,"unit":"semitones"},"a_filter2_keytrack":{"min":-1.0,"max":1.0,"unit":"percent"},"a_env1_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_env1_attack_shape":{"min":0.0,"max":2.0,"names":12,"name":"A Amp EG Attack Shape"},"a_env1_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_env1_decay_shape":{"min":0.0,"max":2.0,"names":13,"name":"A Amp EG Decay Shape"},"a_env1_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_env1_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_env1_release_shape":{"min":0.0,"max":2.0,"names":13,"name":"A Amp EG Release Shape"},"a_env1_mode":{"min":0.0,"max":1.0,"names":14,"name":"A Amp EG Envelope Mode"},"a_env2_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_env2_attack_shape":{"min":0.0,"max":2.0,"names":12,"name":"A Filter EG Attack Shape"},"a_env2_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_env2_decay_shape":{"min":0.0,"max":2.0,"names":13,"name":"A Filter EG Decay Shape"},"a_env2_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_env2_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_env2_release_shape":{"min":0.0,"max":2.0,"names":13,"name":"A Filter EG Release Shape"},"a_env2_mode":{"min":0.0,"max":1.0,"names":14,"name":"A Filter EG Envelope Mode"},"a_lfo0_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 1 Type"},"a_lfo0_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo0_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo0_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo0_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo0_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 1 Trigger Mode"},"a_lfo0_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo0_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo0_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo0_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo0_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo0_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo1_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 2 Type"},"a_lfo1_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo1_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo1_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo1_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo1_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 2 Trigger Mode"},"a_lfo1_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo1_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo1_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo1_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo1_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo1_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo2_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 3 Type"},"a_lfo2_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo2_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo2_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo2_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo2_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 3 Trigger Mode"},"a_lfo2_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo2_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo2_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo2_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo2_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo2_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo3_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 4 Type"},"a_lfo3_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo3_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo3_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo3_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo3_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 4 Trigger Mode"},"a_lfo3_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo3_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo3_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo3_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo3_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo3_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo4_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 5 Type"},"a_lfo4_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo4_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo4_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo4_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo4_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 5 Trigger Mode"},"a_lfo4_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo4_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo4_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo4_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo4_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo4_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo5_shape":{"min":0.0,"max":9.0,"names":15,"name":"A LFO 6 Type"},"a_lfo5_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo5_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo5_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo5_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo5_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A LFO 6 Trigger Mode"},"a_lfo5_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo5_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo5_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo5_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo5_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo5_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo6_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 1 Type"},"a_lfo6_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo6_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo6_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo6_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo6_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 1 Trigger Mode"},"a_lfo6_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo6_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo6_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo6_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo6_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo6_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo7_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 2 Type"},"a_lfo7_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo7_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo7_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo7_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo7_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 2 Trigger Mode"},"a_lfo7_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo7_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo7_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo7_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo7_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo7_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo8_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 3 Type"},"a_lfo8_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo8_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo8_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo8_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo8_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 3 Trigger Mode"},"a_lfo8_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo8_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo8_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo8_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo8_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo8_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo9_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 4 Type"},"a_lfo9_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo9_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo9_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo9_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo9_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 4 Trigger Mode"},"a_lfo9_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo9_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo9_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo9_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo9_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo9_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo10_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 5 Type"},"a_lfo10_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo10_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo10_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo10_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo10_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 5 Trigger Mode"},"a_lfo10_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo10_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo10_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo10_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo10_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo10_release":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo11_shape":{"min":0.0,"max":9.0,"names":15,"name":"A Scene LFO 6 Type"},"a_lfo11_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"a_lfo11_phase":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo11_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo11_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"a_lfo11_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"A Scene LFO 6 Trigger Mode"},"a_lfo11_delay":{"min":-8.0,"max":5.0,"unit":"off"},"a_lfo11_attack":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo11_hold":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo11_decay":{"min":-8.0,"max":5.0,"unit":"time"},"a_lfo11_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"a_lfo11_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"b_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"b_portamento":{"min":-8.0,"max":2.0,"unit":"off"},"b_osc1_type":{"min":0.0,"max":11.0,"names":4,"name":"B Osc 1 Type","type":1},"b_osc1_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"b_osc1_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"b_osc1_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":0},"b_osc1_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":1},"b_osc1_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":2},"b_osc1_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":3},"b_osc1_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":4},"b_osc1_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":5},"b_osc1_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc1_type","at":6},"b_osc2_type":{"min":0.0,"max":11.0,"names":4,"name":"B Osc 2 Type","type":1},"b_osc2_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"b_osc2_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"b_osc2_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":0},"b_osc2_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":1},"b_osc2_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":2},"b_osc2_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":3},"b_osc2_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":4},"b_osc2_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":5},"b_osc2_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc2_type","at":6},"b_osc3_type":{"min":0.0,"max":11.0,"names":4,"name":"B Osc 3 Type","type":1},"b_osc3_octave":{"min":-3.0,"max":3.0,"unit":"plus"},"b_osc3_pitch":{"min":-7.0,"max":7.0,"unit":"pitch"},"b_osc3_param0":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":0},"b_osc3_param1":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":1},"b_osc3_param2":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":2},"b_osc3_param3":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":3},"b_osc3_param4":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":4},"b_osc3_param5":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":5},"b_osc3_param6":{"min":0.0,"max":1.0,"unit":"percent","of":"b_osc3_type","at":6},"b_polymode":{"min":0.0,"max":5.0,"names":5,"said":6,"name":"B Play Mode"},"b_fm_switch":{"min":0.0,"max":3.0,"names":7,"name":"B FM Routing"},"b_fm_depth":{"min":-48.0,"max":24.0,"unit":"decibels"},"b_drift":{"min":0.0,"max":1.0,"unit":"percent"},"b_noisecol":{"min":-1.0,"max":1.0,"unit":"percent"},"b_ktrkroot":{"min":0.0,"max":127.0,"unit":"note"},"b_volume":{"min":0.0,"max":1.0,"unit":"percent"},"b_pan":{"min":-1.0,"max":1.0,"unit":"percent"},"b_pan2":{"min":-1.0,"max":1.0,"unit":"percent"},"b_send_fx_1":{"min":0.0,"max":1.587401,"unit":"percent"},"b_send_fx_2":{"min":0.0,"max":1.587401,"unit":"percent"},"b_send_fx_3":{"min":0.0,"max":1.587401,"unit":"percent"},"b_send_fx_4":{"min":0.0,"max":1.587401,"unit":"percent"},"b_level_o1":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_o1":{"min":0.0,"max":2.0,"names":8,"name":"B Osc 1 Route"},"b_level_o2":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_o2":{"min":0.0,"max":2.0,"names":8,"name":"B Osc 2 Route"},"b_level_o3":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_o3":{"min":0.0,"max":2.0,"names":8,"name":"B Osc 3 Route"},"b_level_ring12":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_ring12":{"min":0.0,"max":2.0,"names":8,"name":"B Ring Modulation 1x2 Route"},"b_level_ring23":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_ring23":{"min":0.0,"max":2.0,"names":8,"name":"B Ring Modulation 2x3 Route"},"b_level_noise":{"min":0.0,"max":1.0,"unit":"percent"},"b_route_noise":{"min":0.0,"max":2.0,"names":8,"name":"B Noise Route"},"b_level_pfg":{"min":-48.0,"max":48.0,"unit":"decibels"},"b_pbrange_up":{"min":0.0,"max":24.0,"unit":"whole"},"b_pbrange_dn":{"min":0.0,"max":24.0,"unit":"whole"},"b_vca_level":{"min":-48.0,"max":48.0,"unit":"decibels"},"b_vca_velsense":{"min":-48.0,"max":0.0,"unit":"decibels"},"b_feedback":{"min":-1.0,"max":1.0,"unit":"percent"},"b_fb_config":{"min":0.0,"max":7.0,"names":9,"name":"B Filter Configuration"},"b_f_balance":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lowcut":{"min":-72.0,"max":15.0,"unit":"hertz"},"b_ws_type":{"min":0.0,"max":42.0,"names":10,"name":"B Waveshaper Type"},"b_ws_drive":{"min":-24.0,"max":24.0,"unit":"decibels"},"b_filter1_type":{"min":0.0,"max":35.0,"names":11,"name":"B Filter 1 Type"},"b_filter1_subtype":{"min":0.0,"max":15.0,"unit":"whole"},"b_filter1_cutoff":{"min":-60.0,"max":70.0,"unit":"hertz"},"b_filter1_resonance":{"min":0.0,"max":1.0,"unit":"percent"},"b_filter1_envmod":{"min":-96.0,"max":96.0,"unit":"semitones"},"b_filter1_keytrack":{"min":-1.0,"max":1.0,"unit":"percent"},"b_filter2_type":{"min":0.0,"max":35.0,"names":11,"name":"B Filter 2 Type"},"b_filter2_subtype":{"min":0.0,"max":15.0,"unit":"whole"},"b_filter2_cutoff":{"min":-60.0,"max":70.0,"unit":"hertz"},"b_filter2_resonance":{"min":0.0,"max":1.0,"unit":"percent"},"b_filter2_envmod":{"min":-96.0,"max":96.0,"unit":"semitones"},"b_filter2_keytrack":{"min":-1.0,"max":1.0,"unit":"percent"},"b_env1_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_env1_attack_shape":{"min":0.0,"max":2.0,"names":12,"name":"B Amp EG Attack Shape"},"b_env1_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_env1_decay_shape":{"min":0.0,"max":2.0,"names":13,"name":"B Amp EG Decay Shape"},"b_env1_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_env1_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_env1_release_shape":{"min":0.0,"max":2.0,"names":13,"name":"B Amp EG Release Shape"},"b_env1_mode":{"min":0.0,"max":1.0,"names":14,"name":"B Amp EG Envelope Mode"},"b_env2_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_env2_attack_shape":{"min":0.0,"max":2.0,"names":12,"name":"B Filter EG Attack Shape"},"b_env2_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_env2_decay_shape":{"min":0.0,"max":2.0,"names":13,"name":"B Filter EG Decay Shape"},"b_env2_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_env2_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_env2_release_shape":{"min":0.0,"max":2.0,"names":13,"name":"B Filter EG Release Shape"},"b_env2_mode":{"min":0.0,"max":1.0,"names":14,"name":"B Filter EG Envelope Mode"},"b_lfo0_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 1 Type"},"b_lfo0_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo0_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo0_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo0_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo0_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 1 Trigger Mode"},"b_lfo0_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo0_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo0_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo0_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo0_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo0_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo1_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 2 Type"},"b_lfo1_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo1_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo1_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo1_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo1_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 2 Trigger Mode"},"b_lfo1_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo1_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo1_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo1_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo1_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo1_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo2_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 3 Type"},"b_lfo2_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo2_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo2_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo2_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo2_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 3 Trigger Mode"},"b_lfo2_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo2_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo2_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo2_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo2_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo2_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo3_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 4 Type"},"b_lfo3_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo3_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo3_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo3_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo3_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 4 Trigger Mode"},"b_lfo3_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo3_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo3_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo3_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo3_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo3_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo4_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 5 Type"},"b_lfo4_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo4_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo4_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo4_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo4_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 5 Trigger Mode"},"b_lfo4_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo4_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo4_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo4_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo4_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo4_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo5_shape":{"min":0.0,"max":9.0,"names":15,"name":"B LFO 6 Type"},"b_lfo5_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo5_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo5_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo5_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo5_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B LFO 6 Trigger Mode"},"b_lfo5_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo5_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo5_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo5_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo5_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo5_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo6_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 1 Type"},"b_lfo6_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo6_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo6_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo6_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo6_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 1 Trigger Mode"},"b_lfo6_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo6_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo6_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo6_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo6_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo6_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo7_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 2 Type"},"b_lfo7_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo7_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo7_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo7_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo7_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 2 Trigger Mode"},"b_lfo7_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo7_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo7_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo7_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo7_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo7_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo8_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 3 Type"},"b_lfo8_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo8_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo8_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo8_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo8_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 3 Trigger Mode"},"b_lfo8_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo8_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo8_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo8_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo8_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo8_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo9_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 4 Type"},"b_lfo9_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo9_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo9_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo9_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo9_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 4 Trigger Mode"},"b_lfo9_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo9_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo9_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo9_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo9_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo9_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo10_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 5 Type"},"b_lfo10_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo10_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo10_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo10_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo10_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 5 Trigger Mode"},"b_lfo10_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo10_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo10_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo10_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo10_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo10_release":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo11_shape":{"min":0.0,"max":9.0,"names":15,"name":"B Scene LFO 6 Type"},"b_lfo11_rate":{"min":-7.0,"max":9.0,"unit":"rate"},"b_lfo11_phase":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo11_magnitude":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo11_deform":{"min":-1.0,"max":1.0,"unit":"percent"},"b_lfo11_trigmode":{"min":0.0,"max":2.0,"names":16,"name":"B Scene LFO 6 Trigger Mode"},"b_lfo11_delay":{"min":-8.0,"max":5.0,"unit":"off"},"b_lfo11_attack":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo11_hold":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo11_decay":{"min":-8.0,"max":5.0,"unit":"time"},"b_lfo11_sustain":{"min":0.0,"max":1.0,"unit":"percent"},"b_lfo11_release":{"min":-8.0,"max":5.0,"unit":"time"},"character":{"min":0.0,"max":2.0,"names":17,"name":"Character"},"a_lfo0_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 1 Moves"},"a_lfo1_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 2 Moves"},"a_lfo2_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 3 Moves"},"a_lfo3_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 4 Moves"},"a_lfo4_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 5 Moves"},"a_lfo5_to":{"min":0.0,"max":14.0,"names":18,"name":"A LFO 6 Moves"},"a_lfo6_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 1 Moves"},"a_lfo7_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 2 Moves"},"a_lfo8_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 3 Moves"},"a_lfo9_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 4 Moves"},"a_lfo10_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 5 Moves"},"a_lfo11_to":{"min":0.0,"max":14.0,"names":18,"name":"A Scene LFO 6 Moves"},"b_lfo0_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 1 Moves"},"b_lfo1_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 2 Moves"},"b_lfo2_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 3 Moves"},"b_lfo3_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 4 Moves"},"b_lfo4_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 5 Moves"},"b_lfo5_to":{"min":0.0,"max":14.0,"names":18,"name":"B LFO 6 Moves"},"b_lfo6_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 1 Moves"},"b_lfo7_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 2 Moves"},"b_lfo8_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 3 Moves"},"b_lfo9_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 4 Moves"},"b_lfo10_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 5 Moves"},"b_lfo11_to":{"min":0.0,"max":14.0,"names":18,"name":"B Scene LFO 6 Moves"}},"lists":[["Layer A","Layer B"],["Single","Key Split","Dual","Channel Split"],["All FX","No Send FX","No Send and Global FX","All FX Off"],["Off","Delay","Reverb 1","Phaser","Rotary","Distortion","EQ","Freq Shift","Conditioner","Chorus","Vocoder","Reverb 2","Flanger","Ring Mod","Airwindows","Neuron","Graphic EQ","Resonator","CHOW","Exciter","Ensemble","Combulator","Nimbus","Tape","Treemonster","Waveshaper","Mid-Side Tool","Spring Reverb","Bonsai","Audio In","Floaty Delay","Convolution"],["Classic","Sine","Wavetable","S&H Noise","Audio Input","FM3","FM2","Window","Modern","String","Twist","Alias"],["Poly","Mono","Mono (Single Trigger)","Mono (Fingered Portamento)","Mono (Single Trigger & Fingered Portamento)","Latch (Monophonic)"],["Poly","Mono","Mono ST","Mono FP","Mono ST+FP","Latch"],["Off","2 > 1","3 > 2 > 1","2 > 1 < 3"],["Filter 1","Both","Filter 2"],["Serial 1","Serial 2","Serial 3","Dual 1","Dual 2","Stereo","Ring","Wide"],["Off","Soft","Hard","Asymmetric","Sine","Digital","Soft Harmonic 2","Soft Harmonic 3","Soft Harmonic 4","Soft Harmonic 5","Full Wave","Half Wave Positive","Half Wave Negative","Soft Rectifier","Single Fold","Double Fold","West Coast Fold","Additive 1+2","Additive 1+3","Additive 1+4","Additive 1+5","Additive 12345","Additive Saw 3","Additive Square 3","Fuzz","Fuzz Soft Clip","Heavy Fuzz","Fuzz Center","Fuzz Soft Edge","Sin+x","Sin 2x + x","Sin 3x + x","Sin 7x + x","Sin 10x + x","2 Cycle","7 Cycle","10 Cycle","2 Cycle Bound","7 Cycle Bound","10 Cycle Bound","Medium","OJD","Soft Single Fold"],["Off","LP 12 dB","LP 24 dB","LP Legacy Ladder","HP 12 dB","HP 24 dB","BP 12 dB","N 12 dB","FX Comb +","FX Sample & Hold","LP Vintage Ladder","LP OB-Xd 12 dB","LP OB-Xd 24 dB","LP K35","HP K35","LP Diode Ladder","LP Cutoff Warp","HP Cutoff Warp","N Cutoff Warp","BP Cutoff Warp","HP OB-Xd 12 dB","N OB-Xd 12 dB","BP OB-Xd 12 dB","BP 24 dB","N 24 dB","FX Comb -","FX Allpass","FX Cutoff Warp AP","LP Res Warp","HP Res Warp","N Res Warp","BP Res Warp","FX Res Warp AP","MULTI Tri-pole","MULTI Fast SVF","MULTI Xpander"],["Convex","Linear","Concave"],["Linear","Quadratic","Cubic"],["Digital","Analog"],["Sine","Triangle","Square","Sawtooth","Noise","Sample & Hold","Envelope","Step Sequencer","MSEG","Formula"],["Freerun","Keytrigger","Random"],["Warm","Neutral","Bright"],["As patch","Off","Pitch","Osc 1 Pitch","Osc 2 Pitch","Osc 3 Pitch","Osc 1 Shape","Osc 2 Shape","Osc 3 Shape","Filter 1","Filter 2","Resonance","Volume","Pan","FM"]],"osc":[["Classic","Shape","Width 1","Width 2","Sub Mix","Sync","Unison Detune","Unison Voices"],["Sine","Shape","Feedback","Behavior","Low Cut","High Cut","Unison Detune","Unison Voices"],["Wavetable","Morph","Skew Vertical","Saturate","Formant","Skew Horizontal","Unison Detune","Unison Voices"],["S&H Noise","Correlation","Width","Low Cut","High Cut","Sync","Unison Detune","Unison Voices"],["Audio Input","Audio In Channel","Audio In Gain","","","","Low Cut","High Cut"],["FM3","M1 Amount","M1 Ratio","M2 Amount","M2 Ratio","M3 Amount","M3 Frequency","Feedback"],["FM2","M1 Amount","M1 Ratio","M2 Amount","M2 Ratio","M1/2 Offset","M1/2 Phase","Feedback"],["Window","Morph","Formant","Window","Low Cut","High Cut","Unison Detune","Unison Voices"],["Modern","Sawtooth","Pulse","Triangle","Width","Sync","Unison Detune","Unison Voices"],["String","Exciter","Exciter Level","String 1 Decay","String 2 Decay","String 2 Detune","String Balance","Stiffness"],["Twist","Engine","Harmonics","Timbre","Morph","Aux mix","LPG Response","LPG Decay"],["Alias","Shape","Wrap","Mask","Threshold","Bitcrush","Unison Detune","Unison Voices"]],"fx":[["Off","","","","","","","","","","","",""],["Delay","Left","Right","Feedback","Crossfeed","Low Cut","High Cut","Rate","Depth","Channel","","Mix","Width"],["Reverb 1","Pre-Delay","Room Shape","Size","Decay Time","HF Damping","Low Cut","Peak Freq","Peak Gain","High Cut","Mix","Width",""],["Phaser","Center","Feedback","Sharpness","Rate","Depth","Stereo","Mix","Width","Count","Spread","Waveform","Tone"],["Rotary Speaker","Horn Rate","Doppler","Tremolo","Rotor Rate","Drive","Model","Width","Mix","","","",""],["Distortion","Gain","Frequency","Bandwidth","High Cut","Drive","Feedback","Gain","Frequency","Bandwidth","High Cut","Gain","Model"],["EQ","Gain 1","Frequency 1","Bandwidth 1","Gain 2","Frequency 2","Bandwidth 2","Gain 3","Frequency 3","Bandwidth 3","Gain","Mix",""],["Frequency Shifter","Left","Right","Time","Feedback","Mix","","","","","","",""],["Conditioner","Bass","Treble","Width","Balance","Threshold","Attack Rate","Release Rate","Gain","Side Low Cut","","",""],["Chorus","Time","Rate","Depth","Feedback","Low Cut","High Cut","Mix","Width","","","",""],["Vocoder","Gain","Gate","Env Follow","Q","","Bands","Min Frequency","Max Frequency","Input","Range","Center","Mix"],["Reverb 2","Pre-Delay","Room Size","Decay Time","Diffusion","Buildup","Modulation","LF Damping","HF Damping","Width","Mix","",""],["Flanger","Mode","Waveform","Rate","Depth","Count","Base Pitch","Spacing","Feedback","HF Damping","Width","Mix",""],["Ring Modulator","Shape","Frequency","Unison Detune","Unison Voices","Forward Bias","Linear Region","Low Cut","High Cut","Mix","","",""],["Airwindows","FX","Param 0","Param 1","Param 2","Param 3","Param 4","Param 5","Param 6","Param 7","Param 8","Param 9","Param 10"],["Neuron","Drive","Squash","Stab","Asymmetry","Bias","Frequency","Separation","Waveform","Rate","Depth","Width","Gain"],["Graphic EQ","30 Hz","60 Hz","120 Hz","250 Hz","500 Hz","1 kHz","2 kHz","4 kHz","8 kHz","12 kHz","16 kHz","Gain"],["Resonator","Frequency 1","Resonance 1","Gain 1","Frequency 2","Resonance 2","Gain 2","Frequency 3","Resonance 3","Gain 3","Mode","Gain","Mix"],["CHOW","Threshold","Ratio","Flip","Mix","","","","","","","",""],["Exciter","Drive","Tone","Attack","Release","Mix","","","","","","",""],["Ensemble","Anti-Alias Filter","Frequency 1","Depth 1","Frequency 2","Depth 2","Type","Clock Rate","Saturation","Feedback","Width","Mix","Reconstruction Filter"],["Combulator","Extra Noise","Center","Offset 2","Offset 3","Feedback","Tone","Comb 1","Comb 2","Comb 3","Pan 2","Pan 3","Mix"],["Nimbus","Mode","Quality","Position","Size","Pitch","Density","Texture","Spread","Freeze","Feedback","Reverb","Mix"],["Tape","Drive","Saturation","Bias","Tone","Speed","Gap","Spacing","Thickness","Depth","Amount","Variance","Mix"],["Treemonster","Threshold","Speed","High Cut","Low Cut","Pitch","Ring Modulation","Width","Mix","","","",""],["Waveshaper","Low Cut","High Cut","Shape","Bias","Drive","Low Cut","High Cut","Gain","Mix","","",""],["Mid-Side Tool","Matrix","Low Cut","Gain","Frequency","High Cut","Low Cut","Gain","Frequency","High Cut","Mid Gain","Side Gain","Balance"],["Spring Reverb","Size","Decay","Reflections","HF Damping","Spin","Chaos","Knock","Mix","","","",""],["Bonsai","Gain","Amount","Distort","Bias Filter","Type","Amount","Sensitivity","Gain","Dull","Gain","Mix",""],["Audio Input","Channel","Pan","Level","Channel","Pan","Level","Channel","Pan","Level","Width","Mix",""],["Floaty Delay","Time","Playrate","Feedback","Cutoff","Resonance","Rate","Width","Pitch Depth","Filter Depth","Low Cut","Mix",""],["Convolution","Pre-Delay","Size","Start","Reverse From","Tilt Center","Tilt Slope","Low Cut","High Cut","Mix","","",""]]};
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
