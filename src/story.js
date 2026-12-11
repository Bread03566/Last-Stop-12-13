export const story = {
  title: 'Unwritten Paths',
  startSceneId: 'arrival',
  items: { staff_key: 'Staff key' },
  scenes: {
    arrival: {
      title: '12:13 AM',
      paragraphs: [
        'The clock at Sta. Brigida Station still reads 12:13 AM. Before dozing off on the bench, you started a text to Ma: “Pauwi na po.” The message is unsent, the grille is chained, and the Manila street beyond it has gone quiet.',
        'The rail begins to hum. “Huwag sumakay,” the loudspeaker crackles. “Do not board the approaching train.” The station office is lit. Beside it, a sign points to a staff exit.'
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
        'A dusty PNR poster hangs above the night log. One entry reads, “12:13. Display: SA DULO. Heard my own mother calling from the second car.” A note underneath says to wait under the platform lamp until the morning crew arrives.',
        'The desk drawer is marked STAFF KEY. A sketch taped to the desk shows the staff door opening onto the lane by the crossing, past the station grille.'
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
        'A silver commuter train sits beside the yellow line. Its destination display reads SA DULO, “to the end.” You look for its reflection in the rainwater between the rails. You see only the station roof.',
        'The boarding warning repeats. Farther down, a working lamp lights the shelter bench and a notice about the crew reporting at dawn. The staff-exit arrows point back toward the office.'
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
        'The staff door is steel with a brass lock. Through its narrow window, a crossing signal blinks over the lane. You can make out the pan de sal bakery across it, the one beside the tricycle stand.',
        'A note taped at eye level directs staff to the key drawer in the office. That way is still open, and the light from the platform reaches the other end of the corridor.'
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
        'From the platform you can see blue plastic seats and empty hand straps. The display still reads SA DULO. Then Ma’s voice comes from the carriage speaker, reading your unsent text aloud. She clears her throat just as she does before calling you in out of the rain.',
        'Behind you, the station speaker repeats its warning. The shelter lamp is still on. You can step back now, or board and find out where this train thinks home is.'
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
        'The staff key turns. Out on the lane, you hear water dripping from a tricycle’s vinyl roof. A baker slides a tray of pan de sal into the lit window. Your phone catches a signal and the message finally goes through.',
        'Ma replies, “Dahan-dahan lang. Take your time.” Behind the crossing gate, the tracks are empty. You tuck the phone away and keep walking.'
      ],
      ending: 'escape',
      choices: []
    },
    ending_unknown: {
      title: 'Beyond the Timetable',
      paragraphs: [
        'The doors shut. Sta. Brigida slips past the window, then slips past again with the clock still at 12:13. The display over the aisle changes from SA DULO to UUWI KA NA. You’re going home.',
        'Outside, you see the old green gate of your childhood house. That gate was torn down years ago. Someone on the other side knocks three times, the way Ma always did when her hands were full. The train begins to slow.'
      ],
      ending: 'unknown',
      choices: []
    },
    ending_rescue: {
      title: 'The First Shift',
      paragraphs: [
        'You stay under the shelter lamp until daylight reaches the rails. A woman in a reflective vest unlocks the grille and says, “Buti naghintay ka. Good thing you waited.” She hands you a cup of salabat and lets you use her phone to call Ma.',
        'When you tell her about SA DULO, she opens the night log to a clean line and asks what time you saw it. Before you can answer, she writes 12:13.'
      ],
      ending: 'rescue',
      choices: []
    }
  }
};
