let nodes = [];
let edges = [];
let nextNodeId = 0;
let isDirected = false;
let mode = "addNode";
const canvas = document.getElementById("graphCanvas");
const ctx = canvas.getContext("2d");
const nodeCountSpan = document.getElementById("nodeCount");
const edgeCountSpan = document.getElementById("edgeCount");
const graphTypeSpan = document.getElementById("graphType");
const isConnectedSpan = document.getElementById("isConnected");
const hasCycleSpan = document.getElementById("hasCycle");
const isTreeSpan = document.getElementById("isTree");
const adjacencyDiv = document.getElementById("adjacencyMatrix");
const traversalResultSpan = document.getElementById("traversalResult");
const pathTypeSpan = document.getElementById("pathType");
const eulerianStatusSpan = document.getElementById("eulerianStatus");
const hamiltonianStatusSpan = document.getElementById("hamiltonianStatus");
const pruferCodeSpan = document.getElementById("pruferCode");
const startNodeInput = document.getElementById("startNodeInput");
const pathStartInput = document.getElementById("pathStart");
const pathEndInput = document.getElementById("pathEnd");
const clearGraphBtn = document.getElementById("clearGraph");
const runBFSBtn = document.getElementById("runBFS");
const runDFSBtn = document.getElementById("runDFS");
const checkPathBtn = document.getElementById("checkPath");
const buildComplementBtn = document.getElementById("buildComplement");
const checkEulerianBtn = document.getElementById("checkEulerian");
const checkHamiltonianBtn = document.getElementById("checkHamiltonian");
const encodePruferBtn = document.getElementById("encodePrufer");
const modeAddNodeBtn = document.getElementById("modeAddNode");
const modeAddEdgeBtn = document.getElementById("modeAddEdge");
const modeDeleteBtn = document.getElementById("modeDelete");
const toggleDirectedBtn = document.getElementById("toggleDirected");

function drawNode(node, isHighlighted = false) {
    const size = 40;
    const half = size / 2;
    ctx.beginPath();
    ctx.roundRect(node.x - half, node.y - half, size, size, 8);
    ctx.fillStyle = isHighlighted ? "#dd3030" : "#025d76";
    ctx.fill();
    ctx.strokeStyle = "#848201";
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = "14px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(node.id, node.x, node.y);
}

function drawArrow(fromX, fromY, toX, toY) {
    const headlen = 10;
    const dx = toX - fromX;
    const dy = toY - fromY;
    const angle = Math.atan2(dy, dx);

    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.lineTo(
        toX - headlen * Math.cos(angle - Math.PI / 6),
        toY - headlen * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(toX, toY);
    ctx.lineTo(
        toX - headlen * Math.cos(angle + Math.PI / 6),
        toY - headlen * Math.sin(angle + Math.PI / 6)
    );
}

function drawEdge(edge) {
    const fromNode = nodes.find(n => n.id === edge.from);
    const toNode = nodes.find(n => n.id === edge.to);
    if (!fromNode || !toNode) return;

    ctx.beginPath();
    ctx.strokeStyle = "#880101";
    ctx.lineWidth = 2.5;

    if (isDirected) {
        drawArrow(fromNode.x, fromNode.y, toNode.x, toNode.y);
    } else {
        ctx.moveTo(fromNode.x, fromNode.y);
        ctx.lineTo(toNode.x, toNode.y);
    }

    ctx.stroke();
}

function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    edges.forEach(edge => drawEdge(edge));
    nodes.forEach(node => drawNode(node));
    updateInfo();
}

let selectedNodeIdForEdge = null;
let draggingNode = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

