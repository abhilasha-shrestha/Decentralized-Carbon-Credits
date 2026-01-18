# Quick Start Guide - Backend

## ✅ Backend is Ready!

Your backend server is now set up and running with blockchain-like data integrity.

## What's Been Created

### Files Created:
- ✅ `backend/package.json` - Dependencies configuration
- ✅ `backend/server.js` - Express server with REST API
- ✅ `backend/database.js` - SQLite database with blockchain logic
- ✅ `backend/test.js` - Automated test script
- ✅ `backend/README.md` - Complete API documentation
- ✅ `backend/INTEGRATION_GUIDE.md` - Frontend integration guide
- ✅ `backend/.gitignore` - Git ignore rules

### Database:
- ✅ `carbon_credits.db` - SQLite database (auto-created)
- ✅ Tables: projects, auditors, claims, audits

## Server Status

🚀 **Server is running on: http://localhost:5000**

## Quick Test

The automated test has already run successfully! ✅

Test results:
- ✅ Health check passed
- ✅ Project registration working
- ✅ Auditor registration working
- ✅ Claim submission working
- ✅ Audit process working
- ✅ All blockchain chains verified

## Available API Endpoints

### Registration
- `POST /api/register/project` - Register a new project
- `POST /api/register/auditor` - Register a new auditor

### Claims
- `POST /api/claim` - Submit a CO2 reduction claim
- `GET /api/claims` - Get all claims
- `GET /api/claims/pending` - Get pending claims
- `GET /api/claims/:id` - Get specific claim

### Audits
- `POST /api/audit` - Audit a claim (issues NFT)
- `GET /api/audits` - Get all audits

### Projects & Auditors
- `GET /api/projects` - Get all projects
- `GET /api/projects/:id` - Get specific project
- `GET /api/auditors` - Get all auditors
- `GET /api/auditors/check/:address` - Check if address is auditor

### Verification
- `GET /api/verify/:table` - Verify blockchain integrity

## How It Works (Blockchain Logic)

### 1. Hash Chain
Each record has:
- `block_hash` - SHA-256 hash of its data
- `previous_hash` - Hash of the previous record

Example:
```
Record 1: hash=abc123, previous_hash=0
Record 2: hash=def456, previous_hash=abc123  ← Links to Record 1
Record 3: hash=ghi789, previous_hash=def456  ← Links to Record 2
```

### 2. Immutability
- Once written, records cannot be modified
- Any tampering breaks the hash chain
- Verification endpoint detects integrity breaches

### 3. Workflow
```
1. Register Project → Creates hash-linked record
2. Submit Claim → Links to project, creates new hash
3. Register Auditor → Creates auditor record
4. Audit Claim → Verifies auditor, updates claim, issues "NFT"
```

## Next Steps

### Option 1: Use Backend Only (Recommended for Quick Testing)
1. Create `frontend/src/services/api.js` (see INTEGRATION_GUIDE.md)
2. Update Register.jsx to use API
3. Update Claim.jsx to use API
4. Update Audit.jsx to use API

### Option 2: Hybrid (Backend + Smart Contracts)
1. Keep smart contract calls
2. Also save to backend for quick access
3. Use backend for analytics and queries

## Testing the Backend

### Manual Test with curl:
```bash
# Register a project
curl -X POST http://localhost:5000/api/register/project \
  -H "Content-Type: application/json" \
  -d "{\"projectName\":\"Test Project\",\"co2Reduction\":50,\"ownerAddress\":\"0xABC123\"}"

# Get all projects
curl http://localhost:5000/api/projects

# Verify integrity
curl http://localhost:5000/api/verify/projects
```

### Automated Test:
```bash
cd backend
node test.js
```

## Managing the Server

### Start Server:
```bash
cd backend
npm start
```

### Start with Auto-Reload (Development):
```bash
cd backend
npm run dev
```

### Stop Server:
Press `Ctrl+C` in the terminal

## Database Management

### View Database:
- Use DB Browser for SQLite (GUI)
- Or SQLite CLI: `sqlite3 carbon_credits.db`

### Reset Database:
```bash
# Stop the server first, then:
cd backend
del carbon_credits.db  # Windows
# rm carbon_credits.db  # Mac/Linux

# Restart server - it will create a fresh database
npm start
```

### Backup Database:
```bash
# Just copy the file
copy carbon_credits.db carbon_credits.backup.db
```

## Example Usage Flow

1. **Register a Project** (via frontend or API):
   - Project owner submits project details
   - Backend creates hash-linked record
   - Returns project ID

2. **Submit a Claim** (via frontend or API):
   - Project owner claims CO2 reductions
   - Backend verifies project exists
   - Creates hash-linked claim record
   - Status: "pending"

3. **Register as Auditor** (via frontend or API):
   - Auditor address is registered
   - Backend creates hash-linked auditor record

4. **Audit the Claim** (via frontend or API):
   - Auditor reviews and approves claim
   - Backend verifies auditor is registered
   - Updates claim status to "audited"
   - Creates audit record with "NFT issued" flag

## Blockchain Verification

Check integrity at any time:
```bash
curl http://localhost:5000/api/verify/projects
curl http://localhost:5000/api/verify/claims
curl http://localhost:5000/api/verify/audits
curl http://localhost:5000/api/verify/auditors
```

Response:
```json
{
  "success": true,
  "isValid": true,
  "message": "projects chain is valid",
  "table": "projects"
}
```

## Security Notes

⚠️ **This is a demo backend**

For production:
- Add authentication (JWT tokens)
- Add authorization (role-based access)
- Validate wallet signatures
- Add rate limiting
- Use environment variables
- Use production database (PostgreSQL)
- Add HTTPS
- Implement proper logging
- Add input sanitization

## Troubleshooting

### Port 5000 already in use:
```bash
# Change PORT in server.js or use environment variable
PORT=5001 npm start
```

### Database locked:
- Close any SQLite browser tools
- Restart the server

### CORS errors:
- Backend already has CORS enabled
- Make sure backend is running

## Documentation

- **API Documentation**: See `README.md`
- **Integration Guide**: See `INTEGRATION_GUIDE.md`
- **This Guide**: `QUICK_START.md`

## Support

If you encounter issues:
1. Check server is running: `http://localhost:5000/api/health`
2. Check database file exists: `backend/carbon_credits.db`
3. Review server logs in terminal
4. Run test script: `node test.js`

---

**🎉 Your backend is ready to use!**

The server is currently running and all tests passed. You can now integrate it with your frontend or test it directly via the API endpoints.
