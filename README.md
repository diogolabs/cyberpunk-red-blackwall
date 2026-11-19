# Cyberpunk RED - Blackwall

> **Notice / Aviso:** **Cyberpunk RED - Blackwall** is an independent, alternative Foundry VTT game system that unifies and adapts three existing open-source projects into a single integrated system targeting **Foundry VTT v13 and v14**. It is not officially affiliated with or endorsed by R. Talsorian Games or the upstream teams below.

---

## Upstream Projects & Credits

This project would not exist without the amazing work of the original authors. All credit for the foundational game system, cyberpsychosis mechanics, and companion importer belongs to their respective creators:

| Original Project | Author / Maintainer | Original Repository | License |
| --- | --- | --- | --- |
| **Cyberpunk RED - CORE** (`fvtt-cyberpunk-red-core`) | The Project Red Team | [gitlab.com/cyberpunk-red-team/fvtt-cyberpunk-red-core](https://gitlab.com/cyberpunk-red-team/fvtt-cyberpunk-red-core) | GPL v3 |
| **Cyberpunk Red: Cyberpsychosis Flare** (`cpr-cyberpsychosis`) | SurrealTech (Chris Kiddier) | [gitlab.com/surrealtech/cpr-cyberpsychosis](https://gitlab.com/surrealtech/cpr-cyberpsychosis) | MIT |
| **Cyberpunk RED Importer** (`cyberpunkred-importer`) | Aaron Olkin | [github.com/aolkin/cyberpunkred-importer](https://github.com/aolkin/cyberpunkred-importer) | MIT |

> **R. Talsorian Games Disclaimer:** This game system is unofficial content provided under the [Homebrew Content Policy](https://rtalsoriangames.com/homebrew-content-policy/) of R. Talsorian Games and is not approved or endorsed by RTG. This content references materials that are the property of R. Talsorian Games and its licensees.

---

## What's Different in Blackwall?

- **Foundry VTT v13 & v14 Compatibility:**
  - Explicit `documentTypes` declaration in `system.json` backed by `TypeDataModel`.
  - Dedicated `FoundryCompat` layer (`src/modules/utils/foundry-compat.js`) supporting both Foundry v13 (`ActiveEffect#changes`) and Foundry v14 (`ActiveEffect#system.changes`), guarded legacy transferral, and resilient Ruler DV hooks.
  - Full `ApplicationV2` / `DialogV2` architecture with zero jQuery.
- **Native Cyberpsychosis Flare Integration:**
  - Built-in tiered cyberpsychosis roll engine (*Glitch*, *Fracture*, *Break*, *Cyberpsycho*) driven by Humanity (`EMP` core mode or `Humanity %` mode), optional *Double Trouble*, cascade rerolls, and customizable world `RollTables`.
  - Accessible directly from Character/Mook sheets, compendium macros, or `game.cpr.api.cyberpsychosis`.
- **Modernized Companion App Importer (Zero External Dependencies):**
  - Import characters and NPCs (V1 & V2 exports) from `cyberpunkred.com` using the 6-character export code directly from the Actor sheet header controls.
  - Rebuilt with `ApplicationV2` and powered natively by the system's built-in `CPRBrowserIndex` (no `Quick Insert` module required), including an interactive item picker modal when an item needs manual matching.

---

## Installing in Foundry VTT

Use the **Install System** dialog in Foundry VTT (v13 or v14) and paste the manifest URL:

```text
https://github.com/diogolabs/cyberpunk-red-blackwall/releases/latest/download/system.json
```

---

## Local Development & Multi-Machine Workflow (v13 VM + v14 Local)

```bash
npm install
npm run build        # Compiles to dist/ (or directly to your Foundry dataPath if foundryconfig.json is set)
npm run watch        # Incremental build during development
npm run test:unit    # Run Vitest unit suite
npm run lint         # Run ESLint
npm run stylelint    # Run Stylelint
```

### Direct Deploy to Local Foundry (`foundryconfig.json`)

Copy `foundryconfig.json.example` to `foundryconfig.json` (gitignored) and set `foundry.dataPath` to your local Foundry VTT user data folder:

```json
{
  "foundry": {
    "dataPath": "C:/Users/YourUser/AppData/Local/FoundryVTT",
    "versionPrefix": "v"
  }
}
```

When `foundryconfig.json` is configured, `npm run build` outputs directly into `<dataPath>/Data/systems/cyberpunk-red-blackwall`.

---

## License

This project is distributed under the **GNU General Public License v3.0** (see [LICENCE.md](LICENCE.md)), preserving the copyleft terms of `fvtt-cyberpunk-red-core` and the MIT notices of `cpr-cyberpsychosis` and `cyberpunkred-importer`. See [CREDITS.md](CREDITS.md) for asset and contributor attributions.
