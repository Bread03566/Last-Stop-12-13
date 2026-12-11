const unsentText = 'Pauwi na po, Ma.';

// Lines delivered by exploring and handling objects. The scene graph below
// continues to own navigation, inventory, and the three ending decisions.
export const moments = {
  phone: [['Phone buzzes · Draft to Ma', unsentText], ['Phone · No signal', 'Message unsent.']],
  broadcast: [
    ['Loudspeaker · Crackling voice', unsentText],
    ['Loudspeaker · Recorded warning', 'Huwag sumakay. Do not board the approaching train.'],
  ],
  grille: [['Street grille', 'The padlock is on the other side. A lit window across the lane says PAN DE SAL.']],
  log: [
    ['Night log', 'Three different dates. Every entry is stamped 12:13.'],
    ['Night log · A torn page', '“SA DULO. It used my mother’s voice.”'],
    ['Night log · In blue ink', '“Stayed under the platform lamp. At dawn the train was gone.”'],
  ],
  drawer: [['Staff drawer', 'You take the brass key. An arrow inside the drawer points through the service passage.']],
  drawerEmpty: [['Staff drawer', 'The hook is empty. The key is in your pocket.']],
  threshold: [
    ['Carriage · Ma’s voice', '“Anak, I left the light on.”'],
    ['Threshold', 'That sounds like the Ma who used to wait by your old green gate. You can step back to the platform on your left.'],
  ],
  board: [['Carriage threshold', 'The warning crackles again. The platform is still here. Will you board?']],
  shelter: [['Notice · Unang biyahe / First service', 'The morning crew opens the grille at dawn. Wait here under the lamp?']],
  captions: {
    rain: 'Rain taps on the roof.',
    office: 'The fluorescent tube hums.',
    corridor: 'Traffic murmurs outside.',
    crossing: 'A crossing bell rings beyond the staff door.',
    rail: 'A low rail hum grows into a brake squeal.',
    doors: 'A chime sounds. One door opens. The display reads SA DULO.',
    humming: 'Someone inside is humming Ma’s kitchen song.',
    threshold: 'The humming stops at the threshold.',
    depart: 'The doors close. The train pulls away.',
    dawn: 'The rails fall quiet as daylight reaches the shelter.',
    escape: 'The lock clicks. A baker slides a tray onto the counter.',
  },
  endings: {
    escape: [
      ['Bakery lane · Baker', '“Mainit pa.” He puts a warm pan de sal in your hand.'],
      ['Phone · Message delivered', 'Ma: “I’ll leave the light on.”'],
      ['Phone · 12:14 AM', 'You call anyway. She answers on the first ring. “Kumain ka na?”'],
    ],
    unknown: [
      ['Carriage display · UUWI KA NA', 'The train passes your childhood house. The green gate is whole.'],
      ['Outside · A child in your old slippers', '“Ma! There’s someone on the train.” The child has your face.'],
      ['Inside', 'The train slows. The doors stay shut.'],
    ],
    rescue: [
      ['First shift', 'A woman in a reflective vest brings salabat. She lends you her phone. Ma says she’s coming.'],
      ['First shift · Attendant', '“The warning is my recording. My brother boarded. He thought he heard me calling him.”'],
      ['Night log', 'She writes your name under WAITED FOR HELP. The time she puts down is 12:13.'],
    ],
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
      title: 'The Road Home',
      paragraphs: [
        'The key turns. On the lane, the baker sees you shivering and presses a warm pan de sal into your hand. Your phone catches a signal. The text that the station kept reading finally goes through.',
        'Ma writes back, “I’ll leave the light on.” It’s almost what the train said. You call her anyway. She answers on the first ring and asks if you’ve eaten. By the time you reach the main road, there’s a 12:14 on your phone.'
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
      title: 'The First Shift',
      paragraphs: [
        'By dawn the tracks are empty. A woman in a reflective vest unlocks the grille, pours you a cup of salabat, and lends you her phone. When Ma answers, you tell her where you are. She says she’s coming.',
        'You ask about the two voices. “The warning is my recording,” she says. “I made it after my brother got on. He thought he heard me calling him.” She opens the station log, writes 12:13, and adds your name under the heading WAITED FOR HELP.'
      ],
      ending: 'rescue',
      choices: []
    }
  }
};
