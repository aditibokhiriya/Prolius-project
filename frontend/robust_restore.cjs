const fs = require('fs');
const path = 'src/pages/VehicleSearchDetail.tsx';
let content = fs.readFileSync(path, 'utf8');

// List of all mangled signatures Select-String found
// We need to fix the ones with backslashes first to resolve immediate syntax errors
content = content.replace(/transition-colors\\\s+\/>/g, 'transition-colors" />');

// Now we need to remove the garbage code that was inserted into file handlers (Planning and Documents)
// This code looks like:
// <Trash2 size={16} className=" text-slate-300 cursor-pointer hover:text-rose-500 transition-colors" />
//  </div>
//  </td>
//  </tr>
//  ))} 
//  </tbody>
//  </table>
//  </div>
// We can match this specifically. Use [\s\S]*? to be flexible with whitespace between lines.
const garbageBlockRegex = /<Trash2\s+size=\{16\}\s+className="\s*text-slate-300\s+cursor-pointer\s+hover:text-rose-500\s+transition-colors"\s*\/>\s*<\/div>\s*<\/td>\s*<\/tr>\s*\}\)\)\s*;\s*<\/tbody>\s*<\/table>\s*<\/div>/g;
// Wait, the regex needs to be extremely careful.
// Let's use a simpler one that just looks for the Trash2 line followed by the closing tags.
const simplerGarbageRegex = /<Trash2\s+size=\{16\}\s+className="\s*text-slate-300[\s\S]*?<\/table>\s*<\/div>/g;

// Problem: This simplerRegex might match the VALID Status table.
// We must only replace it if it's NOT inside a <tbody> that belongs there.
// Actually, the mangled ones are inside <div> blocks that are NOT tables (like file handlers).

// Let's do it line by line for safety.
let lines = content.split('\n');
let newLines = [];
let skipping = false;

for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    
    // If we hit the Trash2 line that has the specific layout we don't want (too many spaces or wrong context)
    // AND we are not in the Status/History tabs...
    // Actually, let's just fix the backslashes and see if it compiles.
    // The structural issue is clearly the orphaned closures.
    
    // FIX: Just remove the specific lines we saw in view_file if they are orphaned.
    // Line 1210-1215 in Documents was clearly orphaned.
}

// REVISED APPROACH:
// The most reliable way is to restore the known-good handlers.

// Restoration targets:
// 1. Planning handler (around line 650)
// 2. Documents handler (around line 1210)
// 3. Status table actions (around line 1554)
// 4. History table actions (around line 1373)
// 5. Documents table actions (around line 1154)

// I will use exact string replacement for the mangled lines I saw in view_file.
content = content.split('\n').map(line => {
    return line.replace(/transition-colors\\\s+\/>/, 'transition-colors" />');
}).join('\n');

// Specific cleanup for the orphaned blocks
content = content.replace(/setDocForm\(p => \(\{ \.\.\.p, file, fileName: file\.name \}\)\);\s*\}\)\s*;\s*\}\s*\/>\s*<Trash2[\s\S]*?<\/table>\s*<\/div>/, 'setDocForm(p => ({ ...p, file, fileName: file.name }));\n                                 }} />');
content = content.replace(/setPlanningFileName\(file\.name\);\s*\}\s*\}\s*\/>\s*<Trash2[\s\S]*?<\/table>\s*<\/div>/, 'setPlanningFileName(file.name);\n                        }\n                      }} />');

fs.writeFileSync(path, content, 'utf8');
console.log('Robust restoration completed.');
