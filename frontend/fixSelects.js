const fs = require('fs');
let code = fs.readFileSync('src/pages/VehicleProfileEdit.tsx', 'utf8');

// Replace standard maps
code = code.replace(
  /<div className="relative flex-1 flex items-stretch">[\s\n]*<select value=\{form\.([a-zA-Z0-9_]+) \|\| ''\} onChange=\{e => set\('[a-zA-Z0-9_]+', e\.target\.value\)\} className=\{sel\}>[\s\n]*(?:<option[^>]*>.*?<\/option>[\s\n]*)*\{([A-Z_]+)\.map\(.*?\)\}[\s\n]*<\/select>[\s\n]*<div className="absolute.*?ChevronDown.*?<\/div>[\s\n]*<\/div>/gs,
  `<CustomSelect value={form.$1 || ''} onChange={val => set('$1', val)} options={$2} />`
);

// Replace array literals map
code = code.replace(
  /<div className="relative flex-1 flex items-stretch">[\s\n]*<select value=\{form\.([a-zA-Z0-9_]+) \|\| ''\} onChange=\{e => set\('[a-zA-Z0-9_]+', e\.target\.value\)\} className=\{sel\}>[\s\n]*(?:<option[^>]*>.*?<\/option>[\s\n]*)*\{(\[.*?\])\.map\(.*?\)\}[\s\n]*<\/select>[\s\n]*<div className="absolute.*?ChevronDown.*?<\/div>[\s\n]*<\/div>/gs,
  `<CustomSelect value={form.$1 || ''} onChange={val => set('$1', val)} options={$2} />`
);

// Replace hardcoded options (mandatoryReturn)
code = code.replace(
  /<div className="relative flex-1 flex items-stretch">[\s\n]*<select value=\{form\.mandatoryReturn \|\| ''\}.*?<\/select>[\s\n]*<div className="absolute.*?<\/div>[\s\n]*<\/div>/gs,
  `<CustomSelect value={form.mandatoryReturn || ''} onChange={val => set('mandatoryReturn', val)} options={['', 'On', 'Off']} />`
);

fs.writeFileSync('src/pages/VehicleProfileEdit.tsx', code);
console.log("Done replacing selects");
