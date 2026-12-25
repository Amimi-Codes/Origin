// icons.js: the pixel icons, by emoji or by name. Made by assets/icons/make.py
const ICONS = "🕸|🧰|🛡|⚔|👁|💢|🌲|⚡|💨|🐺|🐆|💪|🔥|🎶|✨|🎓|🃏|🎵|📚|⚖|☀|💫|🕊|🌿|🦉|🐻|🐾|🌱|🌪|💚|🧠|🎯|🗡|👊|🌀|🍂|💥|🤸|🧗|🔆|🧘|🙌|🐎|🦁|🌟|🧭|🏹|🌄|🌫|🎲|🔮|🪙|📜|🌙|🤝|📖|🕯|🧍|🤜|❄|🧪|☠|💀|🌩|🔨|🌈|🚫|🪓|🔔|🥋|🗝|🎭|🎻|🌾|🏕|💰|👑|⚓|🪶|🎖|🥾|⌛|⏱|🎒|🪕|Campfire|⛺|Anvil|🗼|🔰|🥊|🎩|🔇|🔋|🔁|🔯|🏃|📈|☯|😡|🤫|Club|Dagger|Greatclub|Handaxe|Javelin|Light Hammer|Mace|Quarterstaff|Sickle|Spear|Dart|Light Crossbow|Shortbow|Sling|Battleaxe|Flail|Glaive|Greataxe|Greatsword|Halberd|Lance|Longsword|Maul|Morningstar|Pike|Rapier|Scimitar|Shortsword|Trident|Warhammer|War Pick|Whip|Hand Crossbow|Heavy Crossbow|Longbow|Unarmed Strike|No armor|Padded Armor|Leather Armor|Studded Leather|Hide Armor|Chain Shirt|Scale Mail|Breastplate|Half Plate|Ring Mail|Chain Mail|Splint Armor|Plate Armor|Shield|Gold".split("|");
// names that borrow another one's picture
const LIKE = {};
const px = (n, c = "") => {
  const i = ICONS.indexOf((LIKE[n] || n).replace("\ufe0f", ""));
  return i < 0 ? "" : `<i class="px ${c}" style="--x:${i % 16};--y:${Math.floor(i / 16)}" aria-hidden="true"></i>`;
};
