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
# In the view between the two eastern laboratories, the west end of
# Specimen Hall is centred in the opening (WHU News, 49917). Register
# the model to that sight line. Move the shared approach node with it so
# the mini-map, frontage and collision outline still coincide. This is
# a local display adjustment, not a survey correction to the OSM file.
specimen = root.find("way[@id='103940636']")
if specimen is not None:
    for key in {n.get('ref') for n in specimen.findall('nd')}:
        x, z = nodes[key]
        nodes[key] = round(x-.2, 1), round(z+2.5, 1)
# Register the club's two eaves to the law school roof in the vertical
# photograph. Keep the bridgehead clear of the southwest corner on the
# ground as in the view across the pavement. Move the shared footways too.
if root.find("way[@id='1443847861']") is not None:
    c, s = cos(-.29), sin(-.29)
    for key, u, v in [
        (13249113613, -27.259, -10.606), (13249113628, -27.259, 0),
        (13249113614, -27.259, 10.606), (13249113643, -2.672, 10.606),
        (13249113615, 21.915, 10.606), (13249113629, 21.915, 0),
        (13249113616, 21.915, -10.606), (13249113642, -2.672, -10.606),
        (13249113641, -2.672, -14.26), (13250395860, -2.672, -11.98),
        (13249113645, -2.672, 14.4),
        (13250395836, 29.551, 0), (13250395856, 31.167, -.526),
        (13247000173, 28.208, 14.43), (13250684303, 33.183, 14.32),
        (3631666831, 35.611, 14.193),
        # South return and the shared edge of the raised pavement.
        # Keep the last segment perpendicular to the flight.
        (12802032736, 26.098, 16.52), (13256708142, 28.39, 15.902),
        (12862472496, 30.29, 15.831), (13250684231, 33.431, 15.788),
        (13250684235, 33.498, 13.376), (13250684234, 28.783, 13.117),
        (13250684238, 27.364, 1.58), (13250684237, 27.01, -1.598),
        # 1443996797 climbs the retaining wall at the octagonal
        # window. Align it with the model, the court and both footways.
        (13250395859, 20.791, -13.105), (13250684313, 25.684, -13.588),
        (13250395858, 26.916, -13.709), (13250684225, 20.69, -14.129),
        (13250395838, 25.583, -14.612), (13250684236, 25.785, -12.564),
        (13249113644, -30.829, 14.274), (13256708166, -30.829, 11.39),
        (13256708167, -30.829, -11.39), (13256708144, -30.829, -14.249),
        # The upper bridge continues past the gable before the first
        # descending step. Move both ends of the projecting kitchen
        # wing, the long rear range and the shared bridge node as a unit.
        (13249113619, -33.88, 11.208), (13249113627, -33.88, 0),
        (13249113620, -33.88, -11.208), (13249113617, -42.10, -11.208),
        (13249113618, -42.10, 11.208), (13250395850, -50.11, 11.208),
        (13250395837, -75.72, -11.208), (12802032738, -82.36, -11.208),
        (12802032737, -82.36, 11.208),
    ]:
        nodes[str(key)] = round(-125.327+c*u+s*v, 1), round(4.092-s*u+c*v, 1)
entries = {n.get('id'): e.get('v') for n in root.findall('node')
           for e in n.findall("tag[@k='entrance']") if e.get('v') != 'no'}
