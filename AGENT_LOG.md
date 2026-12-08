# Cyberpunk RED – Blackwall | Agent Handoff & Planning Log

> **Propósito deste arquivo:** orientar qualquer agente de IA (ou desenvolvedor) que entre neste repositório via Antigravity sobre o **estado atual do projeto**, **decisões já acordadas com o usuário**, **o que já foi entregue** e **o que está em estudo para a próxima etapa (ainda não implementado)**.

- **Repositório:** `https://github.com/diogolabs/cyberpunk-red-blackwall`
- **Branch principal:** `main`
- **Última release publicada:** `v0.5.0` (em 2026-12-08)
- **Compatibilidade alvo:** Foundry VTT **v13** e **v14** (ESModules, `ApplicationV2` / `HandlebarsApplicationMixin`, sem jQuery em novos componentes, `FoundryCompat` para Active Effects).
- **Pasta de referência local:** `documentos-referência/` contém PDFs de referência (Core Rulebook, Edgerunners Mission Kit e Single Player Mode+). Está no `.gitignore` e **nunca deve ser commitada**.

---

## 1. O que já foi feito até agora

### `v0.1.0` & `v0.2.0` (Base do Sistema)
- Unificação do **Cyberpunk RED Core** (Foundry v13 & v14), **Cyberpsychosis Flare** e **Companion Importer**.
- **Character Generator nativo** (`ApplicationV2`, `src/modules/generator/`).

### `v0.3.0` — Suporte completo ao Edgerunners Mission Kit (CEMK / Era 2070s)
Implementação completa e retrocompatível com campanhas **2045 Core**:
- **Configuração de Era & Feature Flags:** menu `ApplicationV2` (`src/modules/apps/settings/cpr-era-settings.js`) acessível em *System Settings → Configure Era & CEMK*, com preset `2045` / `2070s` e 5 toggles independentes (`cemkNeuroport`, `cemkFirearms`, `cemkQuickhacking`, `cemkHumanityRules`, `cemkRoleTweaks`) + helper `src/modules/utils/cemk-rules.js`.
- **DataModels, Schemas e Migration 051:** novos campos em `attackable-schema.js`, `itemUpgrade-datamodel.js`, `cyberware-datamodel.js` e `program-datamodel.js`; atualização dos JSON Schemas em `schema/`; migração `051-cemk-fields.js` (`#LATEST_VERSION = 51`).
- **7 Compêndios CEMK separados do Core (53 documentos YAML validados via `v8r`):** pasta própria `"Cyberpunk RED: 2070s (CEMK)"` em `src/packs/cemk/` (`cemk_weapons`, `cemk_upgrades`, `cemk_ammo`, `cemk_cyberware`, `cemk_drugs`, `cemk_quickhacks`, `cemk_tables`). Os compêndios `core_*` (2045) foram mantidos intactos.
- **Armas de Fogo 2070s (`src/modules/item/cemk-firearms.js`):**
  - **Power:** +5 de dano em Ferimento Crítico + modificador situacional Ricochete (`-4`, `0` em Tiro Mirado).
  - **Tech:** estado *Charged* na ficha, metade do SP da blindagem, penetração de cobertura fina/grossa e descarga automática.
  - **Smart & Improved Smart Ammo:** +1 de ataque, validação de Neuroport/Interface, botão de rerolagem Base 14 no chat (`improvedSmartReroll`).
  - **Rebuilds & Exóticas:** validação de 1 Rebuild por arma, consumo multi-munição (`ammoPerShot` / dano reduzido), Unity Aimed Shot `4d6`, alerta de recuo (`Broken Arm`).
- **Neuroport & Cyberware 2070s (`src/modules/item/cemk-cyberware.js`):**
  - Instalação automática do `Neuroport (Character Generation)` gratuito (0 eb, 0 HL, `exemptMaxHumanity: true`, 5 slots) na criação de novos personagens quando `cemkNeuroport` está ativo.
  - Regras de **Self-ICE** (até 3 unidades, Passwalls DV 6/8/10), **Neuroport Cyberdeck Port** (máx. 1), **EX-Disk** (+1 programa / +5m de alcance), **Berserk** (ActiveEffect v13/v14), **David's Experimental Sandevistan** (`2d6` HL ou `2d6` dano direto em PV se Humanidade negativa) e **Immunoblockers** (`2d6` recuperação de Humanidade + aviso de Efeito Secundário DV 21).
