#!/usr/bin/env python3
"""
Turn our Sunday X32 scenes and SuperRack session into js/scenes.js for the site.

Usage (run from the repository root, with the files exported from the consoles):

  python3 scripts/import-scenes.py \
    --foh        "Sunday Service.scn" \
    --foh-waves  "Sunday Waves.scn" \
    --mon-en     "Sund English.scn" \
    --mon-mal    "Sund Mal.scn" \
    --superrack  "FOH_5.sprk"

The raw scene and session files stay out of the repository. Only the settings the
site shows are written to js/scenes.js. Channel names are not copied, because the
scenes use people's names; the site uses its own labels from js/data.js.
"""
import argparse
import json
import shlex
import sqlite3
import sys
from datetime import date


# ---------- X32 scene files ----------

def load_scene(path):
    lines = {}
    with open(path, encoding='latin-1') as f:
        for line in f:
            line = line.rstrip('\n')
            if not line.startswith('/'):
                continue
            try:
                parts = shlex.split(line)
            except ValueError:
                parts = line.split()
            lines[parts[0]] = parts[1:]
    return lines


def level(v):
    """Fader or send level in dB, or None when it is fully down."""
    return None if v in ('-oo', '-inf') else float(v)


def freq(v):
    """X32 frequency text such as '2k51' or '74.3', in Hz."""
    v = v.strip()
    if 'k' in v:
        whole, frac = v.split('k')
        return round(float(whole + '.' + (frac or '0')) * 1000)
    return round(float(v))


def out_source(n):
    """Name of what feeds an X32 output, from its source code."""
    n = int(n)
    if n == 0:
        return None
    if n <= 3:
        return ['main L', 'main R', 'main mono'][n - 1]
    if n <= 19:
        return f'bus {n - 3}'
    if n <= 25:
        return f'matrix {n - 19}'
    if n <= 57:
        return f'channel {n - 25}'
    if n <= 65:
        return f'aux {n - 57}'
    return f'source {n}'


def linked_buses(d):
    """Odd bus numbers whose pair (n, n+1) is linked as a stereo bus. The even bus shares the odd one's sends."""
    link = d['/config/buslink']
    return [2 * i + 1 for i, on in enumerate(link) if on == 'ON']


