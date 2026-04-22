// --- CONFIGURATION ---
let N = 4;
let boardState = []; 
let isSolving = false;
let delayMs = 400;
let solutionPositions = [];

const MAX_SOLUTIONS = 5;
let solutionsFound = 0;
let allSolutions = []; // Stores { positions: [], leafId: string }
let currentSolIndex = 0;

// --- TREE DATA STRUCTURES ---
let treeNodes = {};
let treeEdges = []; 
let treeLevels = {}; 
let rootId = "root";

// --- DOM ELEMENTS ---
const anchorEl = document.getElementById('chessBoardAnchor');
const startImgEl = document.getElementById('startImage');
const statusEl = document.getElementById('statusMessage');
const bfsBtn = document.getElementById('bfsBtn');
const treeModal = document.getElementById('treeModal');
const treeCanvas = document.getElementById('treeCanvas');
const navControls = document.getElementById('navControls');
const solCounter = document.getElementById('solCounter');
const treeStatus = document.getElementById('treeStatus');
const speedInput = document.getElementById('speedInput');

// --- UTILS ---
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const uuid = () => 'n' + Math.random().toString(36).substr(2, 9); 

function setSpeedFromSelect() {
    const selected = Number(speedInput.value);
    delayMs = Number.isFinite(selected) ? selected : 400;
}

setSpeedFromSelect();
speedInput.addEventListener('change', setSpeedFromSelect);

// --- BOARD RENDERING ---
function createBoard() {
    anchorEl.innerHTML = '';
    
    const wrapper = document.createElement('div');
    wrapper.className = 'board-wrapper bg-white p-2 rounded shadow-lg';
    wrapper.style.setProperty('--board-size', N);

    const corner = document.createElement('div');
    wrapper.appendChild(corner);

    const colLabels = document.createElement('div');
    colLabels.className = 'label-row';
    for (let c = 0; c < N; c++) {
        const lbl = document.createElement('div');
        lbl.className = 'label-cell';
        lbl.innerText = (c + 1).toString();
        colLabels.appendChild(lbl);
    }
    wrapper.appendChild(colLabels);

    const rowLabels = document.createElement('div');
    rowLabels.className = 'label-col';
    for (let r = 0; r < N; r++) {
        const lbl = document.createElement('div');
        lbl.className = 'label-cell';
        lbl.innerText = (r + 1).toString();
        rowLabels.appendChild(lbl);
    }
    wrapper.appendChild(rowLabels);

    const viewport = document.createElement('div');
    viewport.className = 'grid-viewport';
    
    const grid = document.createElement('div');
    grid.className = 'chess-grid';

    boardState = Array(N).fill().map(() => Array(N).fill(0));

    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            const cell = document.createElement('div');
            cell.className = `cell ${(r + c) % 2 === 0 ? 'white' : 'black'}`;
            cell.id = `cell-${r}-${c}`;
            grid.appendChild(cell);
        }
    }
    viewport.appendChild(grid);
    wrapper.appendChild(viewport);
    
    anchorEl.appendChild(wrapper);
}

function updateCell(r, c, hasQueen) {
    const cell = document.getElementById(`cell-${r}-${c}`);
    if (!cell) return;
    
    const existing = cell.querySelector('.queen-text');
    if (existing) existing.remove();

    if (hasQueen) {
        const queen = document.createElement('div');
        queen.className = 'queen-text font-bold animate-bounce';
        queen.innerText = '♛';
        cell.appendChild(queen);
    }
}

function drawLines(r, c) {
    clearLines();
    const cell = document.getElementById(`cell-${r}-${c}`);
    if (!cell) return;
    cell.classList.add('active-stack');

    const types = ['line-h', 'line-v', 'line-d1', 'line-d2'];
    types.forEach(cls => {
        const line = document.createElement('div');
        line.className = `attack-line ${cls}`;
        cell.appendChild(line);
    });
}

function clearLines() {
    document.querySelectorAll('.attack-line').forEach(el => el.remove());
    document.querySelectorAll('.cell.active-stack').forEach(el => el.classList.remove('active-stack'));
}

function clearBoardQueens() {
     document.querySelectorAll('.queen-text').forEach(el => el.remove());
}

// --- SOLVER MAIN LOGIC ---
function isSafe(row, col) {
    for (let i = 0; i < row; i++) {
        if (boardState[i][col] === 1) return false;
    }
    for (let i = row, j = col; i >= 0 && j >= 0; i--, j--) {
        if (boardState[i][j] === 1) return false;
    }
    for (let i = row, j = col; i >= 0 && j < N; i--, j++) {
        if (boardState[i][j] === 1) return false;
    }
    return true;
}

