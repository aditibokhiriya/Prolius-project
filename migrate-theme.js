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
  { from: /indigo-600/g, to: 'primary' }, // 600 is usually the base primary in this template
  { from: /indigo-50/g, to: 'primary-50' },
  { from: /indigo-100/g, to: 'primary-100' },
  { from: /indigo-200/g, to: 'primary-200' },
  { from: /indigo-300/g, to: 'primary-300' },
  { from: /indigo-400/g, to: 'primary-400' },
  { from: /indigo-500/g, to: 'primary-500' },
  { from: /indigo-700/g, to: 'primary-700' },
  { from: /indigo-800/g, to: 'primary-800' },
  { from: /indigo-900/g, to: 'primary-900' },
  // Also handle some literal colors if they match
  { from: /#4F46E5/gi, to: 'var(--color-primary)' }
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
