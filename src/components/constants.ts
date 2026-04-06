
// A high-quality, centered stop sign image
export const STOP_SIGN_IMAGE = "/nested.png";

// Indices (0-15) of the 4x4 grid that contain the stop sign at the top level
// X X X X  (0, 1, 2, 3)
// X S S X  (4, 5, 6, 7)
// X S S X  (8, 9, 10, 11)
// X X X X  (12, 13, 14, 15)
export const HIT_ZONE_INDICES = [5, 6, 9, 10];

export const ERROR_MESSAGES = [
  "You missed a sliver of the sign.",
  "Are you sure? Try again.",
  "You missed one. Or maybe two.",
  "Wait, that wasn't right.",
  "Please select all matching squares.",
  "Nearly there! Try again.",
  "A robot would have gotten that by now.",
  "You're selecting too slowly. Focus.",
  "Incorrect. Are you even trying?",
  "The sign continues into the abyss.",
  "Check the sub-pixels. You missed a micron."
];
