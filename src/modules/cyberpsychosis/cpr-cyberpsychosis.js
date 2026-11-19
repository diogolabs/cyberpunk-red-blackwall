import CYBERPSYCHOSIS_DATA from "./data/cyberpsychosis-data.js";
import FoundryCompat from "../utils/foundry-compat.js";

const localize = (key, fmt) => {
  const fullKey = `CPR.cyberpsychosis.${key}`;
  return fmt ? game.i18n.format(fullKey, fmt) : game.i18n.localize(fullKey);
};

/**
 * Escape raw text before injecting it into HTML templates.
 *
 * @param {*} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
}

/**
 * Percentage of starting Humanity remaining (original EMP * 10), clamped 0..100.
 *
 * @param {number} value - Current Humanity
 * @param {number} base - Starting Humanity (original EMP * 10)
 * @returns {number}
 */
export function humanityPercent(value, base) {
  return base > 0 ? Math.min(100, Math.max(0, (value / base) * 100)) : 0;
}

/**
 * EMP per CPR core rules: tens digit of Humanity, only hitting 0 when Humanity <= 0.
 *
 * @param {number} value - Current Humanity
 * @returns {number}
 */
export function empFrom(value) {
  return value <= 0 ? 0 : Math.max(1, Math.floor(value / 10));
}

/**
 * Resolve the Cyberpsychosis tier for a Humanity readout under the chosen ruleMode.
 *
 * @param {{ value: number, max: number, base: number, emp: number }} humanity
 * @param {object} [options]
 * @param {"emp"|"percent"} [options.ruleMode]
 * @param {object} [options.data]
 * @returns {object|null}
 */
export function resolveTier(
  humanity,
  { ruleMode, data = CYBERPSYCHOSIS_DATA } = {},
) {
  const activeMode =
    ruleMode ?? game.settings.get(game.system.id, "cyberpsychosisRuleMode");
  const negative = data.tiers.find((tier) => tier.negative);
  if (negative && humanity.value < 0) return negative;

  const tiers = data.tiers.filter((tier) => !tier.negative);
  if (activeMode === "emp") {
    return tiers.find((tier) => tier.emp === empFrom(humanity.value)) ?? null;
  }

  const pct = humanityPercent(humanity.value, humanity.base);
  const sorted = [...tiers].sort((a, b) => a.maxPercent - b.maxPercent);
  return sorted.find((tier) => pct <= tier.maxPercent) ?? sorted.at(-1) ?? null;
}

/**
 * Return the mildest non-negative tier, used when forcing a roll on a stable character.
 *
 * @param {object} [data]
 * @returns {object}
 */
export function stableOverrideTier(data = CYBERPSYCHOSIS_DATA) {
  return data.tiers
    .filter((tier) => !tier.negative)
    .sort((a, b) => b.emp - a.emp)[0];
}

/**
 * Find the matching table entry for a roll total, clamping out-of-range totals
 * to the nearest table boundary.
 *
 * @param {{ entries: Array<object> }} table
 * @param {number} total
 * @returns {object|null}
 */
export function findEntry(table, total) {
  if (!table?.entries?.length) return null;
  const lo = Math.min(...table.entries.map((e) => e.range[0]));
  const hi = Math.max(...table.entries.map((e) => e.range[1]));
  const clamped = Math.min(hi, Math.max(lo, total));
  return (
    table.entries.find((e) => clamped >= e.range[0] && clamped <= e.range[1]) ??
    null
  );
}

/**
 * Validate structural integrity of cyberpsychosis tables and tiers (no gaps,
 * no overlaps, valid rerolls, valid dice bounds, unique EMPs, 100% coverage).
 *
 * @param {object} [data]
 * @returns {Array<string>} List of validation error messages (empty if valid)
 */
