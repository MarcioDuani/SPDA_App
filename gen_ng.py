import re, os

with open('docs/nbr2_text.txt', encoding='utf-8') as f:
    text = f.read()

lines = text.split('\n')
pattern = re.compile(r'^(.+?)\s+(AC|AL|AM|AP|BA|CE|DF|ES|GO|MA|MG|MS|MT|PA|PB|PE|PI|PR|RJ|RN|RO|RR|RS|SC|SE|SP|TO)\s+(\d+)\s*$')

results = []
seen = set()
for line in lines:
    line = line.strip()
    m = pattern.match(line)
    if m:
        city = m.group(1).strip()
        state = m.group(2)
        ng = int(m.group(3))
        key = (city, state)
        if key not in seen:
            seen.add(key)
            results.append((city, state, ng))

results.sort(key=lambda x: (x[1], x[0]))

os.makedirs('src/data', exist_ok=True)
with open('src/data/ngData.ts', 'w', encoding='utf-8') as f:
    f.write('// Tabela F.1 — NBR 5419-2:2026\n')
    f.write('// Densidade de Descargas Atmosfericas NG por municipio\n')
    f.write('// Fonte exclusiva: Anexo F ABNT NBR 5419-2:2026\n\n')
    f.write('export interface NgEntry {\n  city: string;\n  state: string;\n  ng: number;\n}\n\n')
    f.write('export const NG_DATA: NgEntry[] = [\n')
    for city, state, ng in results:
        city_escaped = city.replace("'", "\\'")
        f.write(f"  {{ city: '{city_escaped}', state: '{state}', ng: {ng} }},\n")
    f.write('];\n\n')
    f.write('export const STATES = [...new Set(NG_DATA.map(e => e.state))].sort();\n')

print(f'OK: {len(results)} municipios em src/data/ngData.ts')
