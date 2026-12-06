const { readInput, parseLines } = require('../../js/utils/readInput');

class Button {
    constructor(label) {
        if (typeof label !== 'string') {
            throw new TypeError('Button label must be a string');
        }

        this.parts = /^\[(?:(\d+)|\*(\d+)|\/(\d+)|(\d+)->(\d+)|(oct)|(bksp))\]$/.exec(label);
    }

    press(value, screenLimit) {
        const [, append, multiply, divide, from, to, oct, backspace] = this.parts;
        const digits = String(value);
        let result;
        if (append !== undefined) {
            result = BigInt(value === 0 ? append : digits + append);
        } else if (multiply !== undefined) {
            result = BigInt(value) * BigInt(multiply);
        } else if (divide !== undefined) {
            result = BigInt(value) / BigInt(divide);
        } else if (from !== undefined) {
            result = BigInt(digits.replaceAll(from, to));
        } else if (oct !== undefined) {
            result = BigInt(value.toString(8));
        } else if (backspace !== undefined) {
            result = BigInt(digits.length === 1 ? '0' : digits.slice(0, -1));
        }

        if (screenLimit !== undefined && result > BigInt(screenLimit)) {
            return value;
        }

        return Number(result);
    }
}

function parseButtons(input) {
    return input.trim().split(/\s+/).map(label => new Button(label));
}

function sumReachableValues(buttons, maxPresses) {
    const seen = new Map();
    var sum = 0;
    function dfs(value, depth) {
        const previousDepth = seen.get(value);
        if (previousDepth !== undefined && previousDepth <= depth) return;
        seen.set(value, depth);
        if (previousDepth === undefined) sum += value;
        if (depth === maxPresses) return;
        for (const button of buttons) {
            dfs(button.press(value), depth + 1);
        }
    }

    dfs(0, 0);
    return sum;
}

function sumReachableValuesFourDigits(buttons) {
    const values = new Set([0]);
    const queue = [0];
    let sum = 0;
    for (let i = 0; i < queue.length; i++) {
        for (const button of buttons) {
            const value = button.press(queue[i], 9999);
            if (!values.has(value)) {
                values.add(value);
                queue.push(value);
                sum += value;
            }
        }
    }
    return sum;
}

// Main function
async function main() {
    console.log('AoC 2026 day 5! Reading from input...\n');
    
    const input = await readInput(2026, 5);
    
    if (input !== null) {
        const buttons = parseButtons(input);

        const partI = sumReachableValues(buttons, 3);
        
        console.log('PartI:', partI);
        const partII = sumReachableValuesFourDigits(buttons);
        console.log('PartII:', partII);
        
    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

main();