canvas.addEventListener("mousedown", (e) => {
    const { x, y } = getMousePos(e);
    const clickedNode = getNodeAtPosition(x, y);
    const clickedEdge = getEdgeAtPosition(x, y);

    if (mode === "addNode") {
        if (!clickedNode) {
            addNode(x, y);
        }
    } else if (mode === "addEdge") {
        if (clickedNode) {
            handleAddEdgeClick(clickedNode);
        }
    } else if (mode === "delete") {
        if (clickedNode) {
            deleteNode(clickedNode.id);
        } else if (clickedEdge) {
            deleteEdge(clickedEdge);
        }
    }
    if (clickedNode) {
        draggingNode = clickedNode;
        dragOffsetX = x - draggingNode.x;
        dragOffsetY = y - draggingNode.y;
    }
});

canvas.addEventListener("mousemove", (e) => {
    if (draggingNode) {
        const { x, y } = getMousePos(e);
        draggingNode.x = x - dragOffsetX;
        draggingNode.y = y - dragOffsetY;
        redraw();
    }
});

canvas.addEventListener("mouseup", () => {
    draggingNode = null;
});

function getMousePos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
    };
}

function getNodeAtPosition(x, y) {
    const size = 40;
    const half = size / 2;
    return nodes.find(node =>
        x >= node.x - half &&
        x <= node.x + half &&
        y >= node.y - half &&
        y <= node.y + half
    );
}

function getEdgeAtPosition(x, y) {
    const threshold = 5;
    for (let edge of edges) {
        const fromNode = nodes.find(n => n.id === edge.from);
        const toNode = nodes.find(n => n.id === edge.to);
        if (!fromNode || !toNode) continue;

        const dist = distancePointToSegment(
            x, y, fromNode.x, fromNode.y, toNode.x, toNode.y
        );
        if (dist <= threshold) {
            return edge;
        }
    }
    return null;
}

function distancePointToSegment(px, py, x1, y1, x2, y2) {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;
    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
}

modeAddNodeBtn.onclick = () => { mode = "addNode"; highlightModeButtons(); };
modeAddEdgeBtn.onclick = () => { mode = "addEdge"; highlightModeButtons(); };
modeDeleteBtn.onclick = () => { mode = "delete"; highlightModeButtons(); };

function highlightModeButtons() {
    [modeAddNodeBtn, modeAddEdgeBtn, modeDeleteBtn].forEach(btn => {
        btn.style.backgroundColor = "#1f7ae0";
    });
    if (mode === "addNode") {
        modeAddNodeBtn.style.color = "#dac1c0";
        modeAddNodeBtn.style.zIndex = "1000";
        modeAddNodeBtn.style.backgroundColor = "#c20707";
        modeAddNodeBtn.style.transition = "0.5s ease-in";
        modeAddNodeBtn.style.scale = "1.081";
        modeAddNodeBtn.style.margin = "0px 20px";
    } else {
        modeAddNodeBtn.style.margin = "10px";
    }
    if (mode === "addEdge") {
        modeAddEdgeBtn.style.scale = "1.081";
        modeAddEdgeBtn.style.transition = "0.5s ease-in";
        modeAddEdgeBtn.style.margin = "0px 20px";
        modeAddEdgeBtn.style.backgroundColor = "#514604";
    } else {
        modeAddEdgeBtn.style.margin = "10px";
    }
    if (mode === "delete") {
        modeDeleteBtn.style.margin = "0px 20px";
        modeDeleteBtn.style.scale = "1.081";
        modeDeleteBtn.style.transition = "0.5s ease-in";
        modeDeleteBtn.style.backgroundColor = "#c11f13";
    } else {
        modeDeleteBtn.style.margin = "10px";

    }
}

toggleDirectedBtn.onclick = () => {
    isDirected = !isDirected;
    toggleDirectedBtn.textContent = isDirected ? "الوصلات : موجهة" : "الوصلات : غير موجهة";
    redraw();
};

function addNode(x, y) {
    nodes.push({ id: nextNodeId, x, y });
    nextNodeId++;
    redraw();
}

function handleAddEdgeClick(node) {
    if (selectedNodeIdForEdge === null) {
        selectedNodeIdForEdge = node.id;
    } else if (selectedNodeIdForEdge === node.id) {
        selectedNodeIdForEdge = null;
    } else {
        addEdge(selectedNodeIdForEdge, node.id);
        selectedNodeIdForEdge = null;
    }
}

