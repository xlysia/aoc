const { readInput, parseGrid } = require('../../js/utils/readInput');

// Main function
async function main() {
    console.log('AoC 2026 day 3! Reading from input...\n');
    
    const grid = parseGrid((await readInput(2026, 3)).trim());
    if (grid != null) {
        var partI = 0
        // Count axis-aligned squares only
        function countSquaresAxisAligned(grid) {
            const n = grid.length;
            const m = grid[0].length;
            let count = 0;
            for (let i = 0; i < n; i++) {
                for( let j = 0; j < m; j++ ) {
                    if( grid[i][j] != '#')continue;

                    for( let k = 1; k < Math.min(n - i, m - j); k++) {
                        if (grid[i+k][j] === '#' &&
                            grid[i+k][j+k] === '#' &&
                            grid[i][j+k] === '#'
                            ) {
                            count++;
                        }
                    }
                }
            }
            return count;
        }

        // Count all squares (any rotation/angle)
        function countSquaresRotated(grid) {
            const n = grid.length;
            const m = grid[0].length;
            let count = 0;
            
            for (let i = 0; i < n; i++) {
                for (let j = 0; j < m; j++) {
                    if (grid[i][j] !== '#') continue;
                    
                    // Start at the topmost corner (top-left for axis-aligned squares).
                    for (let k = 0; k <= j && i + k < n; k++) {
                        for (let l = 1; j + l < m && i + k + l < n; l++) {
                             // l is the horizontal offset for the second corner
                            if (grid[i + k][j + l] === '#' &&
                                grid[i + l][j - k] === '#' &&
                                grid[i + k + l][j + l - k] === '#') {
                                count++;
                            }
                        }
                    }
                }
            }
            return count;
        }

        partI = countSquaresAxisAligned(grid);
        const partII = countSquaresRotated(grid);

        console.log('PartI:', partI);
        console.log('PartII:', partII);
        
    } else {
        console.log('Failed to read input data');
    }
    return 0;
}

// Run the program
main();