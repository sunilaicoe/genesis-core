# Genesis Voice Agent API Documentation

> **Version:** 2.0.0  
> **Base URL:** `https://jovial-marmot-891.convex.site/api`  
> **Authentication:** API Key (Bearer Token)  
> **Content-Type:** `application/json`

---

## Table of Contents

1. [Quick Start - Generate 20 Documents in 3 Steps](#quick-start--generate-20-documents-in-3-steps)
2. [Authentication](#1-authentication)
3. [Workflows](#2-workflows)
4. [Pipeline & Document Generation](#3-pipeline--document-generation)
5. [Artifacts](#4-artifacts)
6. [Sharing](#5-sharing)
7. [User Management](#6-user-management)
8. [API Key Management](#7-api-key-management)
9. [Utility Endpoints](#8-utility-endpoints)
10. [Error Codes](#9-error-codes)
11. [Complete End-to-End Workflow](#10-complete-end-to-end-workflow)
12. [Environment & Deployment](#11-environment--deployment)
13. [Rate Limits & Best Practices](#12-rate-limits--best-practices)

---

## Quick Start - Generate 20 Documents in 3 Steps

> ⚠️ **IMPORTANT: This API requires 3 API calls to generate documents. Do NOT skip any step!**

Given a **meeting transcript** + **workflow name** + **API key**, follow these 3 steps:

```
STEP 1: Create Workflow        → Returns workflowId
STEP 2: Set Meeting Transcript → REQUIRED before pipeline
STEP 3: Start Pipeline         → Triggers 20-agent generation (wait 3-5 min)
STEP 4: Export Documents       → Download all 20 documents
```

### Step 1: Create Workflow

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowName": "Healthcare App",
    "productName": "HealthConnect"
  }'
```

**Response:**
```json
{
  "success": true,
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
  "keyIndex": 19
}
```

> 📝 Save the `workflowId` — you need it for all remaining steps!

---

### Step 2: Set Meeting Transcript (REQUIRED!)

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/update-transcript" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "transcript": "We want to build a healthcare app where patients can book appointments, view medical records, and consult doctors via video call. Doctors should manage their schedules and send electronic prescriptions. The app needs user authentication, chat messaging, email notifications, and secure payment processing. Patients can rate doctors and write reviews. The app should be HIPAA compliant and work on iOS, Android, and web browsers."
  }'
```

> ⚠️ **Minimum 50 characters required!** The transcript is the content used by AI agents to generate documents.

**Response:**
```json
{
  "success": true,
  "message": "Transcript updated."
}
```

---

### Step 3: Start Pipeline (TRIGGERS GENERATION)

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/pipeline/start" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Pipeline started. Poll /api/pipeline/status for progress.",
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"
}
```

> ⏱️ **Wait 3-5 minutes.** The pipeline runs asynchronously in the background. Poll `/api/pipeline/status` to check progress.

---

### Step 4: Poll & Export Documents

**Poll for completion:**
```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/pipeline/status?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

**When `workflow.status === "completed"` or `isComplete === true`, export:**

```bash
# Export as Markdown file
curl -X GET "https://jovial-marmot-891.convex.site/api/documents/export?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft&format=markdown" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -o HealthcareApp_Documents.md

# OR Export as JSON
curl -X GET "https://jovial-marmot-891.convex.site/api/documents/export?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft&format=json" \
  -H "Authorization: Bearer YOUR_API_KEY"
```

---

### Complete Bash Script (Copy & Paste)

```bash
#!/bin/bash
# Genesis API - Generate 20 Documents from Meeting Transcript

BASE="https://jovial-marmot-891.convex.site"
API_KEY="YOUR_API_KEY_HERE"
MEETING_TRANSCRIPT="Your meeting transcript or requirements here..."
WORKFLOW_NAME="Your Project Name"
PRODUCT_NAME="Your Product Name"

# Step 1: Create Workflow
echo "Creating workflow..."
WF_RESPONSE=$(curl -s -X POST "$BASE/api/workflows/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "{\"workflowName\": \"$WORKFLOW_NAME\", \"productName\": \"$PRODUCT_NAME\"}")

WF_ID=$(echo $WF_RESPONSE | python3 -c "import sys,json; print(json.load(sys.stdin)['workflowId'])")
echo "Workflow created: $WF_ID"

# Step 2: Set Meeting Transcript
echo "Setting meeting transcript..."
curl -s -X POST "$BASE/api/workflows/update-transcript" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "{\"workflowId\": \"$WF_ID\", \"transcript\": \"$MEETING_TRANSCRIPT\"}" | python3 -m json.tool

# Step 3: Start Pipeline
echo "Starting pipeline..."
curl -s -X POST "$BASE/api/pipeline/start" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $API_KEY" \
  -d "{\"workflowId\": \"$WF_ID\"}" | python3 -m json.tool

# Step 4: Poll until complete
echo ""
echo "Polling for completion (this may take 3-5 minutes)..."
while true; do
  STATUS=$(curl -s "$BASE/api/pipeline/status?workflowId=$WF_ID" \
    -H "Authorization: Bearer $API_KEY")
  IS_COMPLETE=$(echo $STATUS | python3 -c "import sys,json; print(json.load(sys.stdin).get('isComplete', False))")
  WORKFLOW_STATUS=$(echo $STATUS | python3 -c "import sys,json; print(json.load(sys.stdin).get('workflow',{}).get('status',''))")
  
  if [ "$IS_COMPLETE" = "True" ] || [ "$WORKFLOW_STATUS" = "completed" ]; then
    echo "Pipeline completed!"
    break
  fi
  
  COMPLETED=$(echo $STATUS | python3 -c "import sys,json; print(len([e for e in json.load(sys.stdin).get('executions',[]) if e['status']=='completed']))" 2>/dev/null || echo "0")
  echo -n "."
  sleep 10
done
echo ""

# Step 5: Export Documents
echo "Exporting documents..."
curl -s "$BASE/api/documents/export?workflowId=$WF_ID&format=markdown" \
  -H "Authorization: Bearer $API_KEY" \
  -o "${WORKFLOW_NAME}_Documents.md"

echo "Done! Documents saved to ${WORKFLOW_NAME}_Documents.md"
```

---

## 1. Authentication

All API endpoints (except `/api/share`) require authentication via an API Key passed in the `Authorization` header.

### Header Format

```
Authorization: Bearer <your-api-key>
```

> **Note:** API keys are created from the frontend UI at `http://localhost:3012/home/api-keys` or via the [`POST /api/keys/create`](#712-create-api-key) endpoint.

### 1.1 Validate API Key

Validates an API key and returns user information.

**Endpoint:** `POST /api/validate-key`

**Authentication:** Not required (use raw API key in body)

**Request Body:**

```json
{
  "apiKey": "TnpdJ4NSJXTNDG7dknB7gGZL"
}
```

**Response (200 OK):**

```json
{
  "valid": true,
  "userId": "js718pq54wyv5het3rx9ayezr981cpbr",
  "userEmail": "sunil@aicoe.io",
  "userName": "Sunil",
  "keyName": "Test Key"
}
```

**Response (401 Unauthorized):**

```json
{
  "success": false,
  "error": "Invalid, revoked, or expired API key."
}
```

---

## 2. Workflows

A **Workflow** represents a document generation project. Each workflow contains a transcript, product context, and generates up to 20 SDLC document artifacts.

### 2.1 List Workflows / Get Single Workflow

**Endpoint:** `GET /api/workflows`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | No | If provided, returns single workflow; otherwise returns all user workflows |

**Example Request:**

```bash
# List all workflows
curl -X GET "https://jovial-marmot-891.convex.site/api/workflows" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"

# Get single workflow
curl -X GET "https://jovial-marmot-891.convex.site/api/workflows?workflowId=jd710czassbzt2mr66vvd9egas83nhcm" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "workflows": [
    {
      "_id": "jd710czassbzt2mr66vvd9egas83nhcm",
      "_creationTime": 1774502272062.741,
      "createdAt": 1774502272062,
      "updatedAt": 1774502309729,
      "userId": "demo-user",
      "userEmail": "sunil@aicoe.io",
      "workflowName": "grocery",
      "productName": "grocery",
      "status": "completed",
      "currentStep": 0,
      "totalSteps": 20,
      "uploadedDocumentName": "Pasted Text",
      "uploadedDocumentText": "i want to develop the grocery delivery application it is same like zepto",
      "contextId": "ctx_3c117617f6ba5577a51fc906",
      "workflowGroupId": "mx71w8w2tjj5h74wc0sn9f3ft183mb6m",
      "completedAt": 1774502529810,
      "startedAt": 1774502276411
    }
  ]
}
```

**Workflow Status Values:**
- `pending` — Workflow created, pipeline not started
- `running` — Pipeline is actively generating documents
- `completed` — All documents generated successfully
- `failed` — Pipeline failed (check agent executions)

---

### 2.2 Create Workflow

**Endpoint:** `POST /api/workflows/create`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowName` | string | **Yes** | Name/title of the workflow |
| `productName` | string | No | Product/project name |
| `contextId` | string | No | Ultravox context ID for conversation history |
| `contextVersion` | number | No | Version of the context |
| `parentContextId` | string | No | Parent context ID for branching |
| `selectedArtifactTypes` | string[] | No | Specific document types to generate (defaults to all 20) |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowName": "E-Commerce Platform",
    "productName": "ShopFast",
    "selectedArtifactTypes": ["vision", "personas", "prd", "roadmap"]
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
  "workflowName": "E-Commerce Platform",
  "message": "Workflow created successfully."
}
```

---

### 2.3 Update Workflow Status

**Endpoint:** `POST /api/workflows/update-status`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `status` | string | **Yes** | One of: `pending`, `running`, `completed`, `failed` |
| `currentStep` | number | No | Current step number |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/update-status" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "status": "running",
    "currentStep": 5
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Workflow status updated."
}
```

---

### 2.4 Update Transcript

**Endpoint:** `POST /api/workflows/update-transcript`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `transcript` | string | **Yes** | Updated transcript text |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/update-transcript" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "transcript": "The user wants to build an e-commerce platform similar to Shopify with multi-vendor support..."
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Transcript updated."
}
```

---

### 2.5 Update Uploaded Document

**Endpoint:** `POST /api/workflows/update-document`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `documentText` | string | **Yes** | Full text of the uploaded document |
| `documentName` | string | No | Name of the document (default: "Pasted Text") |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/update-document" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "documentText": "We want to build a mobile banking app with instant transfers...",
    "documentName": "Requirements Draft v2"
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Document updated."
}
```

---

### 2.6 Delete Workflow

**Endpoint:** `POST /api/workflows/delete`

**Request Body:**

```json
{
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"
}
```

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/delete" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{"workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"}'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Workflow deleted."
}
```

---

## 3. Pipeline & Document Generation

These endpoints trigger and monitor the document generation pipeline. The pipeline uses 20 AI agents to generate SDLC documents including Vision, Personas, PRD, Technical Architecture, Database Design, API Design, Security Spec, Roadmap, GTM Strategy, and more.

### 3.1 Start Pipeline

Triggers the full 20-agent document generation pipeline on a workflow.

**Endpoint:** `POST /api/pipeline/start`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID to run pipeline on |
| `contextId` | string | No | Ultravox context ID for conversation context |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/pipeline/start" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "contextId": "ctx_abc123"
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Pipeline started. Poll /api/pipeline/status for progress.",
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"
}
```

---

### 3.2 Get Pipeline Status

Returns the current pipeline state including workflow status, progress percentage, and all 20 agent execution statuses.

**Endpoint:** `GET /api/pipeline/status`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID to check status |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/pipeline/status?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "workflow": {
    "_id": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "status": "running",
    "productName": "Test Product",
    "createdAt": 1775029027666,
    "updatedAt": 1775029027666
  },
  "progress": {
    "percentage": 45,
    "currentStep": 9,
    "totalSteps": 20,
    "currentAgent": "agent-09-techArchitecture",
    "message": "Generating technical architecture document...",
    "updatedAt": 1775029150000
  },
  "executions": [
    {
      "_id": "j57ew65q07rvqjff8n2wkkdmcx841k7m",
      "agentId": "agent-01-vision",
      "status": "completed",
      "startedAt": 1775029030000,
      "completedAt": 1775029045000,
      "duration": 15000,
      "error": null,
      "validationPassed": true,
      "validationIssues": null,
      "regenerationCount": 0,
      "artifactId": "j5781mg4jyba1xn963xh3q496984015f",
      "contextId": "ctx_abc123",
      "contextVersion": 1
    },
    {
      "_id": "j578g3ee32z2avb9zr137hnedx841ec4",
      "agentId": "agent-03-useCases",
      "status": "completed",
      "startedAt": 1775029046000,
      "completedAt": 1775029065000,
      "duration": 19000,
      "error": null,
      "validationPassed": true,
      "validationIssues": null,
      "regenerationCount": 0,
      "artifactId": "j579dqppxyzcvfmtkbafezmqg18411dy"
    },
    {
      "_id": "j5767amh9gze16m6sxxydspexh840ss5",
      "agentId": "agent-02-personas",
      "status": "running",
      "startedAt": 1775029066000,
      "completedAt": null,
      "duration": null,
      "error": null,
      "validationPassed": null,
      "validationIssues": null,
      "regenerationCount": 0,
      "artifactId": null
    }
  ],
  "documentSummary": {
    "agent-01-vision": {
      "status": "completed",
      "startedAt": 1775029030000,
      "completedAt": 1775029045000,
      "duration": 15000,
      "error": null,
      "validationPassed": true,
      "artifactId": "j5781mg4jyba1xn963xh3q496984015f"
    },
    "agent-03-useCases": {
      "status": "completed",
      "startedAt": 1775029046000,
      "completedAt": 1775029065000,
      "duration": 19000,
      "error": null,
      "validationPassed": true,
      "artifactId": "j579dqppxyzcvfmtkbafezmqg18411dy"
    }
  },
  "isComplete": false,
  "isRunning": true
}
```

**Agent Execution Status Values:**
- `pending` — Agent queued, not started
- `running` — Agent actively generating document
- `completed` — Document generated successfully
- `failed` — Generation failed (check `error` field)

**20 Document Types (Agent IDs):**

| Agent ID | Document Type |
|----------|---------------|
| `agent-01-vision` | Vision & Strategy |
| `agent-02-personas` | User Personas |
| `agent-03-useCases` | Use Cases |
| `agent-04-roadmap` | Roadmap |
| `agent-05-gtm` | Go-to-Market Strategy |
| `agent-06-uiFlows` | UI Flows |
| `agent-07-syntheticData` | Synthetic Data |
| `agent-08-prd` | Product Requirements Document |
| `agent-09-techArchitecture` | Technical Architecture |
| `agent-10-databaseDesign` | Database Design |
| `agent-11-apiDesign` | API Design |
| `agent-12-securitySpec` | Security Specification |
| `agent-13-devops` | DevOps & CI/CD |
| `agent-14-testingStrategy` | Testing Strategy |
| `agent-15-mockup` | Mockups |
| `agent-16-styleGuide` | Style Guide |
| `agent-17-brd` | Business Requirements |
| `agent-18-functionalRequirements` | Functional Requirements |
| `agent-19-bom` | Bill of Materials |
| `agent-20-implementationPlan` | Implementation Plan |

---

### 3.3 Reset Pipeline

Resets failed or running agent executions back to `pending` so the queue can retry them. Useful after a transient error.

**Endpoint:** `POST /api/pipeline/reset`

**Request Body:**

```json
{
  "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"
}
```

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/pipeline/reset" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{"workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft"}'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Failed/running executions reset to pending. The queue will retry automatically."
}
```

---

### 3.4 Generate Single Document

Generates a single document artifact by type on an existing workflow. Useful for regenerating specific documents without re-running the full pipeline.

**Endpoint:** `POST /api/documents/generate`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `type` | string | **Yes** | Document type (see table below) |
| `contextId` | string | No | Ultravox context ID |

**Valid Document Types:**

```
vision, personas, roadmap, gtm, useCases, uiFlows,
syntheticData, prd, techArchitecture, databaseDesign,
apiDesign, securitySpec, testingStrategy, devops,
mockup, styleGuide, brd, functionalRequirements,
bom, implementationPlan
```

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/documents/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
    "type": "prd"
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Document 'prd' generation queued.",
  "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
  "type": "prd"
}
```

**Response (400 Bad Request - Invalid Type):**

```json
{
  "success": false,
  "error": "Invalid type. Must be one of: vision, personas, roadmap, gtm, useCases, uiFlows, syntheticData, prd, techArchitecture, databaseDesign, apiDesign, securitySpec, testingStrategy, devops, mockup, styleGuide, brd, functionalRequirements, bom, implementationPlan"
}
```

---

### 3.5 Continue Workflow (Regenerate All)

Continues an existing workflow by applying user-requested changes. This resets all agent executions and re-runs the pipeline with updated context. Creates a new version in the workflow history.

**Endpoint:** `POST /api/documents/continue`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID to continue |
| `changeSummary` | string | **Yes** | Description of changes/updates requested |
| `createdBy` | string | No | Email or name of user making the request (defaults to API key owner) |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/documents/continue" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
    "changeSummary": "Add support for bulk ordering for small businesses and integrate with Shopify",
    "createdBy": "product-manager@company.com"
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
  "affectedArtifacts": [
    {
      "type": "vision",
      "needsUpdate": true,
      "reason": "Changes mention keywords related to vision",
      "severity": "moderate"
    },
    {
      "type": "gtm",
      "needsUpdate": true,
      "reason": "Changes mention keywords related to gtm",
      "severity": "moderate"
    }
  ],
  "needsFullRegeneration": false,
  "summary": "5 documents will be updated",
  "message": "Continuation started. Poll /api/pipeline/status for progress."
}
```

---

### 3.6 Export Documents

Exports all artifacts for a workflow in JSON or Markdown format.

**Endpoint:** `GET /api/documents/export`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `format` | string | No | `json` (default) or `markdown` |
| `versionNumber` | number | No | Export specific version number |
| `type` | string | No | Filter by specific document type |

**Example Request (JSON):**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/documents/export?workflowId=jd710czassbzt2mr66vvd9egas83nhcm&format=json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "workflow": {
    "_id": "jd710czassbzt2mr66vvd9egas83nhcm",
    "description": "grocery",
    "productName": "grocery",
    "status": "completed",
    "createdAt": 1774502272062
  },
  "documents": [
    {
      "type": "vision",
      "title": "Vision & Strategy",
      "content": "# grocery — Vision & Strategy\n\nThe **grocery** platform is engineered...",
      "version": 1,
      "createdAt": 1774502370699,
      "updatedAt": 1774502370699
    },
    {
      "type": "personas",
      "title": "User Personas",
      "content": "...",
      "version": 1,
      "createdAt": 1774502352000,
      "updatedAt": 1774502352000
    },
    {
      "type": "useCases",
      "title": "Use Cases",
      "content": "<use_cases>\n    <use_case id=\"UC001\">\n        <title>grocery - User Registration...</title>\n    </use_case>\n</use_cases>",
      "version": 1,
      "createdAt": 1774502337988,
      "updatedAt": 1774502337988
    }
  ],
  "count": 20,
  "exportedAt": 1711957200000
}
```

**Example Request (Markdown):**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/documents/export?workflowId=jd710czassbzt2mr66vvd9egas83nhcm&format=markdown" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -o documents.md
```

**Response (200 OK - Markdown):**

```markdown
# grocery

**Product:** grocery
**Status:** completed
**Generated:** 2026-04-01T07:50:18.601Z

---

## Vision & Strategy

# grocery — Vision & Strategy

The **grocery** platform is engineered to redefine the hyper-local commerce landscape...

---

## User Personas

(Content here)

---

## Use Cases

(Content here)

---
```

---

## 4. Artifacts

Artifacts are the individual document outputs generated by the pipeline.

### 4.1 List Artifacts

**Endpoint:** `GET /api/artifacts/list`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `versionNumber` | number | No | Filter by workflow version |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/artifacts/list?workflowId=jd710czassbzt2mr66vvd9egas83nhcm" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "artifacts": [
    {
      "_id": "j5781mg4jyba1xn963xh3q496984015f",
      "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
      "type": "vision",
      "title": "Vision & Strategy",
      "content": "# grocery — Vision & Strategy...",
      "workflowVersionNumber": 1,
      "documentVersion": 1,
      "createdAt": 1774502370699,
      "updatedAt": 1774502370699,
      "isCurrent": true,
      "agentId": "agent-01-vision"
    }
  ]
}
```

---

### 4.2 Get Single Artifact

**Endpoint:** `GET /api/artifacts/get`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `type` | string | **Yes** | Document type |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/artifacts/get?workflowId=jd710czassbzt2mr66vvd9egas83nhcm&type=prd" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "artifact": {
    "_id": "j57c8nncc4yqdggx75jfszhey9841qtp",
    "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
    "type": "prd",
    "title": "PRD",
    "content": "# grocery - Product Requirements Document\n\n## 1. Executive Summary...",
    "workflowVersionNumber": 1,
    "documentVersion": 1,
    "createdAt": 1774502426874,
    "updatedAt": 1774502426874,
    "isCurrent": true,
    "agentId": "agent-08-prd"
  }
}
```

**Response (404 Not Found):**

```json
{
  "success": false,
  "error": "Artifact not found."
}
```

---

### 4.3 Save Artifact

**Endpoint:** `POST /api/artifacts/save`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `type` | string | **Yes** | Document type |
| `content` | string | **Yes** | Document content (markdown/HTML/text) |
| `title` | string | **Yes** | Document title |
| `workflowVersionNumber` | number | No | Version number (defaults to current) |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/artifacts/save" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "type": "vision",
    "title": "Vision & Strategy v2",
    "content": "# My Product Vision\n\nThis document describes...",
    "workflowVersionNumber": 1
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "artifactId": "j5781mg4jyba1xn963xh3q496984015f",
  "message": "Artifact saved."
}
```

---

### 4.4 Update Artifact

**Endpoint:** `POST /api/artifacts/update`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `type` | string | **Yes** | Document type |
| `content` | string | **Yes** | Updated content |
| `title` | string | No | Updated title |
| `workflowVersionNumber` | number | No | Version number |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/artifacts/update" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
    "type": "prd",
    "content": "# Updated PRD Content..."
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Artifact updated."
}
```

---

### 4.5 List Artifact Versions

**Endpoint:** `GET /api/artifacts/versions`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |
| `type` | string | **Yes** | Document type |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/artifacts/versions?workflowId=jd710czassbzt2mr66vvd9egas83nhcm&type=prd" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "versions": [
    {
      "_id": "j57c8nncc4yqdggx75jfszhey9841qtp",
      "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
      "type": "prd",
      "title": "PRD",
      "workflowVersionNumber": 2,
      "documentVersion": 2,
      "createdAt": 1774600000000,
      "updatedAt": 1774600000000,
      "isCurrent": true
    },
    {
      "_id": "j57c8nncc4yqdggx75jfszhey9841qtp",
      "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
      "type": "prd",
      "title": "PRD",
      "workflowVersionNumber": 1,
      "documentVersion": 1,
      "createdAt": 1774502426874,
      "updatedAt": 1774502426874,
      "isCurrent": false
    }
  ]
}
```

---

### 4.6 Delete Artifact

**Endpoint:** `POST /api/artifacts/delete`

**Request Body:**

```json
{
  "artifactId": "j5781mg4jyba1xn963xh3q496984015f"
}
```

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/artifacts/delete" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{"artifactId": "j5781mg4jyba1xn963xh3q496984015f"}'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Artifact deleted."
}
```

---

## 5. Sharing

### 5.1 Create Share Link (Authenticated)

Creates a shareable link for one or more artifacts from a workflow.

**Endpoint:** `POST /api/share/create`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID to share |
| `artifactId` | string | No | Share specific artifact only |
| `artifactTypes` | string[] | No | Share specific artifact types |
| `expiresInDays` | number | No | Days until link expires (default: no expiry) |
| `createdBy` | string | No | Creator name/email |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/share/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "workflowId": "jd710czassbzt2mr66vvd9egas83nhcm",
    "artifactTypes": ["vision", "prd", "roadmap"],
    "expiresInDays": 30,
    "createdBy": "sunil@aicoe.io"
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "token": "994a3f5f59a44456b818f5f0374d9298",
  "url": "https://jovial-marmot-891.convex.site/share/994a3f5f59a44456b818f5f0374d9298",
  "message": "Share link created."
}
```

---

### 5.2 Access Shared Link (Public)

**Public endpoint — No authentication required.**

**Endpoint:** `GET /api/share`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `token` | string | **Yes** | Share token from create response |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/share?token=994a3f5f59a44456b818f5f0374d9298"
```

**Response (200 OK):**

```json
{
  "workflow": {
    "_id": "jd710czassbzt2mr66vvd9egas83nhcm",
    "workflowName": "grocery",
    "productName": "grocery"
  },
  "artifacts": [
    {
      "type": "vision",
      "title": "Vision & Strategy",
      "content": "...",
      "workflowVersionNumber": 1
    }
  ]
}
```

**Response (404 Not Found):**

```json
{
  "error": "not_found"
}
```

**Response (410 Gone - Expired/Revoked):**

```json
{
  "error": "expired"
}
```

```json
{
  "error": "revoked"
}
```

---

## 6. User Management

### 6.1 Get User Profile

**Endpoint:** `GET /api/users/profile`

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/users/profile" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "user": {
    "userId": "js718pq54wyv5het3rx9ayezr981cpbr",
    "email": "sunil@aicoe.io",
    "name": "Sunil",
    "role": "admin",
    "hasCompletedOnboarding": true,
    "organisation": "AICOE",
    "jobTitle": "Engineer",
    "createdAt": 1774500000000,
    "lastSeen": 1775029000000
  }
}
```

---

### 6.2 Complete Onboarding

**Endpoint:** `POST /api/users/onboarding`

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/users/onboarding" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Onboarding completed."
}
```

---

### 6.3 Get Progress

**Endpoint:** `GET /api/progress/get`

**Query Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `workflowId` | string | **Yes** | Workflow ID |

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/progress/get?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "progress": {
    "_id": "j57progress001",
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "userId": "js718pq54wyv5het3rx9ayezr981cpbr",
    "currentStep": 9,
    "totalSteps": 20,
    "currentAgent": "agent-09-techArchitecture",
    "message": "Generating technical architecture document...",
    "percentage": 45,
    "updatedAt": 1775029150000
  }
}
```

---

### 6.4 List Agent Configurations

**Endpoint:** `GET /api/agent-configs/list`

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/agent-configs/list" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "configs": [
    {
      "_id": "agent-config-01",
      "agentId": "agent-01-vision",
      "name": "Vision Agent",
      "systemPrompt": "You are an expert product strategist...",
      "isActive": true,
      "maxRetries": 3,
      "timeoutSeconds": 60
    }
  ]
}
```

---

## 7. API Key Management

### 7.1 List API Keys

**Endpoint:** `GET /api/keys`

**Example Request:**

```bash
curl -X GET "https://jovial-marmot-891.convex.site/api/keys" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL"
```

**Response (200 OK):**

```json
{
  "success": true,
  "apiKeys": [
    {
      "_id": "key123",
      "userId": "js718pq54wyv5het3rx9ayezr981cpbr",
      "name": "Test Key",
      "key": "TnpdJ4NSJXTNDG7dknB7gGZL",
      "createdAt": 1774500000000,
      "expiresAt": 1783137600000,
      "lastUsedAt": 1775029000000,
      "isRevoked": false,
      "isExpired": false
    }
  ]
}
```

---

### 7.2 Create API Key

**Endpoint:** `POST /api/keys/create`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `name` | string | **Yes** | Name/label for the API key |
| `expiresInDays` | number | No | Days until key expires (default: 365) |

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/keys/create" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{
    "name": "Production API Key",
    "expiresInDays": 90
  }'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "API key created. Save it now — it won't be shown again.",
  "apiKey": "Abc123Xyz789Def456Ghi789Jkl012Mno345"
}
```

