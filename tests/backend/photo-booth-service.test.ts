import { test } from "node:test";
import assert from "node:assert/strict";

import {
  InMemoryPhotoBoothRepository,
  PhotoBoothService,
  type Clock,
  type FaceServiceGateway,
  type PrintDispatchAdapter,
  operationalDayFromTimestamp
} from "../../src/backend/domain/photo-booth-service.ts";

class FakeClock implements Clock {
  private current: Date;

  public constructor(seedIso: string) {
    this.current = new Date(seedIso);
  }

  public now(): Date {
    return new Date(this.current.getTime());
  }

  public set(iso: string): void {
    this.current = new Date(iso);
  }
}

const successGateway: FaceServiceGateway = {
  async search() {
    return [
      { photoId: "ph-a", faceScores: [0.92] },
      { photoId: "ph-b", faceScores: [0.76, 0.4] },
      { photoId: "ph-c", faceScores: [0.68] }
    ];
  }
};

function buildService(clock: FakeClock = new FakeClock("2026-05-02T12:00:00.000Z")) {
  return {
    clock,
    service: new PhotoBoothService(new InMemoryPhotoBoothRepository(), {
      maxCopiesPerPhoto: 20,
      faceServiceTimeoutMs: 30,
      clock
    })
  };
}

test("shell open access starts preview and reset clears session state", async () => {
  const { service } = buildService();

  const shell = service.startOpenAccessShell("sess-1");
  assert.deepEqual(shell, { openAccess: true, previewWindowOpen: true, sessionId: "sess-1" });

  const reset = service.resetSessionAfterPrintCompletion();
  assert.equal(reset.reset, true);
  assert.equal(reset.previousSessionId, "sess-1");
});

test("face search applies threshold, limit, confidence and multi-face eligibility", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-2");

  const response = await service.runFaceSearch(
    { sessionId: "sess-2", burstId: "burst-1", threshold: 0.7, limit: 2 },
    successGateway
  );

  assert.equal(response.degradedMode, false);
  assert.equal(response.candidates.length, 2);
  assert.deepEqual(
    response.candidates.map((candidate) => ({
      photoId: candidate.photoId,
      confidence: candidate.confidence,
      multiFace: candidate.multiFace
    })),
    [
      { photoId: "ph-a", confidence: "high", multiFace: false },
      { photoId: "ph-b", confidence: "medium", multiFace: true }
    ]
  );
});

test("manual identity confirmation is required before selection", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-3");
  await service.runFaceSearch({ sessionId: "sess-3", burstId: "burst-1", threshold: 0.6, limit: 5 }, successGateway);

  assert.throws(
    () => service.buildSelectionSummary([{ photoId: "ph-a", quantity: 1 }]),
    /Manual identity confirmation/
  );

  service.confirmIdentityManually();
  const summary = service.buildSelectionSummary([{ photoId: "ph-a", quantity: 1 }]);
  assert.equal(summary.totalCopies, 1);
});

test("degraded mode enters on camera failure and retry camera clears manual context", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-4");

  const failingGateway: FaceServiceGateway = {
    async search() {
      throw new Error("camera disconnected");
    }
  };

  const result = await service.runFaceSearch(
    { sessionId: "sess-4", burstId: "burst-2", threshold: 0.7, limit: 4 },
    failingGateway
  );

  assert.equal(result.degradedMode, true);
  const degraded = service.getDegradedModeState();
  assert.equal(degraded.active, true);
  assert.equal(degraded.reason, "camera");
  assert.equal(degraded.notificationShown, true);
  assert.equal(degraded.manualFallbackActive, true);

  const resumed = service.retryCamera();
  assert.equal(resumed.resumedFaceScan, true);
  const afterRetry = service.getDegradedModeState();
  assert.equal(afterRetry.active, false);
  assert.equal(afterRetry.manualFallbackActive, false);
});

test("timeout enters degraded mode without automatic retry", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-5");

  let calls = 0;
  const slowGateway: FaceServiceGateway = {
    async search() {
      calls += 1;
      await new Promise((resolve) => setTimeout(resolve, 100));
      return [];
    }
  };

  const result = await service.runFaceSearch(
    { sessionId: "sess-5", burstId: "burst-3", threshold: 0.7, limit: 4 },
    slowGateway
  );

  assert.equal(result.degradedMode, true);
  assert.equal(calls, 1);
});

