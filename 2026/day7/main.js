const { readInput, parseLines } = require('../../js/utils/readInput');

function reducedRowEchelonForm(rows, variableCount) {
    const tolerance = 1e-12;
    const pivots = new Map();
    const scales = rows.map(row => [Math.abs(row[variableCount]), Math.abs(row[variableCount + 1])]);
    let pivotRow = 0;

    for (let column = 0; column < variableCount && pivotRow < rows.length; column++) {
        let best = pivotRow;
        for (let row = pivotRow + 1; row < rows.length; row++) {
            if (Math.abs(rows[row][column]) > Math.abs(rows[best][column])) best = row;
        }
        if (Math.abs(rows[best][column]) <= tolerance) continue;

        [rows[pivotRow], rows[best]] = [rows[best], rows[pivotRow]];
        [scales[pivotRow], scales[best]] = [scales[best], scales[pivotRow]];
        const pivot = rows[pivotRow][column];
        for (let j = column; j < variableCount + 2; j++) rows[pivotRow][j] /= pivot;
        for (let axis = 0; axis < 2; axis++) scales[pivotRow][axis] /= Math.abs(pivot);

        // Eliminate this variable from every other equation, not just the rows below.
        for (let row = 0; row < rows.length; row++) {
            if (row === pivotRow) continue;
            const factor = rows[row][column];
            if (factor === 0) continue;
            rows[row][column] = 0;
            for (let j = column + 1; j < variableCount + 2; j++) {
                rows[row][j] -= factor * rows[pivotRow][j];
            }
            for (let axis = 0; axis < 2; axis++) {
                scales[row][axis] += Math.abs(factor) * scales[pivotRow][axis];
            }
        }
        pivots.set(column, pivotRow++);

    }

    for (const [index, row] of rows.entries()) {
        if (row.some(value => !Number.isFinite(value))) throw new Error('Numerical overflow while solving equations');
        if (row.subarray(0, variableCount).every(value => Math.abs(value) <= tolerance)) {
            for (let axis = 0; axis < 2; axis++) {
                if (Math.abs(row[variableCount + axis]) > 1e-7 + 1e-9 * scales[index][axis]) {
                    throw new Error('Inconsistent coordinate instructions');
                }
            }
        }
    }
    return pivots;
}

function solvePositions(instructions, positions, targets) {
    const equations = [];

    for (const [name, position] of positions) {
        equations.push({ terms: [[name, 1]], value: [position.x, position.y] });
    }
    for (const instruction of instructions) {
        if (instruction.at) {
            equations.push({ terms: [[instruction.name, 1]], value: [instruction.at.x, instruction.at.y] });
        } else if (instruction.from) {
            equations.push({
                terms: [[instruction.name, 1], [instruction.from, -1]],
                value: [instruction.dx, instruction.dy],
            });
        } else {
            equations.push({
                terms: [[instruction.name, 2], [instruction.first, -1], [instruction.second, -1]],
                value: [0, 0],
            });
        }
    }

    const names = new Set(equations.flatMap(equation => equation.terms.map(([name]) => name)));
    const indexes = new Map([...names].sort().map((name, index) => [name, index]));
    for (const target of targets) {
        if (!indexes.has(target)) throw new Error(`Cannot resolve ${target}: location is not in the instructions`);
    }

    // The final two columns are the x and y constants of each equation.
    const rows = equations.map(() => new Float64Array(indexes.size + 2));
    equations.forEach(({ terms, value }, row) => {
        for (const [name, coefficient] of terms) {
            const column = indexes.get(name);
            rows[row][column] += coefficient;
        }
        rows[row][indexes.size] = value[0];
        rows[row][indexes.size + 1] = value[1];
    });

    const pivots = reducedRowEchelonForm(rows, indexes.size);
    const result = new Map();
    for (const target of targets) {
        const index = indexes.get(target);
        const pivotRow = pivots.get(index);
        if (pivotRow === undefined) throw new Error(`Cannot resolve ${target} from the given instructions`);
        const row = rows[pivotRow];
        // A pivot is not uniquely determined if it still depends on a free variable.
        for (let column = 0; column < indexes.size; column++) {
            if (!pivots.has(column) && Math.abs(row[column]) > 1e-12) {
                throw new Error(`Cannot resolve ${target} from the given instructions`);
            }
        }
        result.set(target, { x: row[indexes.size], y: row[indexes.size + 1] });
    }
    return result;
}

function findPosition(instructions, positions, target = 'SHOVEL') {
    const position = solvePositions(instructions, positions, [target]).get(target);
    positions.set(target, position);
    return position;
}

async function main() {
    console.log('AoC 2026 day 7! Reading from input...\n');
    const input = await readInput(2026, 7);
    if (input === null) {
        process.exitCode = 1;
        return;
    }

    const instructions = [];
    for (const rawLine of parseLines(input)) {
        const line = rawLine.trim();
        let match = /^([A-Z]+) is at ([+-]?\d+),([+-]?\d+)$/.exec(line);
        if (match) {
            instructions.push({ name: match[1], at: { x: Number(match[2]), y: Number(match[3]) } });
            continue;
        }
        match = /^([A-Z]+) is ([+-]?\d+),([+-]?\d+) from ([A-Z]+)$/.exec(line);
        if (match) {
            instructions.push({ name: match[1], dx: Number(match[2]), dy: Number(match[3]), from: match[4] });
            continue;
        }
        match = /^([A-Z]+) is between ([A-Z]+) and ([A-Z]+)$/.exec(line);
        if (match) {
            instructions.push({ name: match[1], first: match[2], second: match[3] });
            continue;
        }
        throw new Error(`Invalid instruction: ${line}`);
    }

    const results = solvePositions(instructions, new Map(), ['SHOVEL', 'X']);
    for (const [name, { x, y }] of results) {
        console.log(`${name}:`, `${x},${y}`);
    }
}

main()