# Backend Architecture Diagram

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│  ┌──────────┐    ┌──────────┐    ┌──────────┐                  │
│  │ Register │    │  Claim   │    │  Audit   │                  │
│  │   Page   │    │   Page   │    │   Page   │                  │
│  └────┬─────┘    └────┬─────┘    └────┬─────┘                  │
│       │               │               │                          │
│       └───────────────┴───────────────┘                          │
│                       │                                          │
│              ┌────────▼────────┐                                │
│              │  api.js Service │                                │
│              └────────┬────────┘                                │
└───────────────────────┼─────────────────────────────────────────┘
                        │ HTTP Requests
                        │ (JSON)
┌───────────────────────▼─────────────────────────────────────────┐
│                    BACKEND (Express.js)                          │
│                   http://localhost:5000                          │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API ENDPOINTS                          │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  POST /api/register/project   - Register Project         │  │
│  │  POST /api/register/auditor   - Register Auditor         │  │
│  │  POST /api/claim              - Submit Claim             │  │
│  │  POST /api/audit              - Audit Claim              │  │
│  │  GET  /api/projects           - Get Projects             │  │
│  │  GET  /api/claims             - Get Claims               │  │
│  │  GET  /api/audits             - Get Audits               │  │
│  │  GET  /api/verify/:table      - Verify Chain             │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                          │
│              ┌────────▼────────┐                                │
│              │  database.js    │                                │
│              │  (DB Layer)     │                                │
│              └────────┬────────┘                                │
└───────────────────────┼─────────────────────────────────────────┘
                        │
┌───────────────────────▼─────────────────────────────────────────┐
│                  SQLite Database                                 │
│                  carbon_credits.db                               │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│  │ projects │  │ auditors │  │  claims  │  │  audits  │       │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘       │
│                                                                  │
│  Each table implements blockchain-like hash chain:              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ Record 1: hash=abc, prev=0                              │   │
│  │ Record 2: hash=def, prev=abc  ← Links to Record 1      │   │
│  │ Record 3: hash=ghi, prev=def  ← Links to Record 2      │   │
│  └─────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
```

## Data Flow - Register Project

```
┌──────────┐
│ Frontend │
│ Register │
│   Page   │
└────┬─────┘
     │ 1. User fills form
     │    - Project Name
     │    - CO2 Reduction
     │    - Owner Address
     ▼
┌────────────┐
│  api.js    │
│  Service   │
└────┬───────┘
     │ 2. POST /api/register/project
     │    { projectName, co2Reduction, ownerAddress }
     ▼
┌────────────┐
│  server.js │
│  Endpoint  │
└────┬───────┘
     │ 3. Validate input
     │    - Check required fields
     ▼
┌────────────┐
│database.js │
│ .register  │
│  Project() │
└────┬───────┘
     │ 4. Get last block hash
     │ 5. Generate new hash
     │    hash = SHA256({
     │      projectName,
     │      co2Reduction,
     │      ownerAddress,
     │      timestamp,
     │      previousHash
     │    })
     │ 6. Insert record
     ▼
┌────────────┐
│  Database  │
│  projects  │
│   table    │
└────┬───────┘
     │ 7. Return project ID
     │    and block hash
     ▼
┌────────────┐
│  Frontend  │
│  Success!  │
└────────────┘
```

## Data Flow - Submit Claim

```
┌──────────┐
│ Frontend │
│  Claim   │
│   Page   │
└────┬─────┘
     │ 1. User submits claim
     │    - Project ID
     │    - CO2 Reductions
     │    - Period dates
     │    - Reference doc
     ▼
┌────────────┐
│  api.js    │
└────┬───────┘
     │ 2. POST /api/claim
     ▼
┌────────────┐
│  server.js │
└────┬───────┘
     │ 3. Validate input
     ▼
┌────────────┐
│database.js │
│ .submitClaim()
└────┬───────┘
     │ 4. Verify project exists
     │ 5. Get last claim hash
     │ 6. Generate new hash
     │ 7. Insert claim (status: pending)
     ▼
┌────────────┐
│  Database  │
│   claims   │
│   table    │
└────┬───────┘
     │ 8. Return claim ID
     ▼
