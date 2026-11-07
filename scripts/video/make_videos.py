"""Generate narrated explainer videos for every Exam Guide topic.

Pipeline per topic: build a lesson (sections -> sentences) from the topic
content, synthesise each sentence with Kokoro TTS (offline, CPU), render one
slide per sentence where the spoken sentence is highlighted, then encode with
ffmpeg. Finished videos are skipped on re-run, so the job can be resumed.

Usage (from repo root):
  node scripts/video/export-topics.mjs
  ~/.cache/exam-videos/.venv/bin/python scripts/video/make_videos.py [--only guide[/topic]] [--limit N]
"""
import argparse
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
CACHE = Path.home() / '.cache/exam-videos'
SINHALA = re.compile('[඀-෿]')
W, H = 1920, 1080
SR = 24000
VOICE = os.environ.get('VOICE', 'af_heart')
SPEED = float(os.environ.get('SPEED', '0.95'))

FONT_DIR = Path('/usr/share/fonts/truetype/noto')
def font(size, bold=False, mono=False):
    name = ('NotoSansMono-Bold.ttf' if bold else 'NotoSansMono-Regular.ttf') if mono else \
           ('NotoSans-Bold.ttf' if bold else 'NotoSans-Regular.ttf')
    return ImageFont.truetype(str(FONT_DIR / name), size)

# Colours (dark theme, easy on the eyes for long study sessions)
BG = (15, 20, 30)
PANEL = (24, 31, 46)
TEXT = (236, 240, 247)
DIM = (128, 140, 160)
FAINT = (70, 80, 100)
SECTION_COLORS = {
    'title': (118, 185, 0), 'plain': (77, 171, 247), 'analogy': (255, 183, 77),
    'how': (186, 140, 255), 'example': (72, 207, 173), 'practice': (255, 138, 128),
    'terms': (255, 213, 79), 'recap': (118, 185, 0), 'outro': (118, 185, 0),
}
SECTION_LABELS = {
    'plain': 'IN PLAIN WORDS', 'analogy': 'THINK OF IT LIKE THIS', 'how': 'HOW IT REALLY WORKS',
    'example': 'WORKED EXAMPLE', 'practice': 'PUTTING IT INTO PRACTICE', 'terms': 'KEY TERMS & EXAM TRAPS',
    'recap': 'RECAP: KEY POINTS', 'outro': 'DONE',
}

# ---------------------------------------------------------------- text prep
ABBREV_END = re.compile(r'\b(?:e\.g|i\.e|vs|etc|Dr|Mr|Ms|No|approx|Fig|eq|cf|[A-Z])\.$')
_SPLIT = re.compile(r'(?<=[.!?])\s+(?=["“(]?[A-Z0-9])')

class SPLIT:
    @staticmethod
    def split(text):
        parts = []
        for p in _SPLIT.split(text):
            if parts and ABBREV_END.search(parts[-1]):
                parts[-1] += ' ' + p
            else:
                parts.append(p)
        return parts

def clean_display(s):
    s = s.replace('`', '').replace('**', '').replace('‍', '')
    return re.sub(r'\s+', ' ', s).strip()

def sentences(text):
    text = clean_display(text or '')
    if not text:
        return []
    out = []
    for part in SPLIT.split(text):
        part = part.strip()
        if not part:
            continue
        # break very long sentences at semicolons so slides stay readable
        if len(part.split()) > 45 and ';' in part:
            bits = [b.strip() for b in part.split(';') if b.strip()]
            out.extend(b if b[-1] in '.!?' else b + '.' for b in bits)
        else:
            out.append(part)
    return out

SPEECH_SUBS = [
    (r'\be\.g\.,?', 'for example,'), (r'\bi\.e\.,?', 'that is,'), (r'\bvs\.?(?=\s)', 'versus'),
    (r'\betc\.', 'and so on.'), (r'→|->', ' to '), (r'←|<-', ' from '), (r'≈|~(?=\s?\d)', ' about '),
    (r'≤|<=', ' less than or equal to '), (r'≥|>=', ' greater than or equal to '),
    (r'×', ' times '), (r'(?<=\d)\s?%', ' percent'), (r'&', ' and '), (r'≠|!=', ' not equal to '),
    (r'\bRs\.\s?', 'rupees '), (r'(?<=\w)_(?=\w)', ' '), (r'\bw/o\b', 'without'), (r'\bw/\s', 'with '),
    (r'(?<=[a-z])/(?=[a-z])', ' or '), (r'[*#|]', ' '), (r'\.\.\.', ', '),
]
def speakable(s):
    for pat, rep in SPEECH_SUBS:
        s = re.sub(pat, rep, s)
    return re.sub(r'\s+', ' ', s).strip()

