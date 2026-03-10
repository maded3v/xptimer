<#
Upgrade Node.js to a Vite-compatible version (>=20.19 or 22.x).
This uses winget; requires an elevated shell. Falls back to a download link.
Run from repo root:  powershell -ExecutionPolicy Bypass -File scripts/upgrade-node.ps1
#>

$required = [version]"20.19.0"

Write-Host "Current node version:" -NoNewline
node -v 2>$null

# Prefer winget install of the latest LTS/Current
try {
  Write-Host "Attempting winget upgrade to Node.js (LTS)..."
  winget install -e --id OpenJS.NodeJS.LTS --source winget --accept-source-agreements --accept-package-agreements
  Write-Host "Done. Restart your shell and rerun 'node -v'."
  exit 0
} catch {
  Write-Warning "winget failed or not available."
}

Write-Host "If winget is unavailable, download manually from https://nodejs.org/en/download and install the LTS/Current build (x64)."
