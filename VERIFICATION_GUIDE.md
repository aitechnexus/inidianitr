# Local Verification Guide - Security Fixes

## Prerequisites Installation

### 1. Install Go (Required)
```bash
brew install go
go version  # Should show 1.21 or higher
```

### 2. Install Docker (Required)
Download from: https://docs.docker.com/desktop/install/mac-install/

### 3. Install Node.js (Optional - for frontend)
```bash
brew install node
node --version  # Should show 18 or higher
```

---

## Quick Start (Automated)

```bash
cd /Users/rameshgnanasekaran/TechnoFlare/projects/Indiaitfiling

# Run setup script
chmod +x scripts/setup-local.sh
./scripts/setup-local.sh

# Start backend
make run-server

# In another terminal, start frontend (optional)
cd apps/web
npm install
npm run dev
```

---

## Manual Setup (Step-by-Step)

### Step 1: Install Dependencies
```bash
cd /Users/rameshgnanasekaran/TechnoFlare/projects/Indiaitfiling
go mod download
go mod tidy
```

### Step 2: Start Database
```bash
docker-compose up -d postgres
# Wait 5 seconds for DB to be ready
sleep 5
```

### Step 3: Configure Environment
```bash
cp env.example .env

# Generate a strong JWT secret
openssl rand -base64 32

# Edit .env and set:
# JWT_SECRET=<paste-generated-secret>
# ALLOWED_ORIGINS=http://localhost:3000
```

### Step 4: Start Backend
```bash
make run-server
# or: go run ./cmd/server
```

You should see:
```
Server starting on :8080 with security middleware enabled
Allowed origins: [http://localhost:3000]
```

### Step 5: Verify Backend is Running
```bash
# In another terminal
curl http://localhost:8080/health
# Should return: OK
```

---

## Security Verification Tests

### Test 1: Rate Limiting ✅
```bash
# Send 150 requests rapidly (should get rate limited after 100)
for i in {1..150}; do 
  curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8080/health
done | tail -20

# Expected: Last 50 requests should return 429 (Too Many Requests)
```

### Test 2: SQL Injection Prevention ✅
```bash
# Try SQL injection in login
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"\" OR \"1\"=\"1"}'

# Expected: {"error":"invalid credentials"}
# NOT: Database error or successful login
```

### Test 3: Input Validation ✅
```bash
# Test invalid email
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"invalid-email","password":"password123"}'

# Expected: {"error":"invalid email format"}

# Test weak password
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","password":"weak"}'

# Expected: {"error":"password must be at least 8 characters"}
```

### Test 4: XSS Prevention ✅
```bash
# Try XSS in name field
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"<script>alert(1)</script>","email":"test@example.com","password":"password123"}'

# Expected: Name should be sanitized (control characters removed)
```

### Test 5: Request Size Limit ✅
```bash
# Try sending 11MB payload (limit is 10MB)
dd if=/dev/zero bs=1M count=11 2>/dev/null | \
  curl -X POST http://localhost:8080/auth/register \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer fake" \
    --data-binary @- -v 2>&1 | grep "HTTP"

# Expected: 413 Request Entity Too Large or connection closed
```

### Test 6: CORS Headers ✅
```bash
# Check CORS headers
curl -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS http://localhost:8080/auth/register -v 2>&1 | grep "Access-Control"

# Expected: 
# Access-Control-Allow-Origin: http://localhost:3000
# Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS
```

### Test 7: Security Headers ✅
```bash
# Check security headers
curl -I http://localhost:8080/health

# Expected headers:
# X-Frame-Options: DENY
# X-Content-Type-Options: nosniff
# X-XSS-Protection: 1; mode=block
# Strict-Transport-Security: max-age=31536000; includeSubDomains
# Content-Security-Policy: default-src 'self'...
```

### Test 8: Content-Type Validation ✅
```bash
# Try POST without Content-Type
curl -X POST http://localhost:8080/auth/register \
  -d '{"name":"Test","email":"test@example.com","password":"password123"}'

# Expected: 415 Unsupported Media Type
```

