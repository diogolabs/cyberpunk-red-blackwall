import {
  HANDLE_PREFIXES,
  HANDLE_SUFFIXES,
  LIFEPATH_TABLES,
  LIFEPATH_TABLES_2070S,
  ROLE_DISPLAY_NAMES,
  ROLE_GEAR_TEMPLATES,
  ROLE_IDS,
  ROLE_SKILL_TEMPLATES,
  ROLE_STAT_TABLES,
} from "./data/roles-data.js";
import CEMKRules from "../utils/cemk-rules.js";
import SystemUtils from "../utils/cpr-systemUtils.js";

const EXTRA_NETRUNNER_PROGRAMS = {
  basic: [],
  standard: ["Shield", "Eraser"],
  uncommon: ["Shield", "Eraser", "DeckKRASH"],
  advanced: ["Shield", "Eraser", "DeckKRASH", "Hellbolt", "Vrizzbolt"],
};

const COMPENDIUM_PACK_ORDER = [
  "cyberpunk-red-blackwall.core_roles",
  "cyberpunk-red-blackwall.core_weapons",
  "cyberpunk-red-blackwall.cemk_weapons",
  "cyberpunk-red-blackwall.core_armor",
  "cyberpunk-red-blackwall.core_cyberware",
  "cyberpunk-red-blackwall.cemk_cyberware",
  "cyberpunk-red-blackwall.core_gear",
  "cyberpunk-red-blackwall.core_programs",
  "cyberpunk-red-blackwall.cemk_quickhacks",
];

/**
 * Pick a random element from a non-empty array using the provided RNG.
 *
 * @template T
 * @param {T[]} list
 * @param {() => number} [rng=Math.random]
 * @returns {T}
 */
export function pickRandom(list, rng = Math.random) {
  const index = Math.min(list.length - 1, Math.floor(rng() * list.length));
  return list[index];
}

/**
 * Normalize and validate a role identifier, picking a random role if omitted
 * or `"random"`.
 *
 * @param {string} [role]
 * @param {() => number} [rng=Math.random]
 * @returns {string}
 */
export function resolveRoleId(role, rng = Math.random) {
  if (!role || role === "random") {
    return pickRandom(ROLE_IDS, rng);
  }
  const normalized = String(role).trim().toLowerCase();
  return ROLE_IDS.includes(normalized) ? normalized : pickRandom(ROLE_IDS, rng);
}

/**
 * Generate a Cyberpunk handle based on role prefixes and common suffixes.
 *
 * @param {string} role
 * @param {() => number} [rng=Math.random]
 * @returns {string}
 */
export function generateHandle(role, rng = Math.random) {
  const roleId = resolveRoleId(role, rng);
  const prefixes = HANDLE_PREFIXES[roleId] ?? HANDLE_PREFIXES.solo;
  const prefix = pickRandom(prefixes, rng);
  const suffix = pickRandom(HANDLE_SUFFIXES, rng);
  return `${prefix} ${suffix}`;
}

/**
 * Roll a Streetrat stat block for the given role.
 *
 * @param {string} role
 * @param {() => number} [rng=Math.random]
 * @returns {{ int: number, ref: number, dex: number, tech: number, cool: number, will: number, luck: number, move: number, body: number, emp: number }}
 */
export function rollStatsForRole(role, rng = Math.random) {
  const roleId = resolveRoleId(role, rng);
  const table = ROLE_STAT_TABLES[roleId] ?? ROLE_STAT_TABLES.solo;
  return { ...pickRandom(table, rng) };
}

/**
 * Calculate derived HP and Humanity from base stats.
 *
 * @param {{ body: number, will: number, emp: number }} stats
 * @param {number} [humanityLoss=0]
 * @returns {{ hp: { value: number, max: number }, humanity: { value: number, max: number }, seriouslyWounded: number, deathSave: { value: number, penalty: number, basePenalty: number } }}
 */
