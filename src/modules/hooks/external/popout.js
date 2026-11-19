import SystemUtils from "../../utils/cpr-systemUtils.js";

const InitializePopOutIntegration = () => {
  /**
   * Set the CSS theme in the third-party PopOut! module (v13)
   * https://foundryvtt.com/packages/popout/
   *
   * @public
   * @memberof hookEvents
   */
  Hooks.on("PopOut:loaded", async (_, node) => {
    SystemUtils.SetTheme(node);
  });

  /**
   * Apply the system theme to native ApplicationV2 pop-out windows (Foundry v14+).
   *
   * @public
   * @memberof hookEvents
   */
  Hooks.on("renderApplicationV2", (app, element) => {
    const ownerDoc = element?.ownerDocument;
    if (ownerDoc && ownerDoc !== document) {
      SystemUtils.SetTheme(ownerDoc.documentElement);
    }
  });
};

export default InitializePopOutIntegration;
