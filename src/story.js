export const story = {
  title: 'The Last Train',
  startSceneId: 'arrival',
  items: { staff_key: 'Staff key' },
  scenes: {
    arrival: {
      title: '12:13 AM',
      paragraphs: [
        'Your last clear memory is waking on a wooden bench. Now the station clock reads 12:13 AM, and the main entrance is chained shut. Beyond its glass, the street lamps shine on an empty road.',
        'A train hums somewhere in the dark. The loudspeaker crackles: “Passengers are advised not to board the approaching service.” Light spills from the station office. A sign beside it points toward a staff exit.'
      ],
      ending: null,
      choices: [
        { id: 'inspect_office', label: 'Explore the station office', target: 'office', requires: [], grants: [], blockedReason: '' },
        { id: 'visit_platform', label: 'Look along the platform', target: 'platform', requires: [], grants: [], blockedReason: '' },
        { id: 'find_staff_exit', label: 'Follow the staff-exit signs', target: 'staff_exit', requires: [], grants: [], blockedReason: '' }
      ]
    },
    office: {
      title: 'The Night Office',
      paragraphs: [
        'The office smells of paper and cold tea. A drawer bears a brass label: STAFF KEY. Beside it, a hand-drawn plan shows the staff door opening onto the public road. The radio offers only a soft hiss.',
        'A note under the desk lamp reads: “Morning crew arrives at first light. If the unlisted train calls, stay on the platform.” The platform is visible through a wired-glass window; its lamps are still burning.'
      ],
      ending: null,
      choices: [
        { id: 'secure_staff_key', label: 'Make sure you have the staff key; head to the staff exit', target: 'staff_exit', requires: [], grants: ['staff_key'], blockedReason: '' },
        { id: 'return_concourse', label: 'Return to the entrance hall', target: 'arrival', requires: [], grants: [], blockedReason: '' },
        { id: 'visit_platform', label: 'Go out to the platform', target: 'platform', requires: [], grants: [], blockedReason: '' }
      ]
    },
    platform: {
      title: 'An Unlisted Service',
      paragraphs: [
        'A silver train stands beside the platform without a destination on its display. No driver appears behind the front window. An open carriage door gives onto warm light, but the windows reflect no one at all.',
        'The announcement repeats its warning against boarding. Farther down, a shelter holds a bench beneath a working lamp. A posted timetable confirms that the first morning staff arrive at dawn. The staff-exit signs point back toward the office.'
      ],
      ending: null,
      choices: [
        { id: 'inspect_carriage', label: 'Examine the open carriage doorway', target: 'carriage', requires: [], grants: [], blockedReason: '' },
        { id: 'find_staff_exit', label: 'Try the staff exit', target: 'staff_exit', requires: [], grants: [], blockedReason: '' },
        { id: 'wait_until_dawn', label: 'Stay in the lit shelter and wait until dawn', target: 'ending_rescue', requires: [], grants: [], blockedReason: '' }
      ]
    },
    staff_exit: {
      title: 'The Staff Door',
      paragraphs: [
        'At the end of a short corridor, a steel door carries a STAFF ONLY sign. Its lock has a small brass surround. Through a narrow window you can see the public road and the steady amber glow of a crossing signal.',
        'A notice says the staff key is kept in the office drawer. The corridor remains open behind you, leading back to the office and the lit platform.'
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
        'You stand on the platform beside the open door. Inside, every seat is empty. A route map above the aisle lists places you have never heard of, ending with a blank white square. Somewhere beyond the carriage, a bell rings once.',
        'The warning is still audible behind you. Nothing blocks your return to the shelter. If you step aboard, this unlisted train may carry you somewhere no timetable can explain.'
      ],
      ending: null,
      choices: [
        { id: 'board_train', label: 'Board the strange train and accept the unknown destination', target: 'ending_unknown', requires: [], grants: [], blockedReason: '' },
        { id: 'step_back', label: 'Step back and return to the platform', target: 'platform', requires: [], grants: [], blockedReason: '' }
      ]
    },
    ending_escape: {
      title: 'The Road Home',
      paragraphs: [
        'The staff key turns with an ordinary, reassuring click. You push the door open and step onto the road. Cold air carries the smell of wet pavement. Behind you, the station loudspeaker falls silent.',
        'At the crossing, you look back. The silver train has gone, though you never heard it leave. You keep walking toward the first light in a bakery window. Whatever happened inside the station, the way home belongs to you again.'
      ],
      ending: 'escape',
      choices: []
    },
    ending_unknown: {
      title: 'Beyond the Timetable',
      paragraphs: [
        'You step aboard. The doors close gently, and the platform slides away without a sound. For a moment, your reflection appears in the window. Behind it, the station clock still reads 12:13.',
        'Then the glass brightens with a landscape of pale fields beneath unfamiliar stars. The blank square on the route map fills with a name you almost remember. You take a seat as the train carries you toward it, beyond every journey you had planned.'
      ],
      ending: 'unknown',
      choices: []
    },
    ending_rescue: {
      title: 'The First Shift',
      paragraphs: [
        'You settle beneath the shelter lamp and let the night pass. At some point the silver train slips away. You watch the empty track until the sky begins to pale and the station windows turn gold.',
        'A worker in a bright jacket unlocks the entrance and calls to you. She brings warm tea from the office and helps you arrange a ride home. When you mention the unlisted service, she checks the timetable twice. For now, daylight and another human voice are answer enough.'
      ],
      ending: 'rescue',
      choices: []
    }
  }
};
