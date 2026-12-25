export const feats = [
  {
    "key": "HHH",
    "name": "Bastion",
    "freq": "Passive • Repeatable",
    "gear": "3 Heavy",
    "rules": [
      "Reduce the damage you take by 1 per instance, excluding necrotic and radiant damage. At character level 8 the reduction increases to 2. Apply the reduction once to the combined eligible damage from each instance.",
      "You may spend a second minor feat on Bastion. Double the reduction to 2, or 4 from level 8. At 4 it also applies to necrotic and radiant damage."
    ]
  },
  {
    "key": "MMM",
    "name": "Vanguard",
    "freq": "PB uses per short rest",
    "gear": "3 Medium",
    "rules": [
      "Immediately after you take the Dodge or Disengage action, you may move up to half your walking speed. This movement costs no additional action and uses none of your ordinary movement allowance."
    ]
  },
  {
    "key": "LLL",
    "name": "Pathfinder",
    "freq": "Move • Vault once per short rest",
    "gear": "3 Light",
    "rules": [
      "When you take the Move action, choose one willing creature within 5 feet. Until the start of your next turn, it ignores nonmagical difficult terrain and gains 10 feet of walking speed.",
      "Once per short rest, after taking damage from a melee attack, you may vault over the attacker. Make one melee weapon attack against it during the vault, dealing half damage on a hit. Land in an unoccupied space up to 10 feet behind it. This movement provokes no opportunity attacks."
    ]
  },
  {
    "key": "UUU",
    "name": "Ascetic",
    "freq": "Passive • Ward",
    "gear": "3 Unarmoured",
    "rules": [
      "Each time you deal bludgeoning, piercing or slashing damage to a hostile creature with an attack, add half your PB (rounded up) to your ward’s hit points, up to twice your PB.",
      "The ward absorbs incoming damage first. Apply any remainder to temporary hit points, then hit points. The ward is separate from temporary hit points and can coexist with them. It vanishes when combat ends or you end your turn without dealing qualifying damage."
    ]
  },
  {
    "key": "HHM",
    "name": "Juggernaut",
    "freq": "Charge • Shove",
    "gear": "2 Heavy, 1 Medium",
    "rules": [
      "If you move at least 10 feet in a straight line towards a creature immediately before attempting to Shove it, you have advantage on the check and may Shove a creature up to two sizes larger than you.",
      "If you successfully push it with this Shove, you may push it an additional 5 feet and deal 1d4 bludgeoning damage."
    ]
  },
  {
    "key": "HHL",
    "name": "Ironclad Stride",
    "freq": "Passive",
    "gear": "2 Heavy, 1 Light",
    "rules": [
      "You ignore nonmagical difficult terrain when moving directly towards a hostile creature you can see.",
      "Your walking speed has a minimum in feet equal to your raw armour AC rounded down to the nearest 5. Use base 8 plus the physical contribution of trained armour, excluding magic, shields, skills and class bonuses. This minimum does not override effects that set speed to 0 or prevent voluntary movement."
    ]
  },
  {
    "key": "HHU",
    "name": "Living Fortress",
    "freq": "Passive",
    "gear": "2 Heavy, 1 Unarmoured",
    "ac": 2,
    "rules": [
      "+2 general AC. Does not increase local AC against called shots.",
      "Count as one size larger when determining whether you can grapple or shove a creature, or another creature can grapple, shove or forcibly move you. Your actual size and reach remain unchanged."
    ]
  },
  {
    "key": "MMH",
    "name": "Bulwark",
    "freq": "Reaction • Once per short rest",
    "gear": "2 Medium, 1 Heavy",
    "rules": [
      "When another creature within 5 feet of you takes damage from an attack and you can see the attacker, you may use your reaction to take half that damage in its place, rounded down. The creature takes the remainder."
    ]
  },
  {
    "key": "MML",
    "name": "Flanker",
    "freq": "Twice per combat",
    "gear": "2 Medium, 1 Light",
    "rules": [
      "Immediately after hitting a creature with a melee attack, you may reposition to an unoccupied space adjacent to it. This movement costs none of your ordinary movement and provokes no opportunity attacks.",
      "For the rest of this turn, double your flanking bonus against that creature whenever you flank it."
    ]
  },
  {
    "key": "MMU",
    "name": "Combat Acrobat",
    "freq": "Reaction • Once per long rest",
    "gear": "2 Medium, 1 Unarmoured",
    "ac": 1,
    "rules": [
      "+1 general AC. Does not increase local AC against called shots.",
      "When an effect calls for a Dexterity saving throw, you may use your reaction before rolling the save. Make an Acrobatics check against the effect’s DC. Move up to 10 feet on a success or 5 feet on a failure, without provoking opportunity attacks.",
      "If you leave the area entirely, the effect does not affect you. Otherwise, make the saving throw as normal."
    ]
  },
  {
    "key": "LLH",
    "name": "Reinforced Assault",
    "freq": "Dash • Next melee hit",
    "gear": "2 Light, 1 Heavy",
    "rules": [
      "After you Dash, the next time you hit with a melee weapon attack or melee spell attack this turn, gain temporary hit points equal to half the attack’s base damage roll, rounded down, up to twice your PB.",
      "Include ordinary damage modifiers. Exclude extra damage from critical hits, manoeuvres, smites and other supplementary effects."
    ]
  },
  {
    "key": "LLM",
    "name": "Outrider",
    "freq": "Passive • Dash",
    "gear": "2 Light, 1 Medium",
    "rules": [
      "Once you move at least 15 feet during your turn, gain +1 AC against attacks until the end of that round.",
      "Whenever you Dash, increase the movement granted by that Dash by 10 feet."
    ]
  },
  {
    "key": "LLU",
    "name": "Free Runner",
    "freq": "PB uses per long rest • Passive jump",
    "gear": "2 Light, 1 Unarmoured",
    "ac": 1,
    "rules": [
      "+1 general AC. Does not increase local AC against called shots.",
      "As part of your movement, you may activate this feature without spending an action. Until the end of your turn, you can move along walls and across liquids using your walking speed without falling. This grants no extra movement or ceiling travel. You fall if unsupported at turn’s end.",
      "You always need only 5 feet of movement to make a running jump, even when out of uses."
    ]
  },
  {
    "key": "UUH",
    "name": "Iron Guard",
    "freq": "Reaction • PB uses per short rest",
    "gear": "2 Unarmoured, 1 Heavy",
    "rules": [
      "When a creature you can see hits you with a weapon attack, you may use your reaction before damage is rolled to add your PB to your AC against that attack, potentially turning it into a miss.",
      "Choose a mode. Improved Block adds a further +2 to the block while wielding a shield. Defence counts your Heavy piece as unarmoured for class defence only, retaining its AC. A shield still prevents monk Unarmoured Defence. Barbarians may use a shield. Set bonuses are unchanged."
    ]
  },
  {
    "key": "UUM",
    "name": "Pugilist",
    "freq": "Grapple • Reaction",
    "gear": "2 Unarmoured, 1 Medium",
    "ac": 1,
    "rules": [
      "+1 general AC. Does not increase local AC against called shots.",
      "You have advantage on checks to escape a grapple. Whenever you escape one, you may immediately attempt to Shove the grappler without spending an action.",
      "Once on each of your turns, when you successfully grapple a hostile creature, you may immediately make one unarmed strike against it without spending an action.",
      "Once per grapple, when that creature attempts to escape, you may use your reaction to impose disadvantage on that attempt."
    ]
  },
  {
    "key": "UUL",
    "name": "Elusive",
    "freq": "Reaction • Twice per long rest",
    "gear": "2 Unarmoured, 1 Light",
    "ac": 2,
    "rules": [
      "+2 general AC. Does not increase local AC against called shots.",
      "When a creature misses you with a melee attack, you may use your reaction to move up to 10 feet. This movement does not provoke opportunity attacks from that creature."
    ]
  },
  {
    "key": "HML",
    "name": "Man-at-Arms",
    "freq": "Once per turn • Passive proficiency",
    "gear": "1 Heavy, 1 Medium, 1 Light",
    "rules": [
      "Once on each of your turns, if your weapon attack uses a different weapon type from your immediately preceding attack this turn, you may add 1d4 to the attack roll after rolling but before you know whether it hits.",
      "You gain proficiency with improvised weapons. With DM approval, an improvised weapon resembling a conventional weapon can use that weapon’s Mastery property."
    ]
  },
  {
    "key": "HMU",
    "name": "Stalwart Recovery",
    "freq": "Reaction • PB uses per long rest",
    "gear": "1 Heavy, 1 Medium, 1 Unarmoured",
    "walk": 5,
    "rules": [
      "+5 ft walking speed.",
      "After you are knocked prone or forcibly moved against your will, you may use your reaction to roll one of your Hit Dice without expending it. Gain temporary hit points equal to the result.",
      "You may then stand from prone at no movement cost and move up to 10 feet without provoking opportunity attacks. This movement cannot exceed your speed and is unavailable if your speed is 0."
    ]
  },
  {
    "key": "HLU",
    "name": "Duelist’s Guard",
    "freq": "Reaction",
    "gear": "1 Heavy, 1 Light, 1 Unarmoured",
    "ac": 1,
    "rules": [
      "+1 general AC. Does not increase local AC against called shots.",
      "When a creature misses you with a melee attack by 5 or more, you may use your reaction to gain advantage on your next melee attack against it before the end of your next turn. Lower the critical hit threshold for that attack by 1."
    ]
  },
  {
    "key": "MLU",
    "name": "Opportunist",
    "freq": "Reaction • Once per combat",
    "gear": "1 Medium, 1 Light, 1 Unarmoured",
    "ac": 1,
    "rules": [
      "+1 general AC. Does not increase local AC against called shots.",
      "When a hostile creature within 30 feet of you falls prone, falls unconscious, dies or is forcibly moved, you may use your reaction to move up to half your walking speed. This movement does not provoke opportunity attacks from the triggering creature."
    ]
  }
];

export function statusFor(actor, counts, conflicts) {
  const current = actor.flags?.["ea5e-equipment"]?.specialisation;
  const owned = feats.find(f => f.key === current?.key);
  const match = !conflicts.length && feats.find(f =>
    Object.entries(counts).every(([category,n]) =>
      f.key.split(category[0].toUpperCase()).length - 1 === n));
  const active = !!owned && owned === match;
  const rank = !owned ? 0 : owned.key === "HHH" && current.rank === 2 ? 2 : 1;
  return {owned,match,active,rank,defence:owned?.key==="UUH" && current.defence===true};
}

export function change(actor, status, op, key) {
  if (!actor.isOwner || actor.type !== "character") throw Error("Character ownership required.");
  const {owned,match,rank,defence}=status;
  if(op==="buy" && match?.key===key && (!owned || (owned===match && key==="HHH" && rank===1)))
    return {key,rank:rank+1,defence:false};
  if(owned && key===owned.key){
    if(op==="remove")return rank===2 ? {key,rank:1,defence:false} : null;
    if(op==="mode" && key==="UUH")return {key,rank,defence:!defence};
  }
  throw Error("Gear or selection changed. Refresh and try again.");
}
