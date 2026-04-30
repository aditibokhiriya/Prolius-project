export const dv = (v: any) => { 
  if (v === null || v === undefined) return ''; 
  const s = String(v).trim(); 
  return (!s || s === 'undefined' || s === 'null' || s === '-' || s === 'N/A') ? '' : s; 
};

export const df = (v: any) => { 
  if (!v) return ''; 
  try { 
    const x = new Date(v); 
    return isNaN(x.getTime()) ? '' : x.toLocaleDateString('en-GB'); 
  } catch { return ''; } 
};

export const ds = (v: any) => { 
  if (!v) return ''; 
  try { 
    const x = new Date(v); 
    if (isNaN(x.getTime())) return ''; 
    return x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); 
  } catch { return ''; } 
};

export const dts = (v: any) => { 
  if (!v) return ''; 
  try { 
    const x = new Date(v); 
    if (isNaN(x.getTime())) return ''; 
    const time = x.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); 
    const date = x.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); 
    return `${time} ${date}`; 
  } catch { return ''; } 
};