export function validateCyberpsychosisData(data = CYBERPSYCHOSIS_DATA) {
  const errors = [];
  const tableIds = new Set(Object.keys(data.tables ?? {}));

  for (const [id, table] of Object.entries(data.tables ?? {})) {
    const sorted = [...(table.entries ?? [])].sort(
      (a, b) => a.range[0] - b.range[0],
    );
    let expected = 1;
    for (const entry of sorted) {
      const [lo, hi] = entry.range;
      if (lo !== expected) {
        errors.push(
          `Table '${id}' gap/overlap at ${lo} (expected ${expected})`,
        );
      }
      if (hi < lo) {
        errors.push(`Table '${id}' inverted range [${lo}, ${hi}]`);
      }
      expected = hi + 1;
      for (const rerollTarget of entry.reroll ?? []) {
        if (!tableIds.has(rerollTarget)) {
          errors.push(
            `Table '${id}' entry '${entry.name}' rerolls missing table '${rerollTarget}'`,
          );
        }
      }
    }
  }

  const seenEmps = new Set();
  let covers100 = false;
  for (const tier of data.tiers ?? []) {
    if (!tier.negative) {
      if (seenEmps.has(tier.emp)) {
        errors.push(`Duplicate tier EMP ${tier.emp}`);
      }
      seenEmps.add(tier.emp);
      if (tier.maxPercent >= 100) covers100 = true;
    }
    for (const rollDef of tier.rolls ?? []) {
      const table = data.tables?.[rollDef.table];
      if (!table) {
        errors.push(
          `Tier ${tier.id} references missing table '${rollDef.table}'`,
        );
        continue;
      }
      const match = /^(\d+)d(\d+)$/i.exec(rollDef.formula);
      if (!match) {
        errors.push(`Tier ${tier.id} has non-NdM formula '${rollDef.formula}'`);
        continue;
      }
      const maxRoll = Number(match[1]) * Number(match[2]);
      const tableMax = Math.max(...table.entries.map((e) => e.range[1]));
      if (maxRoll > tableMax) {
        errors.push(
          `Tier ${tier.id} formula '${rollDef.formula}' (max ${maxRoll}) exceeds table '${rollDef.table}' max ${tableMax}`,
        );
      }
    }
  }
  if (!covers100) {
    errors.push("No non-negative tier covers 100% Humanity");
  }

  return errors;
}

/**
 * Extract Humanity metrics from a CPR Actor.
 *
 * @param {Actor} actor
 * @returns {{ value: number, max: number, base: number, emp: number }|null}
 */
export function readHumanity(actor) {
  const h = actor?.system?.derivedStats?.humanity;
  if (!h || !Number.isFinite(Number(h.max))) return null;
  const value = Number(h.value) || 0;
  const max = Number(h.max);
  const emp = Number(actor.system.stats?.emp?.max);
  return { value, max, base: emp > 0 ? emp * 10 : max, emp: empFrom(value) };
}

function fromRollTableResult(result) {
  let name = result.name ?? "";
  let html = result.description ?? result.text ?? "";
  const match = !name && /^<strong>(.*?)<\/strong>\s*/s.exec(html);
  if (match) {
    [, name] = match;
    html = html.slice(match[0].length);
  }
  const reroll =
    result.getFlag?.(game.system.id, "reroll") ??
    result.flags?.[game.system.id]?.reroll ??
    [];
  return {
    range: [...result.range],
    name,
    html,
    reroll,
  };
}

function loadTables() {
  const tables = {};
  for (const [id, table] of Object.entries(CYBERPSYCHOSIS_DATA.tables)) {
    const world = game.tables.find(
      (rt) => rt.getFlag(game.system.id, "tableId") === id,
    );
    const entries = world
      ? world.results.map(fromRollTableResult)
      : table.entries.map((e) => ({
          range: e.range,
          name: escapeHtml(e.name ?? ""),
          html: escapeHtml(e.text),
          reroll: e.reroll ?? [],
        }));
    tables[id] = { label: table.label, entries };
  }
  return tables;
}

function timesFor(rollDef) {
  return game.settings.get(game.system.id, "cyberpsychosisDoubleTrouble")
    ? (rollDef.doubleTrouble ?? 1)
    : 1;
}

function formulaFor(tier, tableId, table) {
  const own = tier.rolls.find((r) => r.table === tableId)?.formula;
  return own ?? `1d${Math.max(...table.entries.map((e) => e.range[1]))}`;
}

function pickActor(actor) {
  return (
    actor ??
    canvas?.tokens?.controlled?.[0]?.actor ??
    game.user.character ??
    null
  );
}

function humanityLine(humanity) {
  if (game.settings.get(game.system.id, "cyberpsychosisRuleMode") === "emp") {
    return localize("humanity.emp", humanity);
  }
  return localize("humanity.percent", {
    ...humanity,
    pct: Math.round(humanityPercent(humanity.value, humanity.base)),
  });
}

function recipients(actor, share) {
  const ids = new Set([game.user.id]);
  if (share) {
    const extra = game.user.isGM
      ? game.users.filter(
          (u) => !u.isGM && actor.testUserPermission(u, "OWNER"),
        )
      : game.users.filter((u) => u.isGM);
    for (const u of extra) ids.add(u.id);
  }
  return [...ids];
}

