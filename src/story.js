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