test("selection enforces configurable max quantity", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-6");
  await service.runFaceSearch({ sessionId: "sess-6", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  assert.throws(
    () => service.buildSelectionSummary([{ photoId: "ph-a", quantity: 21 }]),
    /between 1 and 20/
  );

  const summary = service.buildSelectionSummary([
    { photoId: "ph-a", quantity: 2 },
    { photoId: "ph-b", quantity: 3 }
  ]);
  assert.equal(summary.totalCopies, 5);
});

test("order creation is idempotent and snapshot remains immutable after price changes", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-7");
  await service.runFaceSearch({ sessionId: "sess-7", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const first = await service.createPrintOrder({
    sessionId: "sess-7",
    idempotencyKey: "idem-1",
    selection: [{ photoId: "ph-a", quantity: 2 }],
    currentPriceByPhotoCents: { "ph-a": 1000 }
  });

  const second = await service.createPrintOrder({
    sessionId: "sess-7",
    idempotencyKey: "idem-1",
    selection: [{ photoId: "ph-a", quantity: 2 }],
    currentPriceByPhotoCents: { "ph-a": 3000 }
  });

  assert.equal(first.deduplicated, false);
  assert.equal(second.deduplicated, true);
  assert.equal(first.order.orderId, second.order.orderId);
  assert.equal(first.order.totalCents, 2000);
  assert.equal(second.order.totalCents, 2000);
  assert.equal(second.order.selectionSnapshot[0].unitPriceCents, 1000);
});

test("print dispatch failure moves order to pending and retry reuses same order id", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-8");
  await service.runFaceSearch({ sessionId: "sess-8", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const created = await service.createPrintOrder({
    sessionId: "sess-8",
    idempotencyKey: "idem-2",
    selection: [{ photoId: "ph-a", quantity: 1 }],
    currentPriceByPhotoCents: { "ph-a": 1200 }
  });

  const failingAdapter: PrintDispatchAdapter = {
    async dispatch() {
      return { ok: false };
    }
  };

  const successAdapter: PrintDispatchAdapter = {
    async dispatch() {
      return { ok: true };
    }
  };

  const pending = await service.dispatchPrint(created.order.orderId, failingAdapter);
  assert.equal(pending.status, "pending");

  const retried = await service.retryDispatch(created.order.orderId, successAdapter);
  assert.equal(retried.status, "printed");
});

test("payment only allows full amount and blocks manual adjustment once paid", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-9");
  await service.runFaceSearch({ sessionId: "sess-9", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const created = await service.createPrintOrder({
    sessionId: "sess-9",
    idempotencyKey: "idem-3",
    selection: [{ photoId: "ph-a", quantity: 2 }],
    currentPriceByPhotoCents: { "ph-a": 900 }
  });

  await service.confirmPrintManually(created.order.orderId);

  await assert.rejects(
    () =>
      service.registerPayment({
        orderId: created.order.orderId,
        method: "cash",
        amountCents: 100
      }),
    /full payment/
  );

  await service.registerPayment({
    orderId: created.order.orderId,
    method: "transfer",
    amountCents: 1800
  });

  await assert.rejects(() => service.applyManualAdjustment(created.order.orderId, 1500), /blocked for paid/);
});

test("cancel pending order requires confirmation and writes auditable state", async () => {
  const { service } = buildService();
  service.startOpenAccessShell("sess-10");
  await service.runFaceSearch({ sessionId: "sess-10", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const created = await service.createPrintOrder({
    sessionId: "sess-10",
    idempotencyKey: "idem-4",
    selection: [{ photoId: "ph-a", quantity: 1 }],
    currentPriceByPhotoCents: { "ph-a": 1100 }
  });

  const pendingAdapter: PrintDispatchAdapter = {
    async dispatch() {
      return { ok: false };
    }
  };

  await service.dispatchPrint(created.order.orderId, pendingAdapter);

  await assert.rejects(() => service.cancelPendingOrder(created.order.orderId, false), /requires explicit confirmation/);

  const cancelled = await service.cancelPendingOrder(created.order.orderId, true);
  assert.equal(cancelled.status, "cancelled");
});

test("pending tray is sorted by recency, non-blocking, and thumbnails are lazy-loaded", async () => {
  const { service, clock } = buildService(new FakeClock("2026-05-02T12:00:00.000Z"));
  service.startOpenAccessShell("sess-11");
  await service.runFaceSearch({ sessionId: "sess-11", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const orderA = await service.createPrintOrder({
    sessionId: "sess-11",
    idempotencyKey: "idem-5",
    selection: [{ photoId: "ph-a", quantity: 1 }],
    currentPriceByPhotoCents: { "ph-a": 1000 }
  });

  clock.set("2026-05-02T12:05:00.000Z");

  const orderB = await service.createPrintOrder({
    sessionId: "sess-11",
    idempotencyKey: "idem-6",
    selection: [{ photoId: "ph-b", quantity: 1 }],
    currentPriceByPhotoCents: { "ph-b": 1500 }
  });

  const pendingAdapter: PrintDispatchAdapter = {
    async dispatch() {
      return { ok: false };
    }
  };

  await service.dispatchPrint(orderA.order.orderId, pendingAdapter);
  await service.dispatchPrint(orderB.order.orderId, pendingAdapter);

  const tray = await service.getPendingTray(1, 10);
  assert.equal(tray[0].orderId, orderB.order.orderId);
  assert.equal(service.canStartNewSearchWithPendingOrders(), true);

  const detail = await service.getPendingTrayDetail(orderA.order.orderId);
  assert.equal(detail.orderId, orderA.order.orderId);
  assert.equal(detail.thumbnails.length, 1);
  assert.match(detail.thumbnails[0], /^thumb:\/\//);
});

test("daily report uses Buenos Aires operational day and local timestamps", async () => {
  const clock = new FakeClock("2026-05-03T02:30:00.000Z");
  const { service } = buildService(clock);
  service.startOpenAccessShell("sess-12");
  await service.runFaceSearch({ sessionId: "sess-12", burstId: "burst-1", threshold: 0.6, limit: 10 }, successGateway);
  service.confirmIdentityManually();

  const order = await service.createPrintOrder({
    sessionId: "sess-12",
    idempotencyKey: "idem-7",
    selection: [{ photoId: "ph-a", quantity: 2 }],
    currentPriceByPhotoCents: { "ph-a": 1000 }
  });

  await service.confirmPrintManually(order.order.orderId);
  await service.registerPayment({ orderId: order.order.orderId, method: "cash", amountCents: 2000 });

  const reportDay = operationalDayFromTimestamp(order.order.createdAtLocal);
  const report = await service.buildDailyReport(reportDay);

  assert.equal(report.operationalDay, reportDay);
  assert.equal(report.paidOrders, 1);
  assert.equal(report.totalsByMethod.cash, 2000);
  assert.equal(report.totalCents, 2000);
  assert.match(report.records[0].paidAtLocal, /-03:00$/);
});