> ⚠️ **Important:** The full API key is only returned once at creation time. Store it securely immediately.

---

### 7.3 Revoke API Key

**Endpoint:** `POST /api/keys/revoke`

**Request Body:**

```json
{
  "apiKeyId": "key123"
}
```

**Example Request:**

```bash
curl -X POST "https://jovial-marmot-891.convex.site/api/keys/revoke" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TnpdJ4NSJXTNDG7dknB7gGZL" \
  -d '{"apiKeyId": "key123"}'
```

**Response (200 OK):**

```json
{
  "success": true,
  "message": "API key revoked."
}
```

---

## 8. Utility Endpoints

### 8.1 Health Check

Use any authenticated endpoint with an invalid or expired key to verify connectivity.

### 8.2 CORS Preflight

All endpoints support `OPTIONS` method for CORS preflight requests.

```bash
curl -X OPTIONS "https://jovial-marmot-891.convex.site/api/workflows" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Authorization, Content-Type"
```

**Response (204 No Content):**

```
(Empty body with CORS headers)
```

---

## 9. Error Codes

### HTTP Status Codes

| Status | Meaning |
|--------|---------|
| `200` | Success |
| `204` | Success (No Content) |
| `400` | Bad Request — Invalid parameters or validation error |
| `401` | Unauthorized — Missing or invalid API key |
| `404` | Not Found — Resource does not exist |
| `410` | Gone — Share link expired or revoked |
| `500` | Internal Server Error |

