"""One-time reduction of public campus geography. See DATA.md for sources.

Usage: python tools/prepare_map.py area.osm terrain.tif
Web builds use the committed output and do not need Python or a network.
"""
from math import cos, sin
from pathlib import Path
import json
import sys
import xml.etree.ElementTree as ET

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, percentile_filter
import shapely as shp
from shapely.ops import linemerge
import tifffile

OUT = Path(__file__).resolve().parents[1] / "public" / "data"
OUT.mkdir(parents=True, exist_ok=True)
C, S = cos(.222), sin(.222)
root = ET.parse(sys.argv[1]).getroot()


def xy(n):
    # Local metres, aligned with the old library's facade. +Z faces the dorms.
    a = (float(n.get('lon')) - 114.3582) * 95950 - 1.06
    b = (30.5424 - float(n.get('lat'))) * 110860 - 4.9
    return round(C*a-S*b, 1), round(S*a+C*b, 1)


def tags(el):
    return {t.get('k'): t.get('v') for t in el.findall('tag')}


nodes = {n.get('id'): xy(n) for n in root.findall('node')}
ways = {w.get('id'): (shp.LineString([nodes[n.get('ref')] for n in w.findall('nd')]), tags(w))
        for w in root.findall('way') if len(w.findall('nd')) > 1}
rels = [(r, tags(r)) for r in root.findall('relation')]


def outer(rel):
    return linemerge([ways[m.get("ref")][0] for m in rel.findall("member")
                      if m.get("role") == "outer" and m.get("ref") in ways])


def outline(name):
    return outer(next(r for r, t in rels if t.get('name') == name))


def points(line, tolerance=.75):
    return [[round(x, 1), round(z, 1)] for x, z in line.simplify(tolerance).coords]


campus = shp.Polygon(outline("武汉大学文理学部")).buffer(0)
bounds = campus.buffer(65)
context = campus.buffer(280)
shp.prepare(bounds)
shp.prepare(context)
shore = outline("东湖")
# Complete the open contour outside the extract to obtain a local water mask.
lake = shp.Polygon([*shore.coords, (3100, -1800)]).buffer(0)
assert lake.contains(shp.Point(750, -300)) and not lake.intersects(shp.Point(0, 0))
coast = lake.intersection(shp.box(-1440, -1050, 1740, 1590))
water = [points(p.exterior, 2.2) for p in shp.get_parts(coast) if p.area > 5000]
roads, avenues, blocks, grounds = [], [], [], []
# The two squares share the southwest approach. Preserve small bends and
# distinguish the planted islands from the paved expanses surrounding them.
quad = shp.Polygon(outline("珞珈广场"))
garden_walks = []
connectors = []
# Keep the different paving patterns tied to the survey lines, even if a
# subsequent map edit reverses a footway or splits it into several parts.
walk_styles = {
    '306232303': 'spine', '306232288': 'sweep', '1442905491': 'pergola',
    '306232297': 'east', '306232301': 'stones', '306232306': 'stones',
    '1488871592': 'nursery',
    **{str(i): 'wide' for i in (306232287, 306232294, 306232299,
                                1442901378, 1442901379, 1442901380, 1442901381)}
}
garden_area = quad.buffer(.7)
shp.prepare(garden_area)
avenue_names = set("""自强大道 科技路 文体路 珞珈山路 思源路 学府路 学府东路 弘毅路
梅园一路 梅园二路 梅园路 桂园路 桂园一路 桂园二路 桂子路 明诚路 人文路
樱花大道 樱园西路 樱园北路 湖滨路 环山北路 环山南路 枫园路 侧船山路 凌波路 珞南一路""".split())
widths = dict(secondary=13, tertiary=10, residential=8, unclassified=6, service=4.2,
              pedestrian=4, cycleway=3, footway=2.1, path=1.7, steps=2.2)
shared = set()
college_courts = {}
for rel, t in rels:
    if 'building' not in t:
        continue
    for m in rel.findall('member'):
        key = m.get('ref')
        if m.get('role') == 'outer' and key in ways:
            shared.add(key)
    for idx, part in enumerate(shp.get_parts(outer(rel))):
        if part.is_closed:
            block_id = 'r' + rel.get('id') + '-' + str(idx)
            ways[block_id] = part, t
            # Keep open-air light courts in these large, multi-wing buildings.
            if rel.get('id') in {'20242739','19172631','19078052','19078053','19078055','9602997'}:
                college_courts[block_id] = [
                    points(ways[m.get('ref')][0], .36)[:-1] for m in rel.findall('member')
                    if m.get('role') == 'inner' and m.get('ref') in ways
                    and ways[m.get('ref')][0].is_ring]

