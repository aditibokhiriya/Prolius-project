const fs = require('fs');
const file = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleProfileEdit.tsx';
let content = fs.readFileSync(file, 'utf8');

// Remove X buttons
content = content.replace(/\{form\.[a-zA-Z0-9_]+\s*&&\s*<button[^>]*>\s*<X\s+size=\{12\}\s*\/>\s*<\/button>\s*\}/g, '');

// Clean flex classNames
content = content.replace(/className=\{sel\s*\+\s*" flex-1"\}/g, 'className={sel}');
content = content.replace(/className=\{inp\s*\+\s*" flex-1"\}/g, 'className={inp}');

fs.writeFileSync(file, content);
console.log('Fixed formatting manually safely');