export function calculateDerivedStats(stats, humanityLoss = 0) {
  const hpMax = 10 + 5 * Math.ceil((stats.body + stats.will) / 2);
  const humanityMax = stats.emp * 10;
  const humanityValue = Math.max(0, humanityMax - humanityLoss);
  return {
    hp: { value: hpMax, max: hpMax },
    humanity: { value: humanityValue, max: humanityMax },
    seriouslyWounded: Math.ceil(hpMax / 2),
    deathSave: {
      value: stats.body,
      penalty: 0,
      basePenalty: 0,
    },
  };
}

/**
 * Generate randomized lifepath fields matching `actor.system.lifepath`.
 *
 * @param {() => number} [rng=Math.random]
 * @returns {Record<string, string>}
 */
export function generateLifepath(rng = Math.random, era = "2045") {
  const tables = era === "2070s" ? LIFEPATH_TABLES_2070S : LIFEPATH_TABLES;
  const lifepath = {};
  for (const [field, options] of Object.entries(tables)) {
    lifepath[field] = pickRandom(options, rng);
  }
  return lifepath;
}

/**
 * Build a complete, serializable character specification without touching Foundry.
 *
 * @param {object} [options]
 * @param {string} [options.role="random"]
 * @param {"character"|"mook"} [options.actorType="character"]
 * @param {string} [options.name]
 * @param {number} [options.roleRank=4]
 * @param {boolean} [options.includeLifepath=true]
 * @param {boolean} [options.includeGear=true]
 * @param {string[]} [options.extraPrograms=[]]
 * @param {() => number} [options.rng=Math.random]
 * @returns {object}
 */
export function buildCharacterSpec({
  role = "random",
  actorType = "character",
  era = "2045",
  name,
  roleRank = 4,
  includeLifepath = true,
  includeGear = true,
  extraPrograms = [],
  rng = Math.random,
} = {}) {
  const resolvedEra = era === "2070s" ? "2070s" : "2045";
  const roleId = resolveRoleId(role, rng);
  const resolvedType = actorType === "mook" ? "mook" : "character";
  const resolvedRank = Math.max(1, Math.min(10, Number(roleRank) || 4));
  const stats = rollStatsForRole(roleId, rng);
  const derivedStats = calculateDerivedStats(stats);
  const skills = { ...(ROLE_SKILL_TEMPLATES[roleId] ?? {}) };
  if (roleId === "netrunner") {
    skills.Interface = resolvedRank;
  }

  const baseGear = ROLE_GEAR_TEMPLATES[roleId] ?? {
    weapons: [],
    armor: [],
    cyberware: [],
    gear: [],
    programs: [],
  };

  const eraCyberware =
    resolvedEra === "2070s"
      ? [
          "Neuroport (Character Generation)",
          ...baseGear.cyberware.filter(
            (cw) => cw !== "Neural Link" && cw !== "Interface Plugs",
          ),
        ]
      : [...baseGear.cyberware];

  const gear = includeGear
    ? {
        weapons: [...baseGear.weapons],
        armor: [...baseGear.armor],
        cyberware: eraCyberware,
        gear: [...baseGear.gear],
        programs: [...new Set([...baseGear.programs, ...extraPrograms])],
      }
    : { weapons: [], armor: [], cyberware: [], gear: [], programs: [] };

  return {
    name:
      typeof name === "string" && name.trim().length > 0
        ? name.trim()
        : generateHandle(roleId, rng),
    actorType: resolvedType,
    era: resolvedEra,
    role: roleId,
    roleName: ROLE_DISPLAY_NAMES[roleId],
    roleRank: resolvedRank,
    stats,
    derivedStats,
    skills,
    lifepath: includeLifepath ? generateLifepath(rng, resolvedEra) : null,
    gear,
  };
}

/**
 * Search compendium packs case-insensitively for an item by name and return a
 * plain object suitable for `actor.createEmbeddedDocuments("Item", ...)`.
 *
 * @param {string} itemName
 * @param {string[]} [packNames]
 * @returns {Promise<object|null>}
 */
