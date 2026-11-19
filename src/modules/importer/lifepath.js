const LIFEPATH_FIELDS = {
  aboutPeople: /How Do You Feel About Most People/i,
  languages: /Languages/i,
  affectations: /Affectation/i,
  childhoodEnvironment: /Childhood Environment/i,
  clothingStyle: /Clothing Style/i,
  culturalOrigin: /Cultural/i,
  familyBackground: /Family Background/i,
  familyCrisis: /Family Crisis/i,
  hairStyle: /Hairstyle/i,
  lifeGoals: /Life Goals/i,
  valuedPerson: /Valued Person/i,
  valuedPossession: /Valued Possession/i,
};

const CONTACT_RELATIONSHIP_TYPES = {
  0: "friends",
  1: "enemies",
  2: "friends",
  3: "tragicLoveAffairs",
};

const CONTACT_RELATIONSHIP_MAPPING = {
  romance: "tragicLoveAffairs",
  enemy: "enemies",
};

function getRelationshipType(contact) {
  if (contact.relationship) {
    if (contact.relationship in CONTACT_RELATIONSHIP_MAPPING) {
      return CONTACT_RELATIONSHIP_MAPPING[contact.relationship];
    }
    return CONTACT_RELATIONSHIP_TYPES[0];
  }
  return CONTACT_RELATIONSHIP_TYPES[contact.contact_type_id] || "friends";
}

/**
 * Build the Actor update payload for Lifepath (Characters) or Information/Notes (NPCs).
 *
 * @param {object} data
 * @returns {{ name: string, system: object, unknownType?: * }}
 */
export function buildLifepathUpdate(data) {
  const rawFeatures =
    data.identifying_features ?? data.identifyingFeatures ?? "";
  const rawBackground = data.background ?? "";
  const identifyingFeatures = rawFeatures ? rawFeatures.split("\n\n") : [];
  const background = rawBackground ? rawBackground.split("\n\n") : [];
  const roleLifePath = [];

  const lifepath = [...identifyingFeatures, ...background].reduce(
    (acc, entry) => {
      const bits = entry.split("\n");
      const label = bits[0] ?? "";
      const match = Object.entries(LIFEPATH_FIELDS).find(([, regex]) =>
        regex.test(label),
      );
      if (match) {
        acc[match[0]] = bits.slice(1).join("\n");
      } else if (entry.trim()) {
        roleLifePath.push(entry);
      }
      return acc;
    },
    {},
  );

  lifepath.personality = data.personality ?? "";
  lifepath.roleLifepath = roleLifePath.join("\n\n");

  const contacts = Array.isArray(data.contact)
    ? data.contact
    : Object.values(data.contacts ?? {});

  for (const contact of contacts) {
    let text = contact.name ?? "";
    if (contact.organization) {
      const position = contact.position ? ` - ${contact.position}` : "";
      text += ` (${contact.organization}${position})`;
    }
    if (contact.details) {
      text = `<b>${text}</b>\n${contact.details}`;
    }
    const relationshipType = getRelationshipType(contact);
    lifepath[relationshipType] ??= [];
    lifepath[relationshipType].push(text);
  }

  for (const field of new Set(Object.values(CONTACT_RELATIONSHIP_TYPES))) {
    if (Array.isArray(lifepath[field])) {
      lifepath[field] = lifepath[field].join("\n\n");
    }
  }

  for (const key of Object.keys(lifepath)) {
    lifepath[key] = String(lifepath[key] ?? "").replaceAll("\n", "<br>");
  }

  const system = {};
  let unknownType;
  if (
    data.character_type_id === 0 ||
    data.characterType === "PlayerCharacter"
  ) {
    system.lifepath = lifepath;
  } else if (data.character_type_id === 1 || data.characterType === "NPC") {
    const notes = Object.entries({
      Personality: data.personality,
      Motivation: data.motivation,
      "Identifying Features": rawFeatures,
      Background: rawBackground,
    })
      .map(([k, v]) =>
        v ? `<p><b>${k}:</b><br>${String(v).replaceAll("\n", "<br>")}</p>` : "",
      )
      .join("");
    system.information = {
      alias: data.handle ?? "",
      notes,
    };
  } else {
    unknownType = data.character_type_id ?? data.characterType;
  }

  const displayName =
    data.handle && data.name
      ? `${data.handle} (${data.name})`
      : data.handle || data.name || "Imported Character";

  return {
    name: displayName,
    system,
    unknownType,
  };
}

/**
 * Update an actor's name and Lifepath/Notes from Companion export data.
 *
 * @param {object} data
 * @param {Actor} actor
 * @returns {Promise<Actor>}
 */
export async function updateLifepath(data, actor) {
  const { name, system, unknownType } = buildLifepathUpdate(data);
  if (unknownType !== undefined) {
    ui.notifications.warn(
      `Unknown character type (${unknownType}) for ${data.name}`,
    );
  }
  return actor.update({ system, name });
}
