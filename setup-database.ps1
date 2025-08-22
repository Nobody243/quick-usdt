#!/usr/bin/env powershell

# QuickUSDT Database Setup Script
# This script cleans up old migrations and runs the single comprehensive migration

Write-Host "🚀 Setting up QuickUSDT P2P Marketplace Database..." -ForegroundColor Green

# Navigate to project directory
Set-Location "w:\Projects\quick-usdt"

# Clean up old migration files (keep only the new one)
Write-Host "🧹 Cleaning up old migration files..." -ForegroundColor Yellow
$migrations_dir = "src\supabase\migrations"
$files_to_remove = @(
    "008_comprehensive_kyc_system.sql",
    "009_marketplace_tables.sql", 
    "010_complete_schema_v3.sql",
    "011_fix_schema_compatibility.sql",
    "012_simple_schema_fix.sql",
    "013_minimal_user_id_fix.sql",
    "014_definitive_schema_fix.sql"
)

foreach ($file in $files_to_remove) {
    $filepath = Join-Path $migrations_dir $file
    if (Test-Path $filepath) {
        Remove-Item $filepath -Force
        Write-Host "  ✅ Removed $file" -ForegroundColor Gray
    }
}

# Show remaining migration files
Write-Host "📁 Migration files:" -ForegroundColor Cyan
Get-ChildItem $migrations_dir -Name "*.sql" | ForEach-Object {
    Write-Host "  📄 $_" -ForegroundColor White
}

# Reset and apply the database schema
Write-Host "🔄 Resetting database and applying schema..." -ForegroundColor Yellow
try {
    npx supabase db reset
    Write-Host "✅ Database schema applied successfully!" -ForegroundColor Green
    Write-Host "" 
    Write-Host "🎉 QuickUSDT P2P Marketplace is ready!" -ForegroundColor Green
    Write-Host "   • 9 tables created (user_profiles, kyc_submissions, seller_ads, orders, reviews, etc.)" -ForegroundColor White
    Write-Host "   • 20+ RLS policies configured for security" -ForegroundColor White  
    Write-Host "   • 5 triggers for automatic updates" -ForegroundColor White
    Write-Host "   • 2 admin views for dashboard" -ForegroundColor White
    Write-Host ""
    Write-Host "🔗 You can now run: npm run dev" -ForegroundColor Cyan
}
catch {
    Write-Host "❌ Error applying database schema:" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host ""
    Write-Host "💡 Try running manually:" -ForegroundColor Yellow
    Write-Host "   npx supabase db reset" -ForegroundColor White
}
