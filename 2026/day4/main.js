const { readInput, parseLines } = require('../../js/utils/readInput');

const findPattern = (barcode) => {

    // Try all possible pattern lengths from 1 to the length of the barcode
    for (let i = 1; i <= barcode.length; i++) {
        const pattern = Array(i).fill('?');
        let matches = true;
        // Check if the current pattern length matches the barcode
        for (let j = 0; j < barcode.length; j++) {
            const char = barcode[j];
            const index = j % i;
            if (char !== '?') {
                // Only checks if char is not a '?'
                if (pattern[index] !== '?' && pattern[index] !== char) {
                    matches = false;
                    break;
                }
                pattern[index] = char;
            }
        }

        if (matches) {
            // Replace any remaining '?' with 'r' to complete the pattern
            return pattern.map(char => char === '?' ? 'r' : char).join('');
        }
    }
    // Not possible to find a matching pattern shouldn't happen
    return '';
};

// Main function
async function main() {
    console.log('AoC 2026 day 4! Reading from input...\n');
    
    const input = await readInput(2026, 4);

    if (input !== null) {
        const barcodes = parseLines(input.trim());
        
        var partI = 0;
        for (const barcode of barcodes) {
            partI += findPattern(barcode).length;
        }

        console.log('PartI:', partI);

        const partII = findPattern(barcodes.join('')).length;
        console.log('PartII:', partII);
        
    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

// Run the program
main();