- **Quickhacking & Dano Meat em Combate (`src/modules/quickhacking/`):**
  - Console interativo `ApplicationV2` (`CPRQuickhackingApp`, `game.cpr.api.quickhacking`), inspeção da Arquitetura de Neuroport do alvo (Base Firewall DV 6 para Interface 1–2, Passwalls de Self-ICE, Black ICE, Control Node Holophone), Jack In (`Interface` vs `WILL`), Conexão Direta, Breach, Jack Out, Eject (`WILL + Concentration`) e catálogo dos 11 Quickhacks.
  - **Dano direto Meat (`location === "quickhack"`):** suporte dedicado em `CPRActor#_applyDamage`, `CPRChat.damageApplication` e `CPRCyberdeckItem` para **Synapse Burnout (`3d6`)** e **Overheat (`4` PV/turno)** — ignora blindagem e escudos, 0 ablação, nunca causa Ferimento Crítico.
  - Aba Netrunning atualizada (`Backdoor` → `Breach`, badge `NET Action` em `Scanner`, botão para o Console).
- **Humanidade 2070s, Role Tweaks, Gerador, Importer & i18n:**
  - Rastreador `ApplicationV2` (`src/modules/cyberpsychosis/cpr-humanity-tracker.js`) com Incidentes de Perda/Ganho e Checagem Ambiental Mensal (detecção de estilo de vida + bônus automático *Living the Good Life* `+3d6`).
  - Role Tweaks 2070s na aba de Papéis e Disponibilidade Expandida (`×2`) em lojas.
  - Character Generator com seletor de era (`2045` / `2070s` + Lifepath 2070s) e aliases CEMK no Companion Importer.
  - +189 chaves de tradução adicionadas em `src/lang/en.json` e `src/lang/pt-BR.json`, mais `src/css/apps/cemk.css`.

### `v0.3.1` — Hotfix de Estabilidade e Foundry v14
- `CPRActor.create` agora sempre retorna `actor` (evita `TypeError: Cannot read properties of undefined (reading 'sheet')` no Foundry v14) e só aplica 7 slots a cyberwares `core`, preservando os 5 slots do Neuroport.
- `CPRSystemUtils.GetCompendiumDoc` garante `await comp.getIndex()` antes de consultar o índice.
- `CPRActor#applyActiveEffects(...args)` repassa o identificador de fase do Foundry v14 e `CPRActorSheet` usa `foundry.applications.ux.DragDrop.implementation`.
- Correções de template em `cpr-role-tab.hbs` (`tweak.sourcing` / `tweak.notes`) e `quickhacking-console.hbs` (`quickhackTiers.label`).

### Estado atual de qualidade (verificado na `v0.5.0`)
- **Testes unitários (`npm run test:unit`):** 30/30 arquivos, 254/254 testes passando.
- **ESLint (`npm run lint`):** 0 erros (6 warnings pré-existentes de `TODO` no código legado).
- **Stylelint (`npm run stylelint`):** 0 erros, 0 warnings.
- **Schemas (`v8r`):** 53/53 documentos CEMK e 22/22 RollTables SPM+ válidos.
- **CI e Release no GitHub Actions:** disparados automaticamente via tag `v*.*.*`.

---

## 2. Decisões Arquiteturais Já Acordadas (Não Quebrar)

1. **Compêndios CEMK separados do Core:** manter `src/packs/cemk/*` separado de `src/packs/core/*` para que mesas 2045 permaneçam limpas.
2. **Quickhacks modelados como `program` (`class: "quickhack"`):** sempre preservar a ação de **dano direto Meat em combate** (`location === "quickhack"`, ignora blindagem/escudos, 0 ablação, sem críticos).
3. **Foundry v13 & v14 simultâneos:** novas UIs sempre em `ApplicationV2` + `HandlebarsApplicationMixin`, sem jQuery, usando `FoundryCompat` para Active Effects e CSS com unidades em `rem` + variáveis `--cpr-*` (exigido pelo Stylelint).
4. **Release pipeline:** um `git push origin main vX.Y.Z` (após atualizar `version` em `package.json` e `src/system.json`) dispara automaticamente `.github/workflows/ci.yml` e `.github/workflows/release.yml`, gerando `system.json` e `cyberpunk-red-blackwall-vX.Y.Z.zip`.

---

## 3. Evolução de UI & Mobile (`v0.4.0` — Implementado)