doors = {w.get('id'): list(dict.fromkeys(n.get('ref') for n in w.findall('nd')
                                          if n.get('ref') in entries)) for w in root.findall('way')}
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
interiors = {}
building_info = {}
woodland_mask = {}
for rel, t in rels:
    if 'building' not in t:
        continue
    for m in rel.findall('member'):
        key = m.get('ref')
        if m.get('role') == 'outer' and key in ways:
            shared.add(key)
    # Even a single court may be split across several ways. Join the
    # edges before assigning closed rings to the containing outer block.
    inner = [ways[m.get('ref')][0] for m in rel.findall('member')
             if m.get('role') == 'inner' and m.get('ref') in ways]
    rings = [ring for ring in inner if ring.is_ring]
    fragments = [edge for edge in inner if not edge.is_ring]
    rings.extend(ring for ring in shp.get_parts(linemerge(fragments)) if ring.is_ring)
    for idx, part in enumerate(shp.get_parts(outer(rel))):
        if part.is_closed:
            block_id = 'r' + rel.get('id') + '-' + str(idx)
            ways[block_id] = part, t
            doors[block_id] = list(dict.fromkeys(
                node for m in rel.findall('member') if m.get('role') == 'outer'
                for node in doors.get(m.get('ref'), []) if part.intersects(shp.Point(nodes[node]))))
            if rings:
                interiors[block_id] = [points(ring, .36)[:-1] for ring in rings
                                       if shp.Polygon(part).contains(ring)]

# Preserve the two small cottages at Nos. 1 and 12 with the rest of their row.
villa_ways = {m.get("ref") for r, _ in rels if r.get("id") == "19994184"
              for m in r.findall("member") if m.get("type") == "way"}

# The 280 m cutoff crosses the north court of Engineering No. 1. Finish
# teaching blocks, the laboratories on the east side, the two adjoining
# outbuildings and dormitories 8 and 12. Add roads separately to keep the
# indices of the original roads and the woodland mask stable.
song_blocks = {'153744434', '153753164', '153753514', '380915252',
               '173419310', '182357892', '173419309', '306407472', '306407471', '306407470'}
song_streets = {'松园中路', '松园北路', '松园东路', '文澜路', '育才路'}
song_axis = -.10096273
def from_song(u, v):
    return (-48.742 + cos(song_axis)*u + sin(song_axis)*v,
            -446.217 - sin(song_axis)*u + cos(song_axis)*v)


song = shp.Polygon([from_song(*p) for p in (
    (-159, -145), (-53, -145), (55, -123), (180, -95), (398, -78),
    (492, -74), (492, 172), (161, 175), (144, 213), (-159, 210))])
shp.prepare(song)
links = []
for key, (l, t) in ways.items():
    in_song = song.intersects(l)
    if not l.length or not (context.intersects(l) or key in song_blocks or in_song and 'highway' in t):
        continue
    center = l.centroid
    x, z = center.x, center.y
    close = bounds.intersects(center) or key in song_blocks
    if 'building' in t and key not in shared and l.is_ring and t['building'] not in ('no','roof','grandstand'):
        area = shp.Polygon(l).area
        # Keep the short film house at Hubin and the small detached wing
        # by Moon Lake. Both are visible next to larger, separate roofs.
        if area < (65 if close else 270) and key not in villa_ways and key not in ('1485821118', '1476740529'):
            continue
        floors = t.get('building:levels','')
        floors = int(floors) if floors.isdigit() else 0
        # Short right-angle returns matter even on the perimeter. A
        # tolerance larger than a stair or balcony recess can turn its
        # mouth into a diagonal, or remove the entire projection.
        footprint = points(l, .35)[:-1]
        # Keep the old woodland sampling mask. Moving one tree rejection
        # would change subsequent samples across Luojia Hill.
        mask = points(l, 1.15 if close else 2.8)[:-1]
        if mask != footprint:
            woodland_mask[key] = mask
        blocks.append([key, floors, footprint])
        # Keep surveyed attributes separate from the rendering defaults.
        # Omit addresses, operator/contact information and empty fields.
        info = {}
        use = t.get('leisure', t.get('amenity', t['building']))
        if use != 'yes':
            info['use'] = use
        if 'name' in t:
            info['name'] = t['name']
        if doors.get(key):
            info['entrances'] = [[*nodes[n], entries[n]] for n in doors[key]]
        if t.get('height', '').replace('.', '', 1).isdigit():
            info['height'] = float(t['height'])
        for part, field in [('roof', 'roof'), ('building', 'wall')]:
            colour = t.get(part + ':colour', '')
            if colour.startswith('#') and len(colour) == 7:
                info[field] = int(colour[1:], 16)
        if info:
            building_info[key] = info
    if t.get('highway') in widths and t.get('area') != 'yes' and not t.get('tunnel') and not t.get('indoor'):
        width = widths[t['highway']]
        skip = not close and width < 5
        if in_song and t['highway'] in ('residential', 'service', 'footway', 'path', 'steps'):
            # A wide road can already be present up to the original
            # clipping line. Only append its missing part.
            ext = l.intersection(song)
            if not skip:
                ext = ext.difference(context)
            for part in shp.get_parts(ext):
                if part.length > 2:
                    links.append((width, points(part, .38), t.get('name', ''), t.get('oneway') == 'yes'))
        if skip:
            continue
        if t.get('name') == '樱花大道':
            width = 8.6
        for part in shp.get_parts(l.intersection(context)):
            if part.length > 2:
                if (t.get('name') in avenue_names and bounds.intersects(part)
                        or t.get('name') in song_streets and in_song):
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
            # The curved stone railing (way 1443329888) and the shoreline
            # (103751593) share all their nodes around Luoying Lake.
            grounds.append([t['name'], points(l, .01 if t['name'] == '落英湖' else .75)])
