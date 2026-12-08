/**
 * Canonical catalog of the 22 tables from "Cyberpunk RED: Single Player Mode+"
 * (R. Talsorian Games, v1.01, September 2025).
 *
 * Each entry has `[min, max, text]` covering the full die range with no gaps.
 */

export const SPM_CATEGORIES = [
  {
    id: "character",
    icon: "fas fa-user",
    labelKey: "CPR.solo.category.character",
  },
  {
    id: "encounter",
    icon: "fas fa-users",
    labelKey: "CPR.solo.category.encounter",
  },
  {
    id: "thing",
    icon: "fas fa-box-open",
    labelKey: "CPR.solo.category.thing",
  },
  {
    id: "atmosphere",
    icon: "fas fa-city",
    labelKey: "CPR.solo.category.atmosphere",
  },
  {
    id: "mechanical",
    icon: "fas fa-gears",
    labelKey: "CPR.solo.category.mechanical",
  },
  {
    id: "medical",
    icon: "fas fa-kit-medical",
    labelKey: "CPR.solo.category.medical",
  },
];

export const SPM_TABLES = [
  // ── Character Tables (6) ────────────────────────────────────────────────
  {
    id: "npc_motivation",
    name: "SPM+: NPC Motivation",
    shortName: "NPC Motivation",
    category: "character",
    formula: "1d10",
    description:
      "Determine what drives an NPC's decisions and priorities (Single Player Mode+, p. 2).",
    entries: [
      [1, 2, "Desire for wealth."],
      [3, 3, "Desire to connect to others."],
      [4, 4, "Desire for power."],
      [5, 5, "Personal honor."],
      [6, 6, "Love of duty."],
      [7, 7, "Love of pleasure."],
      [8, 8, "Love of order."],
      [9, 9, "Hatred or a desire for revenge."],
      [10, 10, "Personal egotism."],
    ],
  },
  {
    id: "npc_aggression",
    name: "SPM+: NPC Aggression",
    shortName: "NPC Aggression",
    category: "character",
    formula: "1d10",
    description:
      "Determine how aggressively an NPC reacts in tense situations or combat (Single Player Mode+, p. 2).",
    entries: [
      [1, 2, "Very Cautious"],
      [3, 4, "Cautious"],
      [5, 6, "Neutral"],
      [7, 8, "Aggressive"],
      [9, 9, "Very Aggressive"],
      [10, 10, "Berserker"],
    ],
  },
  {
    id: "why_hate_organization",
    name: "SPM+: Why Do They Hate the Organization?",
    shortName: "Why Do They Hate the Organization?",
    category: "character",
    formula: "1d6",
    description:
      "Determine why a Character holds a grudge against a Corporation, gang, or faction (Single Player Mode+, p. 2).",
    entries: [
      [1, 1, "The organization is responsible for the death of a loved one."],
      [2, 2, "The organization defaulted on a deal."],
      [3, 3, "The organization tried to kill the Character in the past."],
      [
        4,
        4,
        "They crossed the organization in the past, and the organization has been hassling them ever since.",
      ],
      [
        5,
        5,
        "Faulty equipment manufactured/sold/provided by the organization caused the injury or death of a loved one.",
      ],
      [
        6,
        6,
        "Character was affiliated with a group absorbed or destroyed by the organization.",
      ],
    ],
  },
  {
    id: "npc_competence",
    name: "SPM+: NPC Competence",
    shortName: "NPC Competence",
    category: "character",
    formula: "1d10",
    description:
      "Determine an NPC's overall level of skill and effectiveness (Single Player Mode+, p. 2).",
    entries: [
      [1, 2, "Utterly Incompetent"],
      [3, 3, "Mildly Inept"],
      [4, 6, "Ordinarily Capable"],
      [7, 8, "Competent"],
      [9, 9, "Very Competent"],
      [10, 10, "Brilliant"],
    ],
  },
  {
    id: "highrider_careers",
    name: "SPM+: Highrider Careers",
    shortName: "Highrider Careers",
    category: "character",
    formula: "1d100",
    description:
      "Determine an orbital Highrider NPC's career or profession (Single Player Mode+, p. 3).",
    entries: [
      [1, 25, "Workganger"],
      [26, 35, "Support Staff"],
      [36, 55, "Tech/Medtech"],
      [56, 60, "Exec"],
      [61, 66, "Security"],
      [67, 72, "Marine"],
      [73, 78, "Shuttle Pilot"],
      [79, 84, "OTV Pilot"],
      [85, 89, "Military Pilot"],
      [90, 90, "Scavver"],
      [91, 94, "Entertainer"],
      [95, 100, "Government Official"],
    ],
  },
  {
    id: "ai_levels",
    name: "SPM+: Artificial Intelligence Levels",
    shortName: "Artificial Intelligence Levels",
    category: "character",
    formula: "1d10",
    description:
      "Determine the sophistication and autonomy of an Artificial Intelligence (Single Player Mode+, p. 3).",
    entries: [
      [
        1,
        1,
        "Mindless. Executes its programming without question, and disregards any consequences of so doing.",
      ],
      [
        2,
        2,
        "Basic functionality. Similar to a small bird or hamster. Can recognize obvious threats and gifts.",
      ],
      [
        3,
        4,
        "Dog-level intelligence. Able to make simple decisions on its own.",
      ],
      [
        5,
        5,
        "Childlike intelligence with a short attention span. Has a problem working out difficult concepts.",
      ],
      [
        6,
        7,
        "Adult intelligence. Can operate effectively with a minimum of instructions and take independent actions.",
      ],
      [
        8,
        9,
        "Advanced intelligence. More intelligent and capable than most humans.",
      ],
      [
        10,
        10,
        "Alien intelligence. Absolutely incapable of being understood by humans.",
      ],
    ],
  },

  // ── Encounter Tables (4) ────────────────────────────────────────────────
  {
    id: "encounters_subway",
    name: "SPM+: Encounters on the Subway",
    shortName: "Encounters on the Subway",
    category: "encounter",
    formula: "1d10",
    description:
      "Random events and obstacles on the NCART subway or commuter rail (Single Player Mode+, p. 3).",
    entries: [
      [1, 1, "Someone's pissed on the floor, making it slippery."],
      [
        2,
        2,
        "The crowd's particularly thick here, making it difficult to move through the train.",
      ],
      [
        3,
        3,
        "Someone holding a radio cranks up the volume to the ear-splitting max.",
      ],
      [4, 4, "The train rounds a bend, sending the whole car swaying."],
      [
        5,
        5,
        "A giant of a choomba has planted themself in the middle of the train and refuses to move. There's no space to slide around.",
      ],
      [
        6,
        6,
        "A teenager is trying to pick a shirt to wear for an upcoming date and asks for the Crew's opinion.",
      ],
      [
        7,
        7,
        "A panhandler steps in front of the Edgerunner, asking for money.",
      ],
      [8, 8, "The door between this car and the next is jammed."],
      [
        9,
        9,
        "A streetrat exhales a disorienting cloud of some sort of drug into the air just as the Edgerunner passes through.",
      ],
      [
        10,
        10,
        "Another passenger tries to slip their hand into an Edgerunner's pocket and steal an item.",
      ],
    ],
  },
  {
    id: "encounters_transport",
    name: "SPM+: Encounters on a Transport",
    shortName: "Encounters on a Transport",
    category: "encounter",
    formula: "1d6",
    description:
      "Who the Crew runs into aboard an AV, shuttle, ship, or long-distance transport (Single Player Mode+, p. 3).",
    entries: [
      [1, 1, "Crew going about their business."],
      [2, 2, "Passengers."],
      [3, 3, "Security."],
      [4, 4, "An entertainer, possibly famous."],
      [5, 5, "An old enemy (from Lifepath)."],
      [6, 6, "An old friend (from Lifepath)."],
    ],
  },
  {
    id: "encounters_road",
    name: "SPM+: Encounters on the Road",
    shortName: "Encounters on the Road",
    category: "encounter",
    formula: "1d6",
    description:
      "Travelers and convoys met along highways and the Badlands (Single Player Mode+, p. 4).",
    entries: [
      [
        1,
        1,
        "A friendly group traveling from the opposite direction. They're willing to share camp.",
      ],
      [
        2,
        2,
        "A friendly group traveling in the same direction. They're willing to travel together.",
      ],
      [3, 4, "An indifferent group."],
      [5, 5, "A hostile group. They won't make the first move."],
      [6, 6, "A hostile group that mistakes the Crew for enemies."],
    ],
  },
  {
    id: "encounters_corp_building",
    name: "SPM+: Encounters in a Corp Building",
    shortName: "Encounters in a Corp Building",
    category: "encounter",
    formula: "1d6",
    description:
      "What or who is found inside a Corporate office or facility room (Single Player Mode+, p. 4).",
    entries: [
      [1, 1, "Empty room."],
      [2, 2, "Service/support staff (custodian, secretary, etc)."],
      [3, 3, "Executive (Exec, paper pusher, etc.)."],
      [4, 4, "Technical staff (lab tech, researcher, etc)."],
      [5, 5, "Security."],
      [6, 6, "Drone/turret."],
    ],
  },

  // ── Thing Tables (3) ────────────────────────────────────────────────────
  {
    id: "random_junk",
    name: "SPM+: Random Junk and Garbage",
    shortName: "Random Junk and Garbage",
    category: "thing",
    formula: "1d10",
    description:
      "Street litter, debris, and discarded items found while searching alleys or rooms (Single Player Mode+, p. 4).",
    entries: [
      [1, 1, "A small TV with the screen smashed in."],
      [2, 2, "A half-eaten bag of Kibble."],
      [3, 3, "A soda can."],
      [4, 4, "Used drug paraphernalia."],
      [5, 5, "A corpse."],
      [6, 6, "A discarded Screamsheet."],
      [7, 7, "A few old cartridge casings."],
      [8, 8, "A fast food wrapper."],
      [9, 9, "A wad of chewing gum."],
      [10, 10, "A burnt-out Memory Chip."],
    ],
  },
  {
    id: "listening_device_location",
    name: "SPM+: Listening Device Location",
    shortName: "Listening Device Location",
    category: "thing",
    formula: "1d10",
    description:
      "Where a bug or surveillance microphone is hidden in a room (Single Player Mode+, p. 4).",
    entries: [
      [1, 1, "Behind a picture."],
      [2, 2, "Under a decorative object."],
      [3, 3, "In an electrical outlet."],
      [4, 4, "Under a piece of furniture."],
      [5, 5, "Attached to the bed."],
      [6, 6, "Behind the toilet."],
      [7, 7, "On a door frame."],
      [8, 8, "Under the sink."],
      [9, 9, "In a shower head."],
      [10, 10, "Inside a light fitting."],
    ],
  },
  {
    id: "weather_high_seas",
    name: "SPM+: Weather on the High Seas",
    shortName: "Weather on the High Seas",
    category: "thing",
    formula: "1d6",
    description:
      "Maritime weather conditions and hazards during sea travel (Single Player Mode+, p. 4).",
    entries: [
      [1, 1, "High winds. Keeping the ship on course is difficult."],
      [2, 2, "Waves and winds. Moving on deck is difficult."],
      [3, 3, "Flash flood. Chances of being swept overboard."],
      [4, 4, "High water. Water is flooding the hold."],
      [
        5,
        5,
        "Waterspout! The crew needs to steer away. The ship might take damage.",
      ],
      [6, 6, "Clear waters."],
    ],
  },

  // ── Atmosphere Tables (3) ───────────────────────────────────────────────
  {
    id: "sounds_in_the_night",
    name: "SPM+: Sounds in the Night",
    shortName: "Sounds in the Night",
    category: "atmosphere",
    formula: "1d10",
    description:
      "Ambient street audio and unexpected commotion after dark in Night City (Single Player Mode+, p. 5).",
    entries: [
      [1, 1, "Vroom!!! An AV passed overhead."],
      [2, 2, "Honk! HONK!!! Screech! Crash! A nearby traffic accident."],
      [
        3,
        3,
        "Chitter! Clatter! Alley rats foraging around in some trash cans.",
      ],
      [4, 4, "Bang! Bang! Bang! A drive-by shooting."],
      [
        5,
        5,
        "Aaaaaa!!! Someone falling off a building. Pushed? Or did they jump off?",
      ],
      [6, 6, "Eeek! Help! Help! Someone in distress."],
      [7, 7, "@$*%#&!!! An argument between two street vendors."],
      [
        8,
        8,
        "Boom-shaka-laka-boom! A nearby chromer with a suitcase-sized boom box.",
      ],
      [9, 9, "Ahwooo Ahwooo! A police car whizzes by."],
      [
        10,
        10,
        "LINK YOUR DRINK! TRITI-FIZZ! A vendit loudly advertises its selection of drinks.",
      ],
    ],
  },
  {
    id: "elements_cyberpunk_life",
    name: "SPM+: Elements of Cyberpunk Life",
    shortName: "Elements of Cyberpunk Life",
    category: "atmosphere",
    formula: "1d10",
    description:
      "Iconic sensory and thematic cues to enrich any Cyberpunk scene (Single Player Mode+, p. 5).",
    entries: [
      [1, 1, "Neon. In Cyberpunk, you can't have too many neon lights."],
      [2, 2, "Solar panels. On every roof and windowsill, even on car roofs."],
      [
        3,
        3,
        "Steam. Billowing from rooftop vents and rising from grates in the street.",
      ],
      [
        4,
        4,
        "Video Screens. Advertising boards, and computer screens everywhere.",
      ],
      [
        5,
        5,
        "Claustrophobia. Taking the form of crowds, sleeping coffins, and traffic.",
      ],
      [
        6,
        6,
        "Internationalism. Everything comes from somewhere; why not somewhere else?",
      ],
      [
        7,
        7,
        "Brand Names. It's a corporate world, and everything is trademarked.",
      ],
      [
        8,
        8,
        "Squalor. From dirt to grease, rust, or garbage. Cyberpunk ain't tidy.",
      ],
      [
        9,
        9,
        "Hyperactivity. Focused and unfocused energy formed from desperation, always one nanosecond away from lashing out.",
      ],
      [10, 10, 'Technology. "It\'s the technology, stupid!"'],
    ],
  },
  {
    id: "hot_night_in_city",
    name: "SPM+: A Hot Night in the City",
    shortName: "A Hot Night in the City",
    category: "atmosphere",
    formula: "1d10",
    description:
      "City-wide happenings, unrest, and public spectacles occurring tonight (Single Player Mode+, p. 5).",
    entries: [
      [1, 1, "Riots, protests, or rants."],
      [2, 2, "Bad weather. Monsoon? Dust storm?"],
      [3, 3, "Big fires."],
      [4, 4, "Parades (Corporate Appreciation Day?)."],
      [5, 5, "Power outages and public tech failures."],
      [6, 6, "Spontaneous concerts or demonstrations."],
      [7, 7, "Drag races. Usually at night."],
      [8, 8, "Gang recruitment drives and raves."],
      [
        9,
        9,
        "Corporation-sponsored events. Demos of new products or sneak previews.",
      ],
      [10, 10, "Buskers, barkers, and soap-box orators."],
    ],
  },

  // ── Mechanical Tables (4) ───────────────────────────────────────────────
  {
    id: "scatter_table",
    name: "SPM+: Scatter Table",
    shortName: "Scatter Table",
    category: "mechanical",
    formula: "1d6",
    description:
      "Determine where a missed thrown weapon, grenade, or rocket lands relative to its target (Single Player Mode+, p. 5).",
    entries: [
      [1, 2, "Landed short of the target."],
      [3, 4, "Landed behind the target."],
      [5, 5, "Landed to the right of the target."],
      [6, 6, "Landed to the left of the target."],
    ],
  },
  {
    id: "hollywood_overacting",
    name: "SPM+: Hollywood Overacting Effects",
    shortName: "Hollywood Overacting Effects",
    category: "mechanical",
    formula: "1d6",
    description:
      "Cinematic ways a defeated mook or target drops when taken out (Single Player Mode+, p. 5).",
    entries: [
      [1, 1, "Target screams, windmills arms, and falls."],
      [2, 2, "Target crumples like a rag doll."],
      [3, 3, "Target spins around in place and falls."],
      [4, 4, "Target clutches wound, staggers, and falls."],
      [5, 5, "Target stares stupidly at wound, then falls."],
      [6, 6, "Target slumps to the ground, moaning."],
    ],
  },
  {
    id: "attackers_aim_person",
    name: "SPM+: Attacker's Aim (Person)",
    shortName: "Attacker's Aim (Person)",
    category: "mechanical",
    formula: "1d6",
    description:
      "Randomly determine which hit location an NPC attacker targets on a person (Single Player Mode+, p. 6).",
    entries: [
      [1, 1, "Head"],
      [2, 4, "Body"],
      [5, 5, "Hand"],
      [6, 6, "Leg"],
    ],
  },
  {
    id: "attackers_aim_vehicle",
    name: "SPM+: Attacker's Aim (Vehicle)",
    shortName: "Attacker's Aim (Vehicle)",
    category: "mechanical",
    formula: "1d6",
    description:
      "Randomly determine which part or occupant of a vehicle an NPC attacker aims at (Single Player Mode+, p. 6).",
    entries: [
      [1, 1, "Vehicle Weak Point"],
      [2, 4, "Main Vehicle Body"],
      [5, 5, "Driver"],
      [6, 6, "Passenger"],
    ],
  },

  // ── Medical Tables (2) ──────────────────────────────────────────────────
  {
    id: "surgical_complications",
    name: "SPM+: Surgical Complications",
    shortName: "Surgical Complications",
    category: "medical",
    formula: "1d10",
    description:
      "Possible post-op complications following risky or back-alley surgery (Single Player Mode+, p. 6).",
    entries: [
      [1, 5, "None."],
      [6, 6, "Infection. Recovery requires 1 day of rest."],
      [7, 7, "Scarring on the body."],
      [8, 8, "In a coma for 1d6 days."],
      [9, 9, "Damage. Reduce a STAT by 1 for 1d6 days."],
      [10, 10, "Potential drug addiction. Pick a drug."],
    ],
  },
  {
    id: "medical_symptoms",
    name: "SPM+: Medical Symptoms",
    shortName: "Medical Symptoms",
    category: "medical",
    formula: "1d6",
    description:
      "Random physical illness symptoms (Single Player Mode+, p. 6; normalized to 1d6 for the 6 published entries).",
    entries: [
      [1, 1, "Headache/Dizziness"],
      [2, 2, "Fever/Chills"],
      [3, 3, "Sore Throat/Coughing"],
      [4, 4, "Diarrhea"],
      [5, 5, "Nausea/Vomiting"],
      [6, 6, "Rash"],
    ],
  },
];

export const SPM_TABLES_BY_ID = Object.fromEntries(
  SPM_TABLES.map((t) => [t.id, t]),
);

export default SPM_TABLES;
