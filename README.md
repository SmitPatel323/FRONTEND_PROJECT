# ♛ N-Queens Problem Visualizer ♛

A comprehensive interactive visualization tool for the N-Queens problem using row-wise backtracking algorithm and DFS tree visualization.

## Overview

The **N-Queens Problem Visualizer** is an educational tool designed to help understand the classic N-Queens algorithmic problem and the backtracking approach used to solve it. The visualizer displays:

- **Interactive Chessboard**: Visual representation of the N-Queens puzzle with animated queen placements
- **Search Exploration**: Step-by-step visualization of the backtracking algorithm in action
- **DFS Tree**: A detailed tree view showing the complete search space, solution paths, and dead ends
- **Multiple Solutions**: Navigate through all valid solutions found for a given N value

## Features

### 1. **Interactive Board Visualization**
- Adjustable board size (N from 1 to 12)
- Real-time queen placement with animated visual feedback
- Attack line visualization showing threatened squares for each queen
- Color-coded chessboard (traditional white and black squares)

### 2. **Algorithm Visualization**
- Row-wise backtracking algorithm with visual step-through
- Adjustable speed control (Slow, Normal, Fast)
- Attack line display showing all threatened positions
- Status messages indicating algorithm progress

### 3. **DFS Tree Visualization**
- Complete search space exploration tree
- Color-coded nodes:
  - **Green**: Solution paths
  - **Red**: Dead ends/backtracking points
  - **Gray**: Explored but non-solution branches
- Interactive modal display for detailed tree analysis

### 4. **Solution Navigation**
- Display multiple solutions (up to 5 per run)
- Previous/Next navigation buttons to cycle through solutions
- Solution vector notation showing queen positions

## Technical Details

### Algorithm: Row-wise Backtracking
- **Time Complexity**: O(N!)
- **Space Complexity**: O(N) for recursion stack
- **Approach**: Places queens row by row, checking validity before placement

### Key Functions

| Function | Description |
|----------|-------------|
| `createBoard()` | Initializes the chessboard grid with proper labels |
| `isSafe(row, col)` | Validates if a queen can be safely placed at position |
| `solve(row, parentNodeId)` | Main recursive backtracking solver |
| `updateCell(r, c, hasQueen)` | Updates board UI with queen placement |
| `drawLines(r, c)` | Visualizes attack lines for placed queens |
| `showTree()` | Renders the DFS search tree visualization |

## How to Use

### Basic Usage
1. **Open** the `index.html` file in a web browser
2. **Enter** desired board size (N value) in the input field (1-12)
3. **Select** visualization speed (Slow, Normal, Fast)
4. **Click** "Solve" button to start the algorithm

### Viewing Solutions
- Navigate through multiple solutions using **Previous** and **Next** buttons
- View the current solution's queen positions in vector notation format

### Exploring Search Space
- Click **"Show DFS Tree"** to visualize the complete search exploration
- Study the tree to understand:
  - How backtracking explores the solution space
  - Why certain branches are pruned (dead ends)
  - The relationship between tree structure and algorithm execution

## File Structure

```
PROJECT_1/
├── index.html      # Main HTML structure and layout
├── style.css       # Styling and responsive design
├── script.js       # Core algorithm and visualization logic
└── README.md       # This file
```

## Technologies Used

- **HTML5**: Semantic markup and canvas for tree visualization
- **CSS3**: Responsive design with CSS Grid and Flexbox
  - **Tailwind CSS**: Utility-first CSS framework via CDN
  - **Custom CSS**: Board grid layout and attack line visualization
- **JavaScript (Vanilla)**: 
  - Backtracking algorithm implementation
  - DOM manipulation for board updates
  - Canvas API for tree rendering
  - Async/await for animation timing

## Algorithm Walkthrough

### Step-by-Step Process
1. Start with an empty N×N board
2. For each row (0 to N-1):
   - Try placing a queen in each column
   - Check if placement is safe (no conflicts with previous queens)
   - If safe, place queen and move to next row
   - If no safe position found, backtrack to previous row
3. When all N queens are placed successfully, store the solution
4. Continue searching for additional solutions by backtracking

### Safety Checks (isSafe function)
The algorithm validates three conditions for each placement:
- ✓ **Column Check**: No queen exists in the same column
- ✓ **Diagonal Check (↖)**: No queen on upper-left diagonal
- ✓ **Diagonal Check (↗)**: No queen on upper-right diagonal

## Performance Notes

| N Value | Typical Solutions | Approximate Runtime | Tree Size |
|---------|------------------|-------------------|-----------|
| 4       | 2                | < 100ms           | Small     |
| 6       | 4                | ~200ms            | Medium    |
| 8       | 92               | ~1-2s             | Large     |
| 12      | 14,200           | ~5-10s            | Very Large|

**Note**: For N > 8, the visualizer limits display to first 5 solutions for performance optimization.

## Learning Objectives

This project helps understand:
- **Backtracking Algorithm**: Core problem-solving technique for constraint satisfaction
- **Tree Exploration**: How algorithms explore solution spaces
- **Algorithm Visualization**: Making abstract concepts concrete
- **Complexity Analysis**: O(N!) time complexity in practice
- **Interactive Learning**: Visual feedback enhances algorithm comprehension

## Browser Compatibility

- Chrome/Chromium (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Requires modern JavaScript (ES6+) support

## Future Enhancements

- [ ] Add step-by-step execution control
- [ ] Export solutions as image/PDF
- [ ] Compare different solving strategies
- [ ] Performance metrics and statistics
- [ ] Mobile touch support optimization
- [ ] Dark mode theme

## Educational Value

This visualizer is ideal for:
- **Computer Science Students**: Learning backtracking and algorithm analysis
- **Interview Preparation**: Understanding classic algorithmic problems
- **Algorithm Courses**: Visual demonstration of problem-solving techniques
- **Problem-Solving Practice**: Understanding constraint satisfaction problems

## Acknowledgments

This project implements the classic N-Queens problem algorithm combined with interactive visualization techniques to create an engaging educational tool.

---

**Last Updated**: 2026
**Project Type**: Data Structures and Algorithms (DAA) - Individual Project
