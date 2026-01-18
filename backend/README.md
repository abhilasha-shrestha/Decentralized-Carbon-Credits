# Carbon Credit Marketplace - Backend

A simple backend server for the Tokenized Carbon Credit Marketplace that implements blockchain-like logic with database storage.

## Features

- 🔗 **Blockchain-like Architecture**: Each record is linked with cryptographic hashes (SHA-256)
- 🗄️ **SQLite Database**: Lightweight, file-based database for easy setup
- 🔐 **Data Integrity**: Chain verification to ensure immutability
- 📊 **RESTful API**: Clean API endpoints for all operations
- ✅ **Validation**: Input validation and error handling

## Architecture

The backend mimics blockchain behavior:
- Each record has a `block_hash` (hash of its data)
- Each record has a `previous_hash` (hash of the previous record)
- This creates an immutable chain that can be verified

### Database Tables

1. **projects** - Registered environmental projects
2. **auditors** - Registered auditors who can verify claims
3. **claims** - CO2 reduction claims submitted by project owners
4. **audits** - Audit records when claims are verified

## Installation

```bash
cd backend
npm install
```

## Running the Server

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Registration

#### Register Project
```http
POST /api/register/project
Content-Type: application/json

{
  "projectName": "Amazon Reforestation 2024",
  "co2Reduction": 100.5,
  "ownerAddress": "0x1234..."
}
```

#### Register Auditor
```http
POST /api/register/auditor
Content-Type: application/json

{
  "auditorAddress": "0x5678..."
}
```

### Claims

#### Submit Claim
```http
POST /api/claim
Content-Type: application/json

{
  "projectId": 1,
  "co2Reductions": 25.5,
  "startOfPeriod": 1704067200000,
  "endOfPeriod": 1706745600000,
  "referenceDocument": "QmXxx...",
  "claimerAddress": "0x1234..."
}
```

#### Get All Claims
```http
GET /api/claims
```

#### Get Pending Claims
```http
GET /api/claims/pending
```

#### Get Claim by ID
```http
GET /api/claims/:id
```

### Audits

#### Audit Claim
```http
POST /api/audit
Content-Type: application/json

{
  "claimId": 1,
  "auditorAddress": "0x5678...",
  "auditedReportHash": "QmYyyy..."
}
```

#### Get All Audits
```http
GET /api/audits
```

### Projects

#### Get All Projects
```http
GET /api/projects
```

#### Get Project by ID
```http
GET /api/projects/:id
```

### Auditors

#### Get All Auditors
```http
GET /api/auditors
```

#### Check if Address is Auditor
```http
GET /api/auditors/check/:address
```

### Blockchain Verification

#### Verify Chain Integrity
```http
GET /api/verify/:table
```
Valid tables: `projects`, `auditors`, `claims`, `audits`

### Health Check
```http
GET /api/health
```

## Blockchain Logic

### Hash Generation
Each record generates a SHA-256 hash based on:
- Record data (name, amounts, addresses, etc.)
- Timestamp
- Previous block hash

### Chain Verification
The `/api/verify/:table` endpoint checks:
1. Each record's `previous_hash` matches the previous record's `block_hash`
2. Returns `true` if chain is valid, `false` if tampered

### Example Chain
```
Block 1: hash=abc123, previous_hash=0
Block 2: hash=def456, previous_hash=abc123
Block 3: hash=ghi789, previous_hash=def456
```

## Database Schema

### Projects Table
- `id` - Auto-increment primary key
- `project_name` - Name of the project
- `estimated_co2_reduction` - Estimated CO2 reduction in tons
- `owner_address` - Wallet address of project owner
- `registration_timestamp` - Unix timestamp
- `block_hash` - SHA-256 hash of this record
- `previous_hash` - Hash of previous record
- `status` - Project status (default: 'active')

### Auditors Table
- `id` - Auto-increment primary key
- `auditor_address` - Unique wallet address
- `registration_timestamp` - Unix timestamp
- `block_hash` - SHA-256 hash of this record
- `previous_hash` - Hash of previous record
- `status` - Auditor status (default: 'active')

### Claims Table
- `id` - Auto-increment primary key
- `project_id` - Foreign key to projects
- `co2_reductions` - Actual CO2 reduced in tons
- `start_of_period` - Unix timestamp
- `end_of_period` - Unix timestamp
- `reference_document` - IPFS hash or URL
- `claimer_address` - Wallet address
- `claim_timestamp` - Unix timestamp
- `block_hash` - SHA-256 hash of this record
- `previous_hash` - Hash of previous record
- `status` - Claim status ('pending' or 'audited')

### Audits Table
- `id` - Auto-increment primary key
- `claim_id` - Foreign key to claims
- `auditor_address` - Wallet address of auditor
- `audited_report_hash` - IPFS hash of audit report
- `audit_timestamp` - Unix timestamp
- `block_hash` - SHA-256 hash of this record
- `previous_hash` - Hash of previous record
- `nft_issued` - Boolean (always true in this implementation)

## Error Handling

The API returns consistent error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Success responses:
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

## Testing

You can test the API using curl, Postman, or any HTTP client.

Example with curl:
```bash
# Register a project
curl -X POST http://localhost:5000/api/register/project \
  -H "Content-Type: application/json" \
  -d '{"projectName":"Test Project","co2Reduction":50,"ownerAddress":"0xABC123"}'

# Get all projects
curl http://localhost:5000/api/projects

# Verify projects chain
curl http://localhost:5000/api/verify/projects
```

## Database File

The SQLite database is stored in `backend/carbon_credits.db`. You can:
- Delete this file to reset all data
- Use SQLite browser tools to inspect the data
- Backup this file to preserve data

## Security Notes

⚠️ **This is a simplified backend for demonstration purposes**

For production use, consider:
- Adding authentication/authorization
- Implementing rate limiting
- Using environment variables for configuration
- Adding input sanitization
- Using a production database (PostgreSQL, MySQL)
- Implementing proper logging
- Adding HTTPS support
- Implementing proper access control (only project owners can claim, only auditors can audit)

## License

MIT