def bus_sends(d, prefix):
    """Buses a channel feeds, as {bus: dB} for sends and {bus: 'group'} for subgroup assignments."""
    link = d['/config/buslink']
    sends = {}
    for b in range(1, 17):
        v = d.get(f'{prefix}/mix/{b:02d}')
        if not v or v[0] != 'ON':
            continue
        odd = b if b % 2 else b - 1
        odd_v = d[f'{prefix}/mix/{odd:02d}']
        kind = odd_v[3] if len(odd_v) > 3 else 'POST'
        if b % 2 == 0 and link[(b - 1) // 2] == 'ON':
            continue  # the second bus of a stereo pair shares the first one's send
        if kind == 'GRP':
            sends[b] = 'group'
        elif level(v[1]) is not None:
            sends[b] = float(v[1])
    return sends


def channel(d, c, headamp=True):
    p = f'/ch/{c:02d}'
    pre = d[p + '/preamp']
    gate = d[p + '/gate']
    dyn = d[p + '/dyn']
    mix = d[p + '/mix']
    eq_on = d[p + '/eq'][0] == 'ON'
    # All four bands, flat ones included, so the site can draw the curve.
    bands = []
    for i in range(1, 5):
        t, fr, gain, q = d[f'{p}/eq/{i}'][:4]
        bands.append({'type': t, 'hz': freq(fr), 'db': float(gain), 'q': float(q)})
    grp = d.get(p + '/grp', ['%00000000'])[0][1:]
    ch = {
        'trimDb': float(pre[0]),
        'polarityInvert': pre[1] == 'ON',
        'lowCut': {'on': pre[2] == 'ON', 'hz': int(pre[4]), 'slope': int(pre[3])},
        'gate': {'on': gate[0] == 'ON', 'mode': gate[1], 'thresholdDb': float(gate[2]), 'rangeDb': float(gate[3]),
                 'attackMs': float(gate[4]), 'holdMs': float(gate[5]), 'releaseMs': float(gate[6])},
        'comp': dynamics(dyn),
        'eq': {'on': eq_on, 'bands': bands},
        'fader': {'on': mix[0] == 'ON', 'db': level(mix[1]), 'pan': float(mix[3])},
        'toMain': mix[2] == 'ON',
        'sends': bus_sends(d, p),
        'dca': [i + 1 for i, bit in enumerate(reversed(grp)) if bit == '1'],
        **color(d, p),
    }
    ins = d[p + '/insert']
    if ins[0] == 'ON' and ins[2] != 'OFF':
        ch['insert'] = ins[2]
    if headamp:
        ha = d.get(f'/headamp/{c - 1:03d}')
        if ha:
            ch['gainDb'] = float(ha[0])
            ch['phantom'] = ha[1] == 'ON'
    return ch


def dynamics(dyn):
    return {'on': dyn[0] == 'ON', 'mode': dyn[1], 'detect': dyn[2], 'thresholdDb': float(dyn[4]), 'ratio': float(dyn[5]),
            'knee': float(dyn[6]), 'makeupDb': float(dyn[7]), 'attackMs': float(dyn[8]), 'holdMs': float(dyn[9]),
            'releaseMs': float(dyn[10]), 'mixPct': float(dyn[-2])}


def eq(d, prefix, count):
    bands = []
    for i in range(1, count + 1):
        line = d.get(f'{prefix}/eq/{i}')
        if line:
            t, fr, gain, q = line[:4]
            bands.append({'type': t, 'hz': freq(fr), 'db': float(gain), 'q': float(q)})
    return {'on': d[prefix + '/eq'][0] == 'ON', 'bands': bands}


def color(d, prefix):
    """Scribble-strip color, e.g. 'GN' green, with 'i' for inverted."""
    cfg = d.get(prefix + '/config', ['', '', 'OFF'])
    c = cfg[2] if len(cfg) > 2 else 'OFF'
    return {'color': c.rstrip('i'), 'inverted': c.endswith('i')}


def fader_of(d, prefix):
    mix = d.get(prefix + '/mix')
    if not mix:
        return None
    return {'on': mix[0] == 'ON', 'db': level(mix[1])}


def matrix_pans(d, p):
    """Pan of each matrix-pair send (stored on the odd matrix). In a linked matrix pair it decides left vs right."""
    out = {}
    for m in (1, 3, 5):
        v = d.get(f'{p}/mix/{m:02d}')
        if v and len(v) > 2:
            out[m] = float(v[2])
    return out


def bus_strip(d, b):
    p = f'/bus/{b:02d}'
    mix = d[p + '/mix']
    ins = d[p + '/insert']
    strip = {
        'eq': eq(d, p, 6),
        'comp': dynamics(d[p + '/dyn']),
        'fader': {'on': mix[0] == 'ON', 'db': level(mix[1]), 'pan': float(mix[3])},
        'toMain': mix[2] == 'ON',
        'matrixSends': {m: level(d[f'{p}/mix/{m:02d}'][1]) for m in range(1, 7)
                        if d.get(f'{p}/mix/{m:02d}', ['OFF'])[0] == 'ON' and level(d[f'{p}/mix/{m:02d}'][1]) is not None},
        'matrixPan': matrix_pans(d, p),
        **color(d, p),
    }
    if ins[0] == 'ON' and ins[2] != 'OFF':
        strip['insert'] = ins[2]
    return strip


def out_strip(d, p):
    """A matrix or the main bus: 6-band EQ, compressor, insert, fader and (for main) matrix sends."""
    mix = d[p + '/mix']
    ins = d[p + '/insert']
    strip = {
        'eq': eq(d, p, 6),
        'comp': dynamics(d[p + '/dyn']),
        'fader': {'on': mix[0] == 'ON', 'db': level(mix[1])},
        **color(d, p),
    }
    sends = {m: level(d[f'{p}/mix/{m:02d}'][1]) for m in range(1, 7)
             if d.get(f'{p}/mix/{m:02d}', ['OFF'])[0] == 'ON' and level(d[f'{p}/mix/{m:02d}'][1]) is not None}
    if sends:
        strip['matrixSends'] = sends
        strip['matrixPan'] = matrix_pans(d, p)
    if ins[0] == 'ON' and ins[2] != 'OFF':
        strip['insert'] = ins[2]
    return strip


def faders(d, kind_names):
    """Everything on the X32's fader pages, with names only where they are not people's names."""
    def page(kind, count, keep_names=True):
        out = {}
        for i in range(1, count + 1):
            p = f'/{kind}/{i:02d}'
            f = fader_of(d, p)
            if f is None:
                continue
            f.update(color(d, p))
            if keep_names:
                f['name'] = d.get(p + '/config', [''])[0].strip()
            out[i] = f
        return out
    dcas = {}
    for i in range(1, 9):
        v = d.get(f'/dca/{i}')
        if v:
            dcas[i] = {'on': v[0] == 'ON', 'db': level(v[1]), 'name': d.get(f'/dca/{i}/config', [''])[0].strip(),
                       **({'color': d[f'/dca/{i}/config'][2].rstrip('i')} if len(d.get(f'/dca/{i}/config', [])) > 2 else {})}
    return {
        'ch': page('ch', 32, keep_names=False),  # channel names are people's names, so the site uses its own
        'auxin': page('auxin', 8),
        'fxrtn': page('fxrtn', 8),
        'bus': page('bus', 16),
        'mtx': page('mtx', 6),
        'main': {'st': fader_of(d, '/main/st'), 'm': fader_of(d, '/main/m')},
        'dca': dcas,
    }


def patch(d):
    """The X32's patch: routing blocks, plus the User In and User Out patch bays."""
    return {
        'routing': {k.split('/')[-1]: v for k, v in d.items() if k.startswith('/config/routing/') and k.count('/') == 3},
        'userIn': [int(x) for x in d.get('/config/userrout/in', [])],
        'userOut': [int(x) for x in d.get('/config/userrout/out', [])],
    }


def names(d, kind, count):
    return {i: d.get(f'/{kind}/{i:02d}/config', [''])[0].strip() for i in range(1, count + 1)}


def foh_scene(path):
    d = load_scene(path)
    buses = names(d, 'bus', 16)
    bus_info = {}
    for b in range(1, 17):
        mix = d[f'/bus/{b:02d}/mix']
        mtx = [m for m in range(1, 7)
               if d.get(f'/bus/{b:02d}/mix/{m:02d}', ['OFF'])[0] == 'ON'
               and level(d[f'/bus/{b:02d}/mix/{m:02d}'][1]) is not None]
        bus_info[b] = {'name': buses[b], 'toMain': mix[2] == 'ON', 'matrix': mtx, **bus_strip(d, b)}
    main_mtx = [m for m in range(1, 7)
                if d.get(f'/main/st/mix/{m:02d}', ['OFF'])[0] == 'ON' and level(d[f'/main/st/mix/{m:02d}'][1]) is not None]
    user_in = d.get('/config/userrout/in', [])
    from_card = []
    if d['/config/routing/IN'][0].startswith('UIN'):
        # User-in codes 129-160 are the USB card's 32 channels.
        from_card = [i + 1 for i, code in enumerate(user_in) if 129 <= int(code) <= 160]
    return {
        'channels': {c: channel(d, c) for c in range(1, 33)},
        'buses': bus_info,
        'matrices': names(d, 'mtx', 6),
        'mainToMatrix': main_mtx,
        'dca': {i: d.get(f'/dca/{i}/config', [''])[0] for i in range(1, 9)},
        'outputs': {i: out_source(d[f'/outputs/main/{i:02d}'][0]) for i in range(1, 17)},
        'matrixStrips': {m: out_strip(d, f'/mtx/{m:02d}') for m in range(1, 7)},
        'mainStrip': out_strip(d, '/main/st'),
        'matrixInserts': {m: d[f'/mtx/{m:02d}/insert'][2] for m in range(1, 7) if d[f'/mtx/{m:02d}/insert'][0] == 'ON'},
        'fromSuperRack': from_card,
        'fx': {i: d.get(f'/fx/{i}', [''])[0] for i in range(1, 9)},
        'patch': patch(d),
        'faders': faders(d, True),
        'busLink': linked_buses(d),
        'mtxLink': [2 * i + 1 for i, on in enumerate(d['/config/mtxlink']) if on == 'ON'],
    }


def monitor_scene(path):
    d = load_scene(path)
    buses = names(d, 'bus', 16)
    outs = {i: out_source(d[f'/outputs/main/{i:02d}'][0]) for i in range(1, 17)}
    p16 = {i: out_source(d[f'/outputs/p16/{i:02d}'][0]) for i in range(1, 17)}
    chans = {}
    for c in range(1, 33):
        # Gain is set at FOH; the monitor X32 has its own trim, gate, EQ and compressor per channel.
        ch = channel(d, c, headamp=False)
        ch['sends'] = {b: v for b, v in ch['sends'].items() if v != 'group'}
        chans[c] = ch
    bus_info = {b: {'name': buses[b], **bus_strip(d, b)} for b in range(1, 17)}
    return {'buses': buses, 'busStrips': bus_info, 'outputs': outs, 'p16': p16, 'channels': chans,
            'patch': patch(d), 'faders': faders(d, True), 'busLink': linked_buses(d), 'dca': {i: d.get(f'/dca/{i}/config', [''])[0] for i in range(1, 9)}}


# ---------- SuperRack Performer session (a SQLite file) ----------

def superrack(path):
    c = sqlite3.connect(f'file:{path}?mode=ro', uri=True)
    q = lambda s, *a: c.execute(s, a).fetchall()
    snaps = {name: sid for sid, name in q('select id, name from snapshot')}
    settings = q('select native_buffer_size, user_sample_rate from mixer_settings')[0]
    racks = {}
    for oid, idx in q('select id, obj_index from object where obj_type = 0 and id in (select chainer_id from plug) order by obj_index'):
        name = q('select name from snapshot_chainer where chainer_id = ? and snapshot_id = ?', oid, snaps['Active'])
        plugins = []
        for pid, slot, pname in q('select id, slot, plugin_name from plug where chainer_id = ? order by slot', oid):
            bypass = {}
            for label in ('English Worship', 'Malayalam'):
                row = q('select bypass from snapshot_plugin where plug_id = ? and snapshot_id = ?', pid, snaps[label])
                bypass[label] = bool(row and row[0][0])
            plugins.append({'name': pname, 'bypassed': bypass})
        racks[idx + 1] = {'name': name[0][0] if name else f'Rack {idx + 1}', 'plugins': plugins}
    return {
        'bufferSamples': settings[0],
        'sampleRate': settings[1],
        # Key snapshots were for vocal tuning, which is no longer used.
        'snapshots': [n for n in snaps if n != 'Active' and not n.startswith('Key of')],
        'racks': racks,
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--foh', required=True)
    ap.add_argument('--foh-waves', required=True)
    ap.add_argument('--mon-en', required=True)
    ap.add_argument('--mon-mal', required=True)
    ap.add_argument('--superrack', required=True)
    ap.add_argument('--active-racks', default='1,8-16',
                    help='SuperRack racks in use (others are set up but not routed back)')
    ap.add_argument('--out', default='js/scenes.js')
    a = ap.parse_args()

    active = set()
    for part in a.active_racks.split(','):
        lo, _, hi = part.partition('-')
        active.update(range(int(lo), int(hi or lo) + 1))

    sr = superrack(a.superrack)
    sr['racks'] = {k: v for k, v in sr['racks'].items() if k in active}

    data = {
        'imported': date.today().isoformat(),
        'foh': foh_scene(a.foh),
        'fohWaves': foh_scene(a.foh_waves),
        'monitor': {'English': monitor_scene(a.mon_en), 'Malayalam': monitor_scene(a.mon_mal)},
        'superrack': sr,
    }
    with open(a.out, 'w') as f:
        f.write('/* Generated by scripts/import-scenes.py from our Sunday X32 scenes and SuperRack session.\n'
                '   Do not edit by hand: export new scenes and run the script again. */\n')
        f.write('window.SCENES = ')
        json.dump(data, f, sort_keys=True, separators=(',', ':'))
        f.write(';\n')
    print(f'Wrote {a.out}: FOH channels from SuperRack {data["fohWaves"]["fromSuperRack"]}, '
          f'{len(sr["racks"])} active racks, snapshots {sr["snapshots"]}')


if __name__ == '__main__':
    sys.exit(main())
