// Source data ported from cpr-cyberpsychosis (SurrealTech / Chris Kiddier, MIT License)
const CYBERPSYCHOSIS_DATA = {
  tables: {
    directives: {
      label: "Break",
      source: "Cyberpsychosis",
      entries: [
        {
          range: [1, 1],
          name: "Hyper-Focus",
          text: "You gain a +2 bonus on checks against your primary target, but suffer a -4 penalty to Awareness against all other targets.",
        },
        {
          range: [2, 2],
          name: "Paranoid Overdrive",
          text: "You view all current incoming communications or physical approaches as active hostile signal interception. Must immediately break line of sight or cut comms.",
        },
        {
          range: [3, 3],
          name: "I'm scared",
          text: "You must use every Move action to get away from all living people, until you're alone or cornered. Once cornered, you will attack anyone that tries to approach.",
        },
        {
          range: [4, 4],
          name: "System Purge",
          text: "Believing your current cyberware or inventory is compromised by a virus/daemon/RP, you must spend your next turn dropping, disabling, or attempting to reboot a random piece of gear.",
        },
        {
          range: [5, 5],
          name: "I am God",
          text: "You believe you are totally invulnerable for [[/r 1d4 # I am God (rounds)]]{1d4} rounds. You cannot take the Take Cover action or use defensive luck/humanity options.",
        },
        {
          range: [6, 6],
          name: "Hard Reboot",
          text: "Your neural systems force a restart. You collapse, unconscious for [[/r 1d6 # Hard Reboot (rounds)]]{1d6} rounds, or until someone spends an action waking you.",
        },
        {
          range: [7, 7],
          name: "Fight or Flight",
          text: "Flip a coin ([[/r 1d2 # Fight / Flight]]{1d2}). 1: You must take the Move action to place as much distance between yourself and the target as possible. 2: You must expend all actions attacking the target.",
        },
        {
          range: [8, 8],
          name: "Surrender to the Chrome",
          text: "You stop fighting it. The GM decides your next action, and you go along with it.",
        },
        {
          range: [9, 9],
          name: "Red Target",
          text: "The GM picks one ally. Until the end of the next round, your targeting systems read them as hostile, and you must attack them.",
        },
        {
          range: [10, 10],
          name: "Glitch Loop (Wheel Roll)",
          text: "Immediate mental cascade. Re-roll the Symptom, and Focus tables and combine both outcomes into a dual obsession.",
          reroll: ["actions", "mods"],
        },
      ],
    },
    actions: {
      label: "Symptom",
      source: "Cyberpsychosis Actions",
      entries: [
        {
          range: [1, 1],
          name: "Minor Tic - Status Blink",
          text: 'Before answering any question, you must blink twice, deliberately, "to confirm receipt."',
        },
        {
          range: [2, 2],
          name: "Minor Tic - Loading Hum",
          text: "Whenever a conversation falls silent, you must fill the gap with a low electronic hum until someone speaks.",
        },
        {
          range: [3, 3],
          name: "Minor Tic - Input Lag",
          text: "Freeze completely for [[/r 1d10 # Input Lag (seconds)]]{1d10} seconds before answering anything. If anyone checks on you, flatly say 'Processing...'. Give it your best HAL.",
        },
        {
          range: [4, 4],
          name: "Tactile Fixation - Seam Check",
          text: "Whenever someone looks at you, you must run your fingers along the seam where flesh meets chrome.",
        },
        {
          range: [5, 5],
          name: "Minor Tic - Metric Speech",
          text: 'You must state every distance, time, and quantity with needless precision (e.g., "Four point two metres," "Nineteen seconds").',
        },
        {
          range: [6, 6],
          name: "Tactile Fixation - Not Clean",
          text: "You must compulsively touch, clean, or adjust a piece of your visible cyberware before every major action (attack, skill check, door opening).",
        },
        {
          range: [7, 7],
          name: "Emotional Drift - Delayed Laughter",
          text: "You laugh at jokes, but only a full minute later, after everyone else has moved on.",
        },
        {
          range: [8, 8],
          name: "Data Obsession - Serial Recall",
          text: "You must introduce yourself using the model number of your most expensive piece of cyberware.",
        },
        {
          range: [9, 9],
          name: "Emotional Drift - Mismatched Affect",
          text: "Your emotional tone must not match your words (e.g., describing a joyful success with a clinical, bored voice).",
        },
        {
          range: [10, 10],
          name: "Emotional Drift - Borrowed Face",
          text: "You must mimic the facial expression of whoever last spoke, whether or not it fits what you're saying.",
        },
        {
          range: [11, 11],
          name: "Chrome Snobbery - Spec Sheet",
          text: "You must ask anyone you meet what cyberware they are running, then rate it out loud.",
        },
        {
          range: [12, 12],
          name: "Data Obsession - Totally Recalled",
          text: "You are compelled to quote a random, unnecessary technical specification or piece of useless data (e.g., maximum temperature of concrete, model number of a vending machine, history of Watson 2001) in the current conversation.",
        },
        {
          range: [13, 13],
          name: "Dislocation - Wrong Name",
          text: "You must call one ally by the wrong name for the rest of the scene, and correct them when they object.",
        },
        {
          range: [14, 14],
          name: "Data Obsession - Threat Readout",
          text: "You must narrate the visible weapons and armour of everyone in the room, as if reading them off a HUD.",
        },
        {
          range: [15, 15],
          name: 'Chrome Snobbery - "Soft" Dismissal',
          text: 'You must openly express disdain or contempt for anyone using purely analog or "meatbag" technology once per scene.',
        },
        {
          range: [16, 16],
          name: "Objectification - Bames Nond",
          text: 'You must refer to your allies by their role in the crew ("the Netrunner," "the Medtech") instead of their names. Creative nicknames can work as well.',
        },
        {
          range: [17, 17],
          name: "Hyper-Efficiency - Useless",
          text: "You must loudly criticise any ally who takes an unnecessary step, word, or action.",
        },
        {
          range: [18, 18],
          name: "Dislocation - Loss of Self",
          text: 'For a moment, you forget where you are or who you are talking to. You must ask a question that makes sense to no one else (e.g., "Did you see that clown?").',
        },
        {
          range: [19, 19],
          name: "Dislocation - Who is THAT. Who IS that.",
          text: "You must stop at the next reflective surface and stare until you're sure the face is yours. It takes a full round.",
        },
        {
          range: [20, 20],
          name: "Phantom Threat - Surveillance Sweep",
          text: "Before entering any room, you must check it for bugs and cameras, holding up everyone behind you.",
        },
        {
          range: [21, 21],
          name: "Hyper-Efficiency - Optimization",
          text: "Cut off whoever's planning to pitch the 'optimal' path. Ignore morals, collateral damage, and social norms... If blowing through a brick wall saves 30 seconds, that's the only option.",
        },
        {
          range: [22, 22],
          name: "Paranoid Isolation - Shhh",
          text: 'You must refuse to use your Agent or any comms for the rest of the scene. "They\'re listening."',
        },
        {
          range: [23, 23],
          name: "Objectification - Price Tag",
          text: "You must estimate out loud what each person present would fetch on the black market, organs and chrome included.",
        },
        {
          range: [24, 24],
          name: "Phantom Threat - Auditory Spike",
          text: "You hear a sudden, high-pitched feedback whine. You must stop talking, cover your audio receptors, and visibly wince in pain.",
        },
        {
          range: [25, 25],
          name: "Sensory Override - What?",
          text: "Everything sounds far away. You must ask people to repeat themselves, and shout your own replies.",
        },
        {
          range: [26, 26],
          name: "Reckless Insight - Leaked Secret",
          text: "You must reveal something an ally told you in confidence, as if it were small talk.",
        },
        {
          range: [27, 27],
          name: "Objectification - Tool Speak",
          text: 'People aren\'t people anymore, they\'re utility modules. Refer to harmless NPCs strictly by function. (e.g., "The Waiter," "The Choom," "The Legs" ).',
        },
        {
          range: [28, 28],
          name: "Phantom Threat - Ghost Contact",
          text: "You must answer a call nobody else heard, and argue with whoever's on the other end.",
        },
        {
          range: [29, 29],
          name: "Cold Logic - Acceptable Losses",
          text: "When a plan is discussed, you must point out which ally is the most expendable, and why.",
        },
        {
          range: [30, 30],
          name: "Reckless Insight - Truth Bomb",
          text: "You must state a brutal, socially dangerous, or painful truth about the person you are talking to, regardless of the consequences.",
        },
        {
          range: [31, 31],
          name: "Ritual Violence - Trophy",
          text: "After defeating an enemy, you must take something from them: a patch, a chip, an earpiece. You won't give it up.",
        },
        {
          range: [32, 32],
          name: "Harmful Testing - Pain Check",
          text: "You must test your own pain response by pressing something hot, sharp, or live against your skin (1 HP damage).",
        },
        {
          range: [33, 33],
          name: "Ritual Violence - Signature Move",
          text: "You must perform an unnecessary, stylized movement before or after attacking (e.g., spinning the gun, giving a mechanical salute, or clicking two pieces of chrome together).",
        },
        {
          range: [34, 34],
          name: "Paranoid Isolation - Trust Me",
          text: "You must demand a password or proof of identity from any ally before letting them hand you anything.",
        },
        {
          range: [35, 35],
          name: "Chrome Snobbery - Meat Contempt",
          text: "You must refuse help, healing, or gear from anyone with less cyberware than you.",
        },
        {
          range: [36, 36],
          name: "Paranoid Isolation - Backline",
          text: "For the entire scene, you cannot let anyone stand behind you. You must reposition constantly or aggressively demand they move.",
        },
        {
          range: [37, 37],
          name: "Reckless Insight - Open Threat",
          text: "You must tell the person you're talking to exactly how you would kill them, in calm detail.",
        },
        {
          range: [38, 38],
          name: "Sensory Override - Target Lock",
          text: "Your targeting overlay won't switch off. You must draw your weapon whenever anyone moves quickly near you.",
        },
        {
          range: [39, 39],
          name: "Sensory Override - Split Visuals",
          text: 'You see a glitch over the world. You must close your eyes for 1 round and state, "Rebooting visual cortex."',
        },
        {
          range: [40, 40],
          name: "Possession - System Log",
          text: 'For the rest of the scene you must speak only in the flat voice of a system log (e.g., "Subject has entered the room.").',
        },
        {
          range: [41, 41],
          name: "Cold Logic - Clean Solution",
          text: "You must propose the most violent answer to the current problem as the obvious, rational choice, and push for it.",
        },
        {
          range: [42, 42],
          name: "Cold Logic - Dark Necessity",
          text: "If you harm someone, you must immediately and clinically explain why the action was statistically or strategically necessary, without showing any remorse.",
        },
        {
          range: [43, 43],
          name: "Public Disruption - Watcher Removal",
          text: 'You must break the nearest piece of non-essential tech that "is watching you" (camera, drone, screen).',
        },
        {
          range: [44, 44],
          name: "Damage Focus - Limb Rejection",
          text: "You're convinced one of your limbs isn't yours. You must refuse to use it until the end of the scene.",
        },
        {
          range: [45, 45],
          name: "Damage Focus - Body Scan",
          text: "When hit, ignore the pain entirely. Spend your turn obsessively running diagnostics on your armor plates and cyberware to check for micro-fractures before acknowledging the wound.",
        },
        {
          range: [46, 46],
          name: "Harmful Testing - Stress Test, dummy",
          text: 'You must deliberately put an ally in danger (drawing fire, a risky jump) to "see how they perform."',
        },
        {
          range: [47, 47],
          name: "Ritual Violence - Double Tap",
          text: 'You must keep attacking a downed enemy for one extra action to "confirm the kill."',
        },
        {
          range: [48, 48],
          name: "Public Disruption - Machine Elves",
          text: "You are compelled to interact with a piece of public technology (vending machine, terminal, holoscreen) by hitting or smashing it until it gives you a minor, irrelevant result (a soda, an error message).",
        },
        {
          range: [49, 49],
          name: "Self-Sabotage - Firmware Purge",
          text: 'You must spend your next action trying to "reboot" a piece of cyberware, leaving it offline until the end of the next round.',
        },
        {
          range: [50, 50],
          name: "Possession - Hostile Takeover",
          text: "You believe your cyberware is being remotely controlled. You must shout at your allies to stay away from you.",
        },
        {
          range: [51, 51],
          name: "Possession - The Program",
          text: "Announce mundane physical movements out loud as automated command prompts before doing them (e.g., 'Initiating: Drink Coffee routine', 'Commencing: Skop Mastication').",
        },
        {
          range: [52, 52],
          name: "Paranoid Isolation - Enemy Within",
          text: "You're convinced one ally is a corporate plant. You must keep a weapon ready and never turn your back on them.",
        },
        {
          range: [53, 53],
          name: "Harmful Testing - Don't Worry",
          text: 'You must fire a warning shot near an ally to "test their reflexes." It must be close.',
        },
        {
          range: [54, 54],
          name: "Harmful Testing - Friends like These",
          text: "Pick a quick, non-lethal fight with an ally right now. You're just checking their reaction times and threat-assessment metrics under surprise stress.",
        },
        {
          range: [55, 55],
          name: "Public Disruption - Scorched Earth",
          text: "You must destroy or set fire to something valuable in the area before you leave it.",
        },
        {
          range: [56, 56],
          name: "Cold Logic - No Witnesses",
          text: "You must insist that any bystander who saw the last violent act be dealt with. If no one stops you, you try.",
        },
        {
          range: [57, 57],
          name: "Self-Sabotage - Decommission",
          text: 'You feel one piece of your gear or cyberware is "compromised." You must attempt to tear it off.',
        },
        {
          range: [58, 58],
          name: "Total Break - Red Mist",
          text: "You attack the nearest person, friend or foe, for one round. Then you snap back, and remember all of it.",
        },
        {
          range: [59, 59],
          name: "Total Break - Tears in Rain",
          text: "You declare yourself more machine than human. You must attack the next person who calls you by your name.",
        },
        {
          range: [60, 60],
          name: "Total Break - The Threat Unit",
          text: "You have completely divorced from humanity. You must treat all living things as potential threats to be neutralized. The GM takes control, and the character is now a Cyberpsycho NPC for [[/r 1d6 # Total Break (minutes/rounds)]]{1d6} minutes/rounds.",
        },
      ],
    },
    mods: {
      label: "Focus",
      source: "Cyberpsychosis Mods",
      entries: [
        {
          range: [1, 1],
          name: "Minor Intensity",
          text: "The tic is subtle: a twitching optic, a sub-vocal mumble. Only someone looking straight at you notices. Fades after 1 round or sentence.",
        },
        {
          range: [2, 2],
          name: "Delayed Onset",
          text: "The action/symptom doesn't start until the next time the character is under fire or under real stress. Then it hits all at once.",
        },
        {
          range: [3, 3],
          name: "Target: Nearest Innocent",
          text: "The action/symptom must be directed at the closest person who is clearly non-hostile (a civilian, a store clerk, a small child, etc.).",
        },
        {
          range: [4, 4],
          name: "Target: Last Speaker",
          text: "The action/symptom must be directed at the last person who spoke to the character.",
        },
        {
          range: [5, 5],
          name: "Target: Clankers",
          text: "The action/symptom must be directed at the nearest piece of tech (drone, terminal, vending machine, vehicle), treated as if it were a person.",
        },
        {
          range: [6, 6],
          name: "Hidden",
          text: "The character tries to hide the action/symptom. If anyone notices and asks about it, they must deny it, angrily.",
        },
        {
          range: [7, 7],
          name: "Target: The Loudest",
          text: "The action/symptom must be directed at whoever is loudest or drawing the most attention in the scene.",
        },
        {
          range: [8, 8],
          name: "Target: Mostly Human",
          text: "The action/symptom must be directed at the party member with the lowest total Humanity Loss. If Humanity is equal, target the least visibly cybered ally.",
        },
        {
          range: [9, 9],
          name: "Target: Current Enemy",
          text: "The action/symptom must be directed at a current enemy, at the worst possible tactical moment.",
        },
        {
          range: [10, 10],
          name: "Repeating",
          text: "The action/symptom repeats every time the character makes a Skill check for the rest of the scene.",
        },
        {
          range: [11, 11],
          name: "Major Intensity",
          text: "Aggressive and unmistakable. If you speak, you yell it; if you move, you jerk violently. Lasts the entire scene.",
        },
        {
          range: [12, 12],
          name: "Contagious",
          text: "The character insists an ally joins in with the action/symptom. A refusal is taken as betrayal.",
        },
        {
          range: [13, 13],
          name: "Public Performance",
          text: "The action/symptom must be as public as possible: the middle of the room, an open comm channel, in front of a crowd.",
        },
        {
          range: [14, 14],
          name: "Target: Whoever Helps",
          text: "The action/symptom must be directed at the next person who tries to help or calm the character down.",
        },
        {
          range: [15, 15],
          name: "Lingering",
          text: "The action/symptom lasts until the character next sleeps, not just the scene.",
        },
        {
          range: [16, 16],
          name: "Target: Fixer? Fix this",
          text: "The action/symptom must be directed at whoever is paying for the current job, or their nearest representative. If they're not there, get 'em on the holo.",
        },
        {
          range: [17, 17],
          name: "Target: Self",
          text: "The action/symptom is directed inward, resulting in minor self-sabotage (e.g., dropping a needed weapon, forgetting a crucial password, tearing their own clothes).",
        },
        {
          range: [18, 18],
          name: "Target: Authority Figure",
          text: "The action/symptom must be directed at the most high-ranking or visible authority figure present (NCPD, Corporate Guard, local Fixer, etc.).",
        },
        {
          range: [19, 19],
          name: "Target: Most Chromed Ally",
          text: "The action/symptom must be directed at the party member with the highest total Humanity Loss.",
        },
        {
          range: [20, 20],
          name: "Immediate Escalation",
          text: "The character must immediately roll on the Primary table again. Both resulting symptoms are active simultaneously for the next scene, but the second one is directed at the first person the character speaks to.",
          reroll: ["actions"],
        },
      ],
    },
    psycho: {
      label: "Cyberpsycho",
      source: "Cyberpsychosis",
      entries: [
        {
          range: [1, 1],
          name: "I am the Law",
          text: "You attack the nearest living thing, friend or stranger, every turn. You never take cover and never retreat. Only unconsciousness, restraints, or the sweet release of death will stop you.",
        },
        {
          range: [2, 2],
          name: "Weakness of YOUR Flesh",
          text: 'You believe flesh is the disease and chrome is the cure. You go after whoever has the least cyberware in sight (NPCs) included, set on "upgrading" them by force.',
        },
        {
          range: [3, 3],
          name: "What Opsec?",
          text: "You open your port to the world. Not just the local nets. The underground, the illegal, the BlackWalled. You are the catalyst, the conductor. You are chosen. Everyone in a [[/r 2d20 # Radius]]{2d20} immediately takes [[/r 4d6 # Brainmelt]]{4d6} every turn as the Blackest ICE pours through your port out into the world. You are immobile, but so very vocal.",
        },
        {
          range: [4, 4],
          name: "They're coming outta the Walls!",
          text: "Reality dissolves around you. The only thing you can hear is the roar of distant creatures, hungry for your flesh. You dig in where you stand, turning it into a kill zone. No survivors. You fight to the death.",
        },
        {
          range: [5, 5],
          name: "Catch you on the never",
          text: "You're a mess... Worthless baggage... What ever positive relationships you have in your Agent, you actively dismantle. Only force can stop you.",
        },
        {
          range: [6, 6],
          name: "Hero",
          text: "You notice a crumpled yellow jacket on the floor. Something inside you breaks. You head for the busiest, most public place nearby and tear it apart. The Psycho Squad arrives in [[/r 1d6 # Psycho Squad (minutes)]]{1d6} minutes, and they won't take you alive.",
        },
      ],
    },
  },
  tiers: [
    {
      id: 1,
      name: "Glitch",
      maxPercent: 100,
      rolls: [
        {
          table: "actions",
          formula: "1d20",
        },
      ],
      emp: 2,
    },
    {
      id: 2,
      name: "Fracture",
      maxPercent: 66,
      rolls: [
        {
          table: "actions",
          formula: "2d20",
          doubleTrouble: 2,
        },
        {
          table: "mods",
          formula: "1d20",
        },
      ],
      emp: 1,
    },
    {
      id: 3,
      name: "Break",
      maxPercent: 33,
      rolls: [
        {
          table: "actions",
          formula: "3d20",
          doubleTrouble: 3,
        },
        {
          table: "mods",
          formula: "1d20",
        },
        {
          table: "directives",
          formula: "1d10",
        },
      ],
      emp: 0,
    },
    {
      id: 4,
      name: "Cyberpsycho",
      negative: true,
      rolls: [
        {
          table: "actions",
          formula: "3d20",
          doubleTrouble: 3,
        },
        {
          table: "mods",
          formula: "1d20",
        },
        {
          table: "directives",
          formula: "1d10",
        },
        {
          table: "psycho",
          formula: "1d6",
        },
      ],
    },
  ],
};

export default CYBERPSYCHOSIS_DATA;