def is_english(s):
    return bool(s) and not SINHALA.search(s)

# ---------------------------------------------------------------- lesson
def build_lesson(guide, idx, topic, nxt):
    """Return list of sections: {kind, title?, items:[{display, speech, term?}]}"""
    n = len(guide['topics'])
    secs = []
    title = clean_display(topic['title'])
    secs.append({'kind': 'title', 'items': [{
        'display': title,
        'speech': f"{guide['title']}. Topic {idx + 1} of {n}: {title}."}]})

    def add(kind, texts, intro=None, items=None):
        items = items or []
        for t in texts:
            if is_english(t):
                for s in sentences(t):
                    items.append({'display': s, 'speech': speakable(s)})
        if items:
            if intro:
                items[0] = dict(items[0], speech=intro + ' ' + items[0]['speech'])
            secs.append({'kind': kind, 'items': items})

    add('plain', [topic.get('plain')], 'First, in plain words.')
    add('analogy', [topic.get('analogy')], 'Here is a simple way to picture it.')
    for i, para in enumerate(topic.get('body') or []):
        add('how', [para], "Now let's look at how it really works." if i == 0 else None)
    add('example', [topic.get('example')], "Let's walk through an example.")
    seen = {re.sub(r'\W', '', s.lower()) for s in sentences(topic.get('plain') or '')}
    steps = []
    for st in topic.get('internGuide') or []:
        if re.sub(r'\W', '', clean_display(st).lower()) not in seen and is_english(st):
            steps.append(st)
    add('practice', steps, 'Here is how you would apply this in practice.')

    term_items = []
    for t in (topic.get('terms') or [])[:8]:
        en, si = clean_display(t.get('en', '')), clean_display(t.get('si', ''))
        if not en or not is_english(si) or not si:
            continue
        term_items.append({'display': si, 'term': en,
                           'speech': speakable(f'{en.rstrip(".")}. {si}')})
    if term_items:
        term_items[0]['speech'] = 'Some key terms and exam traps to remember. ' + term_items[0]['speech']
        for i in range(0, len(term_items), 4):
            secs.append({'kind': 'terms', 'items': term_items[i:i + 4]})

    kp = [{'display': clean_display(k), 'speech': speakable(clean_display(k))}
          for k in (topic.get('keyPoints') or []) if is_english(k)]
    if kp:
        kp[0]['speech'] = "Let's recap the key points. " + kp[0]['speech']
        secs.append({'kind': 'recap', 'items': kp})
    end = f"That's the end of {title}."
    end += f" Next up: {clean_display(nxt['title'])}." if nxt else f" That completes the {guide['title']} guide. Well done."
    secs.append({'kind': 'outro', 'items': [{'display': clean_display(nxt['title']) if nxt else 'Guide complete',
                                             'speech': end}]})
    return secs

# ---------------------------------------------------------------- tts
_kokoro = None
THREADS = int(os.environ.get('VIDEO_THREADS', '4'))  # CPU cores to use; keeps the laptop responsive
def tts(text):
    global _kokoro
    if _kokoro is None:
        import onnxruntime as ort
        from kokoro_onnx import Kokoro
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = THREADS
        opts.inter_op_num_threads = 1
        sess = ort.InferenceSession(str(CACHE / 'kokoro-v1.0.onnx'), opts, providers=['CPUExecutionProvider'])
        _kokoro = Kokoro.from_session(sess, str(CACHE / 'voices-v1.0.bin'))
    audio, sr = _kokoro.create(text, voice=VOICE, speed=SPEED, lang='en-us')
    assert sr == SR
    return audio.astype(np.float32)

# ---------------------------------------------------------------- drawing
def wrap(draw, text, fnt, width):
    lines, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=fnt) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines

F_BODY = font(40)
F_BODY_B = font(40, bold=True)
F_TERM = font(38, bold=True)
F_LABEL = font(30, bold=True)
F_HEAD = font(34)
F_SMALL = font(26)
LINE_H = 56
CONTENT_X, CONTENT_W = 150, W - 300
CONTENT_TOP, CONTENT_BOTTOM = 240, H - 120

