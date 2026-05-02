import unittest

from src.python_service.contracts_v1 import (
    CONTRACT_VERSION,
    DomainErrorEnvelope,
    FaceRawCandidate,
    MockEpsonPrinterAdapter,
    rank_face_candidates,
    simulate_face_failure,
    validate_domain_error,
    validate_face_search_request,
    validate_face_search_response,
)


class ContractsV1Tests(unittest.TestCase):
    def test_face_search_request_fields(self) -> None:
        payload = {
            "sessionId": "s-1",
            "burstId": "b-1",
            "threshold": 0.73,
            "limit": 12,
        }
        validate_face_search_request(payload)

    def test_face_search_response_fields(self) -> None:
        payload = {
            "version": CONTRACT_VERSION,
            "sessionId": "s-1",
            "candidates": [{"photoId": "ph-1", "score": 0.9, "confidence": "high"}],
        }
        validate_face_search_response(payload)

    def test_domain_error_code_rejected_if_unknown(self) -> None:
        with self.assertRaises(ValueError):
            validate_domain_error(DomainErrorEnvelope(code="NOT_REAL", message="boom"))

    def test_multiface_candidate_is_included_if_any_face_beats_threshold(self) -> None:
        ranked = rank_face_candidates(
            [
                FaceRawCandidate(photo_id="photo-1", face_scores=[0.45, 0.83]),
                FaceRawCandidate(photo_id="photo-2", face_scores=[0.91]),
                FaceRawCandidate(photo_id="photo-3", face_scores=[0.62]),
            ],
            threshold=0.8,
            limit=5,
        )

        self.assertEqual([candidate.photo_id for candidate in ranked], ["photo-2", "photo-1"])
        self.assertEqual(ranked[1].multi_face, True)
        self.assertEqual(ranked[0].confidence, "high")

    def test_timeout_and_camera_failures_map_to_expected_domain_errors(self) -> None:
        timeout = simulate_face_failure("timeout")
        camera = simulate_face_failure("camera")

        self.assertEqual(timeout.code, "FACE_SERVICE_TIMEOUT")
        self.assertEqual(camera.code, "FACE_SERVICE_UNAVAILABLE")
        self.assertEqual(camera.details, {"source": "camera"})

    def test_printer_adapter_supports_retry_without_creating_new_job(self) -> None:
        adapter = MockEpsonPrinterAdapter(scripted_results=[False, True])

        first = adapter.dispatch(order_id="ord-1")
        second = adapter.dispatch(order_id="ord-1")

        self.assertFalse(first.ok)
        self.assertTrue(second.ok)
        self.assertEqual(adapter.dispatch_count, 2)


if __name__ == "__main__":
    unittest.main()