//Solving Algorithm - DFS Backtracking
async function solve(row, parentNodeId) {
    if (row >= N) {
        // Found a solution
        solutionsFound++;
        
        // Store solution data: positions + the leaf node ID in the tree
        allSolutions.push({
            positions: [...solutionPositions],
            leafId: parentNodeId
        });

        if (treeNodes[parentNodeId]) {
            treeNodes[parentNodeId].state = 'solution';
        }
        
        statusEl.innerText = `Found Solution ${solutionsFound} / ${MAX_SOLUTIONS}`;
        statusEl.className = "text-xl font-bold mb-4 h-8 text-blue-600";
        
        await sleep(delayMs * 2);

        if (solutionsFound >= MAX_SOLUTIONS) return true; // Stop searching
        return false; // Backtrack to find more
    }

    for (let col = 0; col < N; col++) {
        if (!isSolving) return false; 

        const nodeId = uuid();
        const nodeData = {
            id: nodeId,
            parentId: parentNodeId,
            row: row,
            col: col,
            label: `(${row + 1},${col + 1})`,
            state: 'explored'
        };

        treeNodes[nodeId] = nodeData;
        treeEdges.push({ from: parentNodeId, to: nodeId });
        
        if (!treeLevels[row]) treeLevels[row] = [];
        treeLevels[row].push(nodeId);

        if (isSafe(row, col)) {
            boardState[row][col] = 1;
            solutionPositions[row] = col + 1;
            updateCell(row, col, true);
            drawLines(row, col);
            
            await sleep(delayMs);

            if (await solve(row + 1, nodeId)) {
                return true;
            }

            nodeData.state = 'dead';

            // Backtrack
            boardState[row][col] = 0;
            solutionPositions[row] = 0;
            updateCell(row, col, false);
            clearLines();
            
            // Restore visual state of previous rows
            for(let r=0; r<row; r++) {
                updateCell(r, solutionPositions[r]-1, true);
            }

            await sleep(delayMs);
        }
    }
    return false;
}

// --- STRICT VALIDATION FUNCTION ---
function validateNValue(inputValue) {
     // 1️⃣ Check empty input first
    if (inputValue.trim() === "") {
        statusEl.innerText = "❌ Please enter a value for N";
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
        return null;
    }


    const val = Number(inputValue);
    
    // Check if it's a valid number
    if (isNaN(val)) {
        statusEl.innerText = "❌ Please enter a valid number between 4 and 12";
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
        return null;
    }
    
    // Check if it's an integer
    if (!Number.isInteger(val)) {
        statusEl.innerText = "❌ Please enter a whole number between 4 and 12";
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
        return null;
    }

    // Special cases for 2 and 3 (which are technically ≥4 but we need to reject them with specific message)
    if (val === 2 || val === 3) {
        statusEl.innerText = `❌ No solution exists for N = ${val}`;
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
        return null;
    }

    // Check minimum value
    if (val < 4) {
        statusEl.innerText = "❌ N must be at least 4";
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
        return null;
    }
    
    // Check maximum value
    if (val > 12) {
        statusEl.innerText = "⚠️ N is too large for visualization. Please enter a value between 4 and 12.";
        statusEl.className = "text-xl font-bold mb-4 h-8 text-orange-600";
        return null;
    }
    
    
    
    return val; // Valid integer between 4-12 (excluding 2 and 3)
}

async function startVisualizer() {
    if (isSolving) return;
    
    const inputValue = document.getElementById('nInput').value;
    const val = validateNValue(inputValue);
    
    // If validation failed, return early
    if (val === null) {
        return;
    }
    
    N = val;
    isSolving = true;
    solutionPositions = Array(N).fill(0);
    
    solutionsFound = 0;
    allSolutions = [];
    currentSolIndex = 0;

    startImgEl.classList.add('hidden');
    anchorEl.classList.remove('hidden');
    navControls.classList.add('hidden'); // Hide controls while solving

    statusEl.innerText = `Searching for up to ${MAX_SOLUTIONS} solutions for N=${N}...`;
    statusEl.className = "text-xl font-bold mb-4 h-8 text-blue-600";
    
    // Disable N input and Solve button, but keep Speed enabled
    document.getElementById('nInput').disabled = true;
    document.getElementById('solveBtn').disabled = true;
    bfsBtn.disabled = true;

    setSpeedFromSelect();

    createBoard();

    // Tree Reset
    treeNodes = {};
    treeEdges = [];
    treeLevels = {};
    
    rootId = "root";
    treeNodes[rootId] = { id: rootId, parentId: null, label: "Start", row: -1 };
    treeLevels[-1] = [rootId];

    await solve(0, rootId);
    
    clearLines();
    isSolving = false;
    
    // Re-enable controls
    document.getElementById('nInput').disabled = false;
    document.getElementById('solveBtn').disabled = false;
    bfsBtn.disabled = false;
    
    if (solutionsFound > 0) {
        statusEl.innerText = `✅ Showing ${solutionsFound} solutions for N = ${N}`;
        statusEl.className = "text-xl font-bold mb-4 h-8 text-green-600";
        
        // Show controls
        navControls.classList.remove('hidden');
        navControls.classList.add('flex');
        
        // Show first solution by default
        currentSolIndex = 0;
        displaySolution(currentSolIndex);
    } else {
        statusEl.innerText = `❌ No Solution for N=${N}`;
        statusEl.className = "text-xl font-bold mb-4 h-8 text-red-600";
    }
}