for key, (l, t) in ways.items():
    if not context.intersects(l) or not l.length:
        continue
    center = l.centroid
    x, z = center.x, center.y
    close = bounds.intersects(center)
    if 'building' in t and key not in shared and l.is_ring and t['building'] not in ('no','roof','grandstand'):
        area = shp.Polygon(l).area
        if area < (65 if close else 270):
            continue
        floors = t.get('building:levels','')
        floors = min(14, int(floors)) if floors.isdigit() else 0
        blocks.append([key, floors, points(l, 1.15 if close else 2.8)[:-1]])
    if t.get('highway') in widths and t.get('area') != 'yes' and not t.get('tunnel') and not t.get('indoor'):
        width = widths[t['highway']]
        if not close and width < 5:
            continue
        if t.get('name') == '樱花大道':
            width = 8.6
        for part in shp.get_parts(l.intersection(context)):
            if part.length > 2:
                if t.get('name') in avenue_names and bounds.intersects(part):
                    # The road index preserves shared vertices at junctions, including divided streets.
                    avenues.append([len(roads), t['name'], t.get('oneway') == 'yes'])
                garden_walk = t['highway'] == 'footway' and garden_area.intersects(part)
                if garden_walk:
                    garden_walks.append([len(roads), walk_styles.get(key, 'path')])
                if key in ('1383203262', '1383438570', '1387979983'):
                    connectors.append(len(roads))
                detailed = garden_walk or t.get('name') == '自强大道'
                roads.append([width, points(part, .13 if detailed else .55 if close else 1.4)])
    if l.is_ring and close:
        if t.get('leisure') == 'pitch' or t.get('highway') == 'pedestrian' and t.get('area') == 'yes':
            grounds.append([t.get('sport','plaza'), points(l, .65)])
        elif t.get('name') in ('落英湖', '梅园小操场','桂园操场','九一二操场'):
            grounds.append([t['name'], points(l)])
campus_map = dict(campus=points(campus.exterior, 2), lake=water, roads=roads, buildings=blocks, grounds=grounds)
campus_map['avenues'] = avenues
campus_map['courts'] = college_courts


def shape(key):
    line = ways[str(key)][0]
    p = points(line, .105)
    return p[:-1] if line.is_ring else p


def shapes(*ids):
    return [shape(i) for i in ids]


# The original beach is submerged at the water level used by this scene.
# Keep both holes in the actual pier, including the small lookout at its tip.
campus_map['lingbo'] = dict(
    deck=shapes(835670085, 1485837532, 1485837533),  # relation 20291363
    beach=shape(1485837534),
    rope=shape(1485837531),
)
# The pedestrian relation runs right to the door of No. 2. Use the named
# square's edge so its paving meets the existing forecourt below the steps.
kunpeng = next(r for r, _ in rels if r.get('id') == '19755566')
campus_map['kunpeng'] = dict(
    paving=shape(1495639562),
    beds=[shape(m.get('ref')) for m in kunpeng.findall("member[@role='inner']")],
)
campus_map['garden'] = dict(
    lawn=points(quad.exterior, .25)[:-1],
    forecourt=points(outline("汉林广场"), .1)[:-1],
    motto=shape(1442839107),
    islands=[[shape(i),shape(axis)] for i,axis in
             [(1444426268,1442905498),(1444426267,1442905499),
              (1444426266,1442905500),(1444525896,1442905501)]],
    paths=garden_walks, connectors=connectors, traffic_island=shape(1382921588),
    plazas=shapes(1442901384,1442849809,1442849810,1442849813,1442860051,1442901366),
    beds=shapes(1442901392,1442905489,1442901388,1442849811,1442849812,
                1442901371,1442901372,1442901373,1442901377,1442753312),
    yard=shape(1442854556),
    plots=shapes(1488871591,1496541517,1496541518),
    pergola=shape(1442905490),
    trees=[nodes[n.get('id')] for n in root.findall("node")
           if n.find("tag[@v='tree']") is not None and quad.contains(shp.Point(nodes[n.get('id')]))],
    rows=shapes(1442905493,1442905494,1442905495,1442905496,1442905497,1444426282,
                1443079328,1443079329,1443079330,1443079331,1442909819,1472505833,
                1472505834,1472505835,1472505836,1472505837,1472505838),
)
(OUT / "campus.json").write_text(json.dumps(campus_map, separators=(',',':'), ensure_ascii=False))
print(f"{len(roads)} road segments, {len(blocks)} buildings, {len(grounds)} surfaces")

# Reduce canopy/building influence on the DSM before resampling to our local grid.
heights = tifffile.imread(sys.argv[2])
assert heights.shape == (3600, 3600)
base = heights[1570:1750, 1190:1410]
smooth = gaussian_filter(percentile_filter(base, percentile=26, size=3), .85)
z, x = np.mgrid[-1050:1591:15, -1440:1741:15]
u = 3600 * (.3582 + (1.06 + C*x + S*z) / 95950) - 1190
v = 3600 * (.4576 + (4.9 - S*x + C*z) / 110860) - 1570
dem = map_coordinates(smooth, [v,u], order=3) - 26
dem = np.maximum(dem, 1.3)
mask = shp.contains_xy(lake, x, z)
dem[mask] = -3
dist = shp.distance(shp.points(x,z), shore)
dem = np.where(mask, dem, np.minimum(dem, .4+dist*.27))
# Store half-metre increments from -3 m; 213 columns, 177 rows.
np.round((dem + 3) * 2).clip(0,255).astype('uint8').tofile(OUT / "relief.bin")
print('Relief', dem.shape, dem.min(), dem.max())
