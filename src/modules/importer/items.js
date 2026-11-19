import CPRBrowserIndex from "../apps/browser/cpr-browser-index.js";
import {
  extractItemName,
  resolveCompanionItem,
  resolveExactEntry,
} from "./item-resolver.js";

const CLOTHING_STYLES = [
  "Bag Lady Chic",
  "Gang Colors",
  "Generic Chic",
  "Bohemian",
  "Leisurewear",
  "Nomad Leathers",
  "Asia Pop",
  "Urban Flash",
  "Businesswear",
  "High Fashion",
];

const CLOTHING_PIECES = [
  "Bottoms",
  "Top",
  "Jacket",
  "Footwear",
  "Jewelry",
  "Mirrorshades",
  "Glasses",
  "Contact Lenses",
  "Hat",
];

const CLOTHING_TYPES = new Map();
CLOTHING_STYLES.forEach((styleName, styleIndex) => {
  CLOTHING_PIECES.forEach((pieceName, pieceIndex) => {
    CLOTHING_TYPES.set(
      pieceIndex * 10 + styleIndex,
      `${styleName} ${pieceName}`,
    );
  });
});

const ARMOR_TYPES = [
  "Leathers (Body)",
  "Leathers (Head)",
  "Kevlar (Body)",
  "Kevlar (Head)",
  "Light Armorjack (Body)",
  "Light Armorjack (Head)",
  "Bodyweight Suit",
  "Bodyweight (Head)",
  "Medium Armorjack (Body)",
  "Medium Armorjack (Head)",
  "Heavy Armorjack (Body)",
  "Heavy Armorjack (Head)",
  "Flak (Body)",
  "Flak (Head)",
  "Metalgear (Body)",
  "Metalgear (Head)",
  "Bullet Proof Shield",
];

const GEAR_TYPES = {
  0: "Agent",
  1: "Electric Guitar/Other Instrument",
  2: "Cyberdeck",
  3: "Groundcar",
  4: "Airhypo",
  5: "Anti-Smog Breathing Mask",
  6: "Audio Recorder",
  7: "Auto Level Dampening Ear Protectors",
  9: "Binoculars",
  10: "Braindance Viewer",
  11: "Bug Detector",
  12: "Carryall",
  13: "Chemical Analyzer",
  14: "Computer",
  15: "Disposable Cell Phone",
  16: "Drum Synthesizer",
  17: "Duct Tape",
  18: "Flashlight",
  19: "Food Stick",
  20: "Glow Paint",
  21: "Glow Stick",
  22: "Grapple Gun",
  23: "Handcuffs",
  24: "Homing Tracer",
  25: "Inflatable Bed & Sleep-bag",
  26: "Kibble Pack",
  27: "Lock Picking Set",
  28: "Medscanner",
  29: "Medtech Bag",
  30: "Memory Chip",
  31: "MRE",
  32: "Personal CarePak",
  33: "Pocket Amplifier",
  34: "Radar Detector",
  35: "Radiation Suit",
  36: "Radio Communicator",
  37: "Radio Scanner/Music Player",
  38: "Road Flare",
  39: "Rope (60m/yd)",
  40: "Scrambler/Descrambler",
  41: "Smart Glasses",
  42: "Tech Bag",
  43: "Techscanner",
  44: "Techtool",
  45: "Tent and Camping Equipment",
  46: "Vial of Biotoxin",
  47: "Vial of Poison",
  48: "Video Camera",
  49: "Virtuality Goggles",
  50: "Cryopump",
  51: "Cryotank",
  52: "Antibiotic",
  53: "Rapidetox",
  54: "Speedheal",
  55: "Stim",
  56: "Surge",
  57: "Cyberdeck (Poor)",
  58: "Cyberdeck (Excellent)",
  59: "Black Lace",
  60: "Blue Glass",
  61: "Boost",
  62: "Smash",
  63: "Synthcoke",
  64: "Custom Item",
  65: "Linear Frame β (Beta)",
  66: "Linear Frame ∑ (Sigma)",
  67: "Cold Weather Jacket Lining",
  68: "Hot Weather Jacket Lining",
  69: "Militech Tactical Umbrella",
  70: "Umbrella",
  71: "Waterproof Jacket Lining",
  72: "Mercurius Cyberchair",
  73: "Spider Cyberchair",
};

