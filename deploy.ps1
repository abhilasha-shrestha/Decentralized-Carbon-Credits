# 🚀 Quick Start Script
# Run this script to deploy contracts and copy ABIs to frontend

Write-Host "🚀 Starting deployment process..." -ForegroundColor Cyan
Write-Host ""

# Check if we're in the right directory
if (-Not (Test-Path "smart-contract")) {
    Write-Host "❌ Error: smart-contract directory not found!" -ForegroundColor Red
    Write-Host "Please run this script from the project root directory." -ForegroundColor Yellow
    exit 1
}

# Step 1: Compile contracts
Write-Host "📝 Step 1: Compiling smart contracts..." -ForegroundColor Yellow
Set-Location smart-contract

try {
    truffle compile --all
    Write-Host "✅ Contracts compiled successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error compiling contracts!" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Set-Location ..
    exit 1
}

Write-Host ""

# Step 2: Deploy contracts
Write-Host "🚀 Step 2: Deploying contracts to local network..." -ForegroundColor Yellow
Write-Host "⚠️  Make sure Ganache is running on port 8545!" -ForegroundColor Magenta

try {
    truffle migrate --reset --network local
    Write-Host "✅ Contracts deployed successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error deploying contracts!" -ForegroundColor Red
    Write-Host "Is Ganache running on port 8545?" -ForegroundColor Yellow
    Write-Host $_.Exception.Message -ForegroundColor Red
    Set-Location ..
    exit 1
}

Set-Location ..
Write-Host ""

# Step 3: Copy ABIs to frontend
Write-Host "📋 Step 3: Copying contract ABIs to frontend..." -ForegroundColor Yellow

if (-Not (Test-Path "frontend\src\contracts")) {
    Write-Host "Creating contracts directory..." -ForegroundColor Cyan
    New-Item -ItemType Directory -Path "frontend\src\contracts" -Force | Out-Null
}

try {
    Copy-Item -Path "smart-contract\build\contracts\*.json" -Destination "frontend\src\contracts\" -Force
    Write-Host "✅ ABIs copied successfully!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error copying ABIs!" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🎉 Deployment complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. Start the frontend: cd frontend && npm run dev" -ForegroundColor White
Write-Host "2. Open http://localhost:5173 in your browser" -ForegroundColor White
Write-Host "3. Connect MetaMask to Localhost 8545 (Chain ID: 1337)" -ForegroundColor White
Write-Host "4. Import a Ganache account into MetaMask" -ForegroundColor White
Write-Host "5. Go to Admin page to register yourself as auditor" -ForegroundColor White
Write-Host "6. Test the full flow: Register → Claim → Audit" -ForegroundColor White
Write-Host ""
Write-Host "📚 For detailed instructions, see SETUP_GUIDE.md" -ForegroundColor Cyan
Write-Host "🐛 For debugging help, see CLAIM_AUDIT_DEBUG_GUIDE.md" -ForegroundColor Cyan
Write-Host ""
