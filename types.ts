
export interface TilePath {
  indices: number[]; // e.g., [5, 2, 10] meaning level 0 tile 5, level 1 tile 2, level 2 tile 10
}

export interface GridState {
  nestedIndices: Record<number, GridState>; // Map of level index to its own sub-grid
  selectedIndices: Set<number>;
}
