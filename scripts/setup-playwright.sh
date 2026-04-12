#!/bin/bash
set -e

echo "🎭 Setting up Playwright for XiFan TalkCode E2E Tests"
echo "=================================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
  echo "❌ Error: package.json not found. Please run this script from the project root."
  exit 1
fi

# Install Playwright dependencies
echo ""
echo "📦 Installing Playwright and dependencies..."
npm install --save-dev @playwright/test@latest

# Install TypeScript types
echo ""
echo "📝 Installing TypeScript types..."
npm install --save-dev @types/node

# Install Playwright browsers (optional, not needed for Electron but useful for debugging)
echo ""
echo "🌐 Installing Playwright browsers (optional)..."
npx playwright install chromium

# Verify installation
echo ""
echo "✅ Verifying Playwright installation..."
npx playwright --version

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Run tests: npm run test:e2e"
echo "  2. Open UI mode: npm run test:e2e:ui"
echo "  3. View report: npm run test:e2e:report"
echo ""
echo "For more information, see tests/e2e/README.md"