function addEdge(from, to) {
    if (!edges.some(e =>
        e.from === from && e.to === to ||
        (!isDirected && e.from === to && e.to === from)
    )) {
        edges.push({ from, to });
    }
    redraw();
}

function deleteNode(id) {
    nodes = nodes.filter(n => n.id !== id);
    edges = edges.filter(e => e.from !== id && e.to !== id);
    redraw();
}

function deleteEdge(edge) {
    edges = edges.filter(e => !(e.from === edge.from && e.to === edge.to));
    redraw();
}


function buildAdjacencyMatrix() {
    const n = nodes.length;
    const matrix = Array.from({ length: n }, () => Array(n).fill(0));

    edges.forEach(edge => {
        const i = edge.from;
        const j = edge.to;
        if (i < n && j < n) {
            matrix[i][j] = 1;
            if (!isDirected) {
                matrix[j][i] = 1;
            }
        }
    });

    return matrix;
}

function displayAdjacencyMatrix(matrix) {
    if (matrix.length === 0) {
        adjacencyDiv.textContent = "(لا توجد عقد)";
        return;
    }

    let text = "    ";
    for (let i = 0; i < matrix.length; i++) {
        text += i + " ";
    }
    text += "\n";

    for (let i = 0; i < matrix.length; i++) {
        text += i + " : ";
        for (let j = 0; j < matrix.length; j++) {
            text += matrix[i][j] + " ";
        }
        text += "\n";
    }

    adjacencyDiv.textContent = text;
}
function getGraphType(matrix) {
    let hasLoop = false;
    let hasMultiEdge = false;
    for (let i = 0; i < matrix.length; i++) {
        if (matrix[i][i] > 0) {
            hasLoop = true;
            break;
        }
    }

    edges.forEach((e1, idx1) => {
        for (let idx2 = idx1 + 1; idx2 < edges.length; idx2++) {
            const e2 = edges[idx2];
            if (e1.from === e2.from && e1.to === e2.to) {
                hasMultiEdge = true;
            }
            if (!isDirected &&
                e1.from === e2.to && e1.to === e2.from) {
                hasMultiEdge = true;
            }
        }
    });

    let type = "";
    type += isDirected ? "موجه" : "غير موجه";
    type += hasLoop ? " + يحتوي حلقات" : " + بدون حلقات";
    type += hasMultiEdge ? " + متعدد الوصلات" : " + بسيط";

    const hasCycle = detectCycle(matrix);
    type += hasCycle ? " + دوري" : " + لا دوري";

    return { type, hasCycle };
}

function isGraphConnected(matrix) {
    const n = matrix.length;
    if (n === 0) return false;

    const visited = Array(n).fill(false);
    const stack = [0];
    visited[0] = true;

    while (stack.length > 0) {
        const node = stack.pop();
        for (let i = 0; i < n; i++) {
            if (matrix[node][i] === 1 && !visited[i]) {
                visited[i] = true;
                stack.push(i);
            }
        }
    }

    return visited.every(v => v);
}

function detectCycle(matrix) {
    const n = matrix.length;
    const visited = Array(n).fill(false);
    const parent = Array(n).fill(-1);

    function dfs(u) {
        visited[u] = true;
        for (let v = 0; v < n; v++) {
            if (matrix[u][v] === 1) {
                if (!visited[v]) {
                    parent[v] = u;
                    if (dfs(v)) return true;
                } else if (parent[u] !== v) {
                    return true;
                }
            }
        }
        return false;
    }

    for (let i = 0; i < n; i++) {
        if (!visited[i]) {
            if (dfs(i)) return true;
        }
    }
    return false;
}

function isGraphTree(matrix) {
    const n = matrix.length;
    const m = edges.length;
    if (n === 0) return false;
    const connected = isGraphConnected(matrix);
    const hasCycle = detectCycle(matrix);
    return connected && !hasCycle && m === n - 1;
}


