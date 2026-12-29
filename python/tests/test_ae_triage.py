import pytest
from ae_triage import Classifier, TriageAgent

def test_classifier():
    c = Classifier()
    assert c.predict("The patient developed a severe rash after taking the tablet.")
    assert not c.predict("What is the price of the tablet?")
    assert 0 <= c.score("") <= 1

def test_complete_case():
    r = TriageAgent(["Examplol"]).run("My mother developed a rash after taking Examplol.")
    assert (r["route"], r["missing"], r["products"]) == ("review", [], ["Examplol"])
    assert [s["step"] for s in r["log"]] == [1, 2, 3, 4, 5]

def test_missing_product_needs_follow_up():
    r = TriageAgent(["Examplol"]).run("My mother developed a rash after taking the tablet.")
    assert r["route"] == "follow_up" and r["missing"] == ["product"]

def test_serious_terms_override_model():
    r = TriageAgent([]).run("Admitted to intensive care.")
    assert r["route"] == "urgent_review"

def test_planner():
    r = TriageAgent([], planner=lambda s: None if s["findings"] else "check_seriousness").run("He died.")
    assert len(r["log"]) == 1 and r["route"] == "urgent_review"
    with pytest.raises(ValueError):
        TriageAgent([], planner=lambda s: "nope").run("x")
