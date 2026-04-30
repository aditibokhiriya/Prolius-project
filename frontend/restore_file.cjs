const fs = require('fs');
const path = 'src/pages/VehicleSearchDetail.tsx';
let content = fs.readFileSync(path, 'utf8');

// Location 1 & 3: Large Status-tab blocks inserted into file handlers
// Matches '}} />' followed by the Status table rows and closing tags until the paragraph tag
// Uses [\s\S]*? to match across multiple lines greedily until the next known stable tag
const planningGarbageRegex = /\}\}\s*\/\>\s*<Trash2[\s\S]*?<\/table>\s*<\/div>\s*<p class/g;
// We want to keep the "}} />" and the "<p class" parts.
content = content.replace(planningGarbageRegex, '}} />\n                      <p class');

// Location 2, 4, 5: Mangled Trash2 tags with backslashes
const trash2MangleRegex = /<Trash2\s+size=\{16\}[\s\S]*?transition-colors\\\s+\/>/g;
content = content.replace(trash2MangleRegex, '<Trash2 size={16} className="text-slate-300 cursor-pointer hover:text-rose-500 transition-colors" />');

// Additional check for orphaned closure tags
// If my broad regex above didn't catch everything, this will help
const orphanedTagsRegex = /transition-colors\\\s+\/>\s*<\/div>\s*<\/td>\s*<\/tr>/g;
content = content.replace(orphanedTagsRegex, 'transition-colors" />\n                             </div>\n                          </td>\n                        </tr>');

fs.writeFileSync(path, content, 'utf8');
console.log('Restoration script completed.');
