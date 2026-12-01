/**
 * Nik's NPC Weapon Masteries: entry point.
 *
 * - Registers the settings from the dashboard schema (`settings-schema.js`), all `config: false`: they're shown in
 *   the dashboard of Nik's Foundry Tweaks, in the Weapon Mastery section of Nik's DnD5e Tweaks.
 * - Registers this module with that dashboard (`niksTweaks.register`, fired once during core's `init`; the listener
 *   must exist before then, so it's added at the top level).
 * - Patches dnd5e's weapon data model and publishes the API Nik's DnD5e Tweaks reads
 *   (`game.modules.get(MODULE_ID).api.hasMasteries(actor)`).
 *
 * @introduced v14.0.0
 */
import { MODULE_ID } from "./context.js";
import { getSettingsSchema } from "./settings-schema.js";
import { BASE_WEAPON_MASTERIES, hasMasteries, initNpcMasteries } from "./npc-masteries.js";

/** Schema type → setting data type. */
const SETTING_TYPES = Object.freeze({ Boolean, Number, String, Select: String });

/** Register every setting of the dashboard schema. */
function registerSettings() {
    const entries = getSettingsSchema().flatMap(tab => tab.sections.flatMap(section => section.settings));
    for (const entry of entries) {
        const data = {
            name: entry.name,
            hint: entry.hint,
            scope: entry.scope,
            config: false,
            type: SETTING_TYPES[entry.type],
            default: entry.default
        };
        if (entry.scope === "world") data.restricted = true;
        if (Array.isArray(entry.choices)) data.choices = Object.fromEntries(entry.choices.map(c => [c.value, c.label]));
        game.settings.register(MODULE_ID, entry.key, data);
    }
}

Hooks.once("niksTweaks.register", (api) => {
    api.registerModule({
        id: MODULE_ID,
        title: "Nik's NPC Weapon Masteries",
        badge: "NPC",
        docsUrl: "https://github.com/nschoenwald/niks-npc-weapon-masteries#"
    });
    api.registerSettings(MODULE_ID, getSettingsSchema());
});

Hooks.once("init", () => {
    registerSettings();
    initNpcMasteries();
    game.modules.get(MODULE_ID).api = Object.freeze({ hasMasteries, BASE_WEAPON_MASTERIES });
});
