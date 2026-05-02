"""Mirror del contrato HTTP v1 para servicios Python y simuladores operativos V1."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any, Literal

CONTRACT_VERSION = "v1.0.0"

DOMAIN_ERROR_CODES = {
    "VALIDATION_ERROR",
    "ORDER_DUPLICATE",
    "ORDER_NOT_FOUND",
    "ORDER_ALREADY_PAID",
    "PAYMENT_NOT_ALLOWED",
    "FACE_SERVICE_TIMEOUT",
    "FACE_SERVICE_UNAVAILABLE",
    "INTERNAL_ERROR",
}

FACE_SEARCH_REQUIRED_REQUEST_FIELDS = {"sessionId", "burstId", "threshold", "limit"}
FACE_SEARCH_REQUIRED_RESPONSE_FIELDS = {"version", "sessionId", "candidates"}


@dataclass(frozen=True)
class DomainErrorEnvelope:
    code: str
    message: str
    details: dict[str, Any] | None = None
    correlation_id: str | None = None


@dataclass(frozen=True)
class FaceRawCandidate:
    photo_id: str
    face_scores: list[float]


@dataclass(frozen=True)
class FaceRankedCandidate:
    photo_id: str
    score: float
    confidence: Literal["high", "medium", "low"]
    multi_face: bool


@dataclass(frozen=True)
class EpsonDispatchResult:
    ok: bool


class MockEpsonPrinterAdapter:
    """Deterministic adapter for integration tests.

    If `scripted_results` is provided, each `dispatch` consumes one bool.
    When exhausted (or omitted), dispatch defaults to success.
    """

    def __init__(self, scripted_results: list[bool] | None = None) -> None:
        self._scripted_results = list(scripted_results or [])
        self.dispatch_count = 0

    def dispatch(self, order_id: str) -> EpsonDispatchResult:
        self.dispatch_count += 1
        if self._scripted_results:
            return EpsonDispatchResult(ok=self._scripted_results.pop(0))
        return EpsonDispatchResult(ok=True)


def validate_face_search_request(payload: dict[str, Any]) -> None:
    _validate_required(payload, FACE_SEARCH_REQUIRED_REQUEST_FIELDS, "FaceSearchRequest")
    _validate_no_extra(payload, FACE_SEARCH_REQUIRED_REQUEST_FIELDS, "FaceSearchRequest")
    if not isinstance(payload["threshold"], (float, int)):
        raise ValueError("threshold must be numeric")
    if not isinstance(payload["limit"], int):
        raise ValueError("limit must be integer")


def validate_face_search_response(payload: dict[str, Any]) -> None:
    _validate_required(payload, FACE_SEARCH_REQUIRED_RESPONSE_FIELDS, "FaceSearchResponse")
    _validate_no_extra(payload, FACE_SEARCH_REQUIRED_RESPONSE_FIELDS, "FaceSearchResponse")
    if payload["version"] != CONTRACT_VERSION:
        raise ValueError("Unexpected contract version")
    if not isinstance(payload["candidates"], list):
        raise ValueError("candidates must be an array")


def validate_domain_error(payload: DomainErrorEnvelope) -> None:
    if payload.code not in DOMAIN_ERROR_CODES:
        raise ValueError(f"Unknown domain error code: {payload.code}")
    if not payload.message:
        raise ValueError("message is required")


def rank_face_candidates(
    candidates: list[FaceRawCandidate], threshold: float, limit: int
) -> list[FaceRankedCandidate]:
    if threshold < 0 or threshold > 1:
        raise ValueError("threshold must be between 0 and 1")
    if limit < 1:
        raise ValueError("limit must be >= 1")

    ranked: list[FaceRankedCandidate] = []
    for candidate in candidates:
        if not candidate.face_scores:
            continue
        best_score = max(candidate.face_scores)
        if best_score < threshold:
            continue
        ranked.append(
            FaceRankedCandidate(
                photo_id=candidate.photo_id,
                score=best_score,
                confidence=to_confidence(best_score),
                multi_face=len(candidate.face_scores) > 1,
            )
        )

    ranked.sort(key=lambda c: c.score, reverse=True)
    return ranked[:limit]


def simulate_face_failure(mode: Literal["timeout", "camera", "service"]) -> DomainErrorEnvelope:
    if mode == "timeout":
        return DomainErrorEnvelope(
            code="FACE_SERVICE_TIMEOUT",
            message="Face service timeout reached (20s).",
        )
    if mode == "camera":
        return DomainErrorEnvelope(
            code="FACE_SERVICE_UNAVAILABLE",
            message="Camera source unavailable.",
            details={"source": "camera"},
        )
    return DomainErrorEnvelope(
        code="FACE_SERVICE_UNAVAILABLE",
        message="Face service is unavailable.",
        details={"source": "service"},
    )


def to_confidence(score: float) -> Literal["high", "medium", "low"]:
    if score >= 0.85:
        return "high"
    if score >= 0.70:
        return "medium"
    return "low"


def _validate_required(payload: dict[str, Any], required_fields: set[str], context: str) -> None:
    missing = [field for field in required_fields if field not in payload]
    if missing:
        raise ValueError(f"{context} missing fields: {missing}")


def _validate_no_extra(payload: dict[str, Any], allowed_fields: set[str], context: str) -> None:
    extra = [field for field in payload.keys() if field not in allowed_fields]
    if extra:
        raise ValueError(f"{context} has unsupported fields: {extra}")
