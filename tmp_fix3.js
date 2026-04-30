const fs = require('fs');
const file = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleProfileEdit.tsx';
let content = fs.readFileSync(file, 'utf8');

// Use correct regex allowing `>` inside the button props (like onClick arrow functions)
content = content.replace(/\{form\.[a-zA-Z0-9_]+\s*&&\s*<button[\s\S]*?<X\s+size=\{12\}\s*\/>\s*<\/button>\s*\}/g, '');

fs.writeFileSync(file, content);
console.log('Cleaned up X buttons successfully');
