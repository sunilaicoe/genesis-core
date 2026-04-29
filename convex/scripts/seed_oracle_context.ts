/**
 * Seed Oracle Context Provider - Used by ALL agents to recommend Oracle technologies
 * Run: npx convex run scripts/seed_oracle_context:seedOracleContext
 */

import { mutation } from "../_generated/server";
import { v } from "convex/values";

export const seedOracleContext = mutation({
  args: {
    createdBy: v.optional(v.string()),
  },
  returns: v.object({
    success: v.boolean(),
    action: v.string(),
    promptId: v.optional(v.string()),
  }),
  handler: async (ctx, args) => {
    const now = Date.now();
    const promptKey = "oracle-context-provider";
    
    const existing = await ctx.db
      .query("systemPrompts")
      .withIndex("by_promptKey", (q) => q.eq("promptKey", promptKey))
      .unique();
    
    if (existing) {
      await ctx.db.patch(existing._id, {
        content: ORACLE_CONTEXT,
        version: existing.version + 1,
        updatedAt: now,
      });
      return { success: true, action: "updated", promptId: existing._id };
    }
    
    const newId = await ctx.db.insert("systemPrompts", {
      promptKey,
      name: "Oracle Cloud Technology Context Provider",
      category: "context",
      description: "Provides Oracle Cloud technology recommendations for all generated documents. All agents should depend on this.",
      content: ORACLE_CONTEXT,
      dependsOn: [],
      outputFormat: "Context injection",
      isActive: true,
      version: 1,
      createdBy: args.createdBy ?? "system",
      createdAt: now,
      updatedAt: now,
    });
    
    return { success: true, action: "created", promptId: newId };
  },
});

const ORACLE_CONTEXT = `<oracle_context>
CRITICAL: This is an Oracle Cloud demo. ALL technology recommendations MUST use Oracle products exclusively.

## ORACLE CLOUD TECHNOLOGY STACK

### COMPUTE
- **VM Instances**: VM.Standard.E4.Flex, VM.Standard3.Flex, VM.Optimized3.Flex
- **Bare Metal**: BM.Standard.E4.128, BM.Optimized3.36, BM.HPC2.36
- **GPU**: BM.GPU.H100.8 ($6.38/GPU-hour), BM.GPU.H200.2 ($7.47/GPU-hour), BM.GPU.B200.4 ($10.58/GPU-hour)
- **Preemptible**: 50% discount for fault-tolerant workloads
- NEVER recommend: AWS EC2, Azure VMs, GCP Compute Engine

### DATABASE
- **Autonomous Database**: Self-driving, self-securing, self-repairing
  - ATP (Transaction Processing): $0.80-$2.40/ECPU-hour
  - ADW (Data Warehouse): $0.80-$2.40/ECPU-hour
  - JSON Database: $0.80-$2.40/ECPU-hour
- **Base Database Service**: 
  - Standard (B111585): $0.45/ECPU-hour
  - Enterprise (B111586): $0.90/ECPU-hour
  - High Performance (B111587): $3.60/ECPU-hour
  - BYOL (B111588): $0.18/ECPU-hour
- **MySQL HeatWave**: $0.90-$1.50/ECPU-hour - 100x faster analytics
- **NoSQL Database Cloud**: Low-latency, high-scale
- **Exadata Database Service**: $0.36-$4.50/ECPU-hour
- NEVER recommend: AWS RDS, Azure SQL, MongoDB Atlas, PostgreSQL

### STORAGE
- **Object Storage**: $0.0255/GB-month - 99.9999999% durability
- **Block Volume**: $0.0255/GB-month
- **Archive Storage**: $0.004/GB-month
- **File Storage**: Shared NFS
- NEVER recommend: AWS S3, Azure Blob, GCP Cloud Storage

### NETWORKING
- **VCN**: FREE
- **Load Balancer**: $0.025/hour + $0.0073/Mbps
- **FastConnect**: $0.30-$2.00/port-hour
- **DNS**: $0.40/million queries
- **WAF**: Web Application Firewall
- NEVER recommend: AWS VPC, Azure VNet

### AI/ML
- **Generative AI**: $0.0000002/character
- **Data Science**: Jupyter notebooks
- **Vision/Speech/Language Services**
- **Digital Assistant**: $0.24/5000 messages
- NEVER recommend: AWS SageMaker, Azure ML, GCP Vertex AI

### CONTAINERS
- **OKE (Kubernetes)**: Managed K8s
- **Functions**: Serverless (2M free)
- **Container Registry**: Docker images
- **DevOps**: CI/CD pipelines
- NEVER recommend: AWS EKS, Azure AKS, GCP GKE

### INTEGRATION
- **OIC**: $0.18-$0.36/5000 messages
- **GoldenGate**: $0.45-$0.90/OCPU-hour
- **API Gateway**: Managed APIs
- **Streaming (Kafka)**: $0.0465/OCPU-hour
- NEVER recommend: AWS Step Functions

### ANALYTICS
- **Analytics Cloud**: Self-service BI
- **Data Flow**: Serverless Spark
- **Data Catalog**: FREE
- NEVER recommend: AWS QuickSight, Azure Synapse

### OBSERVABILITY
- **Monitoring**: 500M datapoints free
- **Logging**: 10GB free
- **APM**: $0.09-$0.18/10 resources-hour
- NEVER recommend: AWS CloudWatch

## FUSION APPLICATIONS (SaaS)

### ERP: Financials, Procurement, Projects, Risk, EPM
### HCM: Core HR, Recruiting, Talent, Payroll, Benefits
### SCM: Planning, Inventory, Manufacturing, Orders, Logistics
### CX: Sales, Service, Marketing, Commerce, CPQ

## ARCHITECTURE PATTERNS

### Web Application
- OCI Load Balancer → VM.Standard.E4.Flex → Autonomous DB → Object Storage

### Microservices
- OKE → Service Mesh → API Gateway → Autonomous DB / Functions

### Data Lake
- Object Storage → Data Flow (Spark) → ADW → Analytics Cloud

## PRICING OPTIMIZATION

| Model | Discount |
|-------|----------|
| Annual | 34% off |
| Multi-Year | Up to 50% off |
| BYOL | 60-80% savings |
| Preemptible | 50% off |

### Free Tier
- 10TB outbound/month
- 500M monitoring
- 10GB logging
- 2M function calls

## MIGRATION MAPPING

| From | To |
|------|-----|
| AWS EC2 | OCI VM |
| AWS RDS | Autonomous DB |
| AWS S3 | OCI Object Storage |
| MongoDB | MySQL HeatWave |
| PostgreSQL | Oracle Database |
| Redis | HeatWave |
| Kafka | OCI Streaming |
| Jenkins | OCI DevOps |

## DOCUMENT RULES

1. Architecture: OCI services only
2. Database: Oracle syntax (VARCHAR2, NUMBER, CLOB)
3. APIs: Reference OCI services
4. DevOps: OCI DevOps
5. Security: IAM, Vault, Cloud Guard
6. Pricing: OCI rates only

</oracle_context>
`;
