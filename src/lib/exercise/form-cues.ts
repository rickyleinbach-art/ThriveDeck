// Technique cues for the seeded movements: how to set up, how to execute, and
// the faults that actually show up under load.
//
// Modelled on `src/lib/peptides/reference-detail.ts`, and it borrows that
// file's discipline:
//  1. An exercise with nothing worth saying gets NO entry. The library says so
//     rather than padding the page with filler. Most cardio is in that bucket
//     — "run" does not need three bullets of setup.
//  2. Keyed by the exercise NAME, normalised, because `Exercise` has no slug.
//     A custom exercise named exactly like a seeded one picks the cues up too,
//     which is the behaviour you want.
//
// These are general strength-training technique cues, not rehabilitation or
// medical instruction. They describe the common form of a lift; they are not a
// substitute for a coach watching you move, and they assume no injury or
// restriction. Nothing here is prescriptive about load, volume or frequency.

export type FormCues = {
  /** Getting into position before the first rep. */
  setup: string[];
  /** The rep itself, in order. */
  execution: string[];
  /** What usually goes wrong, and what it costs. */
  faults: string[];
};

/** Names are normalised so lookup survives casing and stray whitespace. */
function key(name: string): string {
  return name.trim().toLowerCase();
}

const CUES: Record<string, FormCues> = {
  // ---- Squat pattern -------------------------------------------------
  "barbell back squat": {
    setup: [
      "Bar on the upper back, not the neck — shelf it on the rear delts.",
      "Hands as narrow as your shoulders allow without pain; elbows under the bar.",
      "Feet about shoulder width, toes turned out 15–30°.",
    ],
    execution: [
      "Brace as if about to be punched, then break at the hips and knees together.",
      "Descend until the hip crease passes below the knee, if your range allows.",
      "Drive up with the whole foot, keeping the bar over mid-foot throughout.",
    ],
    faults: [
      "Knees collapsing inward — usually weak abduction, or simply too much load.",
      "Hips shooting up first, turning the squat into a bent-over good morning.",
      "Heels lifting, which pushes the bar forward of mid-foot.",
    ],
  },
  "front squat": {
    setup: [
      "Bar in the front rack across the shoulders; fingers under it only as hooks.",
      "Elbows high — upper arms roughly parallel to the floor.",
      "Stance slightly narrower than a back squat.",
    ],
    execution: [
      "Keep the torso as upright as you can; the bar must stay over mid-foot.",
      "Descend straight down, knees tracking over the toes.",
      "Lead out of the hole with the elbows, not the hips.",
    ],
    faults: [
      "Elbows dropping, which rounds the upper back and dumps the bar forward.",
      "Gripping the bar in the palm instead of letting it rest on the shoulders.",
      "Rising hips first — the bar falls off the rack almost immediately.",
    ],
  },
  "goblet squat": {
    setup: [
      "Hold a kettlebell or dumbbell at chest height, close to the sternum.",
      "Elbows tucked in, pointing down.",
      "Feet shoulder width, toes slightly out.",
    ],
    execution: [
      "Sit between the hips, letting the elbows pass inside the knees.",
      "Keep the chest tall — the counterweight makes this easier than a barbell.",
      "Stand by pushing the floor away.",
    ],
    faults: [
      "Letting the weight drift away from the chest, which pulls you forward.",
      "Bouncing out of the bottom instead of controlling the turnaround.",
      "Rounding the lower back at the bottom when range is forced.",
    ],
  },
  "bulgarian split squat": {
    setup: [
      "Rear foot on a bench at roughly knee height, laces down or toes down.",
      "Front foot far enough forward that the shin stays near vertical at the bottom.",
      "Weights at the sides, or one in the front rack.",
    ],
    execution: [
      "Drop straight down — the rear leg is a kickstand, not a pushing leg.",
      "Stop when the rear knee is just off the floor.",
      "Drive through the front heel to stand.",
    ],
    faults: [
      "Front foot too close, which forces the knee far past the toes.",
      "Pushing off the back foot, which turns it into an awkward lunge.",
      "Torso twisting toward the working side.",
    ],
  },
  "walking lunge": {
    setup: [
      "Dumbbells at the sides, shoulders back.",
      "Stand tall with feet hip width.",
      "Pick a clear lane — this one travels.",
    ],
    execution: [
      "Step out far enough that the front shin stays near vertical.",
      "Lower until the back knee is just off the floor.",
      "Push through the front heel and step directly into the next rep.",
    ],
    faults: [
      "Short steps, which load the front knee instead of the hip.",
      "Letting the back knee crash into the floor.",
      "Leaning forward over the front thigh.",
    ],
  },
  "leg press": {
    setup: [
      "Back and hips flat against the pad — no gap at the lower back.",
      "Feet mid-platform, about shoulder width.",
      "Release the safeties only once braced.",
    ],
    execution: [
      "Lower under control until the knees reach about 90°, or your range allows.",
      "Press through the whole foot.",
      "Stop just short of locking the knees out.",
    ],
    faults: [
      "Hips curling off the pad at the bottom — the lower back rounds under load.",
      "Slamming into full lockout.",
      "Hands pulling on the knees to assist.",
    ],
  },
  "leg extension": {
    setup: [
      "Knee joint lined up with the machine's pivot.",
      "Pad resting on the lower shin, not across the foot.",
      "Sit back into the seat.",
    ],
    execution: [
      "Extend smoothly to near lockout.",
      "Pause briefly at the top.",
      "Lower under control rather than letting the stack drop.",
    ],
    faults: [
      "Swinging the torso to start the rep.",
      "Pivot misaligned, which shears the knee instead of loading the quad.",
      "Letting the weight free-fall on the way down.",
    ],
  },
  "leg curl": {
    setup: [
      "Knee joint on the machine's pivot.",
      "Pad just above the heels.",
      "Hips flat — do not let them rise.",
    ],
    execution: [
      "Curl the heels toward the glutes.",
      "Squeeze at the shortest position.",
      "Return slowly; the lengthened half is the useful half here.",
    ],
    faults: [
      "Hips lifting off the pad to add range.",
      "Jerking the first few degrees with the lower back.",
      "Cutting the return short.",
    ],
  },
  "calf raise": {
    setup: [
      "Balls of the feet on the platform, heels free.",
      "Knees straight for the gastrocnemius, bent for the soleus.",
      "Stand tall.",
    ],
    execution: [
      "Drop the heels for a full stretch.",
      "Rise as high onto the toes as possible.",
      "Pause at both ends — this one is easy to bounce.",
    ],
    faults: [
      "Bouncing on the Achilles instead of contracting.",
      "Short range at the bottom.",
      "Ankles rolling outward under load.",
    ],
  },

  // ---- Hinge pattern -------------------------------------------------
  deadlift: {
    setup: [
      "Bar over mid-foot, roughly an inch from the shins.",
      "Grip just outside the knees; take the slack out of the bar before pulling.",
      "Hips higher than a squat, lower than a stiff-leg — shoulders just in front of the bar.",
    ],
    execution: [
      "Brace hard, then push the floor away rather than yanking the bar up.",
      "Keep the bar in contact with the legs the whole way.",
      "Finish by standing tall — squeeze the glutes, do not lean back.",
    ],
    faults: [
      "Hips rising before the bar moves, which turns it into a stiff-leg pull.",
      "Bar drifting forward of mid-foot, multiplying the load on the lower back.",
      "Jerking it off the floor into a rounded upper back.",
    ],
  },
  "romanian deadlift": {
    setup: [
      "Start standing, bar at the hips — this one begins at the top.",
      "Soft knees, fixed throughout. It is a hinge, not a squat.",
      "Shoulders pulled down and back.",
    ],
    execution: [
      "Push the hips backward, letting the bar slide down the thighs.",
      "Stop when the hamstrings reach their stretch, usually just below the knee.",
      "Drive the hips forward to return.",
    ],
    faults: [
      "Bending the knees more as you descend, which makes it a deadlift.",
      "Letting the bar drift away from the legs.",
      "Chasing depth past the point where the lower back rounds.",
    ],
  },
  "hip thrust": {
    setup: [
      "Shoulder blades on a bench, bar across the hips with a pad.",
      "Feet flat, far enough out that the shins are vertical at the top.",
      "Tuck the chin and keep the ribs down.",
    ],
    execution: [
      "Drive through the heels until the torso is parallel to the floor.",
      "Squeeze the glutes hard at the top.",
      "Lower under control without resting the bar.",
    ],
    faults: [
      "Hyperextending the lower back at the top instead of finishing with the glutes.",
      "Feet too close, which turns it into a quad exercise.",
      "Chin lifting, which drags the back into extension.",
    ],
  },
  "glute bridge": {
    setup: [
      "Lie on the floor, knees bent, feet flat and hip width.",
      "Arms at the sides.",
      "Ribs down, lower back flat before you start.",
    ],
    execution: [
      "Push through the heels and lift to a straight line from knee to shoulder.",
      "Pause and squeeze at the top.",
      "Lower without fully relaxing between reps.",
    ],
    faults: [
      "Arching the lower back to fake height.",
      "Pushing through the toes.",
      "Knees falling apart or caving in.",
    ],
  },
  "kettlebell swing": {
    setup: [
      "Bell a foot or so in front, feet slightly wider than the shoulders.",
      "Hinge to grip it, shoulders packed, back flat.",
      "Hike the bell back between the legs to start.",
    ],
    execution: [
      "Snap the hips forward — the arms only steer, they do not lift.",
      "Float the bell to roughly chest height; the hips do the work.",
      "Let it fall, hinge, and go straight into the next rep.",
    ],
    faults: [
      "Squatting the bell up instead of hinging.",
      "Lifting with the shoulders, which turns it into a front raise.",
      "Letting the bell drop below the knees into a rounded back.",
    ],
  },

  // ---- Horizontal press ----------------------------------------------
  "bench press": {
    setup: [
      "Eyes under the bar, shoulder blades pinched down and back.",
      "Feet flat and driving into the floor; keep a natural arch, not a forced one.",
      "Grip so the forearms are vertical at the bottom.",
    ],
    execution: [
      "Unrack and take the bar over the shoulders, not the face.",
      "Lower to the lower chest, elbows at roughly 45–75° from the torso.",
      "Press back up and slightly toward the face, finishing over the shoulders.",
    ],
    faults: [
      "Elbows flared to 90°, which loads the shoulder joint rather than the chest.",
      "Bouncing the bar off the ribcage.",
      "Shoulder blades coming unpinched, losing the stable base.",
    ],
  },
  "incline bench press": {
    setup: [
      "Bench at 15–30°. Steeper turns it into a shoulder press.",
      "Shoulder blades retracted against the pad.",
      "Feet flat on the floor.",
    ],
    execution: [
      "Lower to the upper chest, just below the collarbone.",
      "Keep the forearms vertical at the bottom.",
      "Press up and slightly back.",
    ],
    faults: [
      "Bench set too steep, moving the work to the front delts.",
      "Flaring the elbows wide.",
      "Hips lifting off the bench to grind a rep.",
    ],
  },
  "dumbbell bench press": {
    setup: [
      "Sit with the dumbbells on the thighs, then kick them back as you lie down.",
      "Shoulder blades pinched, wrists stacked over the elbows.",
      "Start with the bells just outside the chest.",
    ],
    execution: [
      "Lower under control until you feel a stretch across the chest.",
      "Press up and slightly together without clanging them.",
      "Keep the wrists neutral throughout.",
    ],
    faults: [
      "Letting the bells drift toward the head at the top.",
      "Dropping too deep and hanging on the shoulder capsule.",
      "Wrists bending back under the load.",
    ],
  },
  "push-up": {
    setup: [
      "Hands just outside shoulder width, under the shoulders.",
      "Body in one line from heel to head; ribs down, glutes on.",
      "Fingers spread, pushing the floor away.",
    ],
    execution: [
      "Lower until the chest is just off the floor.",
      "Elbows at about 45° from the torso, not flared to the sides.",
      "Press back up and finish with the shoulder blades spread.",
    ],
    faults: [
      "Hips sagging, which turns it into a lower-back exercise.",
      "Head poking forward to touch down first.",
      "Partial range — stopping well short of the floor.",
    ],
  },
  dip: {
    setup: [
      "Hands on the bars, arms locked, shoulders pulled down away from the ears.",
      "Lean the torso forward slightly for chest emphasis, stay upright for triceps.",
      "Legs still — crossing the ankles helps.",
    ],
    execution: [
      "Lower until the upper arms are roughly parallel to the floor.",
      "Keep the elbows tracking back, not flaring wide.",
      "Press back to lockout.",
    ],
    faults: [
      "Dropping below a comfortable shoulder range, which strains the joint.",
      "Shrugging — letting the shoulders ride up to the ears at the bottom.",
      "Swinging the legs to generate momentum.",
    ],
  },

  // ---- Vertical press ------------------------------------------------
  "overhead press": {
    setup: [
      "Bar on the front delts, grip just outside the shoulders.",
      "Elbows slightly in front of the bar.",
      "Glutes and abs tight — the torso is the platform.",
    ],
    execution: [
      "Move the head back slightly so the bar travels straight up past the chin.",
      "Press until the elbows lock, then push the head back through.",
      "Finish with the bar over the mid-foot, not in front of it.",
    ],
    faults: [
      "Pressing around the face instead of moving the head out of the way.",
      "Leaning back into an arch, turning it into a standing incline press.",
      "Letting the ribs flare, which loses the brace.",
    ],
  },
  "dumbbell shoulder press": {
    setup: [
      "Bells at shoulder height, palms forward or slightly turned in.",
      "Seated or standing with ribs down and abs braced.",
      "Wrists stacked over the elbows.",
    ],
    execution: [
      "Press up and slightly in, without clashing the bells at the top.",
      "Lock out with the biceps near the ears.",
      "Lower under control to the start.",
    ],
    faults: [
      "Arching the lower back to press heavier.",
      "Elbows drifting behind the body at the bottom.",
      "Cutting the descent short.",
    ],
  },
  "lateral raise": {
    setup: [
      "Light dumbbells — this one is almost always loaded too heavy.",
      "Slight forward lean, elbows very slightly bent.",
      "Shoulders down.",
    ],
    execution: [
      "Lift out to the sides, leading with the elbows.",
      "Stop at about shoulder height.",
      "Lower slowly; the way down is most of the stimulus.",
    ],
    faults: [
      "Swinging the torso to throw the weights up.",
      "Shrugging, which hands the work to the traps.",
      "Going well above shoulder height.",
    ],
  },
  "face pull": {
    setup: [
      "Rope at roughly face height.",
      "Step back until there is tension at full stretch.",
      "Palms facing in, thumbs back.",
    ],
    execution: [
      "Pull the rope toward the forehead, splitting the hands apart.",
      "Finish with the upper arms in line with the shoulders and elbows high.",
      "Return under control.",
    ],
    faults: [
      "Pulling into the chest, which makes it a row.",
      "Leaning back to use bodyweight.",
      "Too much load, so the elbows drop and the lats take over.",
    ],
  },

  // ---- Horizontal pull -----------------------------------------------
  "barbell row": {
    setup: [
      "Hinge to roughly 45° or lower, back flat.",
      "Bar hanging under the shoulders, grip just outside the knees.",
      "Brace hard — the torso must not move during the set.",
    ],
    execution: [
      "Pull the bar to the lower ribs or navel.",
      "Lead with the elbows, driving them back and in.",
      "Lower under control to a full stretch.",
    ],
    faults: [
      "The torso rising rep by rep until it is almost upright.",
      "Yanking with the lower back instead of the lats.",
      "Shrugging the bar up with the traps.",
    ],
  },
  "seated cable row": {
    setup: [
      "Feet braced, knees slightly bent.",
      "Sit tall with the arms extended, letting the shoulders stretch forward.",
      "Chest up.",
    ],
    execution: [
      "Pull the handle to the navel, elbows close to the body.",
      "Squeeze the shoulder blades together at the end.",
      "Let the arms extend fully on the return.",
    ],
    faults: [
      "Rocking the torso back and forth to move the stack.",
      "Stopping short on the stretch.",
      "Shrugging at the end of the pull.",
    ],
  },

  // ---- Vertical pull -------------------------------------------------
  "pull-up": {
    setup: [
      "Overhand grip, roughly shoulder width or slightly wider.",
      "Hang with the shoulders active, not fully slack.",
      "Ribs down, legs still.",
    ],
    execution: [
      "Start by pulling the shoulder blades down and back.",
      "Pull until the chin clears the bar, chest toward the bar.",
      "Lower all the way to a full hang.",
    ],
    faults: [
      "Kipping — swinging the hips to generate momentum.",
      "Stopping short of a full hang between reps.",
      "Shoulders shrugging up at the bottom.",
    ],
  },
  "chin-up": {
    setup: [
      "Underhand grip, about shoulder width.",
      "Active hang, shoulders down.",
      "Core braced.",
    ],
    execution: [
      "Pull the elbows down to the ribs.",
      "Chin over the bar, chest high.",
      "Control the descent to a full hang.",
    ],
    faults: [
      "Swinging to get through sticking points.",
      "Wrists bent back hard under load.",
      "Half reps at the bottom.",
    ],
  },
  "lat pulldown": {
    setup: [
      "Thighs locked under the pad so you cannot lift off.",
      "Grip slightly wider than the shoulders.",
      "Sit tall with a slight backward lean, held throughout.",
    ],
    execution: [
      "Pull the bar to the upper chest, leading with the elbows.",
      "Squeeze the lats at the bottom.",
      "Let the bar rise all the way until the lats stretch.",
    ],
    faults: [
      "Pulling behind the neck, which stresses the shoulder for no extra benefit.",
      "Leaning further back each rep until it becomes a row.",
      "Hauling with the biceps and arms only.",
    ],
  },

  // ---- Arms ----------------------------------------------------------
  "biceps curl": {
    setup: [
      "Dumbbells at the sides, palms forward.",
      "Elbows pinned to the ribs.",
      "Stand tall, ribs down.",
    ],
    execution: [
      "Curl without letting the elbows travel forward.",
      "Squeeze at the top.",
      "Lower slowly to full extension.",
    ],
    faults: [
      "Swinging the torso to start each rep.",
      "Elbows drifting forward, bringing the front delts in.",
      "Cutting the bottom half of the range.",
    ],
  },
  "hammer curl": {
    setup: [
      "Dumbbells at the sides, palms facing in, thumbs up.",
      "Elbows close to the body.",
      "Shoulders back.",
    ],
    execution: [
      "Curl with the palms staying neutral throughout.",
      "Stop just short of the front delt.",
      "Lower under control.",
    ],
    faults: [
      "Rotating the wrist, which makes it an ordinary curl.",
      "Using the shoulders to swing the weight.",
      "Leaning back at the top.",
    ],
  },
  "triceps pushdown": {
    setup: [
      "Cable set high, rope or bar at chest height.",
      "Elbows tucked at the sides and kept there.",
      "Slight forward lean, feet staggered.",
    ],
    execution: [
      "Extend the elbows until the arms are straight.",
      "Spread the rope at the bottom if using one.",
      "Let the forearms return to about 90° without the elbows drifting up.",
    ],
    faults: [
      "Elbows flaring away from the body.",
      "Leaning over the bar to push bodyweight through it.",
      "Shoulders rolling forward at the bottom.",
    ],
  },
  "skull crusher": {
    setup: [
      "Lie on a bench, bar or EZ-bar over the shoulders.",
      "Elbows pointing up, roughly shoulder width.",
      "Wrists stacked.",
    ],
    execution: [
      "Bend only at the elbows, lowering toward the forehead or just behind it.",
      "Keep the upper arms still.",
      "Extend back to the start without locking out hard.",
    ],
    faults: [
      "Upper arms swinging back, turning it into a pullover.",
      "Flaring the elbows wide.",
      "Going too heavy and losing control near the head.",
    ],
  },

  // ---- Core ----------------------------------------------------------
  crunch: {
    setup: [
      "Knees bent, feet flat, hands at the temples or across the chest.",
      "Lower back in contact with the floor.",
      "Chin a fist's width from the chest.",
    ],
    execution: [
      "Curl the ribs toward the hips — it is a short movement.",
      "Pause at the top.",
      "Lower under control without fully relaxing.",
    ],
    faults: [
      "Pulling on the head with the hands.",
      "Trying to sit all the way up, which brings in the hip flexors.",
      "Rushing, so momentum does the work.",
    ],
  },
  "hanging leg raise": {
    setup: [
      "Hang from a bar, shoulders active rather than fully slack.",
      "Legs together, ribs down.",
      "Start without any swing.",
    ],
    execution: [
      "Raise the legs by curling the pelvis up, not just by bending the hips.",
      "Lift to the height you can control — bent knees is a fine regression.",
      "Lower slowly to a dead stop.",
    ],
    faults: [
      "Swinging between reps and using the rebound.",
      "Only hinging at the hip, so the abs barely work.",
      "Dropping the legs and bouncing out of the bottom.",
    ],
  },
  "russian twist": {
    setup: [
      "Sit with knees bent, leaning back to about 45°.",
      "Spine long, not rounded.",
      "Hold a weight at the chest, or keep the feet down to regress.",
    ],
    execution: [
      "Rotate from the ribcage, not just by moving the arms.",
      "Pause briefly at each side.",
      "Keep the hips facing forward.",
    ],
    faults: [
      "Waving the arms while the torso stays still.",
      "Rounding the lower back into a C shape.",
      "Going fast enough that momentum carries each rep.",
    ],
  },
  "ab wheel rollout": {
    setup: [
      "Kneel with the wheel under the shoulders.",
      "Ribs down, glutes squeezed, lower back flat.",
      "Start from a hollow position, not a neutral one.",
    ],
    execution: [
      "Roll out only as far as you can hold the lower back flat.",
      "Keep the hips and shoulders moving together.",
      "Pull back by bracing, not by piking the hips.",
    ],
    faults: [
      "Lower back arching as the wheel travels out — the main reason this hurts people.",
      "Piking the hips up to return.",
      "Rolling further than the brace can hold.",
    ],
  },
  "farmer's carry": {
    setup: [
      "Heavy weight in each hand, picked up with a flat back.",
      "Shoulders down and back, ribs stacked over the hips.",
      "Pick a clear path before you start.",
    ],
    execution: [
      "Walk with short, deliberate steps.",
      "Keep the torso tall and square — do not let one side dip.",
      "Breathe; do not hold one long brace for the whole carry.",
    ],
    faults: [
      "Shoulders rolling forward and the upper back rounding.",
      "Leaning away from the heavier side.",
      "Setting the weights down by dumping rather than hinging.",
    ],
  },

  // ---- Conditioning worth cueing -------------------------------------
  "rowing machine": {
    setup: [
      "Straps over the widest part of the foot; heel height set so you can reach the catch.",
      "Damper around 3–5 for most work, not 10.",
      "Shins vertical at the catch, shoulders in front of the hips.",
    ],
    execution: [
      "Drive the legs first, then swing the hips back, then pull the arms in.",
      "Finish with the handle at the lower ribs, elbows past the body.",
      "Reverse it exactly: arms away, hips over, then bend the knees.",
    ],
    faults: [
      "Pulling with the arms before the legs have driven — the most common error by far.",
      "Shooting the hips back while the handle stays put.",
      "Rounding the back at the catch to reach further.",
    ],
  },
  burpees: {
    setup: [
      "Clear space, feet about shoulder width.",
      "Hands ready to plant just outside the feet.",
      "Pick a pace you can repeat.",
    ],
    execution: [
      "Hinge and plant the hands, then jump or step the feet back to a plank.",
      "Chest to the floor for a full burpee, keeping the body in one line.",
      "Drive the feet back under the hips and stand or jump.",
    ],
    faults: [
      "Hips sagging in the plank, which loads the lower back.",
      "Landing hard with locked knees on the jump.",
      "Letting form collapse as the set gets long — slow down instead.",
    ],
  },
  "jump rope": {
    setup: [
      "Rope length: standing on the middle, the handles reach about armpit height.",
      "Elbows close to the ribs.",
      "Stand tall on the balls of the feet.",
    ],
    execution: [
      "Turn the rope with the wrists, not the arms or shoulders.",
      "Jump only an inch or two — just enough to clear.",
      "Land softly through the balls of the feet with soft knees.",
    ],
    faults: [
      "Big arm circles from the shoulders, which tires you out fast.",
      "Jumping far higher than needed.",
      "Tucking the heels up behind instead of staying tall.",
    ],
  },
};

/** Cues for an exercise, or null when none have been written for it. */
export function cuesFor(name: string): FormCues | null {
  return CUES[key(name)] ?? null;
}

/** True when an exercise has cues. */
export function hasCues(name: string): boolean {
  return key(name) in CUES;
}

/** How many movements are covered — used to describe the library honestly. */
export const CUED_EXERCISE_COUNT = Object.keys(CUES).length;
