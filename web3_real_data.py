"""V58: read-only public data snapshots; never substitute mock or zero for missing."""
import argparse
import json
import math
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
import requests
from news_research import write, iso

STABLE="https://stablecoins.llama.fi/stablecoinchains"
ASSETS="https://stablecoins.llama.fi/stablecoins?includePrices=true"
TVL="https://api.llama.fi/v2/chains"
RPC="https://ethereum-rpc.publicnode.com"
CHAINS=("Ethereum","BSC","Solana","Arbitrum","Base","Tron")
def numeric(v):
    if isinstance(v,bool) or not isinstance(v,(int,float)) or not math.isfinite(v) or v<0: raise ValueError("invalid numeric")
    return v

def get(url):
    r=requests.get(url,timeout=(5,15)); r.raise_for_status(); return r.json()
def rpc(method,params):
    r=requests.post(RPC,json={"jsonrpc":"2.0","id":1,"method":method,"params":params},timeout=(5,15))
    r.raise_for_status(); j=r.json()
    if j.get("id")!=1 or "error" in j: raise ValueError("RPC error")
    return j["result"]

def chain_rows(payload, field):
    if not isinstance(payload,list): raise ValueError("schema")
    rows=[]
    for row in payload:
        if not isinstance(row,dict) or row.get("name") not in CHAINS: continue
        try:
            value=numeric(row["totalCirculatingUSD"]["peggedUSD"] if field=="stable" else row["tvl"])
        except (KeyError,ValueError,TypeError): continue
        if any(x["chain"]==row["name"] for x in rows): raise ValueError("duplicate chain")
        rows.append({"chain":row["name"],"value":value,"unit":"USD"})
    if not rows: raise ValueError("no valid selected chains")
    return sorted(rows,key=lambda r:r["value"],reverse=True)

def asset_rows(payload):
    rows=[]
    wanted={"USDT":"Tether","USDC":"USD Coin"}
    for item in payload["peggedAssets"]:
        symbol=item.get("symbol")
        if symbol not in wanted or item.get("pegType")!="peggedUSD": continue
        # Symbols alone are not unique. Reject competing matching records.
        name=str(item.get("name",""))
        if name.casefold()!=wanted[symbol].casefold(): continue
        supply=numeric(item["circulating"]["peggedUSD"])
        price=item.get("price")
        if price is not None: price=numeric(price)
        if any(r["symbol"]==symbol for r in rows): raise ValueError("duplicate stablecoin")
        rows.append({"symbol":symbol,"supply":supply,"price_usd":price,"value_usd":numeric(supply*price) if price is not None else None})
    if not rows: raise ValueError("no stablecoin assets")
    return rows

def block():
    if int(rpc("eth_chainId",[]),16)!=1: raise ValueError("chain mismatch")
    x=rpc("eth_getBlockByNumber",["finalized",False])
    ts=datetime.fromtimestamp(int(x["timestamp"],16),timezone.utc)
    age=(datetime.now(timezone.utc)-ts).total_seconds()
    if not 0<=age<=3600: raise ValueError("block timestamp out of range")
    if not isinstance(x["transactions"],list): raise ValueError("transactions")
    if not isinstance(x["hash"],str) or len(x["hash"])!=66 or not x["hash"].startswith("0x"): raise ValueError("block hash")
    return [{"chain":"Ethereum","block_number":numeric(int(x["number"],16)),
             "block_hash":x["hash"],"block_time":ts.isoformat(),"transactions":len(x["transactions"]),
             "gas_used":numeric(int(x["gasUsed"],16)),"gas_limit":numeric(int(x["gasLimit"],16))}]

SPECS={"stablecoin_assets":(ASSETS,lambda:asset_rows(get(ASSETS))),"stablecoins":(STABLE,lambda:chain_rows(get(STABLE),"stable")),
       "defi":(TVL,lambda:chain_rows(get(TVL),"tvl")),
       "onchain":(RPC,block)}

def collect(previous=None):
    previous=previous or {}
    def one(entry):
        name,(source,load)=entry
        try:
            rows=load()
            return name,{"source":source,"status":"partial" if (name in ("stablecoins","defi") and len(rows)<len(CHAINS)) or (name=="stablecoin_assets" and (len(rows)<2 or any(r["price_usd"] is None for r in rows))) else "ok",
                         "retrieved_at":iso(),"rows":rows}
        except (requests.RequestException,ValueError,KeyError,TypeError,OverflowError,AttributeError):
            old=(previous.get("datasets") or {}).get(name,{})
            return name,{"source":source,"status":"cached" if old.get("rows") else "unavailable",
                         "retrieved_at":old.get("retrieved_at"),"rows":old.get("rows",[]),"error":"source_or_schema_failure"}
    with ThreadPoolExecutor(max_workers=4) as pool:
        datasets=dict(pool.map(one,SPECS.items()))
    return {"schema_version":1,"generated_at":iso(),"datasets":datasets,
            "method":"retrieval timestamp only for aggregator metrics; finalized Ethereum block is a single block, not daily activity"}
if __name__=="__main__":
    parser=argparse.ArgumentParser(); parser.add_argument("--output",default="data/v58/web3_real_data.json")
    args=parser.parse_args(); p=Path(args.output)
    previous=json.loads(p.read_text()) if p.exists() else {}
    result=collect(previous); write(p,result)
    print("V58:",{k:v["status"] for k,v in result["datasets"].items()})
