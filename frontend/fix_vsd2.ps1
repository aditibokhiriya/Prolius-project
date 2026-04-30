$file = "frontend\src\pages\VehicleSearchDetail.tsx"
$lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)

# Find the ') : (' line that's immediately followed by 'const VehicleSearchDetail'
$fixIdx = -1
for ($i = 0; $i -lt ($lines.Length - 1); $i++) {
    if ($lines[$i].Trim() -eq ') : (' -and $lines[$i+1] -match 'const VehicleSearchDetail') {
        $fixIdx = $i
        break
    }
}

Write-Host ("Found broken EF at line index: " + $fixIdx)

if ($fixIdx -ge 0) {
    $insertLines = @(
        "      <input type={type} value={value || ''} onChange={e => onChange(name, e.target.value)} className=""px-3 py-2 border border-zinc-200 rounded-lg text-[12px] text-slate-700 outline-none focus:border-indigo-500"" />",
        "    )}",
        "  </div>",
        ");"
    )
    $newLines = $lines[0..$fixIdx] + $insertLines + $lines[($fixIdx+1)..($lines.Length-1)]
    [System.IO.File]::WriteAllLines($file, $newLines, [System.Text.Encoding]::UTF8)
    Write-Host ("Done! File now has " + $newLines.Length + " lines.")
} else {
    Write-Host "ERROR: Could not find the broken EF location"
}
