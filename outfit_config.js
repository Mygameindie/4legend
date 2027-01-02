// ===========================================================
// 👗 outfit_config.js — THE one place to add / edit clothes
// ===========================================================
//
//  HOW TO ADD A NEW CLOTHING ITEM (3 steps):
//    1. Save the artwork as   images/<name>.png   (transparent PNG, same
//       canvas size as the pet base so it lines up).
//    2. Add "<name>" under each pet that can wear it (pet1 through pet4).
//       Pets 1 and 4 are girls. Pets 2 and 3 are boys.
//    3. Refresh. Done. It shows up in the Dress Up panel automatically.
//
//  LABELS are made automatically from the name:  "top2" -> "Top 2".
//    Want a custom name? Use an object instead of a string:
//        { id: "top2", label: "Cool Hoodie" }
//
//  CHARACTERS CAN HAVE DIFFERENT CLOTHES. Each character only shows the
//  categories/items it actually has: if a category is missing from pet2's
//  list below — or an item's PNG doesn't exist in images/ — that item (or the
//  whole tab) is hidden for that character automatically. So if character 1
//  has a hat but character 2 doesn't, that's fine: character 2 just won't
//  show a Hat tab, and presets that include a hat simply skip it for him.
//
//  UNDERWEAR: a one-piece is a complete set and replaces the separate top +
//  bottom. Switching OFF a one-piece to a separate piece completes the set
//  (top1 -> also bottom1). Once you're already in separates you can mix any
//  top with any bottom (top1 + bottom2) — they are not re-paired.
//
//  WIND (troll blower): skirt-like clothes (dresses + anything with "skirt"
//  in its name) blow in the wind automatically. Only the skirt part moves
//  (never sleeves/arms). The normal skirt image is bent in code (flared,
//  lifted, hem fluttering, folds shaded), so no extra "blown" art is
//  needed. Two styles: "flow" (soft billow, the default) and "lift" (the hem
//  is thrown up and flared wide like an umbrella). Pick per item with
//  windStyle below. The skirt is a small cloth simulation: it lags,
//  overshoots and settles, reacts to gusts and to the pet moving, and reads
//  its own shape from the picture (a longer skirt swings slower). Tune it with
//  WIND_PRESETS / WIND_PHYS in outfit_system_single_sprite.js.
//
//  This is a plain JS file (no network/JSON loading) so it can't glitch or
//  fail to load mid-game — it's the smoothest, simplest setup.
// ===========================================================

// The same blue dress uses different wardrobe numbers on pets 1 and 4.
const BLUE_SKIRT = { left: 65/851, right: 786/851, top: 773/1134, bottom: 1119/1134 };
const LIGHT_BLUE_SKIRT = { left: 287/851, right: 564/851, top: 858/1134, bottom: 1113/1134 };

//  RAGDOLL (ported from Computer-pet): each pixel of a garment moves with the
//  body part under it (see clothing_template/README.md). Three flags change
//  how a garment is cut up:
//    hangs: true   hangs from the hips in one piece (skirts, dresses) while
//                  the legs swing underneath, instead of splitting between them.
//    blows: true   like hangs, and blows up while the pet falls. A number is
//                  the canvas height its skirt starts at (a dress: blows: 820).
//    stiff: true   one solid piece over the chest (a crop top): stays whole on
//                  the body, its sleeves still follow the arms.
//    cuffs: true   its sleeve pictures are cuffs stuck to the top: drawn under
//                  it and carried by the body, not turning with the arms,
//                  so the arms are held still while it is worn.
//    suit: true    its pictures cover the whole legs (a bodysuit with shoes): the pet's
//                  bare legs are hidden under it instead of poking out beside it.
//  Optional extra pictures per garment: <name>_over.png (over the chest, e.g.
//  bra straps), <name>_under.png (under it), <name>_arm_L/_arm_R.png (sleeves).
// ===========================================================

// Keep both cups and straps on the chest mesh instead of cutting the
// outer edges into the arms. Give each wardrobe independent item objects.
function braItems() {
  return ["topunderwear1", "topunderwear2", "topunderwear3", "topunderwear4", "topunderwear5"]
    .map(id => ({ id, whole: true }));
}

// The wide dress already spans most of its canvas. Give it more vertical
// movement and let the narrower hem spread farther sideways.
const wideDressWind = {
  style: "lift", region: BLUE_SKIRT,
  tune: { lift: 0.33, flare: 0.32, speed: 1.2, wave: 0.105, tilt: 0.08, curve: 0.035 },
};
const narrowDressWind = {
  style: "lift", region: LIGHT_BLUE_SKIRT,
  tune: { lift: 0.36, flare: 0.62, speed: 1.15, wave: 0.12, tilt: 0.10, curve: 0.045 },
};

