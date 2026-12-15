"""Smoke tests for tools/card_editor.py (run: python3 -m pytest tests/card_editor_test.py
or python3 -m unittest tests.card_editor_test). Stdlib only."""
import copy
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import card_editor as ce  # noqa: E402


def base_payload():
    m = ce.load_model(ROOT)
    return {"cards": [copy.deepcopy(m["cards"][cid]) for cid in m["order"]],
            "deck_size": m["deck_size"]}, m


class TestCardEditor(unittest.TestCase):
    def test_loads_all_cards(self):
        _p, m = base_payload()
        self.assertEqual(len(m["order"]), 30)
        self.assertEqual(m["deck_size"], 30)
        self.assertTrue(all(m["cards"][cid]["in_deck"] for cid in m["order"]))

    def test_round_trip_no_spurious_edits(self):
        payload, m = base_payload()
        outs, model = ce.build_outputs(ROOT, payload)
        self.assertEqual(outs["art"], model["texts"]["art"])
        self.assertNotIn("Fixed 30-card deck", outs["cards"])  # editor-managed comment
        self.assertIn("Editor-managed deck", outs["cards"])

    def test_new_card(self):
        payload, _m = base_payload()
        payload["cards"].append({
            "id": "teststrike", "name": "Test Strike", "cost": 1, "type": "attack",
            "text": "", "steps": [
                {"action": "dealDamage", "amount": 7, "repeat": 1, "guard": False,
                 "cond": "", "cond_bonus": 0, "stop_lethal": False},
                {"action": "applyVulnerable", "amount": 1, "repeat": 1, "guard": True,
                 "cond": "", "cond_bonus": 0, "stop_lethal": False}],
            "raw": "", "raw_mode": False, "in_deck": True,
            "art": {"mode": "template", "shape": "sword", "bg": "rgba(255,130,90,0.28)",
                    "c1": "#fff1e8", "c2": "#e3a79a", "rot": 42, "gem": "", "raw": ""},
            "pill_icon": "sword", "pill_value": 7, "desc_html": "", "desc_manual": False,
            "pill_new_icon": "", "pill_new_svg": ""})
        payload["deck_size"] = 31
        errs, _w = ce.validate_payload(payload)
        self.assertEqual(errs, [])
        outs, _model = ce.build_outputs(ROOT, payload)
        self.assertIn("teststrike", outs["cards"])
        self.assertIn("teststrike", outs["types"])
        self.assertIn("teststrike", outs["art"])
        self.assertIn("export const DECK_SIZE = 31;", outs["cards"])

    def test_deck_toggle(self):
        payload, _m = base_payload()
        for c in payload["cards"]:
            if c["id"] == "echo":
                c["in_deck"] = False
        errs, warns = ce.validate_payload(payload)
        self.assertEqual(errs, [])
        self.assertTrue(warns)  # deck_size mismatch warning
        outs, _model = ce.build_outputs(ROOT, payload)
        self.assertIn("export const DECK_SIZE = 29;", outs["cards"])
        self.assertNotIn("'echo'", outs["cards"].split("STARTER_DECK")[1])

    def test_delete_card(self):
        payload, _m = base_payload()
        payload["cards"] = [c for c in payload["cards"] if c["id"] != "echo"]
        outs, _model = ce.build_outputs(ROOT, payload)
        self.assertNotIn("echo:", outs["cards"])
        self.assertNotIn("'echo'", outs["types"])

    def test_custom_pill_icon(self):
        payload, _m = base_payload()
        for c in payload["cards"]:
            if c["id"] == "strike":
                c["pill_icon"] = "skull"
                c["pill_new_icon"] = "skull"
                c["pill_new_svg"] = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l7 7-7 13L5 9z"/></svg>'
        errs, _w = ce.validate_payload(payload)
        self.assertEqual(errs, [])
        outs, _model = ce.build_outputs(ROOT, payload)
        self.assertIn("'skull'", outs["art"])
        self.assertIn("skull:", outs["art"])

    def test_bad_id_rejected(self):
        payload, _m = base_payload()
        payload["cards"][0]["id"] = "Bad Id!"
        errs, _w = ce.validate_payload(payload)
        self.assertTrue(any("Bad card id" in e for e in errs))


if __name__ == "__main__":
    unittest.main()
