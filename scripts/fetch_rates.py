#!/usr/bin/env python3
"""ToolPick — reference exchange rates.

Writes rates.js, a small dated table the currency converter reads with a normal
script tag: no fetch from the visitor's browser, no third-party request, nothing
to go down at the wrong moment.

The numbers are the European Central Bank's daily reference rates, published
around 16:00 CET on every working day. They are reference rates: the rate a bank
gives you is different, which is why the page prints the date and the source, and
why the converter lets a visitor type their own rate instead.

Run by .github/workflows/catalogue-sync.yml on every push and once a day, and by
hand:  python3 scripts/fetch_rates.py
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

ROOT = os.getcwd()
OUT = os.path.join(ROOT, 'rates.js')
ECB = 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml'
NAMES = {
    'AUD': 'Australian dollar', 'BRL': 'Brazilian real', 'CAD': 'Canadian dollar',
    'CHF': 'Swiss franc', 'CNY': 'Chinese yuan', 'CZK': 'Czech koruna',
    'DKK': 'Danish krone', 'GBP': 'British pound', 'HKD': 'Hong Kong dollar',
    'HUF': 'Hungarian forint', 'IDR': 'Indonesian rupiah', 'ILS': 'Israeli shekel',
    'INR': 'Indian rupee', 'ISK': 'Icelandic krona', 'JPY': 'Japanese yen',
    'KRW': 'South Korean won', 'MXN': 'Mexican peso', 'MYR': 'Malaysian ringgit',
    'NOK': 'Norwegian krone', 'NZD': 'New Zealand dollar', 'PHP': 'Philippine peso',
    'PLN': 'Polish zloty', 'RON': 'Romanian leu', 'SEK': 'Swedish krona',
    'SGD': 'Singapore dollar', 'THB': 'Thai baht', 'TRY': 'Turkish lira',
    'USD': 'US dollar', 'ZAR': 'South African rand', 'EUR': 'Euro',
}


def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'ToolPick rate table (+https://toolpickhq.github.io)'})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode('utf-8', 'replace')


def parse(xml):
    day = re.search(r"time='([0-9]{4}-[0-9]{2}-[0-9]{2})'", xml)
    if not day:
        raise ValueError('no date in the ECB feed')
    rates = {'EUR': 1.0}
    for code, value in re.findall(r"currency='([A-Z]{3})'\s+rate='([0-9.]+)'", xml):
        rates[code] = float(value)
    return day.group(1), rates


def main():
    try:
        day, rates = parse(fetch(ECB))
    except Exception as error:                      # noqa: BLE001 - keep the last table
        print('Could not refresh the rates: %s' % error, file=sys.stderr)
        if os.path.exists(OUT):
            print('Keeping the table already in the repo.')
            return 1
        raise SystemExit('No rates file and no feed: nothing to publish.')

    codes = sorted(rates)
    table = {
        'date': day,
        'source': 'European Central Bank',
        'source_url': 'https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml',
        'fetched': datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
        'base': 'EUR',
        'rates': {code: round(rates[code], 6) for code in codes},
        'names': {code: NAMES.get(code, code) for code in codes},
    }
    body = ('/* Reference exchange rates for the currency converter.\n'
            '   Written by scripts/fetch_rates.py from the European Central Bank daily feed.\n'
            '   Do not edit by hand: the next run overwrites this file. */\n'
            'window.TOOLPICK_RATES = %s;\n' % json.dumps(table, indent=1, ensure_ascii=False, sort_keys=False))
    with open(OUT, 'w', encoding='utf-8') as handle:
        handle.write(body)
    print(json.dumps({'written': 'rates.js', 'date': day, 'currencies': len(codes), 'bytes': len(body)}, indent=1))
    return 0


if __name__ == '__main__':
    sys.exit(main())