function bfs(start, matrix) {
    const n = matrix.length;
    if (start < 0 || start >= n) return [];

    const visited = Array(n).fill(false);
    const order = [];
    const queue = [start];
    visited[start] = true;

    while (queue.length > 0) {
        const node = queue.shift();
        order.push(node);
        for (let i = 0; i < n; i++) {
            if (matrix[node][i] === 1 && !visited[i]) {
                visited[i] = true;
                queue.push(i);
            }
        }
    }

    return order;
}

function dfs(start, matrix) {
    const n = matrix.length;
    if (start < 0 || start >= n) return [];

    const visited = Array(n).fill(false);
    const order = [];

    function dfsVisit(node) {
        visited[node] = true;
        order.push(node);
        for (let i = 0; i < n; i++) {
            if (matrix[node][i] === 1 && !visited[i]) {
                dfsVisit(i);
            }
        }
    }

    dfsVisit(start);
    return order;
}

function findPathDFS(start, end, matrix) {
    const n = matrix.length;
    const visited = Array(n).fill(false);
    const path = [];

    function dfsVisit(u) {
        visited[u] = true;
        path.push(u);
        if (u === end) return true;
        for (let v = 0; v < n; v++) {
            if (matrix[u][v] === 1 && !visited[v]) {
                if (dfsVisit(v)) return true;
            }
        }
        path.pop();
        return false;
    }

    if (!dfsVisit(start)) return null;
    return path;
}

function buildComplementGraph() {
    const n = nodes.length;
    if (n === 0) return;

    const matrix = buildAdjacencyMatrix();
    const newEdges = [];

    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (i === j) continue;
            if (matrix[i][j] === 0) {
                if (isDirected) {
                    newEdges.push({ from: i, to: j });
                } else if (i < j) {
                    newEdges.push({ from: i, to: j });
                }
            }
        }
    }

    edges = newEdges;
    redraw();
}

function checkEulerianStatus(matrix) {
    const n = matrix.length;
    if (n === 0) return "لا يوجد";
    if (isDirected) {
        return "الفحص هنا مبني على بيان غير موجه";
    }

    const degree = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 1) degree[i]++;
        }
    }

    if (!isGraphConnected(matrix)) {
        return "(غير متصل)";
    }

    let oddCount = degree.filter(d => d % 2 === 1).length;

    if (oddCount === 0) return "(دورة أويلرية موجودة)";
    if (oddCount === 2) return " (مسار أويلري فقط)";
    return "Not Eulerian";
}

function checkHamiltonian(matrix) {
    const n = matrix.length;
    if (n === 0) return "لا يوجد";

    const path = Array(n).fill(-1);
    path[0] = 0;

    function isSafe(v, pos) {
        if (matrix[path[pos - 1]][v] === 0) return false;
        for (let i = 0; i < pos; i++) {
            if (path[i] === v) return false;
        }
        return true;
    }

    function hamiltonianUtil(pos) {
        if (pos === n) {
            if (matrix[path[pos - 1]][path[0]] === 1) {
                return "Hamiltonian Cycle: " + path.join(" -> ") + " -> " + path[0];
            } else {
                return "Hamiltonian Path: " + path.join(" -> ");
            }
        }

        for (let v = 1; v < n; v++) {
            if (isSafe(v, pos)) {
                path[pos] = v;
                const res = hamiltonianUtil(pos + 1);
                if (res) return res;
                path[pos] = -1;
            }
        }
        return null;
    }

    const result = hamiltonianUtil(1);
    return result || "لا يوجد مسار / دورة هاملتونية";
}

