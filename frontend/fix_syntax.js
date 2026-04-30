const fs = require('fs');
const path = 'src/pages/VehicleSearchDetail.tsx';
let content = fs.readFileSync(path, 'utf8').split('\n');
// Adjusting index for line 1554 (which is 1553 index-wise)
content[1553] = '                                <Trash2 size={16} className="text-slate-300 cursor-pointer hover:text-rose-500 transition-colors" />';
content[1554] = '                             </div>';
content[1555] = '                          </td>';
content[1556] = '                        </tr>';
content[1557] = '                      ))}';
content[1558] = '                    </tbody>';
content[1559] = '                  </table>';
content[1560] = '                </div>';
fs.writeFileSync(path, content.join('\n'));
