#!/bin/bash
# Script to push to GitHub with token authentication

echo "📤 Pushing IndiaIT Filing MVP to GitHub..."
echo ""
echo "If you haven't set up authentication yet:"
echo "1. Get a Personal Access Token from: https://github.com/settings/tokens"
echo "2. Run: git remote set-url origin https://<TOKEN>@github.com/ramesh10779/claudeproject.git"
echo "3. Then run: git push -u origin main"
echo ""
read -p "Press Enter to attempt push (will prompt for credentials if needed)..."

git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo "🔗 Repository: https://github.com/ramesh10779/claudeproject"
else
    echo ""
    echo "❌ Push failed. Please set up authentication:"
    echo "   git remote set-url origin https://<TOKEN>@github.com/ramesh10779/claudeproject.git"
    echo "   git push -u origin main"
fi
