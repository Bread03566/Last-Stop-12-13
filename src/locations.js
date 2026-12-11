// Horizontal coordinates and engine action bindings for each side-view space.
const spot = (id, x, label, choice) => ({ id, x, label, choice });

export const spaces = {
  arrival: {
    width: 850, name: 'Concourse', spawn: { office: 365 }, start: 115,
    objects: [
      spot('bench', 115, 'Check phone'),
      spot('grille', 244, 'Try street grille'),
      spot('office', 397, 'Station office', 'inspect_office'),
      spot('tickets', 508, 'Check ticket booth'),
      spot('platform', 620, 'Platform', 'visit_platform'),
      spot('corridor', 785, 'Staff corridor', 'find_staff_exit'),
    ],
  },
  office: {
    width: 660, name: 'Night office', spawn: { staff_exit: 568 }, start: 80,
    objects: [
      spot('concourse', 55, 'Concourse', 'return_concourse'),
      spot('cabinet', 142, 'Check filing cabinet'),
      spot('log', 230, 'Read night log'),
      spot('radio', 278, 'Tune desk radio'),
      spot('drawer', 328, 'Open STAFF KEY drawer', 'secure_staff_key'),
      spot('platform', 525, 'Platform', 'visit_platform'),
      spot('corridor', 610, 'Staff corridor', 'secure_staff_key'),
    ],
  },
  platform: {
    width: 925, name: 'Southbound platform', spawn: { carriage: 338, staff_exit: 88, office: 88 }, start: 115,
    objects: [
      spot('corridor', 55, 'Staff corridor', 'find_staff_exit'),
      spot('signboard', 225, 'Check timetable'),
      spot('carriage', 420, 'Look inside', 'inspect_carriage'),
      spot('shelter', 750, 'Wait at the bench', 'wait_until_dawn'),
    ],
  },
  staff_exit: {
    width: 700, name: 'Staff corridor', spawn: { platform: 244, office: 90 }, start: 100,
    objects: [
      spot('office', 58, 'Station office', 'return_office'),
      spot('platform', 212, 'Platform', 'return_platform'),
      spot('lockers', 365, 'Inspect staff lockers'),
      spot('lock', 580, 'Try staff door', 'unlock_exit'),
    ],
  },
  carriage: {
    width: 925, name: 'Carriage threshold', start: 420, min: 308, max: 444,
    objects: [
      spot('back', 338, 'Step back', 'step_back'),
      spot('board', 420, 'Board the train', 'board_train'),
    ],
  },
  ending_escape: { width: 670, name: 'Bakery lane', start: 262, objects: [] },
  ending_unknown: { width: 670, name: 'On board', start: 330, objects: [] },
  ending_rescue: { width: 670, name: 'Southbound platform', start: 319, objects: [] },
};
