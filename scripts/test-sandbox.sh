#!/usr/bin/env bash
set -euo pipefail

BASE="https://money-scout-cws-license.ab-claudecodegate.workers.dev/demo/v1/licenses"
KEY="38b1460a-5104-4067-a91d-77b872934d51"

echo "1) Activate..."
ACT=$(curl -sS -X POST "$BASE/activate" -d "license_key=$KEY&instance_name=CLI-Verify")
echo "$ACT"

INST_ID=$(node -e 'const d = JSON.parse(process.argv[1]); if (!d.activated || !d.instance?.id) process.exit(1); console.log(d.instance.id);' "$ACT")

echo "2) Validate instance $INST_ID..."
VAL=$(curl -sS -X POST "$BASE/validate" -d "license_key=$KEY&instance_id=$INST_ID")
echo "$VAL"

echo "3) Deactivate instance $INST_ID..."
DEA=$(curl -sS -X POST "$BASE/deactivate" -d "license_key=$KEY&instance_id=$INST_ID")
echo "$DEA"
