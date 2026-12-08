/**
 * Feature: NPC Weapon Masteries
 * Description: NPCs that pass the Challenge Rating filter can use the mastery of their weapons.
 *
 * How dnd5e decides: `WeaponData#masteryOptions` lists the masteries an attack may use. It is empty unless the
 * owning actor's `system.traits.weaponProf.mastery.value` contains the weapon's base item, and only characters
 * have that trait (`NPCData` has no `weaponProf`). Everything downstream reads this getter: the attack roll
 * dialog, `AttackActivity#rollAttack` (which writes the chosen mastery to the roll options, the attack message's
 * `system.mastery` and the item's `flags.dnd5e.last.<activity>.mastery`), and through those the chat card,
 * midi-qol's weapon mastery macro, Automated Masteries 5e and Nik's DnD5e Tweaks.
 *
 * So this wraps the getter: when dnd5e returns nothing and the owner is an NPC that qualifies, the weapon's own
 * mastery is offered (or, with the fallback setting, the Player's Handbook mastery of its base weapon). Bonus
 * masteries (`mastery.bonus`, e.g. Tactical Master) are a character feature and aren't offered.
 *
 * @introduced v14.0.0
 * @updated v14.1.0 (creature type filter)
 * @updated v14.1.1 (Creature Types read as an array)
 */
import { MODULE_ID, debug, getSetting } from "./context.js";
import { patchMethod } from "./utils/patch-helper.js";

/** Mastery of each Player's Handbook (2024) base weapon, by `system.type.baseItem`. */
export const BASE_WEAPON_MASTERIES = Object.freeze({
    battleaxe: "topple",
    blowgun: "vex",
    club: "slow",
    dagger: "nick",
    dart: "vex",
    flail: "sap",
    glaive: "graze",
    greataxe: "cleave",
    greatclub: "push",
    greatsword: "graze",
    halberd: "cleave",
    handaxe: "vex",
    handcrossbow: "vex",
    heavycrossbow: "push",
    javelin: "slow",
    lance: "topple",
    lightcrossbow: "slow",
    lighthammer: "nick",
    longbow: "slow",
    longsword: "sap",
    mace: "sap",
    maul: "topple",
    morningstar: "sap",
    musket: "slow",
    pike: "push",
    pistol: "vex",
    quarterstaff: "topple",
    rapier: "vex",
    scimitar: "nick",
    shortbow: "vex",
    shortsword: "vex",
    sickle: "nick",
    sling: "slow",
    spear: "sap",
    trident: "topple",
    warhammer: "push",
    warpick: "sap",
    whip: "slow"
});

/** Value of the creature type filter for NPCs whose type is a custom text (`system.details.type.value` "custom"). */
export const CUSTOM_CREATURE_TYPE = "custom";

/** Parsed creature type filter, cached by the setting's value (a new array on every change). */
let _typeFilter = { raw: null, types: new Set() };

/**
 * The creature types of the filter setting (empty: every type).
 * @returns {Set<string>}
 */
function _allowedCreatureTypes() {
    const raw = getSetting("npcMasteryCreatureTypes");
    if (raw !== _typeFilter.raw) {
        const list = Array.isArray(raw) ? raw : String(raw ?? "").split(",");
        const types = new Set(list.map(t => String(t).trim().toLocaleLowerCase()).filter(Boolean));
        _typeFilter = { raw, types };
    }
    return _typeFilter.types;
}

/**
 * Whether an actor is an NPC that uses weapon masteries under the current settings.
 * Part of the module API (`game.modules.get("niks-npc-weapon-masteries").api.hasMasteries`).
 * @param {Actor5e} actor
 * @returns {boolean}
 */
export function hasMasteries(actor) {
    if (actor?.type !== "npc") return false;
    try {
        if (!getSetting("enableNpcWeaponMasteries")) return false;
        const minCr = Number(getSetting("npcMasteryMinCr")) || 0;
        // NPCs without a Challenge Rating (null) count as 0
        const cr = Number(actor.system?.details?.cr) || 0;
        if (cr < minCr) return false;
        const types = _allowedCreatureTypes();
        return !types.size || types.has(actor.system?.details?.type?.value);
    } catch {
        // Settings not registered yet
        return false;
    }
}

/**
 * The mastery an NPC's weapon uses: its own, or (with the fallback setting) its base weapon's.
 * @param {object} weaponData  The weapon's system data (`WeaponData`).
 * @returns {string|null}
 */
function _weaponMastery(weaponData) {
    const own = weaponData.mastery;
    if (own) return own;
    if (!getSetting("npcMasteryBaseWeaponFallback")) return null;
    const fallback = BASE_WEAPON_MASTERIES[weaponData.type?.baseItem];
    return (fallback && CONFIG.DND5E.weaponMasteries?.[fallback]) ? fallback : null;
}

/**
 * Wrapper for `WeaponData#masteryOptions`.
 * @this {object} WeaponData
 * @param {Function} wrapped
 * @returns {FormSelectOption[]|null}
 */
function _masteryOptions(wrapped) {
    const options = wrapped();
    if (options?.length) return options;
    const actor = this.parent?.actor;
    if (!hasMasteries(actor)) return options;
    const mastery = _weaponMastery(this);
    if (!mastery) return options;
    return [{ value: mastery, label: CONFIG.DND5E.weaponMasteries[mastery]?.label ?? mastery, rule: false }];
}

/**
 * Patch the weapon data model. Called once from main.js during "init" (dnd5e fills CONFIG.Item.dataModels in its
 * own init, which runs first).
 */
export function initNpcMasteries() {
    if (!CONFIG.Item.dataModels?.weapon) {
        console.error(`${MODULE_ID} | dnd5e's weapon data model wasn't found; NPC weapon masteries are off.`);
        return;
    }
    patchMethod("CONFIG.Item.dataModels.weapon.prototype.masteryOptions#get", _masteryOptions, "WRAPPER");
    debug("NPC Weapon Masteries | WeaponData#masteryOptions wrapped");
}
