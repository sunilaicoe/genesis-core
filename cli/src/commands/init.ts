/**
 * @module commands/init
 * @description Init command — initialize a new Genesis project
 */

import { Command } from "commander";
import * as fs from "fs";
import * as path from "path";

const TEMPLATE_CONFIG = `{
  "name": "my-genesis-project",
  "domain": "software",
  "compliance": [],
  "cloud_provider": null,
  "artifacts": [
    "vision-statement",
    "use-cases",
    "user-personas",
    "brd",
    "prd",
    "architecture",
    "implementation-plan"
  ],
  "agent_config": {
    "max_delegation_depth": 2,
    "parallel_execution": true,
    "contract_verification": true,
    "human_gates": true
  }
}`;

const TEMPLATE_TRANSCRIPT = `# Product Description

Describe your product here. Be specific about:
- What problem does it solve?
- Who is the target audience?
- What are the key features?
- Any compliance requirements (HIPAA, PCI-DSS, GDPR)?
- Preferred cloud provider (AWS, GCP, Azure)?
- Tech stack preferences?

## Example

We're building a healthcare patient portal that allows patients to:
- Book appointments online
- View medical records
- Chat with doctors
- Receive prescription reminders

The platform must be HIPAA compliant and run on AWS.
We prefer React for frontend and Node.js for backend.
`;

export const initCommand = new Command("init")
  .description("Initialize a new Genesis project")
  .option("-n, --name <name>", "Project name", "my-genesis-project")
  .option("-d, --domain <domain>", "Default domain", "software")
  .action((options) => {
    const projectDir = path.join(process.cwd(), options.name);

    if (fs.existsSync(projectDir)) {
      console.error(`Error: Directory "${options.name}" already exists`);
      process.exit(1);
    }

    console.log(`\n🚀 Initializing Genesis project: ${options.name}\n`);

    // Create directory structure
    fs.mkdirSync(projectDir, { recursive: true });
    fs.mkdirSync(path.join(projectDir, "transcripts"), { recursive: true });
    fs.mkdirSync(path.join(projectDir, "output"), { recursive: true });

    // Write config
    const config = JSON.parse(TEMPLATE_CONFIG);
    config.name = options.name;
    config.domain = options.domain;
    fs.writeFileSync(
      path.join(projectDir, "genesis.config.json"),
      JSON.stringify(config, null, 2)
    );

    // Write template transcript
    fs.writeFileSync(
      path.join(projectDir, "transcripts", "example.md"),
      TEMPLATE_TRANSCRIPT
    );

    // Write README
    fs.writeFileSync(
      path.join(projectDir, "README.md"),
      `# ${options.name}

A Genesis project for generating production-ready documentation.

## Quick Start

1. Describe your product in \`transcripts/example.md\`
2. Run \`genesis trigger transcripts/example.md\`
3. Artifacts will be saved to \`output/\`

## Configuration

Edit \`genesis.config.json\` to customize:
- Domain (software, healthcare, fintech, marketing, legal, research)
- Compliance standards (HIPAA, PCI-DSS, GDPR)
- Cloud provider (AWS, GCP, Azure)
- Artifact types to generate

## Commands

\`\`\`bash
# Trigger generation
genesis trigger transcripts/example.md

# Watch for completion
genesis trigger transcripts/example.md --watch

# List sessions
genesis sessions list

# Download artifacts
genesis artifacts download <session-id>
\`\`\`
`
    );

    console.log(`✅ Project initialized at ./${options.name}/\n`);
    console.log(`📁 Structure:`);
    console.log(`   ${options.name}/`);
    console.log(`   ├── genesis.config.json    # Project configuration`);
    console.log(`   ├── README.md              # Documentation`);
    console.log(`   ├── transcripts/           # Product descriptions`);
    console.log(`   │   └── example.md         # Template`);
    console.log(`   └── output/                # Generated artifacts`);
    console.log(`\n📋 Next steps:`);
    console.log(`   1. cd ${options.name}`);
    console.log(`   2. Edit transcripts/example.md with your product description`);
    console.log(`   3. genesis login`);
    console.log(`   4. genesis trigger transcripts/example.md`);
  });
