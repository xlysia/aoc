const { readInput, parseLines } = require('../../js/utils/readInput');

// Main function
async function main() {
    console.log('AoC 2026 day 2! Reading from input...\n');
    
    const program = (await readInput(2026, 2)).trim();
    if (program !== null && program !== "") {
        const pattern = "roygbv"
        const map = new Map();
        for (let i = 0; i < pattern.length; i++) {
            map.set(pattern[i], i);
        }

        // Calculate distance for a given sequence
        function calculateDistance(arrangement) {
            let pos = 0;
            let dist = 0;
            for (const char of arrangement) {
                const target = map.get(char);
                let d = (target - pos + pattern.length) % pattern.length;
                if (d === 0) d = pattern.length;
                dist += d;
                pos = target;
            }
            return dist;
        }

        // Part I: Use original program sequence
        const counts = new Map();
        for (const char of program) {
            counts.set(char, (counts.get(char) || 0) + 1);
        }
        const partI = calculateDistance([...program]);

        const chars = [...counts.keys()];

        // Part II: Build optimal pattern: R + remaining chars in reverse order
        function buildOptimalPattern(chars, map, pattern) {
            // Get pattern reversed and filter to only chars in counts
            const reversed = pattern.split('').reverse();
            const result = ['r'];
            
            for (const char of reversed) {
                if (char !== 'r' && chars.includes(char)) {
                    result.push(char);
                }
            }
            
            return result.join('');
        }
        
        const optimalPattern = buildOptimalPattern(chars, map, pattern);
        
        // Calculate Part II using optimal pattern
        let partII = 0;
        let currentPos = 0;
        for (const char of optimalPattern) {
            const target = map.get(char);
            const count = counts.get(char) || 0;
            
            let distToFirst = (target - currentPos + pattern.length) % pattern.length;
            if (distToFirst === 0) distToFirst = pattern.length;
            
            partII += distToFirst + (count - 1) * pattern.length;
            currentPos = target;
        }

        console.log('PartI:', partI);
        console.log('PartII:', partII);
        
    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

// Run the program
main();