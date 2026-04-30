const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'frontend/src/pages');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  if (content.includes('setActiveTab')) {
    let changed = false;

    // Add useSearchParams if missing
    if (!content.includes('useSearchParams') && content.includes('react-router-dom')) {
      content = content.replace(/import\s+\{([^}]+)\}\s+from\s+['"]react-router-dom['"];?/, (match, group1) => {
        const imports = group1.split(',').map(s => s.trim()).filter(s => s && s !== 'useSearchParams');
        imports.push('useSearchParams');
        return `import { ${imports.join(', ')} } from 'react-router-dom';`;
      });
      changed = true;
    }

    // Replace useState
    const regex = /const\s+\[\s*activeTab\s*,\s*setActiveTab\s*\]\s*=\s*(?:React\.)?useState(?:<[^>]+>)?\(\s*['"](.*?)['"]\s*\);?/;
    if (regex.test(content)) {
      content = content.replace(regex, (match, defaultVal) => {
        return `const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || '${defaultVal}';
  const setActiveTab = (tab: string) => setSearchParams({ tab });`;
      });
      changed = true;
    }

    if (changed) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Updated ' + file);
    }
  }
}
