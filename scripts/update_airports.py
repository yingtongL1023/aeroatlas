"""Build the offline airport catalog. Uses only Python 3's standard library."""
import csv
import datetime
import io
import json
from pathlib import Path
import re
import sys
import urllib.request

def read(name):
    if len(sys.argv) > 1:
        raw = (Path(sys.argv[1]) / name).read_bytes()
    else:
        url = 'https://davidmegginson.github.io/ourairports-data/' + name
        with urllib.request.urlopen(url, timeout=60) as response:
            raw = response.read()
    return csv.DictReader(io.StringIO(raw.decode('utf-8-sig')))

def build():
    countries = {c['code']: c['name'] for c in read('countries.csv')}
    airports = []
    codes = set()
    for row in read('airports.csv'):
        code = row['iata_code'].strip().upper()
        if 'closed' in row['type'] or not re.fullmatch('[A-Z]{3}', code):
            continue
        try:
            lat, lon = (round(float(row[k + '_deg']), 6) for k in ('latitude', 'longitude'))
        except ValueError:
            continue
        if not (-90 <= lat <= 90 and -180 <= lon <= 180):
            continue
        if code in codes:
            raise ValueError('Duplicate IATA identifier, review before replacing catalog: ' + code)
        codes.add(code)
        airports.append([code, row['icao_code'], row['name'], row['municipality'],
                         row['iso_country'], lat, lon, row['type'].replace('_airport',''),
                         int(row['scheduled_service']=='yes'),
                         int(row['elevation_ft']) if row['elevation_ft'] else None])
    if not {'YVR','YUL','HKG','LHR','JFK'} <= codes or len(codes) < 8000:
        raise ValueError('Airport data appears incomplete')
    data = dict(date=datetime.date.today().isoformat(), countries=countries, rows=sorted(airports))
    target = Path(__file__).resolve().parents[1] / 'assets' / 'airports.js'
    js = 'const catalog=' + json.dumps(data, ensure_ascii=False, separators=(',',':')) + ';\n'
    target.write_text(js, encoding='utf-8')
    print(len(airports), 'airports,', target.stat().st_size, 'bytes')

if __name__ == '__main__':
    build()
