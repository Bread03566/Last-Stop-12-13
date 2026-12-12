const unsentText = 'Pauwi na po, Ma.';

// A third field identifies a speaking sprite. Unanchored lines are voiceovers,
// object text, narration, or bracketed sounds.
export const moments = {
  intro: [
    ['Overtime · 11:48 PM', 'Late overtime. The office is dead quiet.'],
    ['You · 11:57 PM', 'Last train. I can still make it.', 'traveler'],
    ['Sta. Brigida · 12:09 AM', 'You text Ma, then doze off on the bench.'],
  ],
  opening: '12:13 AM. Check your phone.',
  phone: [
    ['Phone buzzes · Draft to Ma', unsentText],
    ['Phone · No signal', 'No signal. Stuck at 12:13. Never sent.'],
  ],
  phoneAgain: [
    ['You', 'Still 12:13. Like time stopped.', 'traveler'],
  ],
  broadcast: [
    ['Loudspeaker · Crackling voice', unsentText],
    ['PA · Automated safety tape', '[Safety tape cuts in] Huwag sumakay. Do not board.'],
    ['You', 'Something just read my unsent text…', 'traveler'],
    ['You', 'A warning tape cut over it. Check the office.', 'traveler'],
  ],
  grille: [
    ['Street grille', 'Chained shut from outside. Check the office.'],
  ],
  grilleAgain: [
    ['You', 'Locked tight. I’m trapped in here.', 'traveler'],
  ],
  tickets: [
    ['Ticket booth · Closed', 'Half-drunk coffee. The guard left in a hurry.'],
    ['Guard’s sticky note', '11:55. Someone’s humming on Track 1. Checking.'],
  ],
  ticketsAgain: [
    ['You', 'He went to Track 1 and never came back.', 'traveler'],
  ],
  cabinet: [
    ['Filing cabinet · Incident folder', 'Three commuters fell asleep here. None left.'],
    ['Station memo', 'Clear the platform by 12:10. Never look.'],
  ],
  cabinetAgain: [
    ['You', 'Three commuters vanished. Avoid Track 1.', 'traveler'],
  ],
  radioFound: [
    ['Desk radio · 121.3 MHz', 'It’s the guard! Don’t board the 12:13!'],
    ['Desk radio · Static', 'It uses voices you love. Stay lit, or take my key!'],
    ['Desk radio · Dead air', '[A wet static shriek. Then dead air.]'],
  ],
  radioAgain: [
    ['Desk radio · 121.3 MHz', '[Only rain static… and faint humming.]'],
  ],
  lockers: [
    ['Staff lockers', 'The guard’s torch still shines on a family photo.'],
    ['You', 'Did it use their voices on him too?', 'traveler'],
  ],
  lockersAgain: [
    ['You', 'His torch is still on. He never came back.', 'traveler'],
  ],
  signboard: [
    ['Departure board', 'Last train left at 11:45. Next: 12:13 SA DULO.'],
    ['You', 'There is no 12:13 train…', 'traveler'],
  ],
  signboardAgain: [
    ['You', 'SA DULO. It’s waiting for me.', 'traveler'],
  ],
  log: [
    ['Night log', 'Three dates. Every victim woke at 12:13.'],
    ['Night log · A torn page', 'SA DULO. My mother called from an empty car.'],
    ['Night log · In blue ink', 'I stayed under the lamp. At dawn, it was gone.'],
  ],
  logAgain: [
    ['Night log · Summary', 'Stay under the lamp, or unlock the staff exit.'],
  ],
  drawer: [
    ['Staff drawer', 'Staff key. It opens the locked corridor exit.'],
  ],
  drawerEmpty: [
    ['Staff drawer', 'Drawer’s empty. Use the key on the staff door.'],
  ],
  threshold: [
    ['Inside the carriage · A voice like Ma’s', 'Anak, I left the porch light on. Come in.'],
    ['You', 'Ma? Nobody’s inside… I can still back away.', 'traveler'],
  ],
  thresholdAgain: [
    ['You', 'Empty seats. The open door feels wrong.', 'traveler'],
  ],
  board: [
    ['Carriage threshold', 'The doors will lock behind you. Board anyway?'],
  ],
  shelter: [
    ['Notice · Unang biyahe / First service', 'Stay under the warm lamp until the morning crew?'],
  ],
  captions: {
    introOffice: '[Keys fall silent. The office hums.]',
    introRush: '[Rain beats on the station roof.]',
    rain: '[Rain taps on the empty roof.]',
    office: '[A lone fluorescent tube buzzes.]',
    corridor: '[Distant traffic. Someone hums behind you.]',
    crossing: '[Crossing bell beyond the staff door.]',
    rail: '[The rails vibrate. Brakes shriek in the dark.]',
    doors: '[A hollow chime. One lone door slides open.]',
    humming: '[Ma’s kitchen song drifts from the empty car.]',
    threshold: '[The humming stops. Something is listening.]',
    depart: '[The doors slam shut. The train glides away.]',
    dawn: '[Dawn breaks. The rails fall silent.]',
    escape: '[The bolt snaps open. Warm bread in the rain.]',
  },
  endings: {
    escape: [
      ['Bakery lane · Outside', 'The bolt gives. Cold rain hits your face.'],
      ['Phone · 12:14 AM', 'Signal’s back. Text sent. Angkas booked.'],
      ['Angkas rider · Curbside', 'Heading home, boss? Hop on fast.', 'rider'],
      ['Loudspeaker · Fading behind you', '[Behind you, the speaker whispers your text.]'],
      ['Phone · Ma’s reply', 'Ingat ka, anak. I’ll wait by the gate.'],
    ],
    unknown: [
      ['Inside the carriage · Heavy aura', '[The doors slam shut. Cabin lights flicker.]'],
      ['Empty carriage', 'Empty seats. Whatever called you wasn’t Ma.'],
      ['The spirit in the aisle', 'A pale figure drifts closer down the aisle.'],
      ['Eerie whisper', 'You answered. Now you stay.', 'spirit'],
      ['Sta. Brigida · 05:42 AM', 'Dawn. Morning crew finds you cold on the bench.'],
      ['Phone · Still glowing', 'Beside your hand, your phone glows: never sent.'],
    ],
    rescue: [
      ['Under the shelter lamp', '[One last chime. The empty train glides away.]'],
      ['Dawn · First shift staff', 'You’re shaking—why are you still here?', 'worker'],
      ['You', 'An empty 12:13 train called in Ma’s voice.', 'traveler'],
      ['First shift · Shocked', 'Wait… where is the night guard?', 'worker'],
      ['You', 'His note said he checked Track 1.', 'traveler'],
      ['First shift · Relieved', 'Thank God you stayed under the lamp.', 'worker'],
      ['Night log', 'You log everything before they seal Track 1.'],
      ['First shift · Coffee on the house', 'Here, warm coffee. Let’s get you home.', 'worker'],
    ],
  },
  outcomes: {
    escape: 'You forced the jammed staff lock open, caught a signal outside, and rode an Angkas mototaxi safely home through the rain.',
    unknown: 'You boarded the last train, fell into the spirit’s trap, and were found on the station bench at dawn beside your unsent message to Ma.',
    rescue: 'You waited for dawn, explained what happened to the stunned morning staff, and headed home safely with a warm cup of coffee on the house.',
  },
};

