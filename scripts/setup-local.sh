#!/bin/bash
set -e

echo "🔧 IndiaIT Filing - Local Setup & Verification"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command -v go &> /dev/null; then
    echo -e "${RED}❌ Go is not installed${NC}"
    echo "Install: brew install go"
    exit 1
fi
echo -e "${GREEN}✅ Go $(go version | awk '{print $3}')${NC}"

if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed${NC}"
    echo "Install: https://docs.docker.com/desktop/install/mac-install/"
    exit 1
fi
echo -e "${GREEN}✅ Docker installed${NC}"

if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js not installed (optional for frontend)${NC}"
else
    echo -e "${GREEN}✅ Node.js $(node --version)${NC}"
fi

echo ""
echo "📦 Installing Go dependencies..."
go mod download
go mod tidy

echo ""
echo "🐘 Starting PostgreSQL..."
docker-compose up -d postgres
sleep 3

echo ""
echo "🔑 Setting up environment..."
if [ ! -f .env ]; then
    cp env.example .env
    # Generate a random JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    sed -i.bak "s|JWT_SECRET=.*|JWT_SECRET=$JWT_SECRET|" .env
    rm .env.bak
    echo -e "${GREEN}✅ Created .env with random JWT_SECRET${NC}"
else
    echo -e "${YELLOW}⚠️  .env already exists, skipping${NC}"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Start backend: make run-server"
echo "2. Start frontend: cd apps/web && npm install && npm run dev"
echo "3. Open http://localhost:3000"

