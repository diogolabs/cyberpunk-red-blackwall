import CPRCharacterGenerator from "../../generator/cpr-character-generator.js";
import SystemUtils from "../../utils/cpr-systemUtils.js";

/**
 * Inject a "Random Character" button into the ActorDirectory footer for GMs.
 *
 * @public
 * @memberof hookEvents
 */
const AddCharacterGeneratorButton = () => {
  Hooks.on("renderActorDirectory", (_app, html) => {
    if (!game.user.isGM) return;
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root || root.querySelector(".cpr-character-generator-launch")) {
      return;
    }

    const container = root.querySelector(".directory-footer") ?? root;
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("cpr-character-generator-launch");

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-dice-d20";
    button.append(
      icon,
      ` ${SystemUtils.Localize("CPR.generator.launchButton")}`,
    );
    button.addEventListener("click", () => CPRCharacterGenerator.open());

    container.append(button);
  });
};

export default AddCharacterGeneratorButton;
