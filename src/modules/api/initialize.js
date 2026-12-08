import empableItems from "./actor/empable-items.js";
import CPRCyberpsychosis from "../cyberpsychosis/cpr-cyberpsychosis.js";
import CPRCompanionImporter from "../importer/cpr-companion-importer.js";
import CPRCharacterGenerator from "../generator/cpr-character-generator.js";
import CPRQuickhacking from "../quickhacking/cpr-quickhacking.js";
import CPRHumanityTracker from "../cyberpsychosis/cpr-humanity-tracker.js";
import CPRSinglePlayer from "../solo/cpr-single-player.js";

/**
 * Loads actor functions from predefined modules and returns them as an object.
 *
 * @private
 * @returns {Object} An object where keys are function names and values
 *                   are the corresponding functions.
 */
function _loadActorFunctions() {
  const functions = {};

  // Statically added modules
  const modules = [empableItems];

  modules.forEach((module) => {
    if (typeof module === "function" && module.name) {
      // Function's name is used as the key
      const functionName = module.name;
      functions[functionName] = module;
    }
  });

  return functions;
}

/**
 * Initializes the API by creating the `game.cpr.api` namespace with actor,
 * cyberpsychosis, and companion importer helpers.
 *
 * @returns {Object} The initialized `game.cpr.api` object.
 */
function initializeAPI() {
  const actorFunctions = _loadActorFunctions();
  return {
    actor: actorFunctions,
    cyberpsychosis: CPRCyberpsychosis,
    generator: CPRCharacterGenerator,
    importer: CPRCompanionImporter,
    quickhacking: CPRQuickhacking,
    humanity: CPRHumanityTracker,
    solo: CPRSinglePlayer,
  };
}

export default initializeAPI;
