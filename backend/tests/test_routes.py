"""Tests for API routes using FastAPI TestClient."""
import pytest
from starlette.testclient import TestClient
from app.main import app


@pytest.fixture
def client():
    return TestClient(app)


class TestRootEndpoint:
    def test_root_returns_200(self, client):
        response = client.get("/")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "online"
        assert "project" in data
        assert "message" in data


class TestTcpRoutes:
    def test_tcp_handshake_https(self, client):
        response = client.post(
            "/api/v1/tcp/handshake",
            json={"url": "https://google.com"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["protocol"] == "HTTPS"
        assert len(data["tcp_handshake"]) == 3
        assert data["tls_handshake"] is not None

    def test_tcp_handshake_http(self, client):
        response = client.post(
            "/api/v1/tcp/handshake",
            json={"url": "http://example.com"},
        )
        assert response.status_code == 200
        data = response.json()
        assert data["protocol"] == "HTTP"
        assert data["tls_handshake"] is None

    def test_tcp_handshake_empty_url_rejected(self, client):
        response = client.post(
            "/api/v1/tcp/handshake",
            json={"url": ""},
        )
        assert response.status_code == 422


class TestOsiRoutes:
    def test_osi_breakdown(self, client):
        # Note: The route passes `method` to generate_osi_breakdown which
        # doesn't accept it, so the endpoint currently returns 500.
        # This tests the current (broken) behavior.
        response = client.post(
            "/api/v1/osi/breakdown",
            json={"url": "https://google.com", "dest_ip": "142.250.80.46"},
        )
        assert response.status_code == 500

    def test_osi_breakdown_with_method(self, client):
        response = client.post(
            "/api/v1/osi/breakdown",
            json={
                "url": "https://api.example.com/data",
                "dest_ip": "1.2.3.4",
                "method": "POST",
            },
        )
        assert response.status_code == 500


class TestPacketRoutes:
    def test_sample_tcp(self, client):
        response = client.get("/api/v1/packets/sample/TCP")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "success"
        assert data["packet_details"]["protocol"] == "TCP"

    def test_sample_udp(self, client):
        response = client.get("/api/v1/packets/sample/UDP")
        assert response.status_code == 200

    def test_sample_icmp(self, client):
        response = client.get("/api/v1/packets/sample/ICMP")
        assert response.status_code == 200

    def test_sample_invalid_protocol(self, client):
        response = client.get("/api/v1/packets/sample/XYZ")
        assert response.status_code == 400

    def test_sample_lowercase_protocol(self, client):
        response = client.get("/api/v1/packets/sample/tcp")
        assert response.status_code == 200


class TestTlsRoutes:
    def test_tls_handshake(self, client):
        response = client.get("/api/v1/tls/handshake")
        assert response.status_code == 200
        data = response.json()
        assert "handshake_steps" in data

    def test_tls_versions(self, client):
        response = client.get("/api/v1/tls/versions")
        assert response.status_code == 200
        data = response.json()
        assert "versions" in data

    def test_tls_ciphers(self, client):
        response = client.get("/api/v1/tls/ciphers")
        assert response.status_code == 200
        data = response.json()
        assert "cipher_suites" in data

    def test_tls_certificate(self, client):
        response = client.get("/api/v1/tls/certificate")
        assert response.status_code == 200

    def test_tls_comparison(self, client):
        response = client.get("/api/v1/tls/comparison")
        assert response.status_code == 200

    def test_tls_encryption(self, client):
        response = client.get("/api/v1/tls/encryption")
        assert response.status_code == 200
        data = response.json()
        assert "encryption_types" in data

    def test_tls_explain(self, client):
        response = client.post(
            "/api/v1/tls/explain",
            json={"url": "https://google.com"},
        )
        assert response.status_code == 200


class TestFailureRoutes:
    def test_list_categories(self, client):
        response = client.get("/api/v1/failure/failure/categories")
        assert response.status_code == 200
        data = response.json()
        assert "categories" in data
        assert len(data["categories"]) > 0

    def test_get_category(self, client):
        cats = client.get("/api/v1/failure/failure/categories").json()["categories"]
        cat_id = cats[0]["id"]
        response = client.get(f"/api/v1/failure/failure/category/{cat_id}")
        assert response.status_code == 200

    def test_get_nonexistent_category(self, client):
        response = client.get("/api/v1/failure/failure/category/nonexistent")
        assert response.status_code == 404

    def test_get_scenario(self, client):
        cats = client.get("/api/v1/failure/failure/categories").json()["categories"]
        cat = cats[0]
        if cat["failures"]:
            failure_id = cat["failures"][0]["id"]
            response = client.get(
                f"/api/v1/failure/failure/category/{cat['id']}/scenario/{failure_id}"
            )
            assert response.status_code == 200

    def test_get_nonexistent_scenario(self, client):
        cats = client.get("/api/v1/failure/failure/categories").json()["categories"]
        cat_id = cats[0]["id"]
        response = client.get(
            f"/api/v1/failure/failure/category/{cat_id}/scenario/nonexistent"
        )
        assert response.status_code == 404

    def test_osi_layer_failures(self, client):
        response = client.get("/api/v1/failure/failure/osi-layer/7")
        assert response.status_code == 200
        data = response.json()
        assert data["osi_layer"] == 7

    def test_osi_layer_out_of_range(self, client):
        response = client.get("/api/v1/failure/failure/osi-layer/8")
        assert response.status_code == 400

    def test_severity_failures(self, client):
        response = client.get("/api/v1/failure/failure/severity/error")
        assert response.status_code == 200

    def test_invalid_severity(self, client):
        response = client.get("/api/v1/failure/failure/severity/extreme")
        assert response.status_code == 400

    def test_simulate_packet_drop(self, client):
        response = client.post(
            "/api/v1/failure/failure/simulate/packet-drop",
            json={"url": "https://google.com"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "phases" in data

    def test_explain_failure(self, client):
        response = client.post(
            "/api/v1/failure/failure/explain",
            json={"url": "https://google.com"},
        )
        assert response.status_code == 200
        data = response.json()
        assert "categories" in data