function encodePrufer(matrix) {
    const n = matrix.length;
    if (n === 0) return null;

    if (!isGraphTree(matrix)) {
        return "البيان ليس شجرة، لا يمكن توليد ترميز بروفير";
    }

    const degree = Array(n).fill(0);
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            if (matrix[i][j] === 1) {
                degree[i]++;
            }
        }
    }

    const code = [];
    const adj = matrix.map(row => row.slice());

    for (let k = 0; k < n - 2; k++) {
        let leaf = -1;
        for (let i = 0; i < n; i++) {
            if (degree[i] === 1) {
                leaf = i;
                break;
            }
        }

        let neighbor = -1;
        for (let j = 0; j < n; j++) {
            if (adj[leaf][j] === 1) {
                neighbor = j;
                break;
            }
        }

        code.push(neighbor);

        adj[leaf][neighbor] = 0;
        adj[neighbor][leaf] = 0;
        degree[leaf]--;
        degree[neighbor]--;
    }

    return "<" + code.join(", ") + ">";
}


function hidHelp() {
    let help = document.getElementById('help');
   if (help.style.display != 'flex') {
       help.style.display = 'flex';
   } else {
       help.style.display = 'none';
   }
}

function updateInfo() {
    nodeCountSpan.textContent = nodes.length;
    edgeCountSpan.textContent = edges.length;

    const matrix = buildAdjacencyMatrix();
    displayAdjacencyMatrix(matrix);

    if (nodes.length === 0) {
        graphTypeSpan.textContent = "-";
        isConnectedSpan.textContent = "-";
        hasCycleSpan.textContent = "-";
        isTreeSpan.textContent = "-";
        return;
    }

    const { type, hasCycle } = getGraphType(matrix);
    graphTypeSpan.textContent = type;
    hasCycleSpan.textContent = hasCycle ? "نعم" : "لا";
    isConnectedSpan.textContent = isGraphConnected(matrix) ? "نعم" : "لا";
    isTreeSpan.textContent = isGraphTree(matrix) ? "نعم" : "لا";
}

clearGraphBtn.onclick = () => {
    nodes = [];
    edges = [];
    nextNodeId = 0;
    pruferCodeSpan.textContent = "-";
    traversalResultSpan.textContent = "";
    pathTypeSpan.textContent = "-";
    eulerianStatusSpan.textContent = "-";
    hamiltonianStatusSpan.textContent = "-";
    redraw();
};

runBFSBtn.onclick = () => {
    const start = parseInt(startNodeInput.value);
    const matrix = buildAdjacencyMatrix();
    const result = bfs(start, matrix);
    traversalResultSpan.textContent = result.length ? result.join(" -> ") : "بداية غير صحيحة";
};

runDFSBtn.onclick = () => {
    const start = parseInt(startNodeInput.value);
    const matrix = buildAdjacencyMatrix();
    const result = dfs(start, matrix);
    traversalResultSpan.textContent = result.length ? result.join(" -> ") : "بداية غير صحيحة";
};

checkPathBtn.onclick = () => {
    const s = parseInt(pathStartInput.value);
    const t = parseInt(pathEndInput.value);
    const matrix = buildAdjacencyMatrix();
    const path = findPathDFS(s, t, matrix);
    if (!path) {
        pathTypeSpan.textContent = "لا يوجد مسار بين العقدتين";
    } else {
        if (s === t && path.length > 1) {
            pathTypeSpan.textContent = "دورة : " + path.join(" -> ");
        } else {
            pathTypeSpan.textContent = " مسار بسيط : " + path.join(" -> ");
        }
    }
};

buildComplementBtn.onclick = () => {
    buildComplementGraph();
};

checkEulerianBtn.onclick = () => {
    const matrix = buildAdjacencyMatrix();
    eulerianStatusSpan.textContent = checkEulerianStatus(matrix);
};

checkHamiltonianBtn.onclick = () => {
    const matrix = buildAdjacencyMatrix();
    hamiltonianStatusSpan.textContent = checkHamiltonian(matrix);
};

encodePruferBtn.onclick = () => {
    const matrix = buildAdjacencyMatrix();
    const code = encodePrufer(matrix);
    pruferCodeSpan.textContent = code || "-";
};

if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.beginPath();
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        this.closePath();
        return this;
    };
}


highlightModeButtons();
redraw();