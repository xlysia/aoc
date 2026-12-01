const { readInput, parseLines } = require('../../js/utils/readInput');

// Main function
async function main() {
    console.log('AoC 2026 day 1! Reading from input...\n');
    
    const input = await readInput(2026, 1);
    
    if (input !== null) {
        // Input is comma separated integers
        const numbers = parseLines(input);
        
        // Count occurrences using Map
        const counts = new Map();
        for (const num of numbers) {
            counts.set(num, (counts.get(num) ?? 0) + 1);
        }
        
        // Sort numbers by frequency
        const sorted = Array.from(counts.entries())
            .sort((a, b) => b[1] - a[1]);
        const top3 = sorted.slice(0, 3);
        const bottom3 = sorted.slice(-3);


        const partI = top3.reduce((acc, [num]) => acc * num, 1);
        console.log('PartI:', partI);
        const partII = bottom3.reduce((acc, [num]) => acc * num, 1);
        console.log('PartII:', partII);
        
    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

// Run the program
main();