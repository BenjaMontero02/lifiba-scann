import { test } from "node:test";
import assert from "node:assert/strict";

import { ERROR_COPY } from "../../src/frontend/api/contracts-client.ts";
import { CONTRACT_MANIFEST_V1 } from "../../src/shared/contracts/v1/index.ts";

test("frontend contains human copy for every domain error code", () => {
  for (const code of CONTRACT_MANIFEST_V1.domainErrorCodes) {
    assert.ok(ERROR_COPY[code], `missing copy for ${code}`);
    assert.ok(ERROR_COPY[code].title.length > 0);
    assert.ok(ERROR_COPY[code].description.length > 0);
  }
});
