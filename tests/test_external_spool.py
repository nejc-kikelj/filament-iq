"""External spool holders: two on dual-nozzle printers, manual-assign only."""

import pytest

from test_ams_rfid_reconcile import FakeSpoolman, TestableReconcile

UNITS = [
    {"type": "external", "slots": [5], "holder": 1},
    {"type": "external", "slots": [6], "holder": 2},
]
BLUE = "pla|gfl99|#0a2989ff"


def _app(slot6_spool="1", stored=BLUE, color="#0A2989FF", state="Generic PLA", printing="off"):
    args = {"ams_units": UNITS}
    probe = TestableReconcile(FakeSpoolman([], []), {}, None, args)
    entity = probe._tray_entity_by_slot[6]
    state_map = {
        entity: state,
        f"{entity}::type": "PLA",
        f"{entity}::filament_id": "GFL99",
        f"{entity}::color": color,
        "input_text.ams_slot_6_spool_id": slot6_spool,
        "input_text.ams_slot_6_tray_signature": stored,
        probe._print_active_entity: printing,
    }
    app = TestableReconcile(FakeSpoolman([], []), state_map, None, args)
    app._external_slots = (5, 6)
    app._active_run = {"writes": [], "decisions": [], "no_write_paths": []}
    return app


def _written(app, helper):
    return [w["value"] for w in app._helper_writes if w.get("entity_id") == f"input_text.ams_slot_6_{helper}"]


def test_second_holder_mapping():
    app = TestableReconcile(FakeSpoolman([], []), {}, None, {"ams_units": UNITS})
    assert app._tray_entity_by_slot[5].endswith("_externalspool_external_spool")
    assert app._tray_entity_by_slot[6].endswith("_externalspool2_external_spool")
    assert app._canonical_location_by_slot == {5: "External", 6: "External2"}


def test_invalid_holder_rejected():
    with pytest.raises(ValueError):
        TestableReconcile(FakeSpoolman([], []), {}, None,
                          {"ams_units": [{"type": "external", "slots": [5], "holder": 3}]})


def test_unchanged_setting_keeps_binding():
    app = _app()
    app._reconcile_external_slot(6)
    assert _written(app, "spool_id") == []


def test_changed_setting_unbinds():
    app = _app(color="#FF0000FF")
    app._reconcile_external_slot(6)
    assert _written(app, "spool_id") == ["0"]
    assert _written(app, "tray_signature") == ["pla|gfl99|#ff0000ff"]


def test_first_seen_setting_keeps_binding():
    app = _app(stored="")
    app._reconcile_external_slot(6)
    assert _written(app, "spool_id") == []
    assert _written(app, "tray_signature") == [BLUE]


def test_changed_setting_while_printing_keeps_binding():
    app = _app(color="#FF0000FF", printing="on")
    app._reconcile_external_slot(6)
    assert _written(app, "spool_id") == []


def test_empty_holder_keeps_binding():
    app = _app(state="Empty")
    app._reconcile_external_slot(6)
    assert _written(app, "spool_id") == []


def test_full_reconcile_handles_external_slots_once():
    app = _app()
    seen = []
    app._reconcile_external_slot = seen.append
    app._run_reconcile("test")
    assert seen == [5, 6]
    assert not [w for w in app._helper_writes if "ams_slot_6_" in str(w.get("entity_id"))]
