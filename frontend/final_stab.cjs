const fs = require('fs');
const path = 'src/pages/VehicleSearchDetail.tsx';
let content = fs.readFileSync(path, 'utf8').split('\n');

let newLines = [];
let i = 0;
while (i < content.length) {
    let line = content[i];
    
    // Pattern: garbage Status-tab code inserted where it doesn't belong (Planning, Documents tabs)
    // We only keep the Status table closures if we are actually in the Status tab (later in the file).
    // The Status tab starts after line 1500.
    if (i < 1500 && line.includes('Trash2') && line.includes('rose-500') && i + 1 < content.length && content[i+1].trim() === '</div>') {
        console.log('Found garbage block at line', i + 1);
        if (i + 7 < content.length && content[i+7].trim() === '</div>') {
            console.log('Skipping large garbage block...');
            i += 8;
            continue;
        } else {
            console.log('Skipping small garbage block...');
            i += 1;
            continue;
        }
    }
    
    // Fix the backslash syntax error if it still exists anywhere
    line = line.replace(/transition-colors\\\s+\/>/, 'transition-colors" />');
    
    newLines.push(line);
    i++;
}

fs.writeFileSync(path, newLines.join('\n'), 'utf8');
console.log('Final stabilization script completed.');
