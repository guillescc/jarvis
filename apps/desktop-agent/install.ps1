$ErrorActionPreference = "Stop"

$PythonCommand = Get-Command py -ErrorAction SilentlyContinue
if (-not $PythonCommand) {
    throw "Python launcher 'py' not found. Install Python 3.11+ from python.org and enable the Python Launcher."
}

$PythonVersion = $null
foreach ($Candidate in @("3.13", "3.14", "3.11")) {
    & py "-$Candidate" --version *> $null
    if ($LASTEXITCODE -eq 0) {
        $PythonVersion = $Candidate
        break
    }
}
if (-not $PythonVersion) {
    throw "Python 3.13, 3.14, or 3.11 was not found. Install Python 3.13 x64 and run this script again."
}
$Version = & py "-$PythonVersion" --version
Write-Host "Using $Version"

$VenvPath = Join-Path $PSScriptRoot ".venv"
$VenvPython = Join-Path $VenvPath "Scripts\python.exe"
if (-not (Test-Path $VenvPython)) {
    & py "-$PythonVersion" -m venv $VenvPath
    if ($LASTEXITCODE -ne 0) { throw "Could not create Python virtual environment." }
}

& $VenvPython -m pip install --upgrade pip
if ($LASTEXITCODE -ne 0) { throw "Could not update pip." }

& $VenvPython -m pip install -r (Join-Path $PSScriptRoot "requirements.txt")
if ($LASTEXITCODE -ne 0) { throw "Could not install desktop-agent dependencies." }

$AppDataDir = Join-Path $env:APPDATA "JarvisAI"
New-Item -ItemType Directory -Force -Path $AppDataDir | Out-Null
$ConfigPath = Join-Path $AppDataDir "config.json"
if (-not (Test-Path $ConfigPath)) {
    Copy-Item (Join-Path $PSScriptRoot "config.example.json") $ConfigPath
    Write-Host "Created $ConfigPath"
} else {
    Write-Host "Keeping existing local config: $ConfigPath"
}

Write-Host ""
Write-Host "Install complete."
Write-Host "1. Start the Jarvis web app and sign in."
Write-Host "2. Open Devices and generate a one-time pairing code."
Write-Host "3. Run: .\.venv\Scripts\python.exe .\jarvis_agent.py pair"
Write-Host "4. Run: .\.venv\Scripts\python.exe .\jarvis_agent.py health"
Write-Host "5. Run: .\.venv\Scripts\python.exe .\jarvis_agent.py run"
Write-Host "Keep config.json private. Do not commit or share it."
