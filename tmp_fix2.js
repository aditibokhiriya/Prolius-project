const fs = require('fs');
const file = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc (1)/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend/src/pages/VehicleProfileEdit.tsx';
let content = fs.readFileSync(file, 'utf8');

// 1. Remove empty wrappers that only have one select or input (and nothing else inside them)
content = content.replace(/<div className="flex items-center gap-1">\s*(<select[^>]*>[\s\S]*?<\/select>)\s*<\/div>/g, '$1');
content = content.replace(/<div className="flex items-center gap-1">\s*(<input[^>]*\/>)\s*<\/div>/g, '$1');

// 2. Wrap all <select> with custom overlay
content = content.replace(/(<select[^>]*>[\s\S]*?<\/select>)/g, `<div className="relative flex-1 flex items-stretch">\n              $1\n              <div className="absolute right-0 top-0 bottom-0 w-10 bg-[#9ca3af] text-white flex items-center justify-center rounded-r pointer-events-none z-20">\n                <ChevronDown size={14} strokeWidth={2} />\n              </div>\n            </div>`);

// 3. Add pr-10 to the sel class
content = content.replace(/const sel =[^;]+;/, 'const sel = inp + " appearance-none cursor-pointer pr-10";');

// 4. Add ChevronDown import if missing
if (!content.includes('ChevronDown')) {
  content = content.replace(/import \{([^}]+)\} from 'lucide-react';/, "import { $1, ChevronDown } from 'lucide-react';");
}

fs.writeFileSync(file, content);
console.log('Fixed dropdowns successfully');