function faceHtml(actor) {
  const custom = game.settings.get(game.system.id, "cyberpsychosisFaceImage");
  const src = custom || actor?.img;
  if (!src) {
    return `<div class="cprp-face cprp-face--empty"><span>${localize("card.noSignal")}</span></div>`;
  }
  const cls = custom ? "cprp-face cprp-face--pixel" : "cprp-face";
  if (/\.(webm|mp4|m4v|ogv)$/i.test(src)) {
    return `<div class="${cls}"><video src="${escapeHtml(src)}" autoplay loop muted playsinline></video></div>`;
  }
  return `<div class="${cls}"><img src="${escapeHtml(src)}" alt=""></div>`;
}

/**
 * Open the confirmation DialogV2 and execute a Cyberpsychosis Flare roll.
 *
 * @param {Actor} [actor]
 * @returns {Promise<ChatMessage|undefined>}
 */
export async function open(actor) {
  const targetActor = pickActor(actor);
  if (!targetActor) {
    ui.notifications.warn(localize("warn.noActor"));
    return undefined;
  }
  const humanity = readHumanity(targetActor);
  if (!humanity) {
    ui.notifications.warn(
      localize("warn.noHumanity", { name: targetActor.name }),
    );
    return undefined;
  }

  const tier = resolveTier(humanity);
  const shown = tier ?? stableOverrideTier();
  const shareLabel = game.user.isGM
    ? localize("dialog.shareOwners")
    : localize("dialog.shareGM");
  const dice = shown.rolls
    .map((r) => {
      const times = timesFor(r);
      return `${escapeHtml(CYBERPSYCHOSIS_DATA.tables[r.table].label)} <b>${times > 1 ? `${times} × ` : ""}${escapeHtml(r.formula)}</b>`;
    })
    .join(" · ");
  const tierHtml = tier
    ? `<p class="cprp-tier">${localize("dialog.tier", { id: tier.id, name: escapeHtml(tier.name ?? "") })}</p>
       <p class="cprp-meta">${dice}</p>`
    : `<p class="cprp-tier cprp-tier--stable">${localize("dialog.stable")}</p>
       <label class="cprp-share"><input type="checkbox" name="force"> ${localize("dialog.force", { id: shown.id, name: escapeHtml(shown.name ?? "") })}</label>`;

  const shareChecked = game.settings.get(
    game.system.id,
    "cyberpsychosisShareByDefault",
  )
    ? "checked"
    : "";

  const choice = await foundry.applications.api.DialogV2.wait({
    window: { title: localize("dialog.title") },
    classes: ["cpr", "cprp-dialog"],
    content: `
      <div class="cprp-dialog-body">
        ${faceHtml(targetActor)}
        <p>${localize("dialog.prompt", { name: escapeHtml(targetActor.name) })}</p>
        <p class="cprp-meta">${humanityLine(humanity)}</p>
        ${tierHtml}
        <label class="cprp-share"><input type="checkbox" name="share" ${shareChecked}> ${shareLabel}</label>
      </div>`,
    buttons: [
      {
        action: "roll",
        label: localize("dialog.roll"),
        icon: "fas fa-brain",
        default: true,
        callback: (event, button) => ({
          share: Boolean(button.form.elements.share?.checked),
          force: Boolean(button.form.elements.force?.checked),
        }),
      },
      {
        action: "cancel",
        label: localize("dialog.cancel"),
        icon: "fas fa-times",
      },
    ],
    rejectClose: false,
  });

  if (!choice || typeof choice !== "object") return undefined;
  return roll(targetActor, choice);
}

/**
 * Roll the actor's Cyberpsychosis tier and post the resulting whisper chat card.
 *
 * @param {Actor} [actor]
 * @param {object} [options]
 * @param {boolean} [options.share=false]
 * @param {boolean} [options.force=false]
 * @returns {Promise<ChatMessage|undefined>}
 */
