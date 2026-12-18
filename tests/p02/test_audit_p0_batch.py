import json, hashlib
from p02 import build_dashboard_payload as builder

def test_same_generation_and_counts(tmp_path, monkeypatch):
    d=tmp_path/"data/p02";d.mkdir(parents=True)
    def put(name, obj): (d/name).write_text(json.dumps(obj),encoding="utf-8")
    put("polymarket_markets.json",{"markets":[],"market_count":0})
    put("kalshi_markets.json",{"markets":[],"market_count":0})
    put("canonical_events.json",{"events":[]})
    put("discrepancies.json",{"signals":[]})
    monkeypatch.setattr(builder,"ROOT",tmp_path)
    builder.main()
    payload=json.loads((d/"dashboard_payload.json").read_text())
    topic=json.loads((d/"topic_intelligence.json").read_text())
    assert payload["generation_id"]==topic["generation_id"]
    assert payload["topic_intelligence"]==topic
    assert payload["summary"]["matched_events"]==0
    assert payload["summary"]["polymarket_markets"]==0
    assert not payload["execution_allowed"]
    manifest=json.loads((d/"batch_manifest.json").read_text())
    assert manifest["generation_id"]==topic["generation_id"]
    for n,h in manifest["sha256"].items(): assert hashlib.sha256((d/n).read_bytes()).hexdigest()==h
