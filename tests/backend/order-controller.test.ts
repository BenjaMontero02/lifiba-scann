import { test } from "node:test";
import assert from "node:assert/strict";

import { InMemoryOrderRepository } from "../../src/backend/domain/order-repository.ts";
import { OrderService } from "../../src/backend/domain/order-service.ts";
import { OrderController } from "../../src/backend/http/order-controller.ts";

test("createOrder returns 201 with typed payload", async () => {
  const controller = new OrderController(new OrderService(new InMemoryOrderRepository()));

  const response = await controller.createOrder({
    sessionId: "sess-001",
    idempotencyKey: "idem-001",
    pricePerPhotoCents: 2000,
    selection: [{ photoId: "ph-1", quantity: 2 }]
  });

  assert.equal(response.statusCode, 201);
  assert.equal("version" in response.body, true);
  if ("error" in response.body) {
    assert.fail("expected success payload");
  }
  assert.equal(response.body.status, "created");
  assert.equal(response.body.totalCents, 4000);
});

test("createOrder rejects unknown DTO fields", async () => {
  const controller = new OrderController(new OrderService(new InMemoryOrderRepository()));

  const response = await controller.createOrder({
    sessionId: "sess-001",
    idempotencyKey: "idem-002",
    pricePerPhotoCents: 2000,
    selection: [{ photoId: "ph-1", quantity: 2 }],
    evilField: "nope"
  });

  assert.equal(response.statusCode, 400);
  assert.equal("error" in response.body, true);
  if (!("error" in response.body)) {
    assert.fail("expected error payload");
  }
  assert.equal(response.body.error.code, "VALIDATION_ERROR");
});

test("duplicate order maps deterministically to 409 ORDER_DUPLICATE", async () => {
  const controller = new OrderController(new OrderService(new InMemoryOrderRepository()));
  const payload = {
    sessionId: "sess-001",
    idempotencyKey: "idem-003",
    pricePerPhotoCents: 2000,
    selection: [{ photoId: "ph-1", quantity: 1 }]
  };

  await controller.createOrder(payload);
  const second = await controller.createOrder(payload);

  assert.equal(second.statusCode, 409);
  if (!("error" in second.body)) {
    assert.fail("expected error payload");
  }
  assert.equal(second.body.error.code, "ORDER_DUPLICATE");
});