### API Error Response Format

```json
{
  "success": false,
  "error": "Descriptive error message here."
}
```

### Common Errors

| Error Message | Cause |
|---------------|-------|
| `Invalid, revoked, or expired API key.` | API key is wrong, revoked, or past expiry |
| `workflowId is required.` | Missing `workflowId` parameter |
| `Workflow not found.` | `workflowId` does not exist in database |
| `Invalid type. Must be one of: ...` | Document type not in the allowed list |
| `ArgumentValidationError: Value does not match validator` | `workflowId` is not a valid Convex ID format |

---

## 10. Complete End-to-End Workflow

> 📖 **For the complete quick start guide with bash scripts, see [Quick Start - Generate 20 Documents in 3 Steps](#quick-start--generate-20-documents-in-3-steps) at the top of this document.**

### Continue/Update Existing Workflow (Regenerate with Changes)

```bash
# After initial generation, regenerate documents with new/changed requirements

# Step 1: Get existing workflow ID
curl -X GET "https://jovial-marmot-891.convex.site/api/workflows" \
  -H "Authorization: Bearer YOUR_API_KEY"
# Find the workflowId from the response

# Step 2: Update the transcript with new/changed requirements
curl -X POST "https://jovial-marmot-891.convex.site/api/workflows/update-transcript" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "transcript": "Previous requirements... PLUS new changes: Add multi-vendor marketplace support, integrate with Shopify API, and add mobile app support for iOS and Android."
  }'

# Step 3: Continue workflow (resets all executions and regenerates)
curl -X POST "https://jovial-marmot-891.convex.site/api/documents/continue" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "changeSummary": "Add multi-vendor marketplace, Shopify integration, and mobile apps",
    "createdBy": "product-manager@company.com"
  }'
# Response: { "success": true, "affectedArtifacts": [20 items], "summary": "20 documents will be updated", ... }

# Step 4: Poll until complete
curl -X GET "https://jovial-marmot-891.convex.site/api/pipeline/status?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft" \
  -H "Authorization: Bearer YOUR_API_KEY"

# Step 5: Export updated documents
curl -X GET "https://jovial-marmot-891.convex.site/api/documents/export?workflowId=jd7f34z6nq7ppfyhrxh0rfre8n8416ft&format=markdown" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -o Updated_Documents.md
```

### Single Document Generation (Specific Document Only)

```bash
# Generate just one specific document without running the full pipeline

curl -X POST "https://jovial-marmot-891.convex.site/api/documents/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "workflowId": "jd7f34z6nq7ppfyhrxh0rfre8n8416ft",
    "type": "prd"
  }'
# Valid types: vision, personas, roadmap, gtm, useCases, uiFlows, syntheticData,
#              prd, techArchitecture, databaseDesign, apiDesign, securitySpec,
#              testingStrategy, devops, mockup, styleGuide, brd,
#              functionalRequirements, bom, implementationPlan
```

---

## 11. Environment & Deployment

### Convex Deployment Info

| Environment | Deployment ID | Site URL |
|-------------|---------------|----------|
| Development | `jovial-marmot-891` | `https://jovial-marmot-891.convex.site` |
| Production | `benevolent-cardinal-715` | TBD |

### Deploying to Production

```bash
cd /Users/sunil/Desktop/Genesis-Voice-Agent

# Deploy to production
npx convex deploy

# After deployment, update the base URL in your client:
# Production URL: https://benevolent-cardinal-715.convex.cloud/api
```

### API Base URLs

| Environment | Base URL |
|-------------|----------|
| Development | `https://jovial-marmot-891.convex.site/api` |
| Production | `https://benevolent-cardinal-715.convex.cloud/api` |

---

## 12. Rate Limits & Best Practices

### Rate Limits
- No strict rate limits currently enforced
- For production, consider implementing client-side rate limiting

### Best Practices

1. **Store API Keys Securely** — Never commit API keys to version control. Use environment variables:
   ```bash
   export GENESIS_API_KEY="your-api-key-here"
   ```

2. **Poll Intervals** — Poll `/api/pipeline/status` every 5-10 seconds:
   ```javascript
   const pollStatus = async (workflowId) => {
     while (true) {
       const status = await fetch(`/api/pipeline/status?workflowId=${workflowId}`);
       const data = await status.json();
       if (data.isComplete) break;
       await sleep(5000); // Wait 5 seconds
     }
   };
   ```

3. **Handle Errors** — Implement retry logic for transient failures:
   ```javascript
   const fetchWithRetry = async (url, options, retries = 3) => {
     for (let i = 0; i < retries; i++) {
       try {
         const res = await fetch(url, options);
         if (!res.ok) throw new Error(`HTTP ${res.status}`);
         return await res.json();
       } catch (err) {
         if (i === retries - 1) throw err;
         await sleep(1000 * Math.pow(2, i)); // Exponential backoff
       }
     }
   };
   ```

4. **Use Webhooks (Future)** — For real-time updates, consider adding webhook support to receive push notifications when pipeline stages complete.

---

*Document generated: 2026-04-01 | Genesis Voice Agent API v1.0.0*
