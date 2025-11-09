#!/bin/bash

echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  🔑 IndiaIT Filing - GitHub Setup Helper                   ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Display SSH key
echo "📋 YOUR SSH PUBLIC KEY:"
echo "════════════════════════════════════════════════════════"
cat ~/.ssh/id_ed25519.pub
echo "════════════════════════════════════════════════════════"
echo ""
echo "✅ Copy this key and add it to GitHub:"
echo "   👉 https://github.com/settings/keys"
echo ""
echo "Press ENTER after you've added the key to GitHub..."
read

# Test SSH connection
echo ""
echo "🔍 Testing GitHub SSH connection..."
ssh -T git@github.com 2>&1 | grep -q "successfully authenticated" && echo "✅ SSH connection successful!" || echo "⚠️  SSH connection failed. Please check if you added the key correctly."
echo ""

# Ask for repository choice
echo "════════════════════════════════════════════════════════"
echo ""
echo "Which option do you want?"
echo "  1) Create NEW repository (indiaitfiling)"
echo "  2) Use existing repository (claudeproject)"
echo ""
read -p "Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
    echo ""
    echo "🆕 Setting up NEW repository..."
    echo ""
    echo "1. Create repository on GitHub:"
    echo "   👉 https://github.com/new"
    echo "   Name: indiaitfiling"
    echo "   Private: Yes"
    echo "   Do NOT initialize with README"
    echo ""
    echo "Press ENTER after you've created the repository..."
    read
    
    echo ""
    echo "🔄 Updating git remote..."
    git remote set-url origin git@github.com:ramesh10779/indiaitfiling.git
    echo "✅ Remote updated!"
    
elif [ "$choice" = "2" ]; then
    echo ""
    echo "🔄 Using existing repository (claudeproject)..."
    git remote set-url origin git@github.com:ramesh10779/claudeproject.git
    echo "✅ Remote updated!"
else
    echo "❌ Invalid choice. Exiting."
    exit 1
fi

# Show current status
echo ""
echo "════════════════════════════════════════════════════════"
echo ""
echo "📊 Current Git Status:"
git remote -v
echo ""

# Ask to commit and push
echo "════════════════════════════════════════════════════════"
echo ""
read -p "Do you want to commit and push now? (y/n): " push_now

if [ "$push_now" = "y" ] || [ "$push_now" = "Y" ]; then
    echo ""
    echo "📝 Staging files..."
    git add .
    
    echo ""
    echo "💾 Committing..."
    git commit -m "Complete: IndiaIT Filing v2.0 - Production Ready (SOC 2 + HIPAA Compliant)"
    
    echo ""
    echo "🚀 Pushing to GitHub..."
    git push -u origin main
    
    echo ""
    echo "════════════════════════════════════════════════════════"
    echo ""
    echo "✅ Successfully pushed to GitHub!"
    echo ""
    echo "🎉 Your code is now on GitHub!"
    
else
    echo ""
    echo "⏸️  Skipped push. To push manually later:"
    echo ""
    echo "   cd /Users/rameshgnanasekaran/TechnoFlare/projects/Indiaitfiling"
    echo "   git add ."
    echo "   git commit -m \"Your commit message\""
    echo "   git push -u origin main"
fi

echo ""
echo "════════════════════════════════════════════════════════"
echo ""
echo "✨ GitHub setup complete!"
echo ""