campus_map = dict(campus=points(campus.exterior, 2), lake=water, roads=roads, buildings=blocks, grounds=grounds)
campus_map['songyuan'] = dict(roadStart=len(roads), blocks=sorted(song_blocks))
for width, path, name, divided in links:
    if name in song_streets:
        avenues.append([len(roads), name, divided])
    roads.append([width, path])
campus_map['avenues'] = avenues
campus_map['courts'] = {i: interiors[i] for i, _, _ in blocks if interiors.get(i)}
campus_map['buildingInfo'] = building_info
campus_map['woodlandMask'] = woodland_mask


def shape(key):
    line = ways[str(key)][0]
    p = points(line, .105)
    return p[:-1] if line.is_ring else p


def shapes(*ids):
    return [shape(i) for i in ids]


# Preserve the farm outlines and the clipped corner next to the houses.
# The beds run in different directions at each site.
campus_map['plots'] = dict(
    lake=shape(1485821116),
    ridge=shapes(1041862952, 1485821123),
    moon=shape(991212141),
)

# Moon Lake below the new arts precinct is an inland water body, distinct
# from East Lake (relation 20202472). The zigzag bridge follows a mapped
# centreline. Only its 2.16 m width has been estimated from oblique views.
crossing = ways['1476740534'][0]
campus_map['moon'] = dict(
    bank=shape(103940154), island=shape(1476740535), bridge=shape(1476740534),
    deck=points(crossing.buffer(1.08, cap_style="square", join_style="mitre").exterior, .052)[:-1],
)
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
south_apron = next(r for r, _ in rels if r.get('id') == '19731267')
campus_map['garden'] = dict(
    lawn=points(quad.exterior, .25)[:-1],
    forecourt=points(outline("汉林广场"), .1)[:-1],
    motto=shape(1442839107),
    islands=[[shape(i),shape(axis)] for i,axis in
             [(1444426268,1442905498),(1444426267,1442905499),
              (1444426266,1442905500),(1444525896,1442905501)]],
    paths=garden_walks, connectors=connectors, traffic_island=shape(1382921588),
    plazas=shapes(1442901384,1442849809,1442849810,1442849813,1442860051,1442901366)
           + [points(outer(south_apron), .1)[:-1]],
    beds=shapes(1442901392,1442905489,1442901388,1442849811,1442849812,
                1442901371,1442901372,1442901373,1442901377,1442753312,
                1443265125,1443265126,1443265127),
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