const PROGRAM_TYPES = {
  0: "Eraser",
  1: "See Ya",
  2: "Speedy Gonzalvez",
  3: "Worm",
  4: "Armor",
  5: "Flak",
  6: "Shield",
  7: "Banhammer",
  8: "Sword",
  9: "DeckKRASH",
  10: "Hellbolt",
  11: "Nervescrub",
  12: "Poison Flatline",
  13: "Superglue",
  14: "Vrizzbolt",
  15: "Asp",
  16: "Giant",
  17: "Hellhound",
  18: "Kraken",
  19: "Liche",
  20: "Raven",
  21: "Scorpion",
  22: "Skunk",
  23: "Wisp",
  24: "Dragon",
  25: "Killer",
  26: "Sabertooth",
};

const WEAPON_TYPES = {
  0: "Light Melee",
  1: "Medium Melee",
  2: "Heavy Melee",
  3: "Very Heavy Melee",
  4: "Medium Pistol",
  5: "Heavy Pistol",
  6: "Very Heavy Pistol",
  7: "SMG",
  8: "Heavy SMG",
  9: "Shotgun",
  10: "Assault Rifle",
  11: "Sniper Rifle",
  12: "Bows",
  13: "Grenade Launcher",
  14: "Rocket Launcher",
  15: "Air Pistol",
  16: "Battleglove",
  17: "Constitution Arms Hurricane Assault Weapon",
  18: "Dartgun",
  19: "Flamethrower",
  20: "Kendachi Mono-Three",
  21: "Malorian Arms 3516",
  22: "Microwaver",
  23: 'Militech "Cowboy" U-56 Grenade Launcher',
  24: "Rhinemetall EMG-86 Railgun",
  25: "Railgun",
  26: "Shrieker",
  27: "Stun Baton",
  28: "Stun Gun",
  29: "Tsunami Arms Helix",
};

const WEAPON_QUALITY = {
  0: " (Poor)",
  1: "",
  2: " (Excellent)",
};

const AMMO_TYPES = {
  0: "Medium Pistol (Basic)",
  1: "Heavy Pistol (Basic)",
  2: "Very Heavy Pistol (Basic)",
  3: "Shotgun Slug (Basic)",
  4: "Rifle (Basic)",
  5: "Shotgun Shell (Basic)",
  6: "Arrow (Basic)",
  7: "Medium Pistol (Armor-Piercing)",
  8: "Heavy Pistol (Armor-Piercing)",
  9: "Very Heavy Pistol (Armor-Piercing)",
  10: "Shotgun Slug (Armor-Piercing)",
  11: "Rifle (Armor-Piercing)",
  12: "Arrow (Armor-Piercing)",
  13: "Grenade (Armor-Piercing)",
  14: "Rocket (Armor-Piercing)",
  15: "Arrow (Biotoxin)",
  16: "Grenade (Biotoxin)",
  17: "Grenade (EMP)",
  18: "Medium Pistol (Expansive)",
  19: "Heavy Pistol (Expansive)",
  20: "Very Heavy Pistol (Expansive)",
  21: "Shotgun Slug (Expansive)",
  22: "Rifle (Expansive)",
  23: "Arrow (Expansive)",
  24: "Grenade (Flashbang)",
  25: "Medium Pistol (Incendiary)",
  26: "Heavy Pistol (Incendiary)",
  27: "Very Heavy Pistol (Incendiary)",
  28: "Rifle (Incendiary)",
  29: "Shotgun Shell (Incendiary)",
  30: "Arrow (Incendiary)",
  31: "Grenade (Incendiary)",
  32: "Arrow (Poison)",
  33: "Grenade (Poison)",
  34: "Medium Pistol (Rubber)",
  35: "Heavy Pistol (Rubber)",
  36: "Very Heavy Pistol (Rubber)",
  37: "Shotgun Slug (Rubber)",
  38: "Rifle (Rubber)",
  39: "Arrow (Rubber)",
  40: "Arrow (Sleep)",
  41: "Grenade (Sleep)",
  42: "Medium Pistol (Smart)",
  43: "Heavy Pistol (Smart)",
  44: "Very Heavy Pistol (Smart)",
  45: "Rifle (Smart)",
  46: "Arrow (Smart)",
  47: "Rocket (Smart)",
  48: "Grenade (Smoke)",
  49: "Grenade (Teargas)",
  50: "Battery Pack",
  51: "Paintball (Basic)",
  52: "Paintball (Acid)",
};

