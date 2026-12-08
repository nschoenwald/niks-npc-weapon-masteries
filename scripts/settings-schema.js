/**
 * Dashboard schema of Nik's NPC Weapon Masteries: tabs → sections → settings.
 *
 * Registered with the dashboard of Nik's Foundry Tweaks (`main.js`). The tab and section ids are the ones of
 * Nik's DnD5e Tweaks' Weapon Mastery section, so the entries appear there; the registry merges by id and the first
 * registration keeps the labels, which is why they are repeated here unchanged.
 * `settings-registration` in `main.js` registers the Foundry settings from this schema too.
 *
 * @introduced v14.0.0
 * @updated v14.1.0 (creature type filter)
 * @updated v14.1.1 (Creature Types stored as an array)
 */
import { CUSTOM_CREATURE_TYPE } from "./npc-masteries.js";

/** Challenge Ratings offered as the minimum: value (stored as a string) and label. */
const CR_CHOICES = [
    { value: "0", label: "0 (every NPC)" },
    { value: "0.125", label: "1/8" },
    { value: "0.25", label: "1/4" },
    { value: "0.5", label: "1/2" },
    ...Array.from({ length: 30 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
];

/**
 * Options of the creature type picker: dnd5e's creature types, plus NPCs whose type is a custom text.
 * @returns {object[]}
 */
function _creatureTypeGroups() {
    const choices = Object.entries(CONFIG.DND5E.creatureTypes ?? {})
        .map(([value, config]) => ({ value, label: game.i18n.localize(config.label), img: config.icon }))
        .sort((a, b) => a.label.localeCompare(b.label, game.i18n.lang));
    choices.push({ value: CUSTOM_CREATURE_TYPE, label: game.i18n.localize("DND5E.CreatureTypeSelectorCustom") });
    return [{ label: game.i18n.localize("DND5E.CreatureType"), choices }];
}

/**
 * Map an entry typed by hand (a key or a label, any case) to its creature type key.
 * @param {string} entry
 * @returns {string|null}
 */
function _normalizeCreatureType(entry) {
    const wanted = String(entry ?? "").trim().toLocaleLowerCase();
    if (!wanted) return null;
    for (const group of _creatureTypeGroups()) {
        const match = group.choices.find(c => (c.value === wanted) || (c.label.toLocaleLowerCase() === wanted));
        if (match) return match.value;
    }
    return null;
}

/**
 * @returns {object[]} The tabs of this module's dashboard schema.
 */
export function getSettingsSchema() {
    return [
        {
            id: "rollsDamage",
            order: 40,
            label: "Rolls & Damage",
            icon: "fa-solid fa-burst",
            description: "Attack and damage rolls, applying damage and healing, and weapon masteries.",
            sections: [
                {
                    id: "weaponMastery",
                    title: "Weapon Mastery",
                    icon: "fa-solid fa-khanda",
                    settings: [
                        {
                            key: "enableNpcWeaponMasteries",
                            introduced: "14.0.0",
                            docs: "npc-weapon-masteries",
                            keywords: ["NPC", "monster", "Challenge Rating", "CR", "Slow", "Sap", "Topple", "Graze", "Cleave", "Vex", "Push", "Nick"],
                            name: "NPC Weapon Masteries",
                            hint: "NPCs can use the masteries of their weapons, like characters with the Weapon Mastery feature. The mastery shows in the attack roll dialog and on the attack card, and Weapon Mastery Automation, Graze damage prompts and the Cleave malus work for these NPCs as well (so do midi-qol and Automated Masteries 5e, which read the same mastery).",
                            type: "Boolean",
                            default: true,
                            scope: "world"
                        },
                        {
                            key: "npcMasteryMinCr",
                            introduced: "14.0.0",
                            name: "Minimum Challenge Rating",
                            hint: "Only NPCs with at least this Challenge Rating use weapon masteries. NPCs without a Challenge Rating count as 0.",
                            type: "Select",
                            default: "0",
                            choices: CR_CHOICES,
                            scope: "world",
                            parentKey: "enableNpcWeaponMasteries"
                        },
                        {
                            key: "npcMasteryCreatureTypes",
                            introduced: "14.1.0",
                            name: "Creature Types",
                            list: true,
                            choicePicker: {
                                getGroups: _creatureTypeGroups,
                                normalize: _normalizeCreatureType,
                                mode: "select",
                                noun: "creature types",
                                resetTitle: "Uncheck all creature types"
                            },
                            hint: "Only NPCs of the checked creature types use weapon masteries, e.g. Humanoid and Giant. Custom Type covers NPCs whose type is a custom text. Nothing checked allows every creature type.",
                            type: "Array",
                            default: [],
                            scope: "world",
                            parentKey: "enableNpcWeaponMasteries"
                        },
                        {
                            key: "npcMasteryBaseWeaponFallback",
                            introduced: "14.0.0",
                            name: "Use the Base Weapon's Mastery",
                            hint: "Weapons without a mastery of their own, such as many older monster attacks, use the Player's Handbook mastery of their base weapon (a Scimitar gets Nick, a Longbow Slow). Weapons without a base weapon get none.",
                            type: "Boolean",
                            default: true,
                            scope: "world",
                            parentKey: "enableNpcWeaponMasteries"
                        }
                    ]
                }
            ]
        }
    ];
}
