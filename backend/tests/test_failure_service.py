"""Tests for app.services.failure_service module."""
import pytest
from app.services.failure_service import (
    get_all_failure_categories,
    get_failure_category,
    get_failure_scenario,
    get_osi_layer_failures,
    get_severity_failures,
    simulate_packet_drop,
    generate_failure_summary,
)


class TestGetAllFailureCategories:
    def test_returns_list(self):
        result = get_all_failure_categories()
        assert isinstance(result, list)

    def test_not_empty(self):
        result = get_all_failure_categories()
        assert len(result) > 0

    def test_category_fields(self):
        for cat in get_all_failure_categories():
            assert "id" in cat
            assert "name" in cat
            assert "failures" in cat
            assert isinstance(cat["failures"], list)


class TestGetFailureCategory:
    def test_existing_category(self):
        categories = get_all_failure_categories()
        first_id = categories[0]["id"]
        result = get_failure_category(first_id)
        assert result["id"] == first_id

    def test_non_existing_category(self):
        result = get_failure_category("nonexistent_category")
        assert result == {}


class TestGetFailureScenario:
    def test_existing_scenario(self):
        categories = get_all_failure_categories()
        cat = categories[0]
        if cat["failures"]:
            failure_id = cat["failures"][0]["id"]
            result = get_failure_scenario(cat["id"], failure_id)
            assert result["id"] == failure_id

    def test_non_existing_scenario(self):
        result = get_failure_scenario("dns", "nonexistent")
        assert result == {}

    def test_non_existing_category_scenario(self):
        result = get_failure_scenario("nonexistent", "nonexistent")
        assert result == {}


class TestGetOsiLayerFailures:
    def test_layer_7_has_failures(self):
        result = get_osi_layer_failures(7)
        assert isinstance(result, list)

    def test_returns_matching_layer(self):
        result = get_osi_layer_failures(4)
        for failure in result:
            assert failure["osi_layer"] == 4

    def test_nonexistent_layer(self):
        result = get_osi_layer_failures(99)
        assert result == []


class TestGetSeverityFailures:
    def test_error_severity(self):
        result = get_severity_failures("error")
        assert isinstance(result, list)
        for failure in result:
            assert failure["severity"] == "error"

    def test_warning_severity(self):
        result = get_severity_failures("warning")
        for failure in result:
            assert failure["severity"] == "warning"

    def test_nonexistent_severity(self):
        result = get_severity_failures("nonexistent")
        assert result == []


class TestSimulatePacketDrop:
    def test_returns_dict(self):
        result = simulate_packet_drop("google.com")
        assert isinstance(result, dict)

    def test_has_domain(self):
        result = simulate_packet_drop("example.com")
        assert result["domain"] == "example.com"

    def test_has_phases(self):
        result = simulate_packet_drop("example.com")
        assert "phases" in result
        assert len(result["phases"]) == 5

    def test_phase_fields(self):
        result = simulate_packet_drop("example.com")
        for phase in result["phases"]:
            assert "phase" in phase
            assert "name" in phase
            assert "packets_sent" in phase
            assert "packets_lost" in phase

    def test_totals(self):
        result = simulate_packet_drop("example.com")
        assert result["total_packets_sent"] == 38
        assert result["total_packets_lost"] == 3

    def test_loss_percentage(self):
        result = simulate_packet_drop("example.com")
        assert result["loss_percentage"] == 7.9


class TestGenerateFailureSummary:
    def test_returns_dict(self):
        result = generate_failure_summary("https://google.com")
        assert isinstance(result, dict)

    def test_has_url(self):
        result = generate_failure_summary("https://google.com")
        assert result["url"] == "https://google.com"

    def test_has_categories(self):
        result = generate_failure_summary("https://example.com")
        assert "categories" in result
        assert len(result["categories"]) > 0

    def test_has_packet_drop_simulation(self):
        result = generate_failure_summary("https://example.com")
        assert "packet_drop_simulation" in result

    def test_has_total_failure_scenarios(self):
        result = generate_failure_summary("https://example.com")
        assert result["total_failure_scenarios"] > 0
