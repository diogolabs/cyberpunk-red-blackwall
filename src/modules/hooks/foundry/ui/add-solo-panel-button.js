import CPRSinglePlayer from "../../../solo/cpr-single-player.js";
import SystemUtils from "../../../utils/cpr-systemUtils.js";

/**
 * Inject a "Single Player Mode+" launcher button into the RollTableDirectory footer.
 * Available to all players and GMs for solo or GM-assisted play.
 *
 * @public
 * @memberof hookEvents
 */
const AddSoloPanelButton = () => {
  Hooks.on("renderRollTableDirectory", (_app, html) => {
    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root || root.querySelector(".cpr-solo-panel-launch")) {
      return;
    }

    const container = root.querySelector(".directory-footer") ?? root;
    const button = document.createElement("button");
    button.type = "button";
    button.classList.add("cpr-solo-panel-launch");

    const icon = document.createElement("i");
    icon.className = "fa-solid fa-dice-d20";
    button.append(icon, ` ${SystemUtils.Localize("CPR.solo.launchButton")}`);
    button.addEventListener("click", () => CPRSinglePlayer.open());

    container.append(button);
  });
};

export default AddSoloPanelButton;