// --- NAVIGATION LOGIC ---
function displaySolution(index) {
    if (allSolutions.length === 0) return;
    
    const sol = allSolutions[index];
    clearBoardQueens();
    clearLines();
    
    for(let r=0; r<N; r++) {
        updateCell(r, sol.positions[r]-1, true);
    }
    
    solCounter.innerText = `Solution ${index + 1} / ${allSolutions.length}`;
    document.getElementById('solutionVector').innerText = `Vector: (${sol.positions.join(', ')})`;
}

function prevSolution() {
    if (allSolutions.length === 0) return;
    currentSolIndex = (currentSolIndex - 1 + allSolutions.length) % allSolutions.length;
    displaySolution(currentSolIndex);
}

function nextSolution() {
    if (allSolutions.length === 0) return;
    currentSolIndex = (currentSolIndex + 1) % allSolutions.length;
    displaySolution(currentSolIndex);
}

// --- TREE VISUALIZATION ---
function showTree() {
    treeModal.classList.add('show');
    drawTree();
    window.addEventListener('resize', drawTree);
}

function closeTree() {
    treeModal.classList.remove('show');
    window.removeEventListener('resize', drawTree);
}

function drawTree() {
    const container = document.getElementById('canvasContainer');
    const ctx = treeCanvas.getContext('2d');
    
    // Determine active path for current solution
    let activePathSet = new Set();
    if (allSolutions.length > 0) {
        const currentSol = allSolutions[currentSolIndex];
        let curr = currentSol.leafId;
        while (curr && curr !== rootId) {
            activePathSet.add(curr);
            curr = treeNodes[curr].parentId;
        }
        activePathSet.add(rootId);
        treeStatus.innerText = `Viewing Path for Solution ${currentSolIndex + 1} / ${allSolutions.length}`;
    } else {
        treeStatus.innerText = "No Solution Path";
    }
    
    let maxNodes = 0;
    for(let key in treeLevels) maxNodes = Math.max(maxNodes, treeLevels[key].length);
    
    const nodeRadius = 18;
    const levelHeight = 80;
    const minWidth = container.clientWidth;
    const requiredWidth = Math.max(minWidth, maxNodes * (nodeRadius * 2 + 10) + 100);
    const totalHeight = (N + 2) * levelHeight + 50;

    treeCanvas.width = requiredWidth;
    treeCanvas.height = totalHeight;
    
    ctx.clearRect(0, 0, treeCanvas.width, treeCanvas.height);

    const positions = {};
    positions[rootId] = { x: treeCanvas.width / 2, y: 40 };

    for (let r = 0; r < N; r++) {
        if (!treeLevels[r]) continue;
        const nodes = treeLevels[r];
        const widthSlice = treeCanvas.width / (nodes.length + 1);
        
        nodes.forEach((nodeId, index) => {
            positions[nodeId] = {
                x: widthSlice * (index + 1),
                y: 40 + (r + 1) * levelHeight
            };
        });
    }

    // Edges
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#666";
    
    treeEdges.forEach(edge => {
        const start = positions[edge.from];
        const end = positions[edge.to];
        if (start && end) {
            ctx.beginPath();
            ctx.moveTo(start.x, start.y);
            ctx.lineTo(end.x, end.y);
            // Highlight edge if both nodes are in path
            if (activePathSet.has(edge.from) && activePathSet.has(edge.to)) {
                 ctx.strokeStyle = "#166534"; // Dark Green
                 ctx.lineWidth = 2;
            } else {
                 ctx.strokeStyle = "#bbb";
                 ctx.lineWidth = 1;
            }
            ctx.stroke();
        }
    });

    // Nodes
    for (let id in positions) {
        const pos = positions[id];
        const node = treeNodes[id];
        
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, nodeRadius, 0, 2 * Math.PI);
        
        if (id === rootId) {
            ctx.fillStyle = "#e5e7eb"; 
            ctx.strokeStyle = "#000";
        } else if (activePathSet.has(id)) {
            ctx.fillStyle = "#4ade80"; 
            ctx.strokeStyle = "#166534";
        } else if (node.state === 'dead') {
            ctx.fillStyle = "#fca5a5"; 
            ctx.strokeStyle = "#991b1b";
        } else {
            ctx.fillStyle = "#e5e7eb";
            ctx.strokeStyle = "#6b7280";
        }
        
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#000";
        ctx.font = "10px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(node.label, pos.x, pos.y);
    }
}