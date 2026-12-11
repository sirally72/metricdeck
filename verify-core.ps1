# verify-core.ps1 — MetricDeck core functionality verification (Gate 4)
# Runs the deterministic verification gates and reports exit codes.
# Usage: powershell -ExecutionPolicy Bypass -File verify-core.ps1

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$failed = $false

function Check($name, $cmd) {
    Write-Host "=== $name ==="
    & cmd /c $cmd
    $code = $LASTEXITCODE
    if ($code -ne 0) {
        Write-Host "FAILED: $name (exit code $code)"
        $failed = $true
    } else {
        Write-Host "PASSED: $name"
    }
}

Push-Location $root | Out-Null

Check "TypeScript (tsc -b)" "npx tsc -b"
Check "Vite production build" "npm run build"
Check "Vitest test suite" "npm test"
Check "oxlint" "npm run lint"

Pop-Location | Out-Null

if ($failed) {
    Write-Host "`nCORE VERIFICATION FAILED" -ForegroundColor Red
    exit 1
}
Write-Host "`nCORE VERIFICATION PASSED" -ForegroundColor Green
exit 0
