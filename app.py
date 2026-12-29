from flask import Flask, jsonify, render_template, request
from urllib.request import Request, urlopen
from urllib.error import URLError, HTTPError
from decimal import Decimal
import json, os, re, time

app = Flask(__name__)
RPC_URL = os.environ.get('BSC_RPC_URL', 'https://bsc-dataseed.binance.org/')
DATA_FILE = os.path.join(os.path.dirname(__file__), 'addresses.json')
USDT_BSC = '0x55d398326f99059fF775485246999027B3197955'
ADDRESS_RE = re.compile(r'^0x[a-fA-F0-9]{40}$')


def load_addresses():
    try:
        with open(DATA_FILE, 'r', encoding='utf-8') as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def save_addresses(items):
    with open(DATA_FILE, 'w', encoding='utf-8') as f:
        json.dump(items, f, indent=2)


def rpc(method, params):
    payload = json.dumps({'jsonrpc': '2.0', 'id': int(time.time() * 1000) % 100000000, 'method': method, 'params': params}).encode()
    req = Request(RPC_URL, data=payload, headers={'Content-Type': 'application/json', 'User-Agent': 'CryptoScannerPRO/1.0'})
    with urlopen(req, timeout=15) as response:
        result = json.loads(response.read().decode())
    if 'error' in result:
        raise RuntimeError(result['error'].get('message', 'RPC error'))
    return result.get('result')


def checksumless_call(to, data):
    return rpc('eth_call', [{'to': to, 'data': data}, 'latest'])


@app.get('/')
def index():
    return render_template('index.html')


@app.get('/api/health')
def health():
    try:
        block = int(rpc('eth_blockNumber', []), 16)
        chain = int(rpc('eth_chainId', []), 16)
        return jsonify(ok=(chain == 56), chain_id=chain, block=block, rpc='connected' if chain == 56 else 'wrong network')
    except Exception as e:
        return jsonify(ok=False, error=str(e), rpc='disconnected'), 503


@app.get('/api/addresses')
def get_addresses():
    return jsonify(addresses=load_addresses())


@app.post('/api/addresses')
def add_addresses():
    body = request.get_json(silent=True) or {}
    raw = body.get('addresses', [])
    if isinstance(raw, str):
        raw = re.split(r'[\s,;]+', raw)
    if not isinstance(raw, list):
        return jsonify(error='Podaj listę adresów.'), 400
    current = load_addresses()
    seen = {a.lower() for a in current}
    added, invalid = [], []
    for value in raw:
        value = str(value).strip()
        if not value:
            continue
        if not ADDRESS_RE.match(value):
            invalid.append(value)
        elif value.lower() not in seen:
            current.append(value)
            seen.add(value.lower())
            added.append(value)
    save_addresses(current)
    return jsonify(added=added, invalid=invalid, total=len(current))


@app.delete('/api/addresses')
def clear_addresses():
    save_addresses([])
    return jsonify(total=0)


@app.post('/api/scan')
def scan():
    addresses = load_addresses()
    results = []
    for address in addresses:
        try:
            wei = int(rpc('eth_getBalance', [address, 'latest']), 16)
            bnb = Decimal(wei) / Decimal(10**18)
            # balanceOf(address) selector + 32-byte left-padded address
            data = '0x70a08231' + address[2:].lower().rjust(64, '0')
            raw_usdt = int(checksumless_call(USDT_BSC, data), 16)
            usdt = Decimal(raw_usdt) / Decimal(10**18)
            results.append({'address': address, 'bnb': str(bnb), 'usdt': str(usdt), 'positive': bnb > 0 or usdt > 0, 'checked': True})
        except Exception as e:
            results.append({'address': address, 'error': str(e), 'checked': False})
    return jsonify(results=results, checked=len(results), funded=sum(1 for r in results if r.get('positive')), timestamp=int(time.time()))


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', '5000')), debug=False)
