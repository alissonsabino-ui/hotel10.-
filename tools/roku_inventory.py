#!/usr/bin/env python3
"""Local read-only Roku inventory. Explicit authorized private IPv4 targets only."""
import argparse, ipaddress, json, datetime, urllib.request, xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor

FIELDS = ("model-name", "model-number", "software-version", "software-build", "power-mode", "is-tv", "supports-ethernet", "supports-wifi")
NETWORKS = tuple(ipaddress.ip_network(n) for n in ("10.0.0.0/8","172.16.0.0/12","192.168.0.0/16"))
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def probe(target):
    observed = datetime.datetime.now(datetime.timezone.utc).isoformat()
    result = {"target": target, "observed_at": observed, "source": "roku-ecp/device-info", "status": "unverified", "attributes": {}}
    try:
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())
        with opener.open("http://" + target + ":8060/query/device-info", timeout=5) as response:
            raw = response.read(65537)
        if len(raw) > 65536 or b"<!DOCTYPE" in raw.upper() or b"<!ENTITY" in raw.upper():
            raise ValueError("unexpected XML")
        root = ET.fromstring(raw)
        if root.tag != "device-info":
            raise ValueError("unexpected response")
        result["attributes"] = {key: root.findtext(key) for key in FIELDS}
        result["status"] = "observed"
    except (OSError, ValueError, ET.ParseError) as exc:
        result["error_type"] = type(exc).__name__
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("targets", nargs="+")
    args = parser.parse_args()
    targets = []
    for value in args.targets:
        try:
            address = ipaddress.IPv4Address(value)
            if not any(address in net for net in NETWORKS):
                raise ValueError()
        except ValueError:
            parser.error("Use only authorized RFC1918 IPv4 addresses")
        targets.append(str(address))
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(probe, dict.fromkeys(targets)):
            print(json.dumps(result, ensure_ascii=False), flush=True)

if __name__ == "__main__":
    main()
