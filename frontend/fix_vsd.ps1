$file = "frontend\src\pages\VehicleSearchDetail.tsx"
$lines = [System.IO.File]::ReadAllLines($file, [System.Text.Encoding]::UTF8)
Write-Host ("Total lines: " + $lines.Length)
Write-Host ("Line 53 (idx52): " + $lines[52])
Write-Host ("Line 54 (idx53): " + $lines[53])
Write-Host ("Line 111 (idx110): " + $lines[110])
Write-Host ("Line 117 (idx116): " + $lines[116])
Write-Host ("Line 118 (idx117): " + $lines[117])

# Step 1: Remove the duplicate block (lines 54-110, idx 53-109)
$before = $lines[0..52]
$after  = $lines[110..($lines.Length - 1)]

# Step 2: In $after, find the 'activeTab = searchParams' line and insert missing code after it
$insertIdx = -1
for ($i = 0; $i -lt $after.Length; $i++) {
    if ($after[$i] -match "activeTab = searchParams") {
        $insertIdx = $i
        break
    }
}
Write-Host ("activeTab found at after-index: " + $insertIdx)

if ($insertIdx -ge 0) {
    $insertLines = @(
        "  const [form, setForm] = useState<any>({});",
        "  const [showEditModal, setShowEditModal] = useState(false);",
        "  const [isSaving, setIsSaving] = useState(false);",
        "  const setActiveTab = (tab: string) => setSearchParams(prev => { prev.set('tab', tab); return prev; });",
        "  const load = async () => {"
    )
    $newAfter = $after[0..$insertIdx] + $insertLines + $after[($insertIdx + 1)..($after.Length - 1)]
} else {
    Write-Host "WARNING: activeTab line not found, skipping insert"
    $newAfter = $after
}

$result = $before + $newAfter
[System.IO.File]::WriteAllLines($file, $result, [System.Text.Encoding]::UTF8)
Write-Host ("Done! New file has " + $result.Length + " lines.")
