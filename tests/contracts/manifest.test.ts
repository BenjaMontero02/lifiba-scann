import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

import { CONTRACT_MANIFEST_V1, CONTRACT_VERSION } from "../../src/shared/contracts/v1/index.ts";

test("contract manifest is versioned", () => {
  assert.equal(CONTRACT_MANIFEST_V1.version, "v1.0.0");
  assert.equal(CONTRACT_VERSION, "v1.0.0");
});

test("schema contains same error codes as manifest", () => {
  const raw = readFileSync(
    new URL("../../src/shared/contracts/v1/http-contract.schema.json", import.meta.url),
    "utf8"
  );
  const schema = JSON.parse(raw) as {
    properties: {
      errorEnvelope: {
        properties: {
          error: {
            properties: {
              code: {
                enum: string[];
              };
            };
          };
        };
      };
    };
  };
  const codesInSchema = schema.properties.errorEnvelope.properties.error.properties.code.enum;
  assert.deepEqual(codesInSchema, [...CONTRACT_MANIFEST_V1.domainErrorCodes]);
});