export async function resolveCompendiumItem(
  itemName,
  packNames = COMPENDIUM_PACK_ORDER,
) {
  if (!game?.packs || !itemName) {
    return null;
  }
  const target = itemName.trim().toLowerCase();
  for (const packId of packNames) {
    const pack = game.packs.get(packId);
    if (!pack) continue;
    const index = await pack.getIndex();
    const entry = index.find((e) => e.name?.trim().toLowerCase() === target);
    if (entry) {
      const doc = await pack.getDocument(entry._id);
      return doc ? doc.toObject() : null;
    }
  }
  return null;
}

/**
 * Create a randomized Cyberpunk RED Actor (`character` or `mook`) in Foundry.
 *
 * @param {object} [options]
 * @param {string} [options.role="random"]
 * @param {"character"|"mook"} [options.actorType="character"]
 * @param {string} [options.name]
 * @param {number} [options.roleRank=4]
 * @param {boolean} [options.includeLifepath=true]
 * @param {boolean} [options.includeGear=true]
 * @param {string[]} [options.extraPrograms=[]]
 * @param {string|null} [options.folder=null]
 * @param {() => number} [options.rng=Math.random]
 * @returns {Promise<{ actor: Actor, spec: object, missingItems: string[] }>}
 */
export async function generateCharacter(options = {}) {
  const spec = buildCharacterSpec(options);
  const actor = await Actor.create({
    name: spec.name,
    type: spec.actorType,
    folder: options.folder ?? null,
  });

  const statUpdate = {};
  for (const [key, value] of Object.entries(spec.stats)) {
    statUpdate[key] = { value };
    if (actor.system.stats?.[key]?.max !== undefined) {
      statUpdate[key].max = value;
    }
  }

  const systemUpdate = {
    stats: statUpdate,
    derivedStats: spec.derivedStats,
    roleInfo: {
      activeRole: spec.roleName,
    },
  };
  if (spec.lifepath) {
    systemUpdate.lifepath = spec.lifepath;
  }

  await actor.update({ system: systemUpdate });

  // Update embedded baseline skills (characters start with core skills embedded).
  const skillUpdates = [];
  for (const item of actor.items) {
    if (item.type === "skill" && spec.skills[item.name] !== undefined) {
      skillUpdates.push({
        _id: item.id,
        "system.level": spec.skills[item.name],
      });
    }
  }
  if (skillUpdates.length > 0) {
    await actor.updateEmbeddedDocuments("Item", skillUpdates);
  }

  // Resolve and embed the Role item plus starting gear/cyberware/programs.
  const toEmbed = [];
  const missingItems = [];

  const roleDoc = await resolveCompendiumItem(spec.roleName, [
    "cyberpunk-red-blackwall.core_roles",
  ]);
  if (roleDoc) {
    roleDoc.system = roleDoc.system ?? {};
    roleDoc.system.rank = spec.roleRank;
    toEmbed.push(roleDoc);
  } else {
    missingItems.push(spec.roleName);
  }

  const gearList = [
    ...spec.gear.weapons.map((n) => [
      n,
      [
        "cyberpunk-red-blackwall.cemk_weapons",
        "cyberpunk-red-blackwall.core_weapons",
      ],
    ]),
    ...spec.gear.armor.map((n) => [n, ["cyberpunk-red-blackwall.core_armor"]]),
    ...spec.gear.cyberware.map((n) => [
      n,
      [
        "cyberpunk-red-blackwall.cemk_cyberware",
        "cyberpunk-red-blackwall.core_cyberware",
      ],
    ]),
    ...spec.gear.gear.map((n) => [n, ["cyberpunk-red-blackwall.core_gear"]]),
    ...spec.gear.programs.map((n) => [
      n,
      [
        "cyberpunk-red-blackwall.cemk_quickhacks",
        "cyberpunk-red-blackwall.core_programs",
      ],
    ]),
  ];

  for (const [itemName, packs] of gearList) {
    const itemDoc = await resolveCompendiumItem(itemName, packs);
    if (itemDoc) {
      toEmbed.push(itemDoc);
    } else {
      missingItems.push(itemName);
    }
  }

  if (toEmbed.length > 0) {
    await actor.createEmbeddedDocuments("Item", toEmbed);
  }

  return { actor, spec, missingItems };
}

