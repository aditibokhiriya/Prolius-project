const fs = require('fs');
const path = require('path');

// These are the specific table container lines with overflow-hidden that need to be fixed
const fixes = [
  // UserManagement.tsx line 606
  {
    file: 'src/pages/UserManagement.tsx',
    from: 'bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200',
    to:   'bg-white rounded-xl shadow-sm overflow-x-auto border border-slate-200'
  },
  // ReportsPage.tsx line 296
  {
    file: 'src/pages/ReportsPage.tsx',
    from: 'bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200',
    to:   'bg-white rounded-xl shadow-sm overflow-x-auto border border-slate-200'
  },
  // Workshops.tsx line 204
  {
    file: 'src/pages/Workshops.tsx',
    from: 'bg-white rounded-xl shadow-sm overflow-hidden border border-slate-200',
    to:   'bg-white rounded-xl shadow-sm overflow-x-auto border border-slate-200'
  },
  // VehicleDefects.tsx line 327
  {
    file: 'src/pages/VehicleDefects.tsx',
    from: 'bg-white rounded-2xl shadow-sm overflow-hidden"',
    to:   'bg-white rounded-2xl shadow-sm overflow-x-auto"'
  },
  // VehicleDefects.tsx line 388
  {
    file: 'src/pages/VehicleDefects.tsx',
    from: 'bg-white rounded-2xl shadow-sm border border-indigo-100 overflow-hidden"',
    to:   'bg-white rounded-2xl shadow-sm overflow-x-auto"'
  },
  // AssetSearch.tsx table container
  {
    file: 'src/pages/AssetSearch.tsx',
    from: 'bg-white py-1 px-4 rounded-xl shadow-sm flex flex-col gap-1"',
    to:   'bg-white rounded-xl shadow-sm overflow-x-auto"'
  },
  // AssetChecks.tsx table container
  {
    file: 'src/pages/AssetChecks.tsx',
    from: 'bg-white py-1 px-4 rounded-xl shadow-sm flex flex-col gap-1"',
    to:   'bg-white rounded-xl shadow-sm overflow-x-auto"'
  },
  // Dashboard recent activity section
  {
    file: 'src/pages/Dashboard.tsx',
    from: 'bg-white rounded-xl shadow-sm shadow-slate-100/50 overflow-hidden"',
    to:   'bg-white rounded-xl shadow-sm shadow-slate-100/50 overflow-x-auto"'
  },
];

const base = 'c:/Users/ASUS/Downloads/wowdash-react-tailwind-admin-template-react-19-2026-03-15-15-19-42-utc/frontend';

for (const fix of fixes) {
  const fullPath = path.join(base, fix.file);
  if (!fs.existsSync(fullPath)) { console.log('NOT FOUND:', fullPath); continue; }
  let content = fs.readFileSync(fullPath, 'utf8');
  if (content.includes(fix.from)) {
    content = content.replace(fix.from, fix.to);
    fs.writeFileSync(fullPath, content);
    console.log('Fixed:', fix.file, '|', fix.from.slice(0, 40));
  } else {
    console.log('NOT MATCHED:', fix.file, '|', fix.from.slice(0, 40));
  }
}