┌────────────┐
│  Frontend  │
│  Success!  │
└────────────┘
```

## Data Flow - Audit Claim

```
┌──────────┐
│ Frontend │
│  Audit   │
│   Page   │
└────┬─────┘
     │ 1. Auditor reviews claim
     │    - Claim ID
     │    - Auditor Address
     │    - Report Hash
     ▼
┌────────────┐
│  api.js    │
└────┬───────┘
     │ 2. POST /api/audit
     ▼
┌────────────┐
│  server.js │
└────┬───────┘
     │ 3. Validate input
     ▼
┌────────────┐
│database.js │
│ .auditClaim()
└────┬───────┘
     │ 4. Verify auditor is registered
     │ 5. Verify claim exists and is pending
     │ 6. Get last audit hash
     │ 7. Generate new hash
     │ 8. Insert audit record
     │ 9. Update claim status to 'audited'
     ▼
┌────────────┐  ┌────────────┐
│  Database  │  │  Database  │
│   audits   │  │   claims   │
│   table    │  │   table    │
└────┬───────┘  └────┬───────┘
     │               │
     │ 10. Return audit ID
     │     and NFT issued flag
     ▼
┌────────────┐
│  Frontend  │
│  Success!  │
│ NFT Issued │
└────────────┘
```

## Blockchain Hash Chain

```
┌─────────────────────────────────────────────────────────────┐
│                     PROJECTS TABLE                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ID: 1                                                 │  │
│  │ Name: "Amazon Reforestation"                         │  │
│  │ CO2: 100.5                                           │  │
│  │ Owner: 0x1234...                                     │  │
│  │ Timestamp: 1704067200000                             │  │
│  │ Previous Hash: 0                                     │  │
│  │ Block Hash: abc123def456...                          │  │
│  └──────────────────────┬───────────────────────────────┘  │
│                         │                                   │
│                         ▼ Links via hash                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ID: 2                                                 │  │
│  │ Name: "Solar Farm Project"                           │  │
│  │ CO2: 250.0                                           │  │
│  │ Owner: 0x5678...                                     │  │
│  │ Timestamp: 1704153600000                             │  │
│  │ Previous Hash: abc123def456...  ← Must match above  │  │
│  │ Block Hash: ghi789jkl012...                          │  │
│  └──────────────────────┬───────────────────────────────┘  │
│                         │                                   │
│                         ▼ Links via hash                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ ID: 3                                                 │  │
│  │ Name: "Wind Energy Initiative"                       │  │
│  │ CO2: 500.0                                           │  │
│  │ Owner: 0x9abc...                                     │  │
│  │ Timestamp: 1704240000000                             │  │
│  │ Previous Hash: ghi789jkl012...  ← Must match above  │  │
│  │ Block Hash: mno345pqr678...                          │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
│  If any record is modified, the hash chain breaks!         │
└─────────────────────────────────────────────────────────────┘
```

## Verification Process

```
┌──────────────────────────────────────────────────────────┐
│              GET /api/verify/projects                    │
└────────────────────┬─────────────────────────────────────┘
                     │
                     ▼
        ┌────────────────────────┐
        │ Fetch all records      │
        │ in order (ID ASC)      │
        └────────┬───────────────┘
                 │
                 ▼
        ┌────────────────────────┐
        │ For each record i:     │
        │   Check if             │
        │   record[i].prev_hash  │
        │   ==                   │
        │   record[i-1].hash     │
        └────────┬───────────────┘
                 │
        ┌────────▼────────┐
        │  All match?     │
        └────┬───────┬────┘
             │       │
         YES │       │ NO
             │       │
             ▼       ▼
    ┌────────────┐  ┌────────────────┐
    │ Return:    │  │ Return:        │
    │ isValid:   │  │ isValid: false │
    │   true     │  │ message:       │
    │ message:   │  │ "Breach at     │
    │ "Chain is  │  │  record X"     │
    │  valid"    │  │                │
    └────────────┘  └────────────────┘
```

## Database Tables Relationship

```
┌──────────────┐
│   projects   │
│──────────────│
│ id (PK)      │◄────┐
│ project_name │     │
│ co2_reduction│     │
│ owner_address│     │
│ block_hash   │     │
│ previous_hash│     │
└──────────────┘     │
                     │
                     │ Foreign Key
                     │
