const fs = require('fs');
const path = require('path');

const base = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src';

// Replace ALL overflow-hidden on divs that are table containers (bg-white + rounded)
// Pattern: any bg-white rounded-* shadow-* overflow-hidden div that wraps a table
function fixFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const original = content;

  // Replace all table container wrappers with overflow-hidden -> overflow-x-auto
  // These are bg-white + rounded + shadow + overflow-hidden divs wrapping tables
  content = content.replace(
    /(<div className="[^"]*?bg-white[^"]*?rounded-\w+[^"]*?)overflow-hidden([^"]*?")/g,
    (match, before, after) => {
      // Only replace if it's a table-wrapping container (not modals, maps, fixed elements)
      if (before.includes('animate-in') || before.includes('backdrop') || before.includes('fixed') || before.includes('inset') || before.includes('max-w-') || before.includes('h-[') || before.includes('max-h-')) {
        return match; // skip modals and special containers
      }
      return before + 'overflow-x-auto' + after;
    }
  );

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log('Fixed:', path.relative(base, filePath));
  }
}

function walkDir(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) walkDir(full);
    else if (full.endsWith('.tsx')) fixFile(full);
  }
}

walkDir(base);
console.log('Done.');
