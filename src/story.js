const unsentText = 'Pauwi na po, Ma.';

// Lines delivered by exploring and handling objects. The scene graph below
// continues to own navigation, inventory, and the three ending decisions.
export const moments = {
  opening: 'You wake at Sta. Brigida Station at 12:13 AM. Check your phone, then find a way home.',
  phone: [['Phone buzzes · Draft to Ma', unsentText], ['Phone · No signal', 'Message unsent.']],
  broadcast: [
    ['Loudspeaker · Crackling voice', unsentText],
    ['Loudspeaker · Recorded warning', 'Huwag sumakay. Do not board the approaching train.'],
    ['You', 'I never sent that text. The first voice read it word for word, and a different voice told me to stay off the train.'],
    ['You', 'The street grille is shut. I’ll look for a way out in the lit office or for help on the platform.'],
  ],
  grille: [
    ['Street grille', 'It’s padlocked from the street side. Try the lit station office. Someone might have left a key.'],
  ],
  log: [
    ['Night log', 'Three reports, all from different nights. Each says the train arrived at 12:13.'],
    ['Night log · A torn page', '“The sign said SA DULO. I heard my mother calling from an empty carriage.”'],
    ['Night log · In blue ink', '“I stayed under the platform lamp. The train left before the morning crew came.”'],
  ],
  drawer: [['Staff drawer', 'The brass key opens the staff door. Take the service passage to the corridor, then follow it to the exit.']],
  drawerEmpty: [['Staff drawer', 'You already have the key. The service passage still leads to the staff corridor.']],
  threshold: [
    ['Inside the carriage · A voice like Ma’s', '“Anak, I left the light on.”'],
    ['You', 'The carriage is empty. That’s the train using Ma’s voice. I’m still on the platform. I can step back to the left.'],
  ],
  board: [['Carriage threshold', 'Something inside is calling in Ma’s voice. If you board, the doors may close behind you. Board anyway?']],
  shelter: [['Notice · Unang biyahe / First service', 'The morning crew unlocks the street grille at dawn. Stay under the lamp and wait for them?']],
  captions: {
    rain: 'Rain taps on the roof.',
    office: 'The fluorescent tube hums.',
    corridor: 'Traffic murmurs outside.',
    crossing: 'A crossing bell rings beyond the staff door.',
    rail: 'A low rail hum grows into a brake squeal.',
    doors: 'A chime sounds. One door opens under SA DULO, “To the end.”',
    humming: 'Ma’s kitchen song is coming from inside the carriage.',
    threshold: 'The humming stops at the threshold.',
    depart: 'The doors close. The train pulls away.',
    dawn: 'The rails fall quiet as daylight reaches the shelter.',
    escape: 'The lock clicks. A baker slides a tray onto the counter.',
  },
  endings: {
    escape: [
      ['Bakery lane', 'The Staff key gets you into the lane. You cross to the bakery, and the baker presses a warm pan de sal into your hand.'],
      ['Phone · 12:14 AM', 'Your phone buzzes as the signal comes back. The message to Ma is still a draft.'],
      ['Loudspeaker · Across the lane', unsentText],
      ['Bakery lane · Baker', '“I heard it too. Come on, the driver can take you home.” He waves over a tricycle. You give the driver your address and ride away.'],
    ],
    unknown: [
      ['Carriage display · UUWI KA NA', '“You’re going home.” The train passes your childhood house. The green gate is whole, though it came down years ago.'],
      ['Outside · A child in your old slippers', '“Ma! There’s someone on the train.” It’s you as a child, looking straight at you.'],
      ['Inside', 'The train is showing you the past. It slows, but the doors stay locked. You can’t get off.'],
    ],
    rescue: [
      ['Dawn · Under the shelter lamp', 'You stay on the platform until sunrise. The last train leaves without you. When the attendant arrives, you tell her exactly what you heard.'],
      ['First shift · Attendant', '“There’s no train scheduled at 12:13. I’ll close the platform and call control. Can you write down what it said?”'],
      ['Night log', 'You write, “It repeated a text I never sent. It can sound like someone you love.” The attendant locks the platform gate, posts a warning, and walks you out through the main entrance.'],
    ],
  },
  outcomes: {
    escape: 'You escaped through the staff door and caught a ride home.',
    unknown: 'You boarded the last train and couldn’t get off.',
    rescue: 'You waited for dawn, reported the train, and helped close the platform to keep others safe.',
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