### Test 9: Timing Attack Prevention ✅
```bash
# Time login with non-existent email
time curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nonexistent@example.com","password":"password123"}' \
  -o /dev/null -s

# Time login with existent email but wrong password
# (First register a user)
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"exists@example.com","password":"password123"}'

time curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"exists@example.com","password":"wrongpassword"}' \
  -o /dev/null -s

# Expected: Both should take similar time (within 50ms)
```

### Test 10: JWT Validation ✅
```bash
# Try accessing protected endpoint without token
curl http://localhost:8080/users/me

# Expected: 401 Unauthorized

# Try with invalid token
curl -H "Authorization: Bearer invalid-token" \
  http://localhost:8080/users/me

# Expected: 401 Unauthorized with {"error":"invalid token"}
```

---

## End-to-End Test (Full Flow)

### 1. Register a User
```bash
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name":"John Doe",
    "email":"john@example.com",
    "password":"SecurePass123"
  }'

# Save the token from response
TOKEN="<paste-token-here>"
```

### 2. Create a Filing
```bash
curl -X POST http://localhost:8080/filings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "ay":"2025-26",
    "form":"ITR4",
    "regime":"new",
    "payload":{}
  }'

# Save the filing ID
FILING_ID="<paste-id-here>"
```

### 3. Update Filing with Financial Data
```bash
curl -X PATCH http://localhost:8080/filings/$FILING_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "payload":{
      "grossTotalIncome":950000,
      "deductions":150000,
      "taxesPaid":50000
    }
  }'
```

### 4. Calculate Tax
```bash
curl -X POST http://localhost:8080/taxcalc/$FILING_ID/calculate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "assessmentYear":"2025-26",
    "form":"ITR4",
    "regime":"new",
    "data":{
      "grossTotalIncome":950000,
      "deductions":150000,
      "taxesPaid":50000
    }
  }'

# Expected: Tax calculation summary with mock provider
```

### 5. Verify Security Throughout
- ✅ All requests required valid JWT
- ✅ All inputs were validated
- ✅ SQL injection prevented
- ✅ Rate limiting enforced
- ✅ CORS headers present
- ✅ Security headers present

---

## Frontend Verification (Optional)

### Start Frontend
```bash
cd apps/web
npm install
npm run dev
```

### Open Browser
1. Navigate to http://localhost:3000
2. Register a new account
3. Create a new filing
4. Enter financial data
5. Calculate tax
6. Verify all security features work

### Browser Console Checks
- ✅ No XSS vulnerabilities
- ✅ CORS working
- ✅ JWT stored securely
- ✅ API errors handled gracefully

---

## Performance Verification

### Benchmark Rate Limiter
```bash
# Install Apache Bench (if not installed)
brew install httpd

# Run 1000 requests with 10 concurrent
ab -n 1000 -c 10 http://localhost:8080/health

# Expected: ~100 requests/sec with rate limiting
```

### Memory Usage
```bash
# Check memory before
ps aux | grep "go run"

# Run load test
for i in {1..1000}; do
  curl -s http://localhost:8080/health > /dev/null &
done
wait

# Check memory after
ps aux | grep "go run"

# Expected: Memory increase < 50MB (rate limiter overhead)
```

---

## Troubleshooting

### Database Connection Failed
```bash
# Check if Postgres is running
docker ps | grep postgres

# If not running, start it
docker-compose up -d postgres

# Check logs
docker-compose logs postgres
```

### Port Already in Use
```bash
# Find process using port 8080
lsof -i :8080

# Kill it
kill -9 <PID>
```

### JWT Secret Not Set
```bash
# Generate and set JWT secret
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env
```

### Go Dependencies Missing
```bash
# Clean and reinstall
rm -rf vendor/
go mod tidy
go mod download
```

---

## Success Criteria

✅ All 10 security tests pass
✅ End-to-end flow works
✅ No errors in server logs
✅ Rate limiting enforced
✅ Input validation working
✅ SQL injection prevented
✅ CORS configured
✅ Security headers present
✅ Performance acceptable

---

## Next Steps After Verification

1. ✅ Security fixes verified locally
2. 📋 Deploy to staging environment
3. 🔍 Run penetration testing
4. 📊 Set up monitoring
5. 🚀 Production deployment

---

## Support

**Issues**: Create issue on GitHub
**Security**: security@technoflare.com
**General**: support@technoflare.com

---

**Last Updated**: November 2025

