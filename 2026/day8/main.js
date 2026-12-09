const { readInput, parseLines } = require('../../js/utils/readInput');

function getChar(seed, p) {
    const s = seed.length;

    while (p > s) {
        const k = p - s;

        // Find the step that created this character
        let n = Math.floor((Math.sqrt(8 * k + 1) - 1) / 2);

        if (n * (n + 1) / 2 < k) {
            n++;
        }

        // Length before step n
        const previousLength = s + n * (n - 1) / 2;

        // Trace the character back to its source
        const offset = p - previousLength - 1;
        p = 2 * n - 1 - offset;
    }

    return seed[p - 1];
}

function solve(seed, start, length, offset) {
    start += offset;

    let password = "";

    for (let i = 0; i < length; i++) {
        password += getChar(seed, start + i);
    }

    return password;
}

async function main() {
    console.log('AoC 2026 day 8! Reading from input...\n');
    const input = await readInput(2026, 8);
    if (input === null) {
        process.exitCode = 1;
        return;
    }
    const [seed, start, length] = input.trim()
        .split("\n")
        .map(line => line.split(":")[1].trim());

    const passwordStart = Number(start);
    const passwordLength = Number(length);

    console.log("PartI ",solve(seed, passwordStart, passwordLength, 0));
    
    console.log("PartII ",solve(seed, passwordStart, passwordLength, 100000000000000));
}

main()