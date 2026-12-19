// Sessions from "5-Day Front/Back Recomp Program". rest = seconds after a set.
// { ss: [A, B] } = superset pair: A, 45 s, B, then 2 min (see flow.js).
const E = (name, sets, reps, rir, rest, note = '') => ({ name, sets, reps, rir, rest, note });

const WORKOUTS = {
  mon: { label: 'Mon', title: 'Front A', sub: 'Heavy quads, incline chest, shoulders', items: [
    E('Hack squat (deep)', 3, '6-10', '1-2', 165),
    E('Incline DB press, 30°', 3, '6-10', '1-2', 150, 'Right side sets the reps, left matches'),
    E('Seated DB or machine shoulder press', 3, '8-12', '1-2', 120),
    { ss: [
      E('Leg extension, leaning back', 2, '10-15', '0-1', 0),
      E('Single-arm low-to-high cable fly', 3, '10-15', '0-1', 0, 'Right side first, pause 1 s at top. Set 3 is right-only')] },
    { ss: [
      E('Cable lateral raise', 3, '12-20', '0-1', 0),
      E('Standing calf raise', 2, '8-12', '0-1', 0, 'Pause 2 s at bottom')] },
  ]},
  tue: { label: 'Tue', title: 'Back A', sub: 'Heavy hinge, hip thrust, lats, rear delts', items: [
    E('Romanian deadlift', 3, '6-10', '2', 180),
    E('Lat pulldown', 3, '6-10', '1-2', 120, 'Full stretch at top'),
    E('Chest-supported row', 3, '8-12', '1-2', 120),
    E('Hip thrust', 3, '8-12', '1-2', 120, 'Pause 1 s at top, ribs down'),
    { ss: [
      E('Seated leg curl', 3, '8-12', '0-1', 0, 'Lean torso forward'),
      E('Reverse cable fly', 3, '12-20', '0-1', 0, 'Elbows wide, thumbs down, no shrug')] },
    E('Hanging leg raise', 2, '10-15', '1', 90, 'Curl the pelvis up, no swinging'),
  ]},
  thu: { label: 'Thu', title: 'Front B', sub: 'Flat press, leg press, pec deck, laterals', items: [
    E('Flat DB press, elbows tucked', 3, '6-10', '1-2', 150, 'Right side sets the reps, left matches'),
    E('Leg press, deep', 3, '8-12', '1-2', 150, 'Feet high and wide for glutes'),
    E('Seated machine shoulder press', 2, '8-12', '1-2', 120),
    { ss: [
      E('Leg extension, leaning back', 2, '10-15', '0-1', 0, 'Lengthened partials after last set'),
      E('Pec deck', 3, '10-15', '0-1', 0, 'Pause 1 s in the stretch')] },
    { ss: [
      E('Machine or DB lateral raise', 3, '12-20', '0-1', 0),
      E('Calf raise', 2, '10-15', '0-1', 0)] },
    E('Pallof press', 2, '10-12 per side', '1', 60, 'Anti-rotation, no weighted side bends'),
  ]},
  fri: { label: 'Fri', title: 'Back B', sub: 'Curls, pull-ups, glute back extension, rear delts', items: [
    E('Seated leg curl', 3, '8-12', '0-1', 120),
    E('Pull-up or chin-up', 3, '6-10', '1-2', 150, 'Or wide-grip pulldown'),
    E('Seated cable row', 3, '8-12', '1-2', 120),
    E('45° back extension, glute focus', 3, '10-15', '1-2', 120, 'Round upper back slightly, squeeze glutes at top'),
    { ss: [
      E('Hip abduction machine', 3, '15-25', '0-1', 0, 'Lean forward'),
      E('Incline DB curl', 3, '8-12', '0-1', 0)] },
    { ss: [
      E('Reverse pec deck', 3, '12-20', '0-1', 0),
      E('Cable lateral raise', 2, '15-25', '0-1', 0)] },
  ]},
  sat: { label: 'Sat', title: 'Shoulders, upper chest, rear delts, core', sub: 'No legs', items: [
    E('Incline Smith or machine press, 30°', 3, '8-12', '1-2', 150, 'Same bench angle as Monday'),
    E('Cable lateral raise', 4, '12-20', '0-1', 90, 'Start from the stretch'),
    { ss: [
      E('Reverse pec deck', 4, '12-20', '0-1', 0),
      E('Cable crunch', 3, '10-15', '0-1', 0)] },
    { ss: [
      E('Lean-away DB lateral raise', 2, '15-25', '0', 0, 'Myo-reps OK'),
      E('Ab wheel rollout', 3, '6-12', '1-2', 0, 'Or hanging leg raise')] },
    E('Face pull', 2, '15-20', '0-1', 60, 'Rope high, finish with hands beside ears'),
  ]},
};

if (typeof module !== 'undefined') module.exports = { WORKOUTS };