┌──────────────┐     │
│    claims    │     │
│──────────────│     │
│ id (PK)      │◄────┼────┐
│ project_id   │─────┘    │
│ co2_reductions│          │
│ start_period │          │
│ end_period   │          │
│ reference_doc│          │
│ claimer_addr │          │
│ status       │          │
│ block_hash   │          │
│ previous_hash│          │
└──────────────┘          │
                          │ Foreign Key
                          │
┌──────────────┐          │
│    audits    │          │
│──────────────│          │
│ id (PK)      │          │
│ claim_id     │──────────┘
│ auditor_addr │
│ report_hash  │
│ nft_issued   │
│ block_hash   │
│ previous_hash│
└──────────────┘

┌──────────────┐
│   auditors   │
│──────────────│
│ id (PK)      │
│ auditor_addr │ (UNIQUE)
│ status       │
│ block_hash   │
│ previous_hash│
└──────────────┘
```

## API Request/Response Flow

```
Frontend                Backend               Database
   │                       │                     │
   │  POST /api/claim      │                     │
   ├──────────────────────►│                     │
   │  {                    │                     │
   │    projectId: 1,      │  Validate input     │
   │    co2Reductions: 25, │◄────────────────────┤
   │    ...                │                     │
   │  }                    │  Check project      │
   │                       ├────────────────────►│
   │                       │                     │
   │                       │  SELECT * FROM      │
   │                       │  projects WHERE     │
   │                       │  id = 1             │
   │                       │◄────────────────────┤
   │                       │  {project data}     │
   │                       │                     │
   │                       │  Get last hash      │
   │                       ├────────────────────►│
   │                       │                     │
   │                       │  SELECT block_hash  │
   │                       │  FROM claims        │
   │                       │  ORDER BY id DESC   │
   │                       │◄────────────────────┤
   │                       │  previous_hash      │
   │                       │                     │
   │                       │  Generate hash      │
   │                       │  SHA256(data)       │
   │                       │                     │
   │                       │  INSERT INTO claims │
   │                       ├────────────────────►│
   │                       │                     │
   │                       │◄────────────────────┤
   │                       │  claim_id: 5        │
   │                       │                     │
   │  Response             │                     │
   │◄──────────────────────┤                     │
   │  {                    │                     │
   │    success: true,     │                     │
   │    data: {            │                     │
   │      id: 5,           │                     │
   │      blockHash: ...   │                     │
   │    }                  │                     │
   │  }                    │                     │
   │                       │                     │
```

## Technology Stack

```
┌─────────────────────────────────────────────────┐
│                  FRONTEND                        │
│  • React                                        │
│  • Framer Motion                                │
│  • Lucide Icons                                 │
│  • Fetch API                                    │
└─────────────────────────────────────────────────┘
                      │
                      ▼ HTTP/JSON
┌─────────────────────────────────────────────────┐
│                   BACKEND                        │
│  • Node.js                                      │
│  • Express.js                                   │
│  • CORS                                         │
│  • Body Parser                                  │
│  • Crypto (SHA-256)                             │
└─────────────────────────────────────────────────┘
                      │
                      ▼ SQL
┌─────────────────────────────────────────────────┐
│                  DATABASE                        │
│  • SQLite3                                      │
│  • File-based (carbon_credits.db)              │
│  • ACID compliant                               │
└─────────────────────────────────────────────────┘
```

## Security Model

```
┌─────────────────────────────────────────────────┐
│              CURRENT (Demo)                      │
├─────────────────────────────────────────────────┤
│  ✓ CORS enabled                                 │
│  ✓ Input validation                             │
│  ✓ Error handling                               │
│  ✓ Hash chain verification                      │
│  ✗ No authentication                            │
│  ✗ No authorization                             │
│  ✗ No rate limiting                             │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│          PRODUCTION (Recommended)                │
├─────────────────────────────────────────────────┤
│  ✓ JWT authentication                           │
│  ✓ Wallet signature verification                │
│  ✓ Role-based access control                    │
│  ✓ Rate limiting                                │
│  ✓ Input sanitization                           │
│  ✓ HTTPS only                                   │
│  ✓ Environment variables                        │
│  ✓ Production database (PostgreSQL)             │
│  ✓ Logging & monitoring                         │
└─────────────────────────────────────────────────┘
```

This architecture provides a simple, fast, and reliable backend that mimics blockchain behavior while using traditional database technology for ease of development and testing.
