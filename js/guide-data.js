/*
  Checklists for running sound, condensed from the Christ AG Church Audio Manual.
  [[Button]] marks a Stream Deck button. Each step can carry:
    why  – a short reason, shown when the step is opened
    show – {stop: 'id'} to highlight it on the stage map, or {ch: n} / {mtx: n|'main'} to open the mixer
    go   – the id of another checklist (or 'notes') to link to; go2 adds a second link
  Passwords are never written here: ask the audio lead.
*/
window.GUIDE = {
  sections: [
    {
      id: 'setup', label: 'Set up', title: 'Power on and set up',
      intro: 'Do this before every practice and service.',
      groups: [
        {
          title: 'Power on',
          steps: [
            { t: 'Power conditioner (1) and the monitor mixer switch (2) above the amps on. Wait for both X32s to boot.', show: { stop: 'amps' } },
            { t: 'Amps on, top to bottom: Mains (3), Subs (4), Floors (5).', why: 'Amps go on last and off first, so the consoles never pop through the speakers while they boot.', show: { stop: 'amps' } }
          ]
        },
        {
          title: 'Computer, Stream Deck and iPad',
          steps: [
            { t: 'Log in to the audio computer. Ask the audio lead for the password.', show: { stop: 'mac' } },
            { t: 'Wi-Fi is VoxNet2.4GHz (the monitor mixer network). The FOH X32 connects by Ethernet.', show: { stop: 'router' } },
            { t: 'Companion opens by itself about 30 seconds after the FOH X32 turns on, and the Stream Deck buttons light up. If it doesn\'t, open it from the desktop.' },
            { t: 'Open SuperRack Performer from the dock, even if you are not planning to use Waves.', why: 'It takes a moment to load. Having it open means Waves is one button away if you need it.', show: { stop: 'mac' } },
            { t: 'iPad on, same Wi-Fi (VoxNet2.4GHz). Open Mixing Station and tap Search/Connect to reach the monitor X32. It can take 1–2 minutes after power-on to show up.', why: 'The monitor X32 lives in the snake room. The iPad is how you change monitors from the booth.', show: { stop: 'monMixer' } }
          ]
        },
        {
          title: 'Load the scenes',
          steps: [
            { t: 'Press [[Load Sunday Scene]] and check it loaded on the FOH X32.', show: { stop: 'x32' } },
            { t: 'Load the ears for the set: [[Load English Ears]] or [[Load Malayalam Ears]]. The Stream Deck also takes 1–2 minutes after power-on to find the monitor X32: if nothing changes, wait and press again.', why: 'Ears scenes hold each singer\'s in-ear mix on the monitor X32. Practice always uses English Ears.', show: { stop: 'monMixer' } },
            { t: 'Check matrix and main routing and mutes, then set the main fader to 0.', show: { mtx: 'main' } }
          ]
        }
      ]
    },
    {
      id: 'practice', label: 'Practice', title: 'Running practice',
      intro: 'Goals: clear vocals and spoken direction, comfortable monitors, a stable room with no feedback.',
      groups: [
        {
          title: 'Quick start',
          steps: [
            { t: 'Do Set up first, with [[Load English Ears]].', go: 'setup' },
            { t: 'Hand out the vocal mics (Red, Green, Blue, Yellow) from their stand in the side space. Each one should show signal on its receiver in the snake room.', show: { stop: 'receivers' } },
            { t: 'Line check one input at a time: vocals, then keys, guitar and bass DIs, then drums.' },
            { t: 'Name the vocalists on the console (Setup → Name/Icon). Rename Aux Keys and Electric too: who plays them changes week to week.' },
            { t: 'Set gain before touching faders. Using talkback, ask each person to play or sing their loudest.', show: { ch: 13 } },
            { t: 'Aim for −18 to −12 on everything except drums.', why: 'Leaves headroom for the loudest moments without clipping the preamp.', show: { ch: 13 } },
            { t: 'Kick, snare and toms a little hotter: −12 to −6. Not the overheads.', show: { ch: 24 } },
            { t: 'Waves (optional): with SuperRack open, press [[Waves]]. Check it is on the latest session at a buffer size of 32 (Setup → Buffer Size).', why: 'The button sets up all the routing, turns off the X32 processing that SuperRack replaces, and sends the livestream through rack 1.', show: { stop: 'mac' } },
            { t: 'Bring up faders: lead vocal first, then bass and drums for a steady low end, then electric, keys and backing vocals around the lead.' }
          ]
        },
        {
          title: 'During practice',
          steps: [
            { t: 'Can\'t get enough level? Fix gain, not the fader.', show: { ch: 13 } },
            { t: 'EQ where you hear a problem: muddy, honky, nasal, piercing. With Waves on, vocals are adjusted in SuperRack; everything else on the X32.', show: { stop: 'mac' } },
            { t: 'Ask the singers about their in-ears and the band about their P16s.', show: { stop: 'xvive' } },
            { t: 'Walk the room: front, middle and back. Listen for feedback zones.' },
            { t: 'Keep spoken direction a little louder than the music so everyone can follow.' }
          ]
        },
        {
          title: 'If the team wants a recording',
          optional: true,
          steps: [
            { t: 'USB stick in the FOH X32. If it is in the computer, eject it safely first.', show: { stop: 'x32' } },
            { t: 'On the X32, press View by the USB port and push a rotary knob to select Record. Same page to Stop.' },
            { t: 'Wait for the orange light on the X32 to go out, then move the stick back to the computer\'s USB hub. Make sure that slot\'s button is on (blue light).' },
            { t: 'In Finder, open CAG_USB and find today\'s recording. Drag it into Dropbox → Logic Recordings and tell the audio lead to send it out.' },
            { t: 'Eject the stick safely and put it back in the X32.' }
          ]
        },
        {
          title: 'Wrap up',
          steps: [
            { t: 'Mute every channel. Leave the DCAs unmuted.', why: 'During the service you work with the DCAs, so they stay live. Channel mutes are what keep stage noise out until the service starts.' },
            { t: 'Press [[Save Sunday Scene]], then [[Save English Ears]].', why: 'Saves the band\'s monitor changes so Sunday starts where practice ended.' },
            { t: 'Return faders to their safe start positions.' },
            { t: 'Vocal mics back on their stand in the side space.', show: { stop: 'red' } },
            { t: 'Charge the wireless packs or swap batteries.', show: { stop: 'wireless' } },
            { t: 'Write down what worked and what didn\'t for Sunday.', go: 'notes' },
            { t: 'Power off.', go: 'off' }
          ]
        }
      ]
    },
    {
      id: 'first', label: 'Service 1', title: 'Sunday: first service',
      intro: 'Goals: clear, consistent spoken word; full but controlled worship; smooth changes between music and speaking.',
      groups: [
        {
          title: 'Before the service',
          steps: [
            { t: 'Do Set up.', go: 'setup' },
            { t: 'Soundcheck: lead vocal, backing vocals, then instruments.' },
            { t: 'Using Waves? Press [[Waves]] and check every signal still comes through.', show: { stop: 'mac' } },
            { t: 'Ask visuals to play Spotify on their computer, then press [[Unmute Spotify]] and check you hear it.', why: 'Spotify plays on the visuals computer and reaches the X32 on Aux In 5–6. The Stream Deck buttons only mute and unmute that aux on the X32; they don\'t start or stop Spotify.', show: { stop: 'visualsP2' } },
            { t: 'Wireless: fresh batteries, signal on mics 1–3, no dropouts, the right mic to the right person.', show: { stop: 'receivers' } },
            { t: 'Vocal mics (Red, Green, Blue, Yellow): charged, signal on their receivers, the right color to the right singer.', show: { stop: 'receivers' } },
            { t: 'Pastor mic (Wireless 1, purple tape): clear t, s and k without harshness, steady level.', show: { ch: 8 } },
            { t: 'Pray with the team!' }
          ]
        },
        {
          title: '1 · Opening and announcements',
          steps: [
            { t: 'During the countdown, press [[Unmute Spotify]].' },
            { t: 'With 5 seconds left, press [[Mute Spotify]]. If the buttons fail, mute Aux In 5–6 on the X32 by hand.' },
            { t: 'The opening mic is the priority. Keep any music bed low under speech.' },
            { t: 'Drums can be unmuted with their DCA at level: they won\'t be playing yet.' },
            { t: 'As the opening ends, fade in instruments and vocals for the first song and mute the opening wireless mic.' },
            { t: 'Check the livestream.', show: { mtx: 3 } }
          ]
        },
        {
          title: '2 · Worship',
          steps: [
            { t: 'Lead vocal stays on top.', show: { ch: 13 } },
            { t: 'Verses: instruments down slightly. Choruses: let the energy come, but no clipping.' },
            { t: 'Room mics DCA around −3. If the congregation is singing a lot, bring it up to +3.', why: 'Room mics only feed the stream, so the stream hears the congregation singing.', show: { stop: 'roomL' } },
            { t: 'Check the livestream.', show: { mtx: 3 } },
            { t: 'Watch for the pastor or speaker coming up: never muted when they speak. Bring the band down so they are heard.', show: { ch: 8 } },
            { t: 'If the pastor calls for praise, keep the band up, then fade it down and mute the DCAs. Vocal DCAs can be muted straight away.' }
          ]
        },
        {
          title: '3 · Prayer, scripture and sermon',
          steps: [
            { t: 'Music fully down unless it is meant to be underneath.' },
            { t: 'Pastor mic steady: no sudden fader moves. Watch for feedback if they walk in front of the speakers.', show: { ch: 8 } },
            { t: 'Room mics DCA down to −8 to −10.', show: { stop: 'roomL' } },
            { t: 'Press [[Save English Ears]] to keep any monitor changes the singers made during the set.' },
            { t: 'Check the livestream.', show: { mtx: 3 } }
          ]
        },
        {
          title: '4 · Altar call and response',
          steps: [
            { t: 'Keep the speaker clear. Bring pads or keys in gently underneath if used.' },
            { t: 'Going into a song? Bring band and vocals up, and room mics back to around −3.' }
          ]
        },
        {
          title: '5 · Offering and closing',
          steps: [
            { t: 'Keep transitions calm and predictable. Confirm the last mic handoff.' },
            { t: 'Ask visuals to play the exit song and press [[Unmute Spotify]].' }
          ]
        },
        {
          title: 'After the first service',
          steps: [
            { t: 'Mute channels before anyone unplugs.' },
            { t: 'Collect all wireless mics.', show: { stop: 'wireless' } },
            { t: 'Note anything to fix.', go: 'notes' }
          ]
        }
      ]
    },
    {
      id: 'second', label: 'Service 2', title: 'Sunday: second service',
      intro: 'Malayalam worship, then English worship, in one service. Keep the Stream Deck handy: the team will ask for changes.',
      groups: [
        {
          title: 'Before the service',
          steps: [
            { t: 'Music playing from playback.' },
            { t: 'Mics 1–3 back, batteries replaced if low.', show: { stop: 'wireless' } },
            { t: 'Hand out mics for the opening prayer, Psalm reading and the pastor. Ask for them back: you may need one for testimonies.' },
            { t: 'Check English Ears was saved, then press [[Load Malayalam Ears]].', why: 'Loading Malayalam Ears replaces the singers\' in-ear mixes, so save English first or their changes are lost.', show: { stop: 'monMixer' } }
          ]
        },
        {
          title: '1 · Opening prayer',
          steps: [
            { t: 'When the prayer is ready, press [[Mute Spotify]].' },
            { t: 'The prayer mic is the priority. Music bed low or off. Watch for feedback if the mic moves in front of the speakers.' },
            { t: 'Malayalam keys and the Band DCA unmuted.', show: { ch: 31 } },
            { t: 'Room mics DCA at −8 to −10.', show: { stop: 'roomL' } },
            { t: 'As the prayer finishes, bring the band up slowly and unmute vocals.' },
            { t: 'Check the livestream.', show: { mtx: 3 } }
          ]
        },
        {
          title: '2 · Malayalam worship',
          steps: [
            { t: 'Five vocal mics: Joji (12) and Red to Yellow (13–16).', show: { ch: 12 } },
            { t: 'Keep the worship leader up when they talk at the start and between songs. Lower the FX DCAs while they talk.' },
            { t: 'Lead vocal on top; everyone heard. Mute unused mics.', why: 'Every open mic picks up the stage and adds feedback risk.' },
            { t: 'FX DCAs −5 to 0. Room mics DCA around −3, or +3 if the congregation is singing a lot.', show: { stop: 'roomL' } },
            { t: 'Check the livestream.', show: { mtx: 3 } },
            { t: 'As they end: fade out the band, lower FX for the prayer, mute vocals, and make sure the Psalm reader is unmuted.' }
          ]
        },
        {
          title: '3 · Psalm reading',
          steps: [
            { t: 'Music fully down. Reader mic clear and steady.' },
            { t: 'Press [[Load English Ears]].', show: { stop: 'monMixer' } },
            { t: 'Room mics DCA at −8 to −10 while they read.', show: { stop: 'roomL' } },
            { t: 'As they finish: fade in the band, unmute drums and vocals, set the DCAs for the first song.' },
            { t: 'A singer cut out when talking? Turn off their gate (usually PSE in Waves).', why: 'A gate closes when the input is quiet. Soft speaking can fall under its threshold.', show: { stop: 'mac' } },
            { t: 'Check the livestream.', show: { mtx: 3 } }
          ]
        },
        {
          title: '4 · English worship',
          steps: [
            { t: 'Confirm the English ears are loaded.' },
            { t: 'Rebalance band and vocals for the English set, lead vocal forward. Watch meters for clipping.' },
            { t: 'FX DCAs −5 to 0. Room mics DCA around −3, or +3 if the congregation is singing a lot.', show: { stop: 'roomL' } },
            { t: 'Check the livestream.', show: { mtx: 3 } },
            { t: 'As the leader prays out: fade the band, lower FX, unmute the pastor\'s mic.', show: { ch: 8 } },
            { t: 'After the prayer, mute the Vocals DCA, then fade out band and drums and mute their DCAs.' }
          ]
        },
        {
          title: '5 · Main message',
          steps: [
            { t: 'Clarity is the goal. The pastor starts softly: bring the mic up carefully without feedback.', show: { ch: 8 } },
            { t: 'Small fader moves only. Speech stays above any music bed.' },
            { t: 'Press [[Save English Ears]] to keep the singers\' changes.' }
          ]
        },
        {
          title: '6 · Closing prayer and announcements',
          steps: [
            { t: 'Prioritise the mic; keep the room calm.' },
            { t: 'Be ready to hand a mic to whoever the pastor calls on: on and unmuted.' },
            { t: 'Announcement mic clear and on top, then ask visuals for music and press [[Unmute Spotify]] when announcements are done.' }
          ]
        },
        {
          title: 'After the service',
          steps: [
            { t: 'Mute channels before anyone unplugs.' },
            { t: 'Press [[Mute Spotify]].' },
            { t: 'Press [[Save Sunday Scene]].' },
            { t: 'Wireless batteries back in the charger. Wipe down the handhelds.', show: { stop: 'wireless' } },
            { t: 'Vocal mics back on their stand in the side space.', show: { stop: 'red' } },
            { t: 'Note anything to fix, then power off.', go: 'notes', go2: 'off' }
          ]
        }
      ]
    },
    {
      id: 'off', label: 'Power off', title: 'Power off',
      intro: 'The reverse of setup.',
      groups: [
        {
          title: 'Shut down',
          steps: [
            { t: 'If SuperRack was used, save the session, then quit it.', show: { stop: 'mac' } },
            { t: 'Press [[Shutdown]]: both consoles go into shutdown mode.' },
            { t: 'Amps off: Floors (5), Subs (4), Mains (3).', show: { stop: 'amps' } },
            { t: 'Monitor mixer switch (2) off: the button under the red tape.' },
            { t: 'Power conditioner (1) off. This turns off the FOH X32.' },
            { t: 'Quit Companion from the top menu bar. The Stream Deck goes blank.' },
            { t: 'iPad off and back on its charger.' }
          ]
        }
      ]
    }
  ],

  // DCA positions by moment, from the manual. [low, high] in dB, or a word where the manual gives no number.
  moments: [
    { id: 'worship', label: 'Worship', dca: { Vocals: [0, 2], Band: [-2, 0], Drums: [-2, 0], FX: [-5, 0], Room: [-3, -3] }, note: 'Vocals at 0 or a little above, band and drums at 0 or a little below. Music averages −10 to −6 on the main meters.' },
    { id: 'singing', label: 'Congregation singing loudly', dca: { Vocals: [0, 2], Band: [-2, 0], Drums: [-2, 0], FX: [-5, 0], Room: [3, 3] }, note: 'Room mics up to +3 so the stream hears the room singing along.' },
    { id: 'talk', label: 'Leader talking', dca: { Vocals: [0, 2], Band: 'lower', Drums: 'lower', FX: 'lower', Room: [-10, -8] }, note: 'Room mics down whenever someone is speaking. Lower the FX DCAs while the leader talks between songs so the words stay clear.' },
    { id: 'psalm', label: 'Psalm reading', dca: { Vocals: 'muted', Band: 'down', Drums: 'down', FX: 'lower', Room: [-10, -8] }, note: 'Music fully down, reader mic clear.' },
    { id: 'message', label: 'Prayer and message', dca: { Vocals: 'muted', Band: 'muted', Drums: 'muted', FX: 'lower', Room: [-10, -8] }, note: 'Speech averages −18 on the main meters. Small fader moves only.' }
  ],
  meters: [
    ['Gain, most inputs', '−18 to −12'],
    ['Gain, kick, snare, toms', '−12 to −6'],
    ['Speech, main meters', 'about −18'],
    ['Music, main meters', '−10 to −6']
  ],
  wireless: [
    ['Wireless 1', 'Ch 8', 'Purple tape', 'Pastor'],
    ['Wireless 2', 'Ch 9', 'White tape', ''],
    ['Wireless 3', 'Ch 10', 'Gray tape', ''],
    ['Wireless 4', 'Ch 11', '', 'Not working'],
    ['Red vocal', 'Ch 13', '', 'Shure SLXD+'],
    ['Green vocal', 'Ch 14', '', 'Shure SLXD+'],
    ['Blue vocal', 'Ch 15', '', 'Shure SLXD+'],
    ['Yellow vocal', 'Ch 16', '', 'Shure SLXD+']
  ],

  trouble: [
    {
      title: 'No sound in the room',
      rows: [
        ['No sound at all', 'Main muted? Amps on? Main meters moving?', 'Unmute main, turn the amps on, check main routing.', { mtx: 'main' }],
        ['Main meters move, room silent', 'Amps on? Right outputs?', 'Check the amps are on, and that matrix 1–2 and 6 feed them.', { mtx: 1 }],
        ['Some sound, very quiet', 'DCA down? Matrix feeding the mains?', 'Raise the DCA or main; check the matrix sends.', { mtx: 1 }]
      ]
    },
    {
      title: 'Wireless mics',
      rows: [
        ['One mic not working', 'Battery? Mute switch? Channel muted? Receiver showing signal?', 'Swap the battery, unmute, check the receiver and channel.', { stop: 'receivers' }],
        ['A vocal mic not working', 'Switched on? Charged? Its receiver in the snake room showing signal?', 'Charge or swap its batteries; check it is paired with the receiver of the same color.', { stop: 'receivers' }],
        ['Dropouts', 'Low battery? Antennas? Body blocking the pack?', 'Fresh battery, move the antenna, keep a clear line of sight.', { stop: 'receivers' }],
        ['Pops and handling noise', 'Low cut on? Gain too high?', 'Turn on the low cut, lower gain a little, add gentle compression.', { ch: 8 }]
      ]
    },
    {
      title: 'Feedback',
      rows: [
        ['Ringing', 'Which mic? Which wedge?', 'Pull that channel down first, then lower its monitor send.', { stop: 'monL' }],
        ['During prayer or talking', 'Too much FX? Room mics too hot?', 'Lower the FX DCAs and room mics; mute unused mics.', { stop: 'roomL' }]
      ]
    },
    {
      title: 'In-ears and P16s',
      rows: [
        ['Musician can\'t hear themself', 'Right mix? Pack or P16 volume?', 'Check the mix, raise their send, check the volume.', { stop: 'p16d' }],
        ['Singer adjusting but hears no change', 'Editing the right bus? Pack on the matching channel?', 'Check the bus and the pack volume; each transmitter must match its receiver\'s channel.', { stop: 'xvive' }],
        ['Pack cutting out or quiet', 'Battery low? Interference on the channel?', 'Swap to a charged pack; move the transmitter and receiver to a new channel.', { stop: 'xvive' }],
        ['One instrument missing', 'Channel send to that bus muted?', 'Raise the channel\'s send to the mix.', { stop: 'monMixer' }],
        ['Whole mix silent', 'Wrong ears scene? Bus muted?', 'Load the right ears scene; unmute the bus master.', { stop: 'monMixer' }],
        ['iPad or Stream Deck can\'t reach the monitor X32', 'Powered on less than 2 minutes ago? On VoxNet2.4GHz?', 'Give it 1–2 minutes after power-on, check the Wi-Fi, then search again in Mixing Station or press the ears button again.', { stop: 'monMixer' }],
        ['One P16 silent', 'Headphone volume? Right preset?', 'Turn up the P16, load the right preset.', { stop: 'p16d' }],
        ['P16 no link light', 'Ethernet seated? Right port? Power?', 'Reseat the Ethercon, check the chain from the distro.', { stop: 'p16d' }],
        ['Several P16s down', 'Distro powered? Ultranet cable in?', 'Power-cycle the distro, reseat the feed cable.', { stop: 'p16d' }],
        ['Distorted', 'P16 input clipping?', 'Lower the send feeding Ultranet; keep headroom.', { stop: 'p16d' }],
        ['One P16 channel missing', 'Channel routed to Ultranet?', 'Check the channel is on the P16 list and not muted.', { stop: 'p16d' }]
      ]
    },
    {
      title: 'Playback (Spotify)',
      rows: [
        ['No playback', 'Aux 5–6 muted? Stream Deck button?', 'Press Unmute Spotify (or unmute Aux 5–6 by hand); check Spotify is playing on the visuals computer.', { stop: 'visualsP2' }],
        ['Too loud or quiet', 'Aux fader?', 'Adjust Aux In 5–6; keep it under speech.', null]
      ]
    },
    {
      title: 'Livestream',
      rows: [
        ['Stream silent', 'Matrix 3–4 meters? Muted? Encoder input?', 'Unmute matrix 3–4; check the encoder\'s audio input.', { mtx: 3 }],
        ['Stream too quiet', 'Matrix 3–4 level? Subgroup sends?', 'Raise matrix 3–4 in small steps.', { mtx: 3 }],
        ['Stream clipping', 'Matrix 3–4 too hot?', 'Lower matrix 3–4 and watch the meters.', { mtx: 3 }]
      ]
    }
  ],

  notes: ['Scene used', 'Mic issues', 'Feedback moments (and what fixed it)', 'Stream or recording notes', 'Fix before next week']
};