def item_lines(draw, item):
    out = []
    if item.get('term'):
        out += [(l, 'term') for l in wrap(draw, item['term'], F_TERM, CONTENT_W - 40)]
    out += [(l, 'body') for l in wrap(draw, item['display'], F_BODY, CONTENT_W - 40)]
    return out

def paginate(draw, items):
    """Split items into pages that fit the content area."""
    pages, cur, h = [], [], 0
    for i, it in enumerate(items):
        ih = len(item_lines(draw, it)) * LINE_H + 34
        if cur and h + ih > CONTENT_BOTTOM - CONTENT_TOP:
            pages.append(cur)
            cur, h = [], 0
        cur.append(i)
        h += ih
    if cur:
        pages.append(cur)
    return pages

def chrome(img, draw, ctx, kind, progress):
    color = SECTION_COLORS[kind]
    draw.rectangle([0, 0, W, 8], fill=color)
    draw.text((CONTENT_X, 50), ctx['guide_title'].upper(), font=F_SMALL, fill=DIM)
    title = ctx['title']
    if draw.textlength(title, font=F_HEAD) > CONTENT_W:
        while draw.textlength(title + '…', font=F_HEAD) > CONTENT_W:
            title = title[:-1]
        title += '…'
    draw.text((CONTENT_X, 88), title, font=F_HEAD, fill=TEXT)
    if kind in SECTION_LABELS and kind not in ('outro',):
        label = SECTION_LABELS[kind]
        tw = draw.textlength(label, font=F_LABEL)
        draw.rounded_rectangle([CONTENT_X, 155, CONTENT_X + tw + 40, 205], radius=25, fill=color)
        draw.text((CONTENT_X + 20, 160), label, font=F_LABEL, fill=BG)
    # progress bar
    draw.rectangle([0, H - 14, W, H], fill=PANEL)
    draw.rectangle([0, H - 14, int(W * progress), H], fill=color)
    draw.text((W - 150 - draw.textlength(ctx['counter'], font=F_SMALL), 50), ctx['counter'], font=F_SMALL, fill=DIM)

def draw_title(ctx, item, kind, progress, sub):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    color = SECTION_COLORS[kind]
    d.rectangle([0, 0, W, 8], fill=color)
    d.rectangle([0, H - 14, int(W * progress), H], fill=color)
    big = font(76, bold=True)
    lines = wrap(d, item['display'], big, W - 360)
    y = H // 2 - len(lines) * 100 // 2 - 20
    d.text((180, y - 90), sub, font=F_LABEL, fill=color)
    for l in lines:
        d.text((180, y), l, font=big, fill=TEXT)
        y += 100
    d.text((180, y + 30), ctx['guide_title'], font=F_HEAD, fill=DIM)
    return img

def draw_page(ctx, kind, items, page_idx, current, progress):
    img = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(img)
    chrome(img, d, ctx, kind, progress)
    color = SECTION_COLORS[kind]
    y = CONTENT_TOP
    numbered = kind in ('practice', 'recap')
    for n, i in enumerate(page_idx):
        if i > current:
            break
        it = items[i]
        lines = item_lines(d, it)
        active = i == current
        top = y
        for text, style in lines:
            if style == 'term':
                d.text((CONTENT_X + 40, y), text, font=F_TERM, fill=color if active else DIM)
            else:
                d.text((CONTENT_X + 40, y), text, font=F_BODY, fill=TEXT if active else DIM)
            y += LINE_H
        if active:
            d.rounded_rectangle([CONTENT_X, top + 6, CONTENT_X + 8, y - 6], radius=4, fill=color)
        elif numbered:
            d.ellipse([CONTENT_X - 4, top + 18, CONTENT_X + 12, top + 34], fill=FAINT)
        y += 34
    return img