const CYBERWARE_TYPES = {
  0: "Biomonitor",
  1: "Chemskin",
  2: "EMP Threading",
  3: "Light Tattoo",
  4: "Shift Tacts",
  5: "Skinwatch",
  6: "Techhair",
  7: "Neural Link",
  8: "Interface Plugs",
  9: "Braindance Recorder",
  10: "Chipware Socket",
  11: "Kerenzikov",
  12: "Sandevistan",
  13: "Chemical Analyzer",
  14: "Memory Chip",
  15: "Olfactory Boost",
  16: "Pain Editor",
  17: "Skill Chip",
  18: "Tactile Boost",
  19: "Cybereye",
  20: "Anti-Dazzle",
  21: "Chyron",
  22: "Color Shift",
  23: "Dartgun",
  24: "Image Enhance",
  25: "Low Light/IR/UV",
  26: "MicroOptics",
  27: "MicroVideo",
  28: "Radiation Detector",
  29: "Targeting Scope",
  30: "TeleOptics",
  31: "Virtuality",
  32: "Cyberaudio Suite",
  33: "Amplified Hearing",
  34: "Audio Recorder",
  35: "Bug Detector",
  36: "Homing Tracer",
  37: "Internal Agent",
  38: "Level Damper",
  39: "Radio Communicator",
  40: "Radio Scanner/Music Player",
  41: "Radar Detector",
  42: "Scrambler/Descrambler",
  43: "Voice Stress Analyzer",
  44: "Audio Vox",
  45: "Contraceptive Implant",
  46: "Enhanced Antibodies",
  47: "Cybersnake",
  48: "Gills",
  49: "Grafted Muscle and Bone Lace",
  50: "Independent Air Supply",
  51: "Midnight Lady Sexual Implant",
  52: "Mr. Studd Sexual Implant",
  53: "Nasal Filters",
  54: "Radar/Sonar Implant",
  55: "Toxin Binders",
  56: "Vampyres",
  57: "Hidden Holster",
  58: "Skin Weave",
  59: "Subdermal Armor",
  60: "Subdermal Pocket",
  61: "Cyberarm",
  62: "Standard Hand",
  63: "Big Knucks",
  64: "Cyberdeck",
  65: "Grapple Hand",
  66: "Medscanner",
  67: "Popup Grenade Launcher",
  68: "Popup Melee Weapon",
  69: "Popup Shield",
  70: "Popup Ranged Weapon",
  71: "Quick Change Mount",
  72: "Rippers",
  73: "Scratchers",
  74: "Shoulder Cam",
  75: "Slice 'N Dice",
  76: "Subdermal Grip",
  77: "Techscanner",
  78: "Tool Hand",
  79: "Wolvers",
  80: "Cyberleg",
  81: "Standard Foot",
  82: "Grip Foot",
  83: "Jump Booster",
  84: "Skate Foot",
  85: "Talon Foot",
  86: "Web Foot",
  87: "Hardened Shielding (Cyber Leg)",
  88: "Plastic Covering (Cyber Leg)",
  89: "Realskinn Covering (Cyber Leg)",
  90: "Superchrome Covering (Cyber Leg)",
  91: "Artificial Shoulder Mount",
  92: "Implanted Linear Frame β (Beta)",
  93: "Implanted Linear Frame ∑ (Sigma)",
  94: "MultiOptic Mount",
  95: "Sensor Array",
  96: "Hardened Shielding (Cyber Arm)",
  97: "Plastic Covering (Cyber Arm)",
  99: "Superchrome Covering (Cyber Arm)",
};

