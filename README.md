# EA5E Equipment Manager 0.3.1

Install via Foundry Setup using [module.json](https://raw.githubusercontent.com/Voridien/ea5e-equipment/main/module.json). Back up your world before updating.


Open the shirt icon in token controls, Homebrew Menu → Equipment & AC, or game.eaEquipment.open() from a script macro. Select an owned token first. The window stays on that character. Reopen to switch actors.

* Drag from the list or an owned item with a standard Foundry UUID. Alternatively select an item and click a highlighted slot. Click an occupied slot to see its details when nothing is selected. Right-click to inspect. Use Refresh after external edits. Apply AC & sync writes flat AC and mirrors Spirit/Harmony as in EA5E. Manager equip changes sync automatically. Check your AC effects before use. Existing spells and third-party bonuses can modify the displayed final value.
* Slot & traits overrides name-based guesses, enhancement, category, two hands, training requirements, Stealth and attunement. Save returns the item to inventory. Physical slots are teal. Purple accessories stack separately. Rings and extras expand. For loot without native equipped fields the module stores worn status on the item.
* Full suits fill all three slots. For single pieces use the AC of a complete mundane suit and enter magic separately. EA5E weights both 25/50/25 above 8, then floors the armour sum. Missing proficiency halves physical protection and removes the tier. Shield applies once to all locations and suppresses unarmoured perks. Class defence needs no worn physical pieces. Set benefits, piece drawbacks and strength warnings are reminders. GM Edit sets changes their text.
* Actor owners (including players) can use Split suit on an unequipped, unattuned suit. The original stays as backup. Three trinket records carry the piece flags. Review each piece. Strength defaults to chest and stealth to legs. Effects, weight, prices and activities are not split. Each attunement-requiring piece counts separately. The source remains in inventory, so check encumbrance. Avoid equipping the original externally.
* Legendary links use separate flags. Standard links use Foundry attunement. Each pool allows three. Effects from third-party modules and the native sheet are not suppressed or automated by this tool.
* Called shot is a manual companion. Select one target, use an attack roll, enter its total before the configured penalty and mark a natural miss or critical where needed. A public chat card and GM estimate follow. GM decides save, DC and duration. Configure edits world penalties and failed-save notes, plus individual NPC AC when opened on an NPC. NPC AC otherwise uses the statblock. The prototype uses four locations and assumes a humanoid profile.
* Test with both original and current Foundry environments. Check inventory persistence after reload, mixed armour, slot swaps, imported item properties and Tidy drag data. With Node 24 run node --test ea5e-equipment/tests/* ea5e/tests/* on the freshly extracted bundle. Foundry itself has not been run.


## Armour specialisations (0.3.0)
Under Set bonuses choose **Browse armour feats**. Search all 20 by name, gear or rules. Character owners can buy the matching feat, remove it, or buy a second rank of Bastion. Remove rank II before removing Bastion. An inactive feat remains saved. To retrain at level-up, remove the old feat, equip the new configuration and buy its feat. Costs, retraining eligibility, limited uses, wards and combat effects are adjudicated manually. The selection is stored in actor flags, with no sheet item or GM approval needed.

Iron Guard defaults to improved block. Toggle defence mode to use monk or barbarian Unarmoured Defence while wearing one proficient Heavy piece. Keep the piece’s AC. Shields still suppress monk defence. Barbarians can use a shield. It does not unlock extra set bonuses. Class AC syncs on mode and manager gear changes. Use Apply AC & sync after changes outside the manager. The old shield restriction on unarmoured set bonuses remains in place.

### Passive bonuses (0.3.1)
Living Fortress and Elusive give +2 general AC. Pugilist, Combat Acrobat, Free Runner, Duelist’s Guard and Opportunist give +1 general AC. Called-shot AC is unchanged. Stalwart Recovery adds 5 ft walking speed through a managed actor effect. Use **Apply AC & sync** once for existing selections after updating, and after gear edits outside the manager. Remove the feat before disabling the module to clear its synced bonus.
