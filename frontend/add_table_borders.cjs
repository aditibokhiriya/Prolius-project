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

      // Match div wrapping Table or standard-table without border
      const lines = content.split('\n');
      for (let i = 0; i < lines.length; i++) {
        // If line has 'overflow-hidden' and follows with '<Table' in next few lines
        if (lines[i].includes('overflow-hidden') && !lines[i].includes('border-slate-200') && !lines[i].includes('border-none')) {
          let hasTable = false;
          for (let j = 1; j <= 5; j++) {
            if (lines[i+j] && (lines[i+j].includes('<Table') || lines[i+j].includes('className="standard-table"'))) {
              hasTable = true;
              break;
            }
          }
          if (hasTable && !lines[i].includes('border-slate')) {
             lines[i] = lines[i].replace('overflow-hidden"', 'overflow-hidden border border-slate-200"');
             lines[i] = lines[i].replace("overflow-hidden'", "overflow-hidden border border-slate-200'");
             lines[i] = lines[i].replace('overflow-hidden `', 'overflow-hidden border border-slate-200 `');
          }
        }
      }
      content = lines.join('\n');

      if (content !== original) {
        fs.writeFileSync(fullPath, content);
        console.log(`Updated ${fullPath}`);
      }
    }
  }
}

replaceInDir('c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages');