const ITEMS_KEYS_V2 = [
  "clothing",
  "armor",
  "gear",
  "programs",
  "weapons",
  "ammunition",
  "cyberware",
  "vehicles",
];

async function updateExistingItem(itemName, quantity, actor) {
  const existingItem = actor.items.getName(itemName);
  if (!existingItem) return false;
  if (quantity !== undefined) {
    await existingItem.update({ system: { amount: quantity } });
  }
  return true;
}

async function createItemFromEntry(entry, quantity, actor) {
  const doc = await fromUuid(entry.uuid);
  if (!doc) return null;
  const itemData = doc.toObject();
  if (quantity !== undefined && itemData.system) {
    itemData.system.amount = quantity;
  }
  const [created] = await actor.createEmbeddedDocuments("Item", [itemData]);
  return created ?? null;
}

/**
 * Import items from Companion V1 export payloads using the native browser index.
 *
 * @param {object} data
 * @param {Actor} actor
 * @returns {Promise<{ imported: number, skipped: Array<string> }>}
 */
export async function importItemsV1(data, actor) {
  const entries = await CPRBrowserIndex.getEntries("Item");
  const skipped = [];
  let imported = 0;

  const processCategory = async (list, itemType, getName) => {
    const createdItems = [];
    for (const piece of list ?? []) {
      const itemName = getName(piece);
      if (!itemName) continue;
      if (await updateExistingItem(itemName, piece.quantity, actor)) continue;

      const match = resolveExactEntry(entries, itemName, itemType);
      if (match) {
        const created = await createItemFromEntry(match, piece.quantity, actor);
        if (created) {
          imported += 1;
          createdItems.push(created);
        }
      } else {
        skipped.push(itemName);
      }
    }
    return createdItems;
  };

  await processCategory(data.clothing, "clothing", (p) =>
    CLOTHING_TYPES.get(p.clothing_type_id),
  );
  await processCategory(
    data.armor,
    "armor",
    (p) => ARMOR_TYPES[Number(p.armor_type_id)],
  );
  await processCategory(data.gear, "gear", (p) => GEAR_TYPES[p.gear_type_id]);
  await processCategory(
    data.program,
    "program",
    (p) => PROGRAM_TYPES[p.program_type_id],
  );
  await processCategory(
    data.weapon,
    "weapon",
    (p) =>
      `${WEAPON_TYPES[p.weapon_type_id] ?? ""}${WEAPON_QUALITY[p.quality] ?? ""}`,
  );
  await processCategory(
    data.ammunition,
    "ammunition",
    (p) => AMMO_TYPES[p.ammunition_type_id],
  );
  await processCategory(
    data.cybergear,
    "cyberware",
    (p) => CYBERWARE_TYPES[p.cybergear_type_id],
  );

  return { imported, skipped };
}

/**
 * Import items from Companion V2 export payloads using the native CPRBrowserIndex
 * and interactive ApplicationV2 picker when an item has no exact match.
 *
 * @param {object} data
 * @param {Actor} actor
 * @param {object} [options]
 * @param {boolean} [options.interactive=true]
 * @returns {Promise<{ imported: number, skipped: Array<string> }>}
 */
export async function importItemsV2(data, actor, { interactive = true } = {}) {
  const entries = await CPRBrowserIndex.getEntries("Item");
  const skipped = [];
  let imported = 0;

  for (const key of ITEMS_KEYS_V2) {
    const rawItems = data[key];
    if (!rawItems) continue;
    const singularType = key.replace(/s$/, "");
    for (const item of Object.values(rawItems)) {
      const itemName = extractItemName(item);
      if (!itemName) continue;
      const resolved = await resolveCompanionItem(itemName, singularType, {
        entries,
        interactive,
      });
      if (!resolved) {
        skipped.push(itemName);
        continue;
      }
      const alreadyOwned = await updateExistingItem(
        resolved.name,
        item.quantity,
        actor,
      );
      if (!alreadyOwned) {
        const created = await createItemFromEntry(
          resolved,
          item.quantity,
          actor,
        );
        if (created) imported += 1;
      }
    }
  }

  return { imported, skipped };
}
