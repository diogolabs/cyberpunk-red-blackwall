import { describe, expect, it } from "vitest";
import CPR from "../../src/modules/system/config.js";
import {
  COMPANION_TABS,
  computeBarPercent,
  computeCompanionVitals,
  isMobileViewport,
  MOBILE_BREAKPOINT_PX,
  resolveCompanionTab,
} from "../../src/modules/actor/sheet/companion-sheet-utils.js";

describe("Companion Sheet Utilities & Theme Registration", () => {
  it("registers the companion theme in CPR.themes", () => {
    expect(CPR.themes.companion).toBe("CPR.settings.theme.name.companion");
  });

  it("exposes all 6 unified navigation tabs and resolves fallbacks cleanly", () => {
    expect(COMPANION_TABS.map((t) => t.id)).toEqual([
      "overview",
      "fight",
      "skills",
      "gear",
      "cyberware",
      "role",
    ]);
    expect(resolveCompanionTab("fight")).toBe("fight");
    expect(resolveCompanionTab("cyberware")).toBe("cyberware");
    expect(resolveCompanionTab("unknown-tab")).toBe("overview");
    expect(resolveCompanionTab("")).toBe("overview");
  });

  it("clamps HP and Humanity progress bar percentages into [0, 100]", () => {
    expect(computeBarPercent(25, 50)).toBe(50);
    expect(computeBarPercent(70, 50)).toBe(100);
    expect(computeBarPercent(-10, 50)).toBe(0);
    expect(computeBarPercent(10, 0)).toBe(0);
  });

  it("computes vitals severity, armor SP, and equipped cyberdeck state", () => {
    const healthy = computeCompanionVitals({
      system: {
        derivedStats: {
          hp: { value: 40, max: 40 },
          humanity: { value: 50, max: 60 },
          currentWoundState: "notWounded",
        },
        externalData: {
          currentArmorHead: { value: 11 },
          currentArmorBody: { value: 11 },
        },
      },
      itemTypes: {
        cyberdeck: [{ system: { equipped: "equipped" } }],
      },
    });
    expect(healthy.hpPercent).toBe(100);
    expect(healthy.hpSeverity).toBe("healthy");
    expect(healthy.humanityPercent).toBe(83);
    expect(healthy.humanitySeverity).toBe("stable");
    expect(healthy.headSp).toBe(11);
    expect(healthy.bodySp).toBe(11);
    expect(healthy.hasCyberdeck).toBe(true);

    const wounded = computeCompanionVitals({
      system: {
        derivedStats: {
          hp: { value: 18, max: 40 },
          humanity: { value: 22, max: 60 },
          currentWoundState: "seriouslyWounded",
        },
      },
      itemTypes: { cyberdeck: [] },
    });
    expect(wounded.hpSeverity).toBe("wounded");
    expect(wounded.humanitySeverity).toBe("strained");
    expect(wounded.hasCyberdeck).toBe(false);

    const critical = computeCompanionVitals({
      system: {
        derivedStats: {
          hp: { value: 0, max: 40 },
          humanity: { value: 4, max: 60 },
          currentWoundState: "mortallyWounded",
        },
      },
      itemTypes: { cyberdeck: [] },
    });
    expect(critical.hpSeverity).toBe("critical");
    expect(critical.humanitySeverity).toBe("cyberpsycho");
  });

  it("detects mobile viewports using the 768px breakpoint", () => {
    expect(MOBILE_BREAKPOINT_PX).toBe(768);
    expect(isMobileViewport(390)).toBe(true);
    expect(isMobileViewport(768)).toBe(true);
    expect(isMobileViewport(769)).toBe(false);
    expect(isMobileViewport(1280)).toBe(false);
    expect(isMobileViewport(0)).toBe(false);
    expect(isMobileViewport(undefined)).toBe(false);
  });
});
