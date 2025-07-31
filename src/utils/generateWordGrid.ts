type Direction = [number, number];

export type Cell = {
  letter: string;
  row: number;
  col: number;
};

const DIRECTIONS: Direction[] = [
  [0, 1],   // → right
  [1, 0],   // ↓ down
  [1, 1],   // ↘ diagonal down-right
  [-1, 1],  // ↗ diagonal up-right
  [0, -1],  // ← left
  [-1, 0],  // ↑ up
  [-1, -1], // ↖ diagonal up-left
  [1, -1],  // ↙ diagonal down-left
];

const TARGET_WORDS = [
  "AI", "IP", "IRYS", "DATACHAIN", "FRAMEWORK", "CREATORS", "GPU", "MINING",
  "WEB3", "SCALE", "AUDITABLE", "AGENTS", "NATIVE", "ROYALTIES", "OPTIMIZATION",
  "PROGRAMMABLE", "USER", "MONETIZATION", "GENERATION", "AUTOMATION",
  "INCENTIVE", "STAKE", "LIQUIDITY", "SYNCHRONIZATION", "STORAGE", "AUTONOMOUS",
  "ECONOMY"
];

const randomLetter = () => String.fromCharCode(65 + Math.floor(Math.random() * 26));

function getRandomWords(count: number): string[] {
  const shuffled = [...TARGET_WORDS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

function canPlaceWord(
  grid: string[][],
  word: string,
  row: number,
  col: number,
  dir: Direction
): boolean {
  const [dx, dy] = dir;
  for (let i = 0; i < word.length; i++) {
    const r = row + i * dx;
    const c = col + i * dy;
    if (
      r < 0 || r >= grid.length || c < 0 || c >= grid[0].length ||
      (grid[r][c] !== '' && grid[r][c] !== word[i])
    ) {
      return false;
    }
  }
  return true;
}

function placeWord(
  grid: string[][],
  word: string,
  dir: Direction,
  row: number,
  col: number
): Cell[] {
  const path: Cell[] = [];
  const [dx, dy] = dir;

  for (let i = 0; i < word.length; i++) {
    const r = row + i * dx;
    const c = col + i * dy;
    grid[r][c] = word[i];
    path.push({ row: r, col: c, letter: word[i] });
  }

  return path;
}

export function generateWordGrid(size: number = 10) {
  const grid: string[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => '')
  );

  const selectedWords = getRandomWords(10 + Math.floor(Math.random() * 5));
  const placedWords: { word: string; path: Cell[] }[] = [];

  for (const word of selectedWords) {
    const attempts = 100;
    let placed = false;

    for (let i = 0; i < attempts; i++) {
      const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
      const startRow = Math.floor(Math.random() * size);
      const startCol = Math.floor(Math.random() * size);

      if (canPlaceWord(grid, word, startRow, startCol, dir)) {
        const path = placeWord(grid, word, dir, startRow, startCol);
        placedWords.push({ word, path });
        placed = true;
        break;
      }
    }

    if (!placed) {
      console.warn(`Failed to place word: ${word}`);
    }
  }

  // Fill empty spots
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') grid[r][c] = randomLetter();
    }
  }

  return {
    grid,
    placedWords
  };
}