export async function roll(actor, { share = false, force = false } = {}) {
  const targetActor = pickActor(actor);
  const humanity = readHumanity(targetActor);
  if (!targetActor || !humanity) {
    ui.notifications.warn(localize("warn.noActor"));
    return undefined;
  }

  let tier = resolveTier(humanity);
  if (!tier) {
    if (!force) {
      ui.notifications.info(
        localize("warn.stable", { name: targetActor.name }),
      );
      return undefined;
    }
    tier = stableOverrideTier();
  }

  const tables = loadTables();
  const rolls = [];
  const lines = [];
  const drawn = new Map();

  const rollOn = async (tableId, rerolled) => {
    const table = tables[tableId];
    const formula = formulaFor(tier, tableId, table);
    const seen = drawn.get(tableId) ?? new Set();
    drawn.set(tableId, seen);
    let evaluatedRoll;
    let entry;
    for (let tries = 0; tries < 50; tries += 1) {
      evaluatedRoll = await new Roll(formula).evaluate();
      entry = findEntry(table, evaluatedRoll.total);
      if (!seen.has(entry) || seen.size >= table.entries.length) break;
    }
    seen.add(entry);
    rolls.push(evaluatedRoll);
    lines.push({
      label: table.label,
      formula,
      total: evaluatedRoll.total,
      entry,
      rerolled,
    });
    return entry;
  };

  const first = [];
  for (const rollDef of tier.rolls) {
    for (let n = timesFor(rollDef); n > 0; n -= 1) {
      first.push(await rollOn(rollDef.table, false));
    }
  }
  for (const entry of first) {
    for (const tableId of entry?.reroll ?? []) {
      if (tables[tableId]) {
        await rollOn(tableId, true);
      }
    }
  }

  const textEditor = FoundryCompat.getTextEditor();
  const rows = [];
  for (const [i, line] of lines.entries()) {
    const text = await textEditor.enrichHTML(
      line.entry?.html ?? escapeHtml(localize("card.noEntry")),
      { async: true },
    );
    rows.push(`
      <div class="cprp-line${line.rerolled ? " cprp-line--reroll" : ""}" style="--i:${i}">
        <div class="cprp-line-head"><span>${line.rerolled ? "↻ " : ""}${escapeHtml(line.label)}</span><span class="cprp-roll">${escapeHtml(line.formula)} → ${line.total}</span></div>
        ${line.entry?.name ? `<div class="cprp-line-name">${line.entry.name}</div>` : ""}
        <div class="cprp-line-text">${text}</div>
      </div>`);
  }

  const title = localize("card.title", { id: tier.id });
  const content = `
    <div class="cprp-card cprp-tier-${escapeHtml(String(tier.id))}">
      ${faceHtml(targetActor)}
      <h3 class="cprp-title" data-text="${escapeHtml(title)}">${title}</h3>
      <div class="cprp-meta">${escapeHtml(targetActor.name)} · ${humanityLine(humanity)}${tier.name ? ` · ${escapeHtml(tier.name)}` : ""}</div>
      ${rows.join("")}
    </div>`;

  return ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: targetActor }),
    content,
    rolls,
    sound: CONFIG.sounds.dice,
    whisper: recipients(targetActor, share),
  });
}

/**
 * GM only: copy the system's Cyberpsychosis RollTables from the compendium
 * into a world folder so they can be customized per campaign.
 *
 * @returns {Promise<void>}
 */
export async function installTables() {
  if (!game.user.isGM) {
    ui.notifications.warn(localize("warn.gmOnly"));
    return;
  }
  const pack = game.packs.get(`${game.system.id}.other_cyberpsychosis-tables`);
  if (!pack) {
    ui.notifications.error(localize("warn.noPack"));
    return;
  }
  const existing = new Set(
    game.tables
      .map((rt) => rt.getFlag(game.system.id, "tableId"))
      .filter(Boolean),
  );
  const docs = (await pack.getDocuments()).filter(
    (d) => !existing.has(d.getFlag(game.system.id, "tableId")),
  );
  if (!docs.length) {
    ui.notifications.info(localize("install.none"));
    return;
  }
  const folderName = localize("install.folder");
  const folder =
    game.folders.find((f) => f.type === "RollTable" && f.name === folderName) ??
    (await foundry.documents.Folder.create({
      name: folderName,
      type: "RollTable",
    }));
  await foundry.documents.RollTable.createDocuments(
    docs.map((d) => ({
      ...game.tables.fromCompendium(d),
      folder: folder.id,
    })),
  );
  ui.notifications.info(localize("install.done", { count: docs.length }));
}

const CPRCyberpsychosis = {
  open,
  roll,
  installTables,
  data: CYBERPSYCHOSIS_DATA,
  humanityPercent,
  empFrom,
  resolveTier,
  stableOverrideTier,
  findEntry,
  readHumanity,
  validateCyberpsychosisData,
};

export default CPRCyberpsychosis;
