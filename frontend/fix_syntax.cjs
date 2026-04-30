const fs = require('fs');
const path = 'src/pages/VehicleSearchDetail.tsx';
let content = fs.readFileSync(path, 'utf8').split('\n');
// Line 1554 in previous view_file was index 1553
// But I need to be sure about the current indices after previous failed operations.
// I'll search for the mangled line content.
const mangledIndex = content.findIndex(line => line.includes('Trash2') && line.includes('\\'));
if (mangledIndex !== -1) {
    content[mangledIndex] = '                                <Trash2 size={16} className="text-slate-300 cursor-pointer hover:text-rose-500 transition-colors" />';
    content[mangledIndex + 1] = '                             </div>';
    content[mangledIndex + 2] = '                          </td>';
    content[mangledIndex + 3] = '                        </tr>';
    content[mangledIndex + 4] = '                      ))}';
    content[mangledIndex + 5] = '                    </tbody>';
    content[mangledIndex + 6] = '                  </table>';
    content[mangledIndex + 7] = '                </div>';
    fs.writeFileSync(path, content.join('\n'));
    console.log('Fixed syntax error at index', mangledIndex);
} else {
    console.log('Mangled line not found.');
}