# ---------------------------------------------------------------- render one topic
def render_topic(ffmpeg, guide, idx, topic, nxt, out_path, ctx):
    secs = build_lesson(guide, idx, topic, nxt)
    tmp = Path(tempfile.mkdtemp(prefix='examvid-'))
    try:
        # 1) audio
        clips = []  # (section_index, item_index, samples)
        for si, sec in enumerate(secs):
            for ii, it in enumerate(sec['items']):
                a = tts(it['speech'])
                last = ii == len(sec['items']) - 1
                pause = 0.9 if last else 0.45
                if sec['kind'] == 'title':
                    pause = 1.2
                a = np.concatenate([a, np.zeros(int(SR * pause), np.float32)])
                clips.append((si, ii, a))
        audio = np.concatenate([np.zeros(int(SR * 0.4), np.float32)] + [c[2] for c in clips])
        total = len(audio) / SR
        with wave.open(str(tmp / 'a.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
            w.writeframes((np.clip(audio, -1, 1) * 32767).astype(np.int16).tobytes())

        # 2) slides
        probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
        pages = {si: paginate(probe, s['items']) for si, s in enumerate(secs)}
        concat = []
        t = 0.0
        first = True
        for k, (si, ii, a) in enumerate(clips):
            sec = secs[si]
            dur = len(a) / SR + (0.4 if first else 0)
            first = False
            progress = min(1.0, (t + dur) / total)
            if sec['kind'] == 'title':
                img = draw_title(ctx, sec['items'][0], 'title', progress, ctx['counter'])
            elif sec['kind'] == 'outro':
                img = draw_title(ctx, sec['items'][0], 'outro', progress, 'NEXT UP' if nxt else 'WELL DONE')
            else:
                page = next(p for p in pages[si] if ii in p)
                img = draw_page(ctx, sec['kind'], sec['items'], page, ii, progress)
            fn = tmp / f'{k:04d}.png'
            img.save(fn, compress_level=1)
            concat.append(f"file '{fn}'\nduration {dur:.3f}")
            t += dur
        concat.append(f"file '{fn}'")  # concat demuxer needs the last file repeated
        (tmp / 'list.txt').write_text('\n'.join(concat) + '\n')

        # 3) encode
        part = out_path.with_suffix('.part.mp4')
        cmd = [ffmpeg, '-y', '-loglevel', 'error', '-threads', str(THREADS), '-f', 'concat', '-safe', '0', '-i', str(tmp / 'list.txt'),
               '-i', str(tmp / 'a.wav'), '-vf', 'fps=12,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium',
               '-tune', 'stillimage', '-crf', '26', '-c:a', 'aac', '-b:a', '96k', '-shortest',
               '-movflags', '+faststart', str(part)]
        subprocess.run(cmd, check=True)
        part.rename(out_path)
        return total
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

# ---------------------------------------------------------------- playlists
def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60]

def topic_file(guide, i, topic):
    return f"{guide['number']:02d}-{guide['id']}/{i + 1:02d}-{slug(topic['id'])}.mp4"

PAGE_CSS = """
:root{color-scheme:dark}body{margin:0;font:16px/1.5 system-ui,sans-serif;background:#0f141e;color:#ecf0f7}
main{max-width:1200px;margin:auto;padding:24px 16px}a{color:#76b900}h1{font-size:24px;margin:0 0 4px}
.wrap{display:grid;grid-template-columns:1fr 340px;gap:20px}@media(max-width:900px){.wrap{grid-template-columns:1fr}}
video{width:100%;background:#000;border-radius:8px}ol{margin:0;padding:0;list-style:none;max-height:75vh;overflow:auto}
li button{all:unset;cursor:pointer;display:block;padding:8px 10px;border-radius:6px;width:calc(100% - 20px)}
li button:hover{background:#1e2738}li.on button{background:#2a3550;color:#fff}li.done button{color:#8c96aa}
.muted{color:#8c96aa}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.card{background:#181f2e;padding:14px;border-radius:8px;text-decoration:none;color:inherit}.card b{display:block}
"""

def write_playlists(guides, out_dir):
    cards = []
    for g in guides:
        items = [{'title': clean_display(t['title']), 'src': topic_file(g, i, t).split('/', 1)[1]}
                 for i, t in enumerate(g['topics']) if (out_dir / topic_file(g, i, t)).exists()]
        if not items:
            continue
        gdir = out_dir / topic_file(g, 0, g['topics'][0]).split('/')[0]
        key = f"examvid:{g['id']}"
        page = f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{html.escape(g['title'])}</title><style>{PAGE_CSS}</style><main>
<p><a href="../index.html">← All guides</a></p><h1>{html.escape(g['title'])}</h1><p class="muted">{len(items)} of {len(g['topics'])} videos ready · plays the next topic automatically</p>
<div class="wrap"><div><video id="v" controls></video><p id="now"></p>
<label class="muted">Speed <select id="rate"><option>0.9</option><option selected>1</option><option>1.15</option><option>1.25</option><option>1.5</option></select></label></div>
<ol id="list"></ol></div></main>
<script>
const items={json.dumps(items)};const v=document.getElementById('v'),list=document.getElementById('list');
const store=(k,x)=>{{try{{x===undefined?0:localStorage.setItem(k,x);return localStorage.getItem(k)}}catch(e){{return null}}}};
let done=new Set(JSON.parse(store('{key}:done')||'[]'));let cur=0;
function draw(){{list.innerHTML='';items.forEach((it,i)=>{{const li=document.createElement('li');li.className=(i===cur?'on ':'')+(done.has(it.src)?'done':'');
const b=document.createElement('button');b.textContent=(i+1)+'. '+it.title+(done.has(it.src)?'  ✓':'');b.onclick=()=>play(i,true);li.append(b);list.append(li)}})}}
function play(i,auto){{cur=i;v.src=items[i].src;v.playbackRate=+document.getElementById('rate').value;document.getElementById('now').textContent=items[i].title;store('{key}:cur',i);draw();if(auto)v.play()}}
v.onended=()=>{{done.add(items[cur].src);store('{key}:done',JSON.stringify([...done]));if(cur+1<items.length)play(cur+1,true);else draw()}};
document.getElementById('rate').onchange=e=>v.playbackRate=+e.target.value;
play(Math.min(+(store('{key}:cur')||0),items.length-1),false);
</script></html>"""
        (gdir / 'index.html').write_text(page)
        cards.append(f'<a class="card" href="{gdir.name}/index.html"><b>{html.escape(g["title"])}</b>'
                     f'<span class="muted">{len(items)} / {len(g["topics"])} videos</span></a>')
    (out_dir / 'index.html').write_text(f"""<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Exam Guide Videos</title><style>{PAGE_CSS}</style><main><h1>Exam Guide Videos</h1>
<p class="muted">One narrated video per topic. Open a guide to watch in order.</p><div class="cards">{''.join(cards)}</div></main></html>""")

# ---------------------------------------------------------------- main
def apply_overrides(guides):
    en_dir = ROOT / 'scripts/video/en'
    titles = json.loads((en_dir / 'titles.json').read_text())
    for g in guides:
        for t in g['topics']:
            t['title'] = titles.get(t['id'], t['title'])
        f = en_dir / f"{g['id']}.json"
        if not f.exists():
            continue
        over = json.loads(f.read_text())
        for t in g['topics']:
            if t['id'] in over:
                t.update({k: v for k, v in over[t['id']].items() if k in ('analogy', 'body', 'example', 'keyPoints')})

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', help='guide id, or guide/topic id')
    ap.add_argument('--limit', type=int)
    ap.add_argument('--out', default=str(ROOT / 'videos'))
    ap.add_argument('--playlists-only', action='store_true')
    ap.add_argument('--shard', default='0/1', help='k/n: render every n-th topic starting at k')
    args = ap.parse_args()
    out_dir = Path(args.out)
    guides = json.loads((out_dir / 'topics.json').read_text())
    apply_overrides(guides)
    import imageio_ffmpeg
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    if args.playlists_only:
        write_playlists(guides, out_dir)
        return
    k, n = map(int, args.shard.split('/'))
    jobs = []
    for g in guides:
        for i, t in enumerate(g['topics']):
            if args.only and args.only not in (g['id'], f"{g['id']}/{t['id']}"):
                continue
            jobs.append((g, i, t))
    jobs = jobs[k::n]
    if args.limit:
        jobs = jobs[:args.limit]
    done = 0
    for g, i, t in jobs:
        out = out_dir / topic_file(g, i, t)
        if out.exists():
            continue
        lesson = build_lesson(g, i, t, None)
        if any(SINHALA.search(it['speech']) for s in lesson for it in s['items']):
            print(f"SKIP {g['id']}/{t['id']}: needs English override", flush=True)
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        nxt = g['topics'][i + 1] if i + 1 < len(g['topics']) else None
        ctx = {'guide_title': g['title'], 'title': clean_display(t['title']),
               'counter': f"Topic {i + 1} / {len(g['topics'])}"}
        t0 = time.time()
        secs = render_topic(ffmpeg, g, i, t, nxt, out, ctx)
        done += 1
        print(f"OK {out.relative_to(out_dir)}  {secs / 60:.1f} min video in {time.time() - t0:.0f}s", flush=True)
    write_playlists(guides, out_dir)
    print(f'Finished: {done} rendered.')

if __name__ == '__main__':
    main()