window.OUTFIT_CONFIG = {

  // -------------------------------------------------------------------------
  // BACK PIECES (drawn BEHIND the body)
  // A clothing item can have a second picture that sits behind the pet, so a
  // skirt/dress can have a back part (seen between and behind the legs) and a
  // front part. Draw both on the same canvas size, then in the wardrobe list:
  //     dress: [ "dress1", { id: "dress2", back: true } ]
  //   -> dress2.png       = front piece (on top of the body, as usual)
  //   -> dress2_back.png  = back piece  (behind the body)
  // (use back: "myname" to pick a different file name). The back piece gets the
  // same colour. For skirts/dresses it BLOWS IN THE WIND TOGETHER WITH THE
  // FRONT (only its skirt part, hanging from the same waist as the front). To
  // give it its own skirt box add backRegion in windStyle; to keep it still
  // add backWind: false.
  //
  // A whole category can also sit behind the body: add behind: true to its line
  // in categories below (e.g. a cape or back hair).
  // -------------------------------------------------------------------------

  // Wind style per skirt/dress id: "flow" or "lift". Anything not listed uses
  // "default". Add a line here for each skirt that should blow up high.
  //
  // For a dress that also has a veil, sleeves, crown... use { style, region }
  // so ONLY the skirt piece moves. region is the skirt's box as fractions
  // (0..1) of the image: left/right edges, top = waist, bottom = hem.
  // If the hem gets cut off, raise bottom; if veil bits get dragged along,
  // narrow left/right. Optional tune: { flare, lift, speed } changes the blown-up
  // pose of one item (flare = hem widening, lift = how high the hem rises,
  // speed = swing speed, wave = hem flutter). Optional hide = a box (same
  // fractions) that fades away while blowing, for parts of the dress that
  // shouldn't stay under a lifted skirt.
  //
  // ONLY THE SKIRT MOVES: the engine finds the skirt in the picture by itself
  // (the cloth hanging from the waist to the hem) and leaves sleeves, arms,
  // hands, veils and bows exactly as drawn. If a sleeve or hand is drawn
  // pressed flat against the skirt and still gets pulled along, add
  // keep: [ { left, right, top, bottom } ] (same fractions) around it - keep
  // boxes never move (backKeep does the same for the back piece).
  // Centre hem at full blower strength when briefs are visible underneath.
  windHemLimit: 842 / 1134,
  windStyle: {
    default: "flow",
    skirt1: { style: "lift", tune: { lift: 0.30, flare: 0.68, speed: 1.2, wave: 0.12, tilt: 0.09, curve: 0.04 } },
    dress1: wideDressWind,
    dress2: wideDressWind,
    dress1_1: narrowDressWind,
    dress2_4: narrowDressWind,
  },

  // -------------------------------------------------------------------------
  // CATEGORIES — order, display name, and draw layer (z). Higher z = on top.
  // Add a line here to create a brand-new clothing category, then add a
  // matching list under pet1 below.
  // -------------------------------------------------------------------------

  categories: [
    { key: "topUnderwear",      label: "Top Underwear",             z: 60  },
    { key: "bottomUnderwear",   label: "Bottom Underwear / Boxers", z: 50  },
    { key: "onepieceUnderwear", label: "One-Piece Underwear",       z: 65  },
    { key: "top",               label: "Top",                       z: 120 },
    { key: "bottom",            label: "Pants / Skirt",             z: 110 },
    { key: "dress",             label: "Dress",                     z: 130, blows: 820 },
    { key: "bodysuit",          label: "Bodysuit",                  z: 128, suit: true },
    { key: "socks",             label: "Socks",                     z: 85  },
    { key: "shoes",             label: "Shoes",                     z: 90  },
    { key: "scarf",             label: "Scarf",                     z: 200 },
    { key: "glove",             label: "Glove",                     z: 140 },
    { key: "bunnysuitbow",      label: "Bunnysuit Bow",             z: 150 },
    { key: "glasses",           label: "Glasses",                   z: 160 },
    { key: "ears",              label: "Ears",                      z: 170 },
    { key: "hat",               label: "Hat",                       z: 180 },
  ],

  pet1: {
    topUnderwear:      braItems(),
    bottomUnderwear:   [{ id: "bottomunderwear1", hangs: true }, "bottomunderwear2", "bottomunderwear3", "bottomunderwear4"],
    onepieceUnderwear: ["onepieceunderwear1"],
    top:               [{ id: "top1", stiff: true }],
    bottom:            ["pants1", { id: "skirt1", blows: true }],
    dress:             [
      { id: "dress1_1", label: "Dress 1", prefix: "dress1", blows: 858 },
      { id: "dress2", prefix: "dress4_1", blows: 773 },
    ],
    bodysuit:          ["bodysuit1"],
    socks:             ["socks1"],
    shoes:             ["shoes1"],
    glove:             ["glove1", { id: "glove2", prefix: "gloves1_4" }],
    bunnysuitbow:      ["bunnysuitbow1"],
    glasses:           ["glasses1"],
    ears:              ["ears1"],
    hat:               ["hat1", "hat2"],
  },

  // -------------------------------------------------------------------------
  // PET 2 — character 2 is a BOY. Boy clothing rules: no top underwear, no
  // one-piece underwear, no dress, no skirt. He wears boxers and pants instead,
  // but CAN wear a bunnysuit bow and a bodysuit. Art uses the "_2" suffix
  // (e.g. "top1_2"); drop the matching PNGs in images/. (Any category omitted
  // here is hidden from his Dress Up panel.)
  // -------------------------------------------------------------------------
  pet2: {
    bottomUnderwear:   [{ id: "bottomunderwear1_2", label: "Bottom Underwear 1" }, { id: "bottomunderwear1", label: "Bow Briefs", hangs: true }, "boxers1_2", "boxers2_2"],
    top:               [{ id: "top1_2", prefix: "top1_3", whole: true }],
    bottom:            [{ id: "pants1_2", prefix: "pants1_3" }],
    scarf:             [{ id: "scarf1_3", whole: true }],
    bodysuit:          ["bodysuit1_2"],
    socks:             ["socks1_2"],
    shoes:             ["shoes1_2"],
    glove:             ["glove1_2"],
    bunnysuitbow:      ["bunnysuitbow1_2"],
    glasses:           ["glasses1_2"],
    ears:              ["ears1_2"],
    hat:               ["hat1_2"],
  },

  // Pets 3 and 4 reuse the artwork of pets 2 and 1, respectively.
  pet3: {
    bottomUnderwear:   [{ id: "bottomunderwear1_2", label: "Bottom Underwear 1" }, { id: "bottomunderwear1", label: "Bow Briefs", hangs: true }, "boxers1_2", "boxers2_2"],
    top:               ["top1_3", { id: "top1_3", prefix: "top1_3", whole: true }],
    bottom:            ["pants1_2", { id: "pants2_3", prefix: "pants1_3" }],
    scarf:             [{ id: "scarf1_3", whole: true }],
    bodysuit:          ["bodysuit1_2"],
    socks:             ["socks1_2"],
    shoes:             ["shoes1_2"],
    glove:             ["glove1_2"],
    bunnysuitbow:      ["bunnysuitbow1_2"],
    glasses:           ["glasses1_2"],
    ears:              ["ears1_2"],
    hat:               ["hat1_2"],
  },
  pet4: {
    topUnderwear:      braItems(),
    bottomUnderwear:   [{ id: "bottomunderwear1", hangs: true }, "bottomunderwear2", "bottomunderwear3", "bottomunderwear4"],
    onepieceUnderwear: ["onepieceunderwear1"],
    top:               [{ id: "top1", stiff: true }],
    bottom:            ["pants1", { id: "skirt1", blows: true }],
    dress:             [
      { id: "dress1", prefix: "dress4_1", blows: 773 },
      { id: "dress2_4", label: "Dress 2", prefix: "dress1", blows: 858 },
    ],
    bodysuit:          ["bodysuit1"],
    socks:             ["socks1"],
    shoes:             ["shoes1"],
    glove:             [{ id: "glove1", prefix: "gloves1_4" }],
    bunnysuitbow:      ["bunnysuitbow1"],
    glasses:           ["glasses1"],
    ears:              ["ears1"],
    hat:               [{ id: "hat1", prefix: "hat1_4" }, { id: "hat2", prefix: "hat2_4" }],
  },

  // The Casual preset restores these same starting looks.
  defaults: {
    pet1: { dress: "dress1_1", hat: "hat1", bottomUnderwear: "bottomunderwear1" },
    pet2: { bodysuit: "bodysuit1_2", bottomUnderwear: "boxers1_2" },
    pet3: { top: "top1_3", bottom: "pants2_3", scarf: "scarf1_3", bottomUnderwear: "boxers1_2" },
    pet4: { dress: "dress1", hat: "hat1", glove: "glove1", bottomUnderwear: "bottomunderwear1" },
  },
};
