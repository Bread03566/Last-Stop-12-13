const unsentText = 'Pauwi na po, Ma.';

// Lines delivered by exploring and handling objects. The scene graph below
// continues to own navigation, inventory, and the three ending decisions.
export const moments = {
  intro: [
    ['Overtime · 11:48 PM', 'You stayed late at the office to finish overtime. By the time you finally look up from your desk, the floor is dark and empty.'],
    ['You · 11:57 PM', 'I didn’t notice the time at all. If I hurry, I might still catch the last train at Sta. Brigida.'],
    ['Sta. Brigida · 12:09 AM', 'You rush through the rain to the concourse, drop onto a bench to catch your breath, and start texting Ma—before exhaustion pulls your eyes shut.'],
  ],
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
  tickets: [
    ['Ticket booth · Closed', 'Behind the glass sits a half-finished cup of instant coffee and the night guard’s clipboard.'],
    ['Guard’s sticky note', '“11:55 PM — Heard someone humming on Platform 1 after closing. Going to check the tracks.” His pen is still uncapped beside the note.'],
  ],
  cabinet: [
    ['Filing cabinet · Incident folder', 'Three clipped reports from 2021, 2023, and last year. Every single one happened after midnight when a commuter fell asleep on the concourse bench.'],
    ['Station memo', '“REMINDER: Clear the concourse and lock the street grille before 12:10 AM. Do NOT answer any unscheduled arrival on Track 1.”'],
  ],
  radioFound: [
    ['Desk radio · 121.3 MHz', 'Through the hiss, a frantic voice breaks in—it’s the missing night guard. “—if anyone is still inside Sta. Brigida, do NOT board the 12:13 train!”'],
    ['Desk radio · Static', '“It copies the last voice you were thinking of. Either stay under the platform lamp until sunrise, or grab the Staff key from my desk and force the corridor door!”'],
    ['Desk radio · Dead air', 'The frequency collapses into cold rain static. You’re on your own—but now you know how to survive.'],
  ],
  lockers: [
    ['Staff lockers', 'One locker hangs half-open. Inside, the night guard’s flashlight is still switched on, its beam trembling against a taped crew photo.'],
    ['You', 'He didn’t just leave his shift early. Something drew him out onto the platform before I even woke up.'],
  ],
  signboard: [
    ['Departure board', 'Every scheduled train ended at 11:45 PM. Only the bottom line flickers: 12:13 AM — SA DULO.'],
    ['You', 'There is no 12:13 service on the timetable. Whatever is pulling into Platform 1 shouldn’t be here.'],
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
    introOffice: 'Keyboard clicks fade into the hum of an empty office.',
    introRush: 'Rain lashes the street as you hurry toward Sta. Brigida.',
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
      ['Bakery lane · Outside', 'The rusted bolt finally snaps back! You shove the staff door open and stumble into the rain as the heavy stillness of Sta. Brigida breaks behind you.'],
      ['Phone · 12:14 AM', 'Your phone buzzes as signal bars flood back. You finally hit send on your text to Ma—then quickly book an Angkas mototaxi to pick you up by the corner bakery.'],
      ['Corner bakery · Baker', 'The baker waves you under his awning and presses a warm pan de sal into your hand. “You came out of the staff door? That station locked up at midnight—nobody’s seen the guard since.”'],
      ['Angkas rider · Curbside', 'Headlights slice through the rain as a cyan-helmeted Angkas rider pulls up and hands you a spare helmet. “Going home, boss? Good thing you got out of there. Hop on!”'],
      ['Loudspeaker · Fading behind you', 'Across the wet lane, the station speaker crackles one last time with a hollow echo. The rider shakes his head, revs the throttle, and nods toward the main road.'],
      ['Main road · Heading home', 'You click the helmet strap, climb on behind the rider, and speed off into the Manila night. In your pocket, your phone buzzes—Ma replied: “Ingat ka, anak. I’ll wait by the gate.”'],
    ],
    unknown: [
      ['Inside the carriage · Heavy aura', 'The doors seal shut behind you. A heavy, freezing aura presses down on the carriage as the overhead lights flicker and dim.'],
      ['Empty carriage', 'You walk down the aisle—every single bench is empty. You are the only living person on board. Whatever called in Ma’s voice was a spirit luring you inside.'],
      ['The spirit in the aisle', 'A pale figure drifts at the far end of the car. Outside the windows, your street blurs and stretches into an endless, pitch-black tunnel.'],
      ['Eerie whisper', '“You can’t escape here. You will be stuck here forever.” The doors refuse to budge as the train vanishes into the dark.'],
      ['Sta. Brigida · 05:42 AM', 'At dawn, the morning staff unlocks the station and stops cold. You are slumped motionless on the concourse bench—gone without a sound inside a locked station with no guard on duty.'],
      ['Phone · Still glowing', 'Beside your hand on the bench, your phone screen still glows in the quiet morning light. The message to Ma never went through.'],
    ],
    rescue: [
      ['Under the shelter lamp', 'You steady your breathing and refuse to look at the open doors. After a long, suffocating silence, the 12:13 train chimes once and pulls away into the rain without you.'],
      ['Dawn · First shift staff', 'Sunlight finally spills over the tracks. The morning staff unlocks the gate and stops short when she sees you under the lamp. “Excuse me—why are you still here at the station?”'],
      ['You', '“I worked overtime and tried to catch the last train. I woke up at 12:13 AM—the gate was chained, the loudspeaker repeated a text I never sent, and an empty train pulled in using my mother’s voice.”'],
      ['First shift · Shocked', 'Her eyes go wide. “Wait—that’s impossible. The station is supposed to be completely empty after closing, and a night guard should have been here all night. That’s weird… there was no guard at all?”'],
      ['You', '“His clipboard and half-drunk coffee were still inside the booth. His note said he went to check singing on Platform 1 right before midnight.” She pales and immediately radios control.'],
      ['First shift · Relieved', 'After sealing Platform 1, she lets out a shaky sigh of relief. “Thank goodness you stayed under the lamp. There’s no train scheduled at 12:13—we don’t know what would have happened if you’d taken it.”'],
      ['Night log', 'You write down everything you heard in the night log so the crew can warn future late commuters and investigate what happened to the guard.'],
      ['First shift · Coffee on the house', 'She returns from the staff counter and hands you a steaming cup of coffee. “Here—it’s on the house. Take a breather and get some rest once you’re home. You’ve had a long night.”'],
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
