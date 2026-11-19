const STAT_TYPE_MAP = {
  0: "int",
  1: "ref",
  2: "dex",
  3: "tech",
  4: "cool",
  5: "will",
  6: "luck",
  7: "move",
  8: "body",
  9: "emp",
};

const STAT_NAME_MAP = {
  Intelligence: "int",
  Reflexes: "ref",
  Dexterity: "dex",
  Technique: "tech",
  Cool: "cool",
  Willpower: "will",
  Luck: "luck",
  Movement: "move",
  Body: "body",
  Empathy: "emp",
};

/**
 * Extract `[statKey, value]` pairs from V1 or V2 Companion export payloads.
 *
 * @param {object} data
 * @param {boolean} isV2
 * @returns {Array<[string, number]>}
 */
export function extractStats(data, isV2) {
  if (isV2) {
    return Object.entries(data.stats ?? {})
      .map(([statName, points]) => [STAT_NAME_MAP[statName], Number(points)])
      .filter(([key, val]) => Boolean(key) && Number.isFinite(val));
  }
  return (data.stat ?? [])
    .map((stat) => [STAT_TYPE_MAP[stat.stat_type_id], Number(stat.points)])
    .filter(([key, val]) => Boolean(key) && Number.isFinite(val));
}

/**
 * Update an actor's base stats, HP, and Humanity from imported Companion data.
 *
 * @param {object} data
 * @param {Actor} actor
 * @param {boolean} isV2
 * @returns {Promise<Actor>}
 */
export async function updateStats(data, actor, isV2) {
  const stats = extractStats(data, isV2).reduce((acc, [statName, value]) => {
    acc[statName] = { value };
    if (actor.system.stats?.[statName]?.max !== undefined) {
      acc[statName].max = value;
    }
    return acc;
  }, {});

  const derivedStats = {};
  if (Number.isFinite(Number(data.health))) {
    const hp = Number(data.health);
    derivedStats.hp = { value: hp, max: hp };
  }
  if (Number.isFinite(Number(data.humanity))) {
    const humanity = Number(data.humanity);
    derivedStats.humanity = { value: humanity, max: humanity };
  }

  return actor.update({
    system: { derivedStats, stats },
  });
}
