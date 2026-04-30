const fs = require('fs');
const path = require('path');

const srcDir = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src';

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(file));
    } else {
      if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = walk(srcDir);

const replacements = [
  { from: /\bprimary-50\b/g, to: 'indigo-50' },
  { from: /\bprimary-100\b/g, to: 'indigo-100' },
  { from: /\bprimary-200\b/g, to: 'indigo-200' },
  { from: /\bprimary-300\b/g, to: 'indigo-300' },
  { from: /\bprimary-400\b/g, to: 'indigo-400' },
  { from: /\bprimary-500\b/g, to: 'indigo-500' },
  { from: /\bprimary-700\b/g, to: 'indigo-700' },
  { from: /\bprimary-800\b/g, to: 'indigo-800' },
  { from: /\bprimary-900\b/g, to: 'indigo-900' },
  { from: /var\(--color-primary\)/g, to: '#4F46E5' },
  { from: /\bbg-primary\b/g, to: 'bg-indigo-600' },
  { from: /\btext-primary\b/g, to: 'text-indigo-600' },
  { from: /\bborder-primary\b/g, to: 'border-indigo-600' },
  { from: /\bring-primary\b/g, to: 'ring-indigo-600' },
  { from: /\bfill-primary\b/g, to: 'fill-indigo-600' },
  { from: /\bfrom-primary\b/g, to: 'from-indigo-600' },
  { from: /\bto-primary\b/g, to: 'to-indigo-600' },
  { from: /\bhover:bg-primary\b/g, to: 'hover:bg-indigo-600' },
  { from: /\bhover:text-primary\b/g, to: 'hover:text-indigo-600' },
  { from: /\bhover:border-primary\b/g, to: 'hover:border-indigo-600' },
  { from: /\bfocus:ring-primary\b/g, to: 'focus:ring-indigo-600' }
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  let changed = false;
  
  replacements.forEach(rep => {
    if (rep.from.test(content)) {
      content = content.replace(rep.from, rep.to);
      changed = true;
    }
  });
  
  if (changed) {
    fs.writeFileSync(file, content, 'utf8');
    console.log(`Updated: ${file}`);
  }
});
