#!/bin/bash
# build-oss.sh — Build open source version of Genesis
#
# This script takes the private monorepo (genesis-core) and creates
# an open source version by:
# 1. Removing enterprise-only code
# 2. Replacing enterprise imports with stubs
# 3. Updating package.json for MIT license
# 4. Validating no proprietary code leaks
#
# Usage: ./scripts/build-oss.sh [--push]

set -euo pipefail

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🏗️  Genesis OSS Build${NC}"
echo "=================================="

# Configuration
SOURCE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
BUILD_DIR="${SOURCE_DIR}/.build/genesis-oss"
PUBLIC_REPO="https://github.com/AI-Centre-of-Excellence/genesis.git"
VERSION=$(cat "${SOURCE_DIR}/package.json" | grep '"version"' | head -1 | sed 's/.*: "//;s/".*//')

echo -e "${YELLOW}Source: ${SOURCE_DIR}${NC}"
echo -e "${YELLOW}Build: ${BUILD_DIR}${NC}"
echo -e "${YELLOW}Version: ${VERSION}${NC}"
echo ""

# Step 1: Clean build directory
echo -e "${GREEN}Step 1: Cleaning build directory...${NC}"
rm -rf "${BUILD_DIR}"
mkdir -p "${BUILD_DIR}"

# Step 2: Copy source
echo -e "${GREEN}Step 2: Copying source files...${NC}"
rsync -av --exclude='.git' \
          --exclude='node_modules' \
          --exclude='.next' \
          --exclude='.build' \
          --exclude='*.log' \
          "${SOURCE_DIR}/" "${BUILD_DIR}/"

# Step 3: Remove enterprise code
echo -e "${GREEN}Step 3: Removing enterprise code...${NC}"
rm -rf "${BUILD_DIR}/src/enterprise" 2>/dev/null || true
rm -rf "${BUILD_DIR}/convex/enterprise" 2>/dev/null || true
rm -rf "${BUILD_DIR}/app/api/v1" 2>/dev/null || true

# Step 4: Create enterprise stubs
echo -e "${GREEN}Step 4: Creating enterprise stubs...${NC}"
mkdir -p "${BUILD_DIR}/src/stubs"

cat > "${BUILD_DIR}/src/stubs/enterprise.ts" << 'STUB_EOF'
/**
 * Enterprise Feature Gate
 * 
 * This module provides stubs for enterprise-only features.
 * When an enterprise feature is accessed in the open source version,
 * it throws a helpful error directing users to the enterprise offering.
 */

export function requireEnterprise(feature: string): never {
  throw new Error(
    `${feature} is a Genesis Enterprise feature.\n` +
    `Visit https://aicoe.io/genesis to learn more about enterprise features.\n` +
    `Or contact support@aicoe.io for a free trial.`
  );
}

export function isEnterpriseAvailable(): boolean {
  return false;
}

// Stub implementations for enterprise features
export const organizationService = {
  create: () => requireEnterprise("Organization Management"),
  get: () => requireEnterprise("Organization Management"),
  update: () => requireEnterprise("Organization Management"),
};

export const billingService = {
  getUsage: () => requireEnterprise("Billing & Usage Metering"),
  createCheckout: () => requireEnterprise("Billing & Usage Metering"),
  getSubscription: () => requireEnterprise("Billing & Usage Metering"),
};

export const apiGatewayService = {
  createToken: () => requireEnterprise("API Gateway"),
  validateToken: () => requireEnterprise("API Gateway"),
  rateLimit: () => requireEnterprise("API Gateway"),
};

export const ssoService = {
  login: () => requireEnterprise("SSO Authentication"),
  callback: () => requireEnterprise("SSO Authentication"),
};
STUB_EOF

# Step 5: Replace enterprise imports with stubs
echo -e "${GREEN}Step 5: Replacing enterprise imports...${NC}"
find "${BUILD_DIR}" -name "*.ts" -o -name "*.tsx" | while read -r file; do
  sed -i 's|from ".*enterprise.*"|from "../stubs/enterprise"|g' "$file" 2>/dev/null || true
  sed -i "s|from '.*enterprise.*'|from '../stubs/enterprise'|g" "$file" 2>/dev/null || true
done

# Step 6: Update package.json
echo -e "${GREEN}Step 6: Updating package.json...${NC}"
cd "${BUILD_DIR}"

# Remove private flag and add license
if command -v jq &> /dev/null; then
  jq '.private = false | .license = "MIT" | .repository = "https://github.com/AI-Centre-of-Excellence/genesis"' package.json > tmp.json
  mv tmp.json package.json
else
  sed -i 's/"private": true/"private": false/' package.json
  sed -i 's/"license": "UNLICENSED"/"license": "MIT"/' package.json
fi

# Step 7: Add MIT LICENSE
echo -e "${GREEN}Step 7: Adding MIT LICENSE...${NC}"
cat > "${BUILD_DIR}/LICENSE" << 'LICENSE_EOF'
MIT License

Copyright (c) 2026 AI Centre of Excellence (AICOE)

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
LICENSE_EOF

# Step 8: Remove build scripts and enterprise docs
echo -e "${GREEN}Step 8: Cleaning up...${NC}"
rm -f "${BUILD_DIR}/scripts/build-oss.sh"
rm -f "${BUILD_DIR}/scripts/publish-oss.sh"
rm -f "${BUILD_DIR}/.enterprise-gate"
rm -f "${BUILD_DIR}/.oss-exclude"
rm -rf "${BUILD_DIR}/docs/api"  # API spec is enterprise

# Step 9: Validate no proprietary code
echo -e "${GREEN}Step 9: Validating no proprietary code leaks...${NC}"
PROPRIETARY_PATTERNS=(
  "requireEnterprise"
  "billingService"
  "organizationService"
  "apiGatewayService"
  "ssoService"
  "stripe"
  "lemonsqueezy"
)

LEAKS=0
for pattern in "${PROPRIETARY_PATTERNS[@]}"; do
  # Check if pattern exists outside of stubs
  if grep -r "$pattern" "${BUILD_DIR}" --include="*.ts" --include="*.tsx" \
    | grep -v "stubs/enterprise" \
    | grep -v "node_modules" \
    | grep -v ".build" > /dev/null 2>&1; then
    echo -e "${RED}  ⚠️  Potential leak: $pattern${NC}"
    LEAKS=$((LEAKS + 1))
  fi
done

if [ $LEAKS -gt 0 ]; then
  echo -e "${RED}❌ Validation failed: $LEAKS potential leaks found${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Validation passed: No proprietary code detected${NC}"

# Step 10: Summary
echo ""
echo "=================================="
echo -e "${GREEN}✅ OSS Build Complete!${NC}"
echo "=================================="
echo ""
echo "Build directory: ${BUILD_DIR}"
echo "Version: ${VERSION}"
echo ""

# Push if requested
if [ "${1:-}" = "--push" ]; then
  echo -e "${GREEN}Pushing to public repository...${NC}"
  cd "${BUILD_DIR}"
  git init
  git remote add origin "${PUBLIC_REPO}" 2>/dev/null || git remote set-url origin "${PUBLIC_REPO}"
  git add -A
  git commit -m "Genesis v${VERSION} — Open Source Release"
  git push -f origin main
  echo -e "${GREEN}✅ Pushed to ${PUBLIC_REPO}${NC}"
else
  echo "To push: ./scripts/build-oss.sh --push"
fi
