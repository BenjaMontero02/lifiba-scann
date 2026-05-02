import { useMemo, useState } from "react";
import { ERROR_COPY } from "../../api/contracts-client.ts";
import type { DomainErrorCode } from "../../../shared/contracts/v1/index.ts";

const ALL_CODES = Object.keys(ERROR_COPY) as DomainErrorCode[];
const MAX_COPIES = 20;

const INITIAL_SELECTION = [
  { photoId: "ph-a", quantity: 2, unitPriceCents: 1000 },
  { photoId: "ph-b", quantity: 1, unitPriceCents: 1500 }
];

const INITIAL_PENDING = [
  {
    orderId: "ord_recent_001",
    localDateTime: "2026-05-02T11:21:00-03:00",
    totalCopies: 3,
    totalCents: 3500,
    status: "pending",
    thumbnails: ["thumb://ph-a", "thumb://ph-b"]
  },
  {
    orderId: "ord_recent_000",
    localDateTime: "2026-05-02T10:44:00-03:00",
    totalCopies: 2,
    totalCents: 2000,
    status: "pending",
    thumbnails: ["thumb://ph-c"]
  }
] as const;

export function App() {
  const [selectedCode, setSelectedCode] = useState<DomainErrorCode>("VALIDATION_ERROR");
  const [identityConfirmed, setIdentityConfirmed] = useState(false);
  const [degradedMode, setDegradedMode] = useState(false);
  const [selection, setSelection] = useState(INITIAL_SELECTION);
  const [selectedPendingOrder, setSelectedPendingOrder] = useState<string>(INITIAL_PENDING[0].orderId);
  const [showEmptyReport, setShowEmptyReport] = useState(false);

  const selectedErrorCopy = useMemo(() => ERROR_COPY[selectedCode], [selectedCode]);

  const pendingSummary = useMemo(
    () => [...INITIAL_PENDING].sort((a, b) => (a.localDateTime < b.localDateTime ? 1 : -1)),
    []
  );

  const selectedPendingDetail = useMemo(
    () => pendingSummary.find((item) => item.orderId === selectedPendingOrder) ?? pendingSummary[0],
    [pendingSummary, selectedPendingOrder]
  );

  const selectionTotals = useMemo(() => {
    const totalCopies = selection.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = selection.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
    return { totalCopies, totalCents };
  }, [selection]);

  const selectionInvalid = selection.some((item) => item.quantity < 1 || item.quantity > MAX_COPIES);

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_18%_20%,#3a2517_0%,transparent_55%),radial-gradient(circle_at_82%_80%,#26382f_0%,transparent_60%),linear-gradient(145deg,#151310,#1f1a15)] px-4 py-8 text-[var(--text-main)] sm:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-45 [background-image:radial-gradient(rgba(255,255,255,0.05)_0.5px,transparent_0.5px)] [background-size:3px_3px]" />

      <section className="mx-auto grid w-full max-w-6xl gap-4 border border-[var(--line)] bg-black/25 p-5 backdrop-blur-md sm:grid-cols-2 sm:p-8">
        <article className="border border-[var(--card-strong)] bg-black/35 p-4">
          <p className="text-[0.72rem] uppercase tracking-[0.15em] text-[var(--accent-soft)]">Shell Operativa</p>
          <h1 className="mt-2 font-['Fraunces',serif] text-3xl leading-tight">Acceso abierto + vista jugador</h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Sesion activa sin login. La segunda pantalla queda sincronizada y puede resetearse al cierre de impresion.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <Badge label="Open Access" tone="ok" />
            <Badge label="Preview Window: ON" tone="ok" />
            <Badge label={identityConfirmed ? "Identity: Confirmed" : "Identity: Pending"} tone={identityConfirmed ? "ok" : "warn"} />
            <Badge label={degradedMode ? "Face Mode: Degraded" : "Face Mode: Normal"} tone={degradedMode ? "warn" : "ok"} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ActionButton onClick={() => setIdentityConfirmed((value) => !value)}>
              {identityConfirmed ? "Clear identity" : "Confirm identity"}
            </ActionButton>
            <ActionButton onClick={() => setDegradedMode((value) => !value)}>
              {degradedMode ? "Retry camera" : "Simulate camera fail"}
            </ActionButton>
          </div>
        </article>

        <article className="border border-[var(--card-strong)] bg-black/35 p-4">
          <p className="text-[0.72rem] uppercase tracking-[0.15em] text-[var(--accent-soft)]">Face Search / Error Copy</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Selector de mensajes de error tipados para modo normal/degradado con timeout de 20s sin retry automatico.
          </p>
          <label htmlFor="error-code" className="mt-4 block text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
            Error code
          </label>
          <select
            id="error-code"
            value={selectedCode}
            onChange={(event) => setSelectedCode(event.target.value as DomainErrorCode)}
            className="mt-1 w-full border border-[var(--line)] bg-black/55 px-3 py-2 text-sm text-[var(--text-main)]"
          >
            {ALL_CODES.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
          <div className="mt-3 border border-[var(--line)] bg-white/5 p-3 text-sm">
            <p className="text-[0.7rem] uppercase tracking-[0.12em] text-[var(--accent-soft)]">{selectedCode}</p>
            <p className="mt-1 font-semibold">{selectedErrorCopy.title}</p>
            <p className="text-[var(--text-muted)]">{selectedErrorCopy.description}</p>
          </div>
        </article>

        <article className="border border-[var(--card-strong)] bg-black/35 p-4">
          <p className="text-[0.72rem] uppercase tracking-[0.15em] text-[var(--accent-soft)]">Seleccion interactiva</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Cantidad por foto con maximo configurable ({MAX_COPIES}) y resumen previo a creacion de orden.
          </p>
          <div className="mt-3 space-y-2">
            {selection.map((item, index) => (
              <div key={item.photoId} className="grid grid-cols-[1fr_auto_auto] items-center gap-2 border border-[var(--line)] p-2">
                <p className="text-sm">{item.photoId}</p>
                <input
                  type="number"
                  min={1}
                  max={MAX_COPIES}
                  value={item.quantity}
                  onChange={(event) => {
                    const next = Number(event.target.value);
                    setSelection((current) =>
                      current.map((candidate, candidateIndex) =>
                        candidateIndex === index ? { ...candidate, quantity: Number.isFinite(next) ? next : candidate.quantity } : candidate
                      )
                    );
                  }}
                  className="w-20 border border-[var(--line)] bg-black/55 px-2 py-1 text-sm"
                />
                <p className="w-24 text-right text-xs text-[var(--text-muted)]">${(item.unitPriceCents / 100).toFixed(2)}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-between border border-[var(--line)] bg-white/5 px-3 py-2 text-sm">
            <span>Copias: {selectionTotals.totalCopies}</span>
            <span>Total snapshot: ${(selectionTotals.totalCents / 100).toFixed(2)}</span>
          </div>
          {selectionInvalid ? (
            <p className="mt-2 text-xs text-[#ff9f87]">Hay cantidades fuera de rango (1..{MAX_COPIES}).</p>
          ) : null}
        </article>

        <article className="border border-[var(--card-strong)] bg-black/35 p-4">
          <p className="text-[0.72rem] uppercase tracking-[0.15em] text-[var(--accent-soft)]">Pendientes post-cierre</p>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Bandeja resumida por recencia; miniaturas bajo demanda en sidebar. No bloquea nuevas atenciones.
          </p>
          <div className="mt-3 grid gap-2 md:grid-cols-[1.3fr_1fr]">
            <div className="space-y-2">
              {pendingSummary.map((item) => (
                <button
                  type="button"
                  key={item.orderId}
                  onClick={() => setSelectedPendingOrder(item.orderId)}
                  className="w-full border border-[var(--line)] bg-black/45 px-3 py-2 text-left text-sm hover:border-[var(--accent)]"
                >
                  <p className="font-medium">{item.orderId}</p>
                  <p className="text-xs text-[var(--text-muted)]">{item.localDateTime}</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.totalCopies} copias · ${(item.totalCents / 100).toFixed(2)} · {item.status}
                  </p>
                </button>
              ))}
            </div>
            <aside className="border border-[var(--line)] bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-[var(--accent-soft)]">Miniaturas on-demand</p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">{selectedPendingDetail.orderId}</p>
              <ul className="mt-2 space-y-1 text-xs text-[var(--text-main)]">
                {selectedPendingDetail.thumbnails.map((thumb) => (
                  <li key={thumb} className="rounded border border-[var(--line)] px-2 py-1">
                    {thumb}
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </article>

        <article className="border border-[var(--card-strong)] bg-black/35 p-4 sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[0.72rem] uppercase tracking-[0.15em] text-[var(--accent-soft)]">Reporte diario BA</p>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Corte por America/Argentina/Buenos_Aires con totales por metodo de pago.
              </p>
            </div>
            <ActionButton onClick={() => setShowEmptyReport((value) => !value)}>
              {showEmptyReport ? "Show data" : "Show empty state"}
            </ActionButton>
          </div>

          {showEmptyReport ? (
            <div className="mt-3 border border-dashed border-[var(--line)] bg-black/25 p-4 text-sm text-[var(--text-muted)]">
              No hay ordenes pagadas para el dia operativo seleccionado.
            </div>
          ) : (
            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              <MetricCard label="Dia operativo" value="2026-05-02" />
              <MetricCard label="Efectivo" value="$54.00" />
              <MetricCard label="Transferencia" value="$31.50" />
              <MetricCard label="Total" value="$85.50" />
            </div>
          )}
        </article>
      </section>
    </main>
  );
}

function Badge({ label, tone }: { label: string; tone: "ok" | "warn" }) {
  return (
    <span
      className={`inline-flex items-center border px-2 py-1 text-[0.65rem] uppercase tracking-[0.12em] ${
        tone === "ok" ? "border-[#3f8f6d] bg-[#1d3a2f] text-[#bcebd7]" : "border-[#b85a38] bg-[#432419] text-[#ffd0be]"
      }`}
    >
      {label}
    </span>
  );
}

function ActionButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border border-[#a64f1d] bg-[var(--accent)] px-3 py-2 text-xs font-semibold uppercase tracking-[0.11em] text-[#1b140f] transition-shadow duration-200 hover:shadow-[0_8px_20px_rgba(240,106,31,0.35)]"
    >
      {children}
    </button>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-[var(--line)] bg-white/5 p-3">
      <p className="text-[0.66rem] uppercase tracking-[0.12em] text-[var(--accent-soft)]">{label}</p>
      <p className="mt-1 font-['Fraunces',serif] text-2xl">{value}</p>
    </div>
  );
}
