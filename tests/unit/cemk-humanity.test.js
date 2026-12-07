import { describe, expect, it } from "vitest";
import {
  applyHumanityDelta,
  detectLifestyleEnvironmentalDefaults,
  evaluateMonthlyEnvironmentalHumanity,
  HUMANITY_GAIN_ENVIRONMENTAL,
  HUMANITY_GAIN_INCIDENTS,
  HUMANITY_LOSS_ENVIRONMENTAL,
  HUMANITY_LOSS_INCIDENTS,
} from "../../src/modules/cyberpsychosis/cpr-humanity-tracker.js";

describe("CEMK Humanity Loss & Gain (2070s)", () => {
  it("defines incident and environmental catalogs from CEMK pp. 28-29", () => {
    expect(HUMANITY_LOSS_INCIDENTS.length).toBeGreaterThanOrEqual(8);
    expect(HUMANITY_GAIN_INCIDENTS.length).toBeGreaterThanOrEqual(6);
    expect(HUMANITY_LOSS_ENVIRONMENTAL).toHaveLength(9);
    expect(HUMANITY_GAIN_ENVIRONMENTAL).toHaveLength(6);
  });

  it("caps Humanity gain at max Humanity and updates EMP floor", () => {
    const gained = applyHumanityDelta(55, 60, 12);
    expect(gained.newValue).toBe(60);
    expect(gained.appliedDelta).toBe(5);
    expect(gained.cappedAtMax).toBe(true);
    expect(gained.newEmp).toBe(6);

    const lost = applyHumanityDelta(12, 60, -18);
    expect(lost.newValue).toBe(-6);
    expect(lost.appliedDelta).toBe(-18);
    expect(lost.newEmp).toBe(0);
  });

  it("triggers Living the Good Life (+3d6) when >= 4 gains and < 3 losses", () => {
    const goodLife = evaluateMonthlyEnvironmentalHumanity({
      lossIds: ["env_loss_kibble", "env_loss_corp_work"],
      gainIds: [
        "env_gain_true_friend",
        "env_gain_family",
        "env_gain_week_off",
        "env_gain_fresh_food",
      ],
    });
    expect(goodLife.livingGoodLife).toBe(true);
    expect(goodLife.gainFormulas).toEqual(["1d6", "1d6", "1d6", "1d6", "3d6"]);

    const deniedByLosses = evaluateMonthlyEnvironmentalHumanity({
      lossIds: ["env_loss_kibble", "env_loss_corp_work", "env_loss_cube_hotel"],
      gainIds: [
        "env_gain_true_friend",
        "env_gain_family",
        "env_gain_week_off",
        "env_gain_fresh_food",
      ],
    });
    expect(deniedByLosses.livingGoodLife).toBe(false);
    expect(deniedByLosses.gainFormulas).toEqual(["1d6", "1d6", "1d6", "1d6"]);
  });

  it("detects default lifestyle and housing environmental modifiers", () => {
    const kibbleActor = {
      system: {
        lifestyle: { description: "Kibble Lifestyle" },
        housing: { description: "Cube Hotel in Watson" },
      },
    };
    expect(detectLifestyleEnvironmentalDefaults(kibbleActor)).toEqual({
      lossIds: ["env_loss_kibble", "env_loss_cube_hotel"],
      gainIds: [],
    });

    const upscaleActor = {
      system: {
        lifestyle: { description: "Fresh Food" },
        housing: { description: "Corporate Conapt" },
      },
    };
    expect(detectLifestyleEnvironmentalDefaults(upscaleActor)).toEqual({
      lossIds: [],
      gainIds: ["env_gain_fresh_food", "env_gain_conapt"],
    });
  });
});
