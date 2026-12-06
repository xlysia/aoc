const { readInput, parseLines } = require('../../js/utils/readInput');
const path = require('path');
const fs = require('fs');

class Node {
    constructor(line) {
        const [node, connections] = line.split('-');
        this.value = parseInt(node);
        this.connections = connections ? connections.split(',').map(c => parseInt(c.trim())) : [];
    }

    addConnection(value) {
        if (!this.connections.includes(value)) {
            this.connections.push(value);
        }
    }
}

class Graph {
    constructor() {
        this.nodes = new Array();
    }

    addNode(line) {
        const node = new Node(line);
        // push node to the key value
        // if node not long enough
        if (this.nodes.length <= node.value) {
            this.nodes.length = node.value + 1;
        }
        if (this.nodes[node.value]) {
            for (const conn of this.nodes[node.value].connections) {
                node.addConnection(conn);
            }
        }
        this.nodes[node.value] = node;

        // add this node to the connections of its connected nodes
        for (const conn of node.connections) {
            if (this.nodes.length <= conn) {
                this.nodes.length = conn + 1;
            }
            if (!this.nodes[conn]) {
                this.nodes[conn] = new Node(`${conn}-`);
            }
            this.nodes[conn].addConnection(node.value);
        }
    }
    findCorners() {
        const corners = [];
        for (const node of this.nodes) {
            if (node && node.connections.length === 2) {
                corners.push(node);
                if(corners.length === 4) {
                    break;
                }
            }
        }
        return corners;
    }
    findCenterNode() {
            let queue = this.findCorners();
            let visited = new Set(queue.map(node => node.value));
            let lastNode = null;
            while (queue.length > 0) {
                let nextQueue = [];
                for (const node of queue) {
                    lastNode = node;
                    for (const conn of node.connections) {
                        if (!visited.has(conn)) {
                            visited.add(conn);
                            nextQueue.push(this.nodes[conn]);
                        }
                    }
                }
                queue = nextQueue;
            }
            return lastNode;
        }
}

function distancesFrom(graph, start) {
    // BFS to compute shortest distances from start to all nodes.
    const distances = new Map([[start, 0]]);
    const queue = [start];
    for (let i = 0; i < queue.length; i++) {
        const node = graph.nodes[queue[i]];
        for (const neighbor of node.connections) {
            if (!distances.has(neighbor)) {
                distances.set(neighbor, distances.get(node.value) + 1);
                queue.push(neighbor);
            }
        }
    }
    return distances;
}

function findPositions(graph, anchors) {
    // IDs are sparse, so count actual nodes rather than using the array's length.
    // The following calculations assume a complete square grid with no missing connections.
    const nodes = graph.nodes.filter(Boolean);
    const width = Math.sqrt(nodes.length);

    // A corner has two neighbors. Pick one as (0, 0), then find a corner
    // width - 1 steps away to use as (width - 1, 0).
    const corners = nodes.filter(node => node.connections.length === 2);

    const first = distancesFrom(graph, corners[0].value);
    const adjacent = corners.find(node => first.get(node.value) === width - 1);


    // In a complete grid, shortest-path distance equals Manhattan distance.
    // If L = width - 1, a = x + y and b = (L - x) + y.
    // => x = (L + a - b) / 2 and y = (a + b - L) / 2.
    const second = distancesFrom(graph, adjacent.value);
    const base = new Map();

    for (const node of nodes) {
        const a = first.get(node.value);
        const b = second.get(node.value);
        const x = (width - 1 + a - b) / 2;
        const y = (a + b - width + 1) / 2;

        base.set(node.value, { x, y });
    }

    // Try all eight rotations and reflections.
    const orientations = [
        (x, y) => ({ x, y }),
        (x, y) => ({ x: -x, y }),
        (x, y) => ({ x, y: -y }),
        (x, y) => ({ x: -x, y: -y }),
        (x, y) => ({ x: y, y: x }),
        (x, y) => ({ x: -y, y: x }),
        (x, y) => ({ x: y, y: -x }),
        (x, y) => ({ x: -y, y: -x }),
    ];

    for (const orient of orientations) {
        const first = base.get(anchors[0].id);
        const origin = orient(first.x, first.y);
        const dx = anchors[0].x - origin.x;
        const dy = anchors[0].y - origin.y;

        const matches = anchors.every(anchor => {
            const { x, y } = base.get(anchor.id);
            const position = orient(x, y);
            return position.x + dx === anchor.x && position.y + dy === anchor.y;
        });

        if (matches) {
            // Found a matching orientation, return the transformed positions.
            return new Map(nodes.map(node => {
                const { x, y } = base.get(node.value);
                const position = orient(x, y);
                return [node.value, { x: position.x + dx, y: position.y + dy }];
            }));
        }
    }

    // no orientation matched.
    return undefined;
}

async function saveGridImage(positions) {
    const cellSize = 40;
    const coordinates = [...positions.values()];
    const minX = Math.min(...coordinates.map(position => position.x));
    const minY = Math.min(...coordinates.map(position => position.y));
    const maxX = Math.max(...coordinates.map(position => position.x));
    const maxY = Math.max(...coordinates.map(position => position.y));
    const width = (maxX - minX + 1) * cellSize;
    const height = (maxY - minY + 1) * cellSize;

    const cells = [...positions].map(([id, position]) => {
        const x = (position.x - minX) * cellSize;
        const y = (position.y - minY) * cellSize;
        const hue = 240 * (2026 - id) / 2025;
        return `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" fill="hsl(${hue},100%,50%)"/>` +
            `<text x="${x + cellSize / 2}" y="${y + 25}">${id}</text>`;
    });

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
        `<g font-family="Arial, sans-serif" font-size="14" font-weight="bold" text-anchor="middle" ` +
        `fill="white" stroke="black" stroke-width="2" paint-order="stroke">${cells.join('')}</g></svg>`;
    const output = path.join(__dirname, 'grid.jpg');
    fs.writeFileSync(output, svg);
    console.log('Grid image:', output);
}

// Main function
async function main() {
    console.log('AoC 2026 day 6! Reading from input...\n');
    
    const input = await readInput(2026, 6);
    
    if (input !== null) {
        // Input is comma separated integers
        const lines = parseLines(input);

        const graph = new Graph();
        for (const line of lines) {
            graph.addNode(line);
        }

        const partI = graph.findCenterNode();
        console.log('PartI:', partI.value);

        const anchors = [
            { id: 1, x: 47, y: 30 },
            { id: 2, x: 29, y: 59 },
            { id: 3, x: 56, y: 35 },
        ];
        const positions = findPositions(graph, anchors);
        const partII = positions.get(2026);
        console.log('PartII:', partII.x + ',' + partII.y);

        await saveGridImage(positions);

    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

// Run the program
main()