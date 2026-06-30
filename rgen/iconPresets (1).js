// Hand-drawn pixel icon presets (boolean grids), styled to match
// chunky role-badge icons like crowns, tools, stars seen in game server tags.
// Each icon is defined as an array of rows (strings of '0'/'1'), roughly square.

const ICON_PRESETS = {
  none: null,

  crown: [
    "0000000000",
    "0100000010",
    "0110000110",
    "0111001110",
    "0111111110",
    "0111111110",
    "0111111110",
    "0011111100",
    "0001111000",
    "0000000000",
  ],

  star: [
    "0000110000",
    "0000110000",
    "0001111000",
    "0011111100",
    "1111111111",
    "0111111110",
    "0011111100",
    "0110011000",
    "1100001100",
  ],

  wrench: [
    "0011110000",
    "0110011000",
    "0110011000",
    "0011110000",
    "0001100000",
    "0001100000",
    "0011001100",
    "0110001100",
    "0110000110",
    "1100000011",
  ],

  shield: [
    "0011111100",
    "0111111110",
    "1111111111",
    "1111111111",
    "1111111111",
    "0111111110",
    "0111111110",
    "0011111100",
    "0001111000",
    "0000110000",
  ],

  heart: [
    "0000000000",
    "0110001100",
    "1111011110",
    "1111111110",
    "1111111110",
    "0111111100",
    "0011111000",
    "0001110000",
    "0000100000",
    "0000000000",
  ],

  bolt: [
    "0000111100",
    "0001110000",
    "0011100000",
    "0111000000",
    "1111111100",
    "0011111110",
    "0000011100",
    "0000111000",
    "0001110000",
    "0011000000",
  ],

  gem: [
    "0001111000",
    "0111111110",
    "1111111111",
    "0111111110",
    "0011111100",
    "0001111000",
    "0000110000",
    "0000000000",
    "0000000000",
    "0000000000",
  ],

  gear: [
    "0011001100",
    "0011001100",
    "0111111110",
    "1111111111",
    "1111111111",
    "1111111111",
    "0111111110",
    "0011001100",
    "0011001100",
  ],
};

// Returns {grid: bool[][], width, height} cropped to actual content bounds.
function buildPresetIconGrid(name) {
  const rows = ICON_PRESETS[name];
  if (!rows) return null;

  const h = rows.length;
  const w = rows[0].length;
  const grid = rows.map(row => row.split('').map(ch => ch === '1'));

  let minCol = w, maxCol = -1, minRow = h, maxRow = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (grid[y][x]) {
        if (x < minCol) minCol = x;
        if (x > maxCol) maxCol = x;
        if (y < minRow) minRow = y;
        if (y > maxRow) maxRow = y;
      }
    }
  }
  if (maxCol < minCol) return null;

  const cropped = grid.slice(minRow, maxRow + 1).map(row => row.slice(minCol, maxCol + 1));
  return { grid: cropped, width: maxCol - minCol + 1, height: maxRow - minRow + 1 };
}
