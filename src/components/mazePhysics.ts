import Matter from 'matter-js';

export interface MazeConfig {
  width: number;
  height: number;
  cellsHorizontal: number;
  cellsVertical: number;
  unitLengthX: number;
  unitLengthY: number;
}

export interface MazeStructure {
  grid: boolean[][];
  verticals: boolean[][];
  horizontals: boolean[][];
}

export const shuffle = <T,>(arr: T[]): T[] => {
  let counter = arr.length;
  while (counter > 0) {
    const index = Math.floor(Math.random() * counter);
    counter--;
    const temp = arr[counter];
    arr[counter] = arr[index];
    arr[index] = temp;
  }
  return arr;
};

export const generateMaze = (cellsVertical: number, cellsHorizontal: number): MazeStructure => {
  const grid: boolean[][] = Array(cellsVertical)
    .fill(null)
    .map(() => Array(cellsHorizontal).fill(false));
  const verticals: boolean[][] = Array(cellsVertical)
    .fill(null)
    .map(() => Array(cellsHorizontal - 1).fill(false));
  const horizontals: boolean[][] = Array(cellsVertical - 1)
    .fill(null)
    .map(() => Array(cellsHorizontal).fill(false));

  const startRow = Math.floor(Math.random() * cellsVertical);
  const startColumn = Math.floor(Math.random() * cellsHorizontal);

  const stepThroughCell = (row: number, column: number): void => {
    if (grid[row][column]) {
      return;
    }

    grid[row][column] = true;

    const neighbors = shuffle([
      [row - 1, column, 'up'],
      [row, column + 1, 'right'],
      [row + 1, column, 'down'],
      [row, column - 1, 'left']
    ] as [number, number, string][]);

    for (let neighbor of neighbors) {
      const [nextRow, nextColumn, direction] = neighbor;
      if (nextRow < 0 || nextRow >= cellsVertical || nextColumn < 0 || nextColumn >= cellsHorizontal) {
        continue;
      }

      if (grid[nextRow][nextColumn]) {
        continue;
      }

      if (direction === 'left') {
        verticals[row][column - 1] = true;
      } else if (direction === 'right') {
        verticals[row][column] = true;
      } else if (direction === 'up') {
        horizontals[row - 1][column] = true;
      } else if (direction === 'down') {
        horizontals[row][column] = true;
      }

      stepThroughCell(nextRow, nextColumn);
    }
  };

  stepThroughCell(startRow, startColumn);

  return { grid, verticals, horizontals };
};

export const createMazeWalls = (
  maze: MazeStructure,
  config: MazeConfig,
  world: Matter.World
): void => {
  const { horizontals, verticals } = maze;
  const { unitLengthX, unitLengthY } = config;

  horizontals.forEach((row, rowIndex) => {
    row.forEach((open, columnIndex) => {
      if (open) return;

      const wall = Matter.Bodies.rectangle(
        columnIndex * unitLengthX + unitLengthX / 2,
        rowIndex * unitLengthY + unitLengthY,
        unitLengthX,
        10,
        {
          label: 'wall',
          isStatic: true,
        }
      );
      Matter.World.add(world, wall);
    });
  });

  verticals.forEach((row, rowIndex) => {
    row.forEach((open, columnIndex) => {
      if (open) return;

      const wall = Matter.Bodies.rectangle(
        columnIndex * unitLengthX + unitLengthX,
        rowIndex * unitLengthY + unitLengthY / 2,
        10,
        unitLengthY,
        {
          label: 'wall',
          isStatic: true,
        }
      );
      Matter.World.add(world, wall);
    });
  });
};