/**
 * Convenience wrapper tailored for Phase 2 (NET Architecture generation):
 * creates a Netrunner Actor with Interface rank and programs scaled by
 * architecture difficulty.
 *
 * @param {object} [options]
 * @param {string} [options.name]
 * @param {"character"|"mook"} [options.actorType="mook"]
 * @param {number} [options.interfaceRank=4]
 * @param {"basic"|"standard"|"uncommon"|"advanced"} [options.difficulty="standard"]
 * @param {string|null} [options.folder=null]
 * @param {() => number} [options.rng=Math.random]
 * @returns {Promise<{ actor: Actor, spec: object, missingItems: string[] }>}
 */
export async function generateNetrunner({
  name,
  actorType = "mook",
  interfaceRank = 4,
  difficulty = "standard",
  folder = null,
  rng = Math.random,
} = {}) {
  const extraPrograms = EXTRA_NETRUNNER_PROGRAMS[difficulty] ?? [];
  return generateCharacter({
    role: "netrunner",
    actorType,
    name,
    roleRank: interfaceRank,
    includeLifepath: actorType === "character",
    includeGear: true,
    extraPrograms,
    folder,
    rng,
  });
}

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

/**
 * Native ApplicationV2 dialog for generating randomized Cyberpunk RED Characters
 * and NPCs.
 */
export class CPRCharacterGeneratorApp extends HandlebarsApplicationMixin(
  ApplicationV2,
) {
  static DEFAULT_OPTIONS = {
    id: "cpr-character-generator",
    classes: ["cpr", "cpr-character-generator"],
    tag: "form",
    window: {
      title: "CPR.generator.title",
      icon: "fa-solid fa-dice-d20",
      resizable: false,
    },
    position: {
      width: 420,
      height: "auto",
    },
    form: {
      handler: CPRCharacterGeneratorApp.#onSubmit,
      submitOnChange: false,
      closeOnSubmit: true,
    },
    actions: {
      cancel: CPRCharacterGeneratorApp.#onCancel,
    },
  };

  static PARTS = {
    form: {
      template:
        "systems/cyberpunk-red-blackwall/templates/apps/character-generator.hbs",
    },
  };

  // eslint-disable-next-line class-methods-use-this
  async _prepareContext() {
    return {
      era: CEMKRules.getEra(),
      roles: ROLE_IDS.map((id) => ({
        id,
        label: ROLE_DISPLAY_NAMES[id],
      })),
    };
  }

  static async #onSubmit(_event, _form, formData) {
    const data = foundry.utils.expandObject(formData.object);
    const { actor } = await generateCharacter({
      actorType: data.actorType || "character",
      era: data.era || CEMKRules.getEra(),
      role: data.role || "random",
      roleRank: Number(data.roleRank) || 4,
      name: data.name || "",
      includeLifepath: Boolean(data.includeLifepath),
      includeGear: Boolean(data.includeGear),
    });

    ui.notifications.info(
      SystemUtils.Format("CPR.generator.createdNotification", {
        name: actor.name,
      }),
    );

    if (data.openSheet) {
      actor.sheet?.render(true);
    }
  }

  static #onCancel() {
    this.close();
  }
}

const CPRCharacterGenerator = {
  open: () => new CPRCharacterGeneratorApp().render(true),
  generateCharacter,
  generateNetrunner,
  buildCharacterSpec,
  rollStatsForRole,
  calculateDerivedStats,
  generateHandle,
  generateLifepath,
  resolveCompendiumItem,
  App: CPRCharacterGeneratorApp,
};

export default CPRCharacterGenerator;
