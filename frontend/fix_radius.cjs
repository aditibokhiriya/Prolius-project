const fs = require('fs');
const path = require('path');

function replaceInDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      replaceInDir(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.jsx')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      const original = content;
      content = content.replace(/rounded-\[32px\]/g, 'rounded-xl');
      content = content.replace(/rounded-\[2\.5rem\]/g, 'rounded-xl');
      content = content.replace(/rounded-3xl/g, 'rounded-xl');
      if (content !== original) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

replaceInDir('c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src');