export const story = {
  title: 'Unwritten Paths',
  startSceneId: 'arrival',
  items: { staff_key: 'Staff key' },
  scenes: {
    arrival: {
      title: '12:13 AM',
      paragraphs: [
        '“Pauwi na po, Ma.” The station loudspeaker keeps reading the text you never sent. You wrote it before falling asleep on the bench at Sta. Brigida. Now your phone has no signal, the street grille is chained, and the clock over it is stuck at 12:13 AM.',
        'A second voice cuts in. “Huwag sumakay. Do not board the approaching train.” You need a way onto the street. The office light is on, a sign points to a staff exit, and the rails are humming.'
      ],
      ending: null,
      choices: [
        { id: 'inspect_office', label: 'Check the lit office for a way out', target: 'office', requires: [], grants: [], blockedReason: '' },
        { id: 'visit_platform', label: 'Look for the train from the platform', target: 'platform', requires: [], grants: [], blockedReason: '' },
        { id: 'find_staff_exit', label: 'Follow the signs to the staff exit', target: 'staff_exit', requires: [], grants: [], blockedReason: '' }
      ]
    },
    office: {
      title: 'The Night Office',
      paragraphs: [
        'Under an old PNR route map lies the station log. Three entries, three different dates, all at 12:13. One says, “SA DULO. It used my mother’s voice.” Another says, “Stayed under the platform lamp. At dawn the train was gone.”',
        'Someone drew an arrow from the desk drawer marked STAFF KEY to the lane outside. The key opens the staff door by the crossing. From there, you can walk to the main road.'
      ],
      ending: null,
      choices: [
        { id: 'secure_staff_key', label: 'Get the Staff key and head to the exit', target: 'staff_exit', requires: [], grants: ['staff_key'], blockedReason: '' },
        { id: 'return_concourse', label: 'Return to the entrance hall', target: 'arrival', requires: [], grants: [], blockedReason: '' },
        { id: 'visit_platform', label: 'Go out to the platform', target: 'platform', requires: [], grants: [], blockedReason: '' }
      ]
    },
    platform: {
      title: 'An Unlisted Service',
      paragraphs: [
        'A silver commuter train waits by the yellow line. Its display reads SA DULO, “to the end.” All its doors are closed except the one nearest you. Through it, you hear someone humming Ma’s kitchen song.',
        'Farther down, a lamp lights a bench and a notice: the morning crew unlocks the grille at dawn. The staff-exit arrows point back toward the office.'
      ],
      ending: null,
      choices: [
        { id: 'inspect_carriage', label: 'Look inside without boarding', target: 'carriage', requires: [], grants: [], blockedReason: '' },
        { id: 'find_staff_exit', label: 'Try the staff exit', target: 'staff_exit', requires: [], grants: [], blockedReason: '' },
        { id: 'wait_until_dawn', label: 'Stay in the lit shelter and wait until dawn', target: 'ending_rescue', requires: [], grants: [], blockedReason: '' }
      ]
    },
    staff_exit: {
      title: 'The Staff Door',
      paragraphs: [
        'Through the staff door’s narrow window, you can see a baker lifting the shutters across the lane. A tricycle is parked outside. You’re close enough to hear him drag a tray across the counter.',
        'The door has a brass lock. A note points you to the office drawer for the Staff key. The corridor behind you leads back to the office and the platform.'
      ],
      ending: null,
      choices: [
        { id: 'unlock_exit', label: 'Unlock the staff door and leave the station', target: 'ending_escape', requires: ['staff_key'], grants: [], blockedReason: 'You need the Staff key. Check the labeled drawer in the station office.' },
        { id: 'return_office', label: 'Go to the station office', target: 'office', requires: [], grants: [], blockedReason: '' },
        { id: 'return_platform', label: 'Return to the lit platform', target: 'platform', requires: [], grants: [], blockedReason: '' }
      ]
    },
    carriage: {
      title: 'At the Threshold',
      paragraphs: [
        'The carriage is empty. The humming has stopped. Then Ma’s voice comes through a speaker above the door. “Anak, I left the light on.” The way she says it takes you straight back to the green gate of your childhood home. That gate came down years ago.',
        'Beyond the train windows, you can still see the shelter lamp. The station warning repeats. If you board, the doors could close behind you. The way back to the bench is still clear.'
      ],
      ending: null,
      choices: [
        { id: 'board_train', label: 'Board the train and follow Ma’s voice', target: 'ending_unknown', requires: [], grants: [], blockedReason: '' },
        { id: 'step_back', label: 'Step back and return to the platform', target: 'platform', requires: [], grants: [], blockedReason: '' }
      ]
    },
    ending_escape: {
      title: 'Across the Lane',
      paragraphs: [
        'The Staff key opens the door. You cross to the bakery, where the baker hands you a warm pan de sal. Your phone gets a signal and ticks over to 12:14 AM.',
        'The station loudspeaker repeats the draft again. You still haven’t sent it, and the baker hears it too. He flags down a tricycle. You give the driver your address and ride away.'
      ],
      ending: 'escape',
      choices: []
    },
    ending_unknown: {
      title: 'Beyond the Timetable',
      paragraphs: [
        'The doors shut. The display changes from SA DULO to UUWI KA NA. You’re going home. Outside, the train passes your childhood house. The green gate is whole. The porch light is on.',
        'A child runs out in the slippers you wore to grade school. You recognize yourself a moment before the child sees you. “Ma,” they yell back into the house. “There’s someone on the train.” The train slows. The doors stay shut.'
      ],
      ending: 'unknown',
      choices: []
    },
    ending_rescue: {
      title: 'Platform Closed',
      paragraphs: [
        'You stay on the platform until dawn. The train leaves without you. When the attendant arrives, you tell her about the voice and the unsent text.',
        'The attendant calls control and closes the platform. You record what happened in the night log so the crew can warn others. She walks you out through the main gate.'
      ],
      ending: 'rescue',
      choices: []
    }
  }
};
