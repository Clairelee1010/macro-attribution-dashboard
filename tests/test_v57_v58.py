import json
from datetime import datetime, timezone
from unittest.mock import patch
import pytest
import requests
import news_research as n
import web3_real_data as w

def item(title,url,publisher="Outlet",topics=None):
    return {"title":title,"url":url,"source_name":publisher,"topics":topics or ["DEFI"],"published_at":"2026-12-18T00:00:00Z"}

def test_news_dedup_preserves_distinct_links_and_refuses_fake_official():
    report=n.build({"items":[item("Protocol launches lending - Outlet","https://example.com/article?utm_source=x"),
      item("Protocol launches lending","https://example.com/article"),
      item("Protocol launches lending","https://second.com/article","Second"),
      item("Other","https://sec.gov.evil.com/a","SEC"),item("Unsafe","javascript:alert(1)")]})
    assert len(report["groups"])==2
    assert len(report["groups"][0]["evidence"])==2
    assert report["groups"][1]["evidence"][0]["source_kind"]=="other_domain"
    assert all(g["verification"]=="headline_only" for g in report["groups"])
    assert n.source_kind("https://www.sec.gov/news")=="official_domain"
    assert n.source_kind("https://news.google.com/rss/a")=="aggregator"

def test_related_not_verified():
    r=n.build({"items":[item("Protocol launches ethereum lending product","https://a.example/1"),item("Protocol launches ethereum lending update","https://b.example/2")]})
    assert r["groups"][0]["related"]==[r["groups"][1]["id"]]
    assert r["groups"][0]["verification"]=="headline_only"

def test_ai_drafts_validate_citations_and_no_key_no_request():
    r=n.build({"items":[item("Headline","https://example.com/a")]})
    g=r["groups"][0]
    row={"id":g["id"],"evidence_ids":[g["evidence"][0]["id"]],"summary_zh":"標題聲稱","summary_en":"Headline alleges","check_zh":"有更正嗎？","check_en":"Any correction?"}
    assert g["id"] in n.validate_ai([row],[g])
    with pytest.raises(ValueError): n.validate_ai([{**row,"evidence_ids":["invented"]}],[g])
    with pytest.raises(ValueError): n.validate_ai([row,row],[g])
    with patch("news_research.requests.post") as post:
        n.enrich(r,None)
        post.assert_not_called()
    assert r["ai_status"]=="not_configured"

def test_ai_success_and_failure_isolated():
    r=n.build({"items":[item("Headline","https://example.com/a")]})
    g=r["groups"][0]
    row={"id":g["id"],"evidence_ids":[g["evidence"][0]["id"]],"summary_zh":"標題聲稱","summary_en":"Headline alleges","check_zh":"有更正嗎？","check_en":"Any correction?"}
    with patch("news_research.requests.post") as post:
        post.return_value.json.return_value={"candidates":[{"content":{"parts":[{"text":json.dumps([row])}]}}]}
        n.enrich(r,"test-key")
        assert r["ai_status"]=="drafts_available"
        assert r["groups"][0]["ai_draft"]["summary_zh"]=="標題聲稱"
        assert post.call_args.kwargs["headers"]["x-goog-api-key"]=="test-key"
    r=n.build({"items":[item("Headline","https://example.com/a")]})
    with patch("news_research.requests.post",side_effect=requests.Timeout):
        n.enrich(r,"test-key")
    assert r["ai_status"]=="failed" and "ai_draft" not in r["groups"][0]

@pytest.mark.parametrize("bad",[None,True,-1,"3",float("nan"),float("inf")])
def test_invalid_numbers(bad):
    with pytest.raises(ValueError): w.numeric(bad)

def test_chain_parser_no_fake_zero_and_keeps_real_zero():
    rows=w.chain_rows([{"name":"Ethereum","tvl":0},{"name":"Base","tvl":None},{"name":"Other","tvl":300}],"tvl")
    assert rows==[{"chain":"Ethereum","value":0,"unit":"USD"}]
    assert w.chain_rows([{"name":"Ethereum","totalCirculatingUSD":{"peggedUSD":123}}],"stable")[0]["value"]==123
    with pytest.raises(ValueError): w.chain_rows([{"name":"Ethereum","tvl":None}],"tvl")

def test_assets_no_price_assumption():
    rows=w.asset_rows({"peggedAssets":[{"symbol":"USDT","name":"Tether","pegType":"peggedUSD","circulating":{"peggedUSD":123},"price":None}]})
    assert rows[0]["price_usd"] is None and rows[0]["value_usd"] is None

def test_rpc_must_be_mainnet_and_finalized():
    block={"number":"0xa","timestamp":hex(int(datetime.now(timezone.utc).timestamp())),"transactions":["0xabc"],"hash":"0x"+"a"*64,"gasUsed":"0x2","gasLimit":"0x4"}
    with patch("web3_real_data.rpc",side_effect=["0x1",block]) as rpc:
        assert w.block()[0]["transactions"]==1
        assert rpc.call_args_list[1].args==("eth_getBlockByNumber",["finalized",False])
    with patch("web3_real_data.rpc",return_value="0x38"):
        with pytest.raises(ValueError): w.block()

def test_outage_preserves_retrieval_timestamp_not_current():
    prev={"datasets":{"defi":{"rows":[{"chain":"Base","value":12,"unit":"USD"}],"retrieved_at":"2026-01-01"}}}
    with patch("web3_real_data.get",side_effect=requests.Timeout),patch("web3_real_data.rpc",side_effect=requests.Timeout):
        result=w.collect(prev)
    assert result["datasets"]["defi"]["status"]=="cached"
    assert result["datasets"]["defi"]["retrieved_at"]=="2026-01-01"
    assert result["datasets"]["onchain"]["rows"]==[]
    assert result["datasets"]["onchain"]["status"]=="unavailable"

def test_newest_feed_prevents_rollback():
    old={"generated_at":"2026-12-17T00:00:00Z"}
    new={"generated_at":"2026-12-18T01:00:00+00:00"}
    assert n.newest_feed(old,new)==new
    assert n.newest_feed(new,old)==new
    assert n.newest_feed(new,{})==new
