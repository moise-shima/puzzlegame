// Sliding Puzzle Game Logic

class PuzzleService {
  constructor(gridSize = 3) {
    this.gridSize = gridSize
    this.totalTiles = gridSize * gridSize
    this.tiles = []
    this.emptyIndex = this.totalTiles - 1
    this.moveHistory = []
  }

  /**
   * Initialize a new puzzle
   */
  initializePuzzle() {
    // Create tiles from 1 to totalTiles-1, and 0 for empty space
    this.tiles = Array.from({ length: this.totalTiles }, (_, i) => i)
    this.emptyIndex = this.totalTiles - 1
    this.moveHistory = []
    
    // Shuffle the puzzle
    this.shuffle()
    
    // Ensure puzzle is solvable
    while (!this.isSolvable()) {
      this.shuffle()
    }
    
    return this.getTilesGrid()
  }

  /**
   * Shuffle the puzzle with random moves
   */
  shuffle() {
    const moves = this.gridSize === 3 ? 50 : this.gridSize === 4 ? 100 : 200
    
    for (let i = 0; i < moves; i++) {
      const validMoves = this.getValidMoves()
      const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)]
      this.moveTile(randomMove)
    }
    
    this.moveHistory = []
  }

  /**
   * Get valid tile indices that can move to the empty space
   */
  getValidMoves() {
    const moves = []
    const row = Math.floor(this.emptyIndex / this.gridSize)
    const col = this.emptyIndex % this.gridSize

    // Up
    if (row > 0) {
      moves.push(this.emptyIndex - this.gridSize)
    }

    // Down
    if (row < this.gridSize - 1) {
      moves.push(this.emptyIndex + this.gridSize)
    }

    // Left
    if (col > 0) {
      moves.push(this.emptyIndex - 1)
    }

    // Right
    if (col < this.gridSize - 1) {
      moves.push(this.emptyIndex + 1)
    }

    return moves
  }

  /**
   * Move a tile to the empty space if valid
   */
  moveTile(tileIndex) {
    const validMoves = this.getValidMoves()
    
    if (!validMoves.includes(tileIndex)) {
      return false
    }

    // Swap tiles
    [this.tiles[this.emptyIndex], this.tiles[tileIndex]] = [
      this.tiles[tileIndex],
      this.tiles[this.emptyIndex]
    ]

    // Track move history for undo
    this.moveHistory.push({
      from: this.emptyIndex,
      to: tileIndex,
      tiles: [...this.tiles]
    })

    this.emptyIndex = tileIndex
    return true
  }

  /**
   * Check if puzzle is solved
   */
  isSolved() {
    for (let i = 0; i < this.totalTiles - 1; i++) {
      if (this.tiles[i] !== i + 1) {
        return false
      }
    }
    return this.tiles[this.totalTiles - 1] === 0
  }

  /**
   * Check if puzzle configuration is solvable
   * Using inversion count method
   */
  isSolvable() {
    let inversions = 0
    
    for (let i = 0; i < this.totalTiles; i++) {
      for (let j = i + 1; j < this.totalTiles; j++) {
        if (this.tiles[i] > this.tiles[j] && this.tiles[i] !== 0 && this.tiles[j] !== 0) {
          inversions++
        }
      }
    }

    if (this.gridSize % 2 === 1) {
      // Odd grid: solvable if inversion count is even
      return inversions % 2 === 0
    } else {
      // Even grid: solvable if (inversion count + blank row from bottom) is odd
      const blankRow = Math.floor(this.emptyIndex / this.gridSize)
      return (inversions + (this.gridSize - blankRow)) % 2 === 1
    }
  }

  /**
   * Undo last move
   */
  undo() {
    if (this.moveHistory.length === 0) {
      return false
    }

    const lastMove = this.moveHistory.pop()
    this.tiles = [...lastMove.tiles]
    this.emptyIndex = lastMove.to
    return true
  }

  /**
   * Get current state as 2D grid for rendering
   */
  getTilesGrid() {
    const grid = []
    for (let i = 0; i < this.gridSize; i++) {
      grid.push(
        this.tiles.slice(i * this.gridSize, (i + 1) * this.gridSize)
      )
    }
    return grid
  }

  /**
   * Get minimum number of moves to solve (heuristic)
   * Using Manhattan distance
   */
  getManhattanDistance() {
    let distance = 0
    
    for (let i = 0; i < this.totalTiles; i++) {
      if (this.tiles[i] === 0) continue
      
      const currentRow = Math.floor(i / this.gridSize)
      const currentCol = i % this.gridSize
      
      const targetValue = this.tiles[i]
      const targetRow = Math.floor((targetValue - 1) / this.gridSize)
      const targetCol = (targetValue - 1) % this.gridSize
      
      distance += Math.abs(currentRow - targetRow) + Math.abs(currentCol - targetCol)
    }
    
    return distance
  }

  /**
   * Get puzzle statistics
   */
  getStats() {
    return {
      moves: this.moveHistory.length,
      gridSize: this.gridSize,
      isSolved: this.isSolved(),
      manhattanDistance: this.getManhattanDistance()
    }
  }
}

export default PuzzleService
