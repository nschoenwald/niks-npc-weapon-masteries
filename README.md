# Nik's NPC Weapon Masteries

Lets NPCs in D&D 5e (2024 rules) use the masteries of their weapons, the way characters with the Weapon Mastery feature do. Filters for Challenge Rating and creature type decide which NPCs get them, for example only Humanoids and Giants of CR 5 or higher.

Requires **Nik's DnD5e Tweaks** (14.130.0 or later), which brings **Nik's Foundry Tweaks** (14.32.0 or later). The settings are in the Tweaks dashboard (Configure Settings → Nik's Foundry Tweaks), on the **Rolls & Damage** tab under **Weapon Mastery**.

## NPC Weapon Masteries

The D&D 5e system only lets characters use weapon masteries: an NPC's weapon never offers its mastery, even when the item has one. With this module, an NPC that passes the filter uses its weapon's mastery like a character:

- The attack roll uses the mastery and the attack card shows it, as for characters.
- **Weapon Mastery Automation** of Nik's DnD5e Tweaks applies Sap, Slow, Topple and Vex for these NPCs too. **Graze damage prompts** reach the player whose character the NPC missed, and the **Cleave** malus is offered in the damage dialog.
- midi-qol's weapon mastery automation and Automated Masteries 5e read the same mastery from the attack roll, so they work for these NPCs as well (if they are set up for the NPC).

Bonus masteries (such as the Fighter's Tactical Master) are character features and aren't given to NPCs.

### Settings

| Setting | Default | What it does |
|---|---|---|
| NPC Weapon Masteries | On | Turns the feature on for the world. |
| Minimum Challenge Rating | 0 (every NPC) | Only NPCs with at least this CR use weapon masteries. NPCs without a CR count as 0. |
| Creature Types | None checked (every type) | Only NPCs of the checked creature types use weapon masteries. Several types can be checked. **Custom Type** covers NPCs whose type is a custom text. |
| Use the Base Weapon's Mastery | On | Weapons without a mastery of their own, such as many older monster attacks, use the Player's Handbook mastery of their base weapon (a Scimitar gets Nick, a Longbow Slow). Weapons without a base weapon, such as claws and bites, get none. |

Changing a setting takes effect with the next attack, no reload needed.

### For other modules

`game.modules.get("niks-npc-weapon-masteries").api.hasMasteries(actor)` tells whether an actor is an NPC that currently uses weapon masteries (enable setting, Challenge Rating and creature type filters).

## License

MIT