### Opção 3 Implementada: Companion Sheet (Padrão) + Tema Companion Dark/Red + Modo Mobile Tela Cheia
- **Tema `companion` (`src/css/variables/themes/companion.css`):** tema padrão dark-first de alto contraste (fundo preto/grafite + vermelho carmesim `#e5192e`) registrado em `CPR.themes.companion` e sincronizado com o modo escuro do Foundry via `SystemUtils.SetTheme()`. Os temas `auto`, `light` e `dark` seguem disponíveis.
- **Nova Ficha Padrão `CPRCompanionCharacterSheet` (`src/modules/actor/sheet/cpr-companion-character-sheet.js`):**
  - Estende `CPRCharacterActorSheet` (herdando 100% da lógica de combate, CEMK, Quickhacking, Humanidade 2070s, Cyberware, Ledgers, Active Effects e Importer sem duplicação).
  - Registrada como padrão (`makeDefault: true`) para `character` (e opcional para `mook`); a ficha clássica `CPRCharacterActorSheet` permanece registrada e selecionável no menu *Sheet*.
  - Header compacto com retrato angular, Handle, Papel, Wound State, SP Cabeça/Corpo e barras visuais de PV e Humanidade.
  - Navegação unificada em 6 abas (`Stats`, `Fight`, `Skills`, `Gear`, `Cyber`, `Role & Bio`), grid responsivo *tap-to-roll* dos 10 atributos e barra de Ações Rápidas (Facedown, Death Save, Cyberpsychosis, Humanity 2070s, Quickhacking Console).
- **Responsividade & Modo Mobile Tela Cheia (`src/css/sheets/actor/companion-character.css` & `src/css/apps/cemk.css`):**
  - `@container (max-width: 42rem)` adapta grids para janelas estreitas no desktop/tablet.
  - `@media (max-width: 48rem)` (`<= 768px`) + controle de cabeçalho `toggleMobileFullscreen` ativam o modo tela cheia (`100vw × 100dvh`), barra de abas inferior estilo app nativo e alvos de toque `>= 2.75rem`.
  - Apps CEMK (`Quickhacking Console`, `Humanity Tracker`, `Era Settings`) também empilham para coluna única em `<= 48rem`.

#### Limitação conhecida do Foundry VTT em Mobile
- O core do Foundry VTT ainda exibe aviso de resolução mínima abaixo de ~1024px e carrega canvas WebGL pesado em celulares simples; recomenda-se combinar a Companion Sheet com canvas desativado no cliente mobile ou módulos como *Mobile Improvements* / *Sheet Only*.

---

## 4. Single Player Mode+ (`v0.5.0` — Implementado)
Implementação completa das **22 tabelas** do DLC *Cyberpunk RED: Single Player Mode+* (R. Talsorian Games, v1.01, setembro 2025):
- **Compêndio RollTable separado (`spm_tables`):** pasta própria `"Cyberpunk RED: Single Player Mode+"` em `src/packs/spm/tables/` com 22 arquivos `table.*.yaml` validados contra `schema/table.json` (`v8r`), textos das entradas mantidos no inglês original (padrão dos compêndios `core_*` e `cemk_*`). Nota: *Medical Symptoms* teve o typo do PDF (`1d10` com 6 entradas) normalizado para `1d6`.
- **Catálogo canônico & motor puro (`src/modules/solo/data/spm-tables-data.js` e `src/modules/solo/cpr-single-player.js`):** 6 categorias (*Character* [6], *Encounter* [4], *Thing* [3], *Atmosphere* [3], *Mechanical* [4], *Medical* [2]) com helpers puros testados em `tests/unit/single-player-mode.test.js`.
- **Painel Interativo `CPRSinglePlayerApp` (`ApplicationV2`):**
  - Acessível pelo botão **Single Player Mode+** injetado no rodapé da aba de *Rollable Tables* (`src/modules/hooks/foundry/ui/add-solo-panel-button.js`), por `game.cpr.api.solo.open()` ou `new game.cpr.apps.CPRSinglePlayerApp().render(true)`.
  - Filtros por categoria, busca em tempo real, rolagem via `RollTable#draw` do compêndio (com fallback `CPRRoll`), botão para abrir a RollTable nativa, toggle de rolagem privada (*Private*), gerador **Quick NPC Profile** (rola Motivação + Agressividade + Competência em 1 clique) e histórico das últimas 8 rolagens.
  - Layout responsivo (`src/css/apps/single-player.css`) com suporte a tela cheia em mobile (`@media (width <= 48rem)`), totalmente traduzido em `en.json` e `pt-BR.json` (`CPR.solo.*`).

---

## 5. Orientações para o Próximo Agente

1. **Antes de qualquer PR/release**, rodar sempre a suíte completa:
   ```bash
   npm run test:unit
   npm run lint
   npm run stylelint
   npx v8r "src/packs/cemk/*/*.yaml" "src/packs/spm/tables/*.yaml"
   npm run build
   ```
2. **Atenção ao `gulp build`:** o task `buildChangelog` reescreve `src/packs/other/changelog/journal.*.yaml`. Antes de commitar, verificar `git status` e restaurar arquivos de changelog não modificados intencionalmente (`git restore src/packs/other/changelog/`).
3. **Atenção ao cache do Foundry no navegador:** ao orientar o usuário a testar novas versões, lembrar que o navegador pode manter módulos JS da versão anterior em cache (usar `Ctrl + Shift + R` ou DevTools → Network → *Disable cache*).
