import { describe, expect, it } from "vitest";
import {
  checkRecoilCriticalInjury,
  computePowerCritBonus,
  computeRicochetPenalty,
  computeTechChargeEffects,
  extractCarryOverPenalties,
  hasSmartgunInterface,
  resolveFirearmType,
  resolveSingleShotAmmo,
  validateRebuildInstall,
} from "../../src/modules/item/cemk-firearms.js";

describe("CEMK 2070s firearms mechanics", () => {
  it("resolves firearm type from native field or installed Rebuild upgrade", () => {
    const plain = { system: { firearmType: "" } };
    expect(resolveFirearmType(plain, [])).toBe("");

    const nativePower = { system: { firearmType: "power" } };
    expect(resolveFirearmType(nativePower, [])).toBe("power");

    const rebuiltTech = { system: { firearmType: "" } };
    expect(
      resolveFirearmType(rebuiltTech, [{ system: { rebuildType: "tech" } }]),
    ).toBe("tech");
  });

  it("enforces Rebuild installation rules (max 1, no Smart+Smartgun Link, no Tech on launchers)", () => {
    const rifle = {
      type: "weapon",
      system: { weaponType: "assaultRifle", firearmType: "" },
    };
    const powerRebuild = {
      type: "itemUpgrade",
      name: "Power Rebuild",
      system: { rebuildType: "power" },
    };
    const smartRebuild = {
      type: "itemUpgrade",
      name: "Smart Rebuild",
      system: { rebuildType: "smart" },
    };
    const techRebuild = {
      type: "itemUpgrade",
      name: "Tech Rebuild",
      system: { rebuildType: "tech" },
    };
    const smartgunLink = {
      type: "itemUpgrade",
      name: "Smartgun Link",
      system: { rebuildType: "" },
    };

    expect(validateRebuildInstall(rifle, powerRebuild, [])).toEqual({
      ok: true,
    });
    expect(validateRebuildInstall(rifle, smartRebuild, [powerRebuild]).ok).toBe(
      false,
    );
    expect(validateRebuildInstall(rifle, smartRebuild, [smartgunLink]).ok).toBe(
      false,
    );
    expect(validateRebuildInstall(rifle, smartgunLink, [smartRebuild]).ok).toBe(
      false,
    );

    const rocket = {
      type: "weapon",
      system: { weaponType: "rocketLauncher", firearmType: "" },
    };
    expect(validateRebuildInstall(rocket, techRebuild, []).ok).toBe(false);
    expect(validateRebuildInstall(rocket, smartRebuild, []).ok).toBe(true);
  });

  it("computes Power Weapon critical bonus (+5 extra = +10) and Ricochet penalty", () => {
    expect(computePowerCritBonus(5, "power")).toBe(10);
    expect(computePowerCritBonus(5, "smart")).toBe(5);
    expect(computePowerCritBonus(5, "tech")).toBe(5);

    expect(computeRicochetPenalty(false, false)).toBe(0);
    expect(computeRicochetPenalty(true, false)).toBe(-4);
    // Aimed Shot ignores the -4 ricochet penalty (CEMK p. 8)
    expect(computeRicochetPenalty(true, true)).toBe(0);
  });

  it("computes Tech Weapon charge effects (half SP, Thin/Thick cover, ROF)", () => {
    const satara = {
      system: {
        firearmType: "tech",
        isCharged: true,
        rof: 2,
        ignoreArmorPercent: 0,
        chargePersistsTurn: false,
        chargeThroughThickCover: false,
      },
    };
    expect(computeTechChargeEffects(satara)).toEqual({
      active: true,
      ignoreArmorPercent: 50,
      throughThinCover: true,
      throughThickCover: false,
      effectiveRof: 1,
    });

    const omaha = {
      system: {
        firearmType: "tech",
        isCharged: true,
        rof: 2,
        ignoreArmorPercent: 0,
        chargePersistsTurn: true,
      },
    };
    expect(computeTechChargeEffects(omaha).effectiveRof).toBe(2);

    const nekomata = {
      system: {
        firearmType: "tech",
        isCharged: true,
        rof: 1,
        ignoreArmorPercent: 0,
        chargeThroughThickCover: true,
      },
    };
    expect(computeTechChargeEffects(nekomata).throughThickCover).toBe(true);
  });

  it("handles CEMK multi-round Single Shot consumption & damage fallbacks", () => {
    const yukimura = {
      system: {
        ammoPerShot: 3,
        damage: "3d6",
        lowAmmoDamage: "2d6",
        requireFullBurst: false,
        magazine: { value: 30 },
      },
    };
    expect(resolveSingleShotAmmo(yukimura, 30)).toEqual({
      canFire: true,
      consumed: 3,
      useLowAmmoDamage: false,
      effectiveDamage: "3d6",
    });
    expect(resolveSingleShotAmmo(yukimura, 2)).toEqual({
      canFire: true,
      consumed: 2,
      useLowAmmoDamage: true,
      effectiveDamage: "2d6",
    });

    const zhuo = {
      system: {
        ammoPerShot: 8,
        damage: "4d6",
        requireFullBurst: true,
        magazine: { value: 6 },
      },
    };
    expect(resolveSingleShotAmmo(zhuo, 6).canFire).toBe(false);
    expect(resolveSingleShotAmmo(zhuo, 8).canFire).toBe(true);

    const unity = {
      system: {
        ammoPerShot: 1,
        damage: "3d6",
        aimedShotDamage: "4d6",
        magazine: { value: 12 },
      },
    };
    expect(
      resolveSingleShotAmmo(unity, 12, { isAimed: true }).effectiveDamage,
    ).toBe("4d6");
  });

  it("checks Smartgun interface requirements and Improved Smart Ammo penalty carryover", () => {
    const actorWithNeuroport = {
      itemTypes: {
        cyberware: [
          {
            name: "Neuroport",
            system: { isInstalled: true, cemkArchetype: "neuroport" },
          },
        ],
      },
    };
    const bareActor = { itemTypes: { cyberware: [] } };
    expect(hasSmartgunInterface(actorWithNeuroport)).toBe(true);
    expect(hasSmartgunInterface(bareActor)).toBe(false);

    const penalties = extractCarryOverPenalties(
      [
        { value: 1, source: "Smart" },
        { value: -2, source: "Seriously Wounded" },
        { value: -8, source: "Aimed Shot Penalty" },
      ],
      [2, -4],
    );
    expect(penalties).toEqual([
      { value: -2, source: "Seriously Wounded" },
      { value: -8, source: "Aimed Shot Penalty" },
      { value: -4, source: "Situational Penalty" },
    ]);
  });

  it("detects high-recoil Critical Injuries for Budget Arms Carnage and RT-46 Burya", () => {
    const carnage = {
      system: { recoilBodyReq: 10, recoilCritInjury: "Torn Muscle" },
    };
    expect(
      checkRecoilCriticalInjury(carnage, {
        system: { stats: { body: { value: 8 } } },
      }),
    ).toBe("Torn Muscle");
    expect(
      checkRecoilCriticalInjury(carnage, {
        system: { stats: { body: { value: 10 } } },
      }),
    ).toBeNull();

    const burya = {
      system: { recoilBodyReq: 0, recoilCritInjury: "Broken Arm" },
    };
    expect(
      checkRecoilCriticalInjury(burya, { itemTypes: { cyberware: [] } }),
    ).toBe("Broken Arm");
    expect(
      checkRecoilCriticalInjury(burya, {
        itemTypes: {
          cyberware: [
            {
              name: "Cyberarm",
              system: {
                isInstalled: true,
                type: "cyberArm",
                isFoundational: true,
              },
            },
          ],
        },
      }),
    ).toBeNull();
  });
});
