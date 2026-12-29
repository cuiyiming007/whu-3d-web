"""Exercise the public UI in Chromium, including a fully disconnected file:// run."""
import argparse
from pathlib import Path
from shutil import which
from time import monotonic
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--url', default=(ROOT/'release/Luojia.html').as_uri())
parser.add_argument('--mobile', action='store_true')
parser.add_argument('--inline', action='store_true', help='Load HTML from memory when file navigation is disabled')
parser.add_argument('--tour', action='store_true', help='Also follow the guided walk until it stops')
parser.add_argument('--screenshots', type=Path)
parser.add_argument('--chromium', default=which('chromium'))
args = parser.parse_args()
start = monotonic()


def report(text):
    print(f'{monotonic() - start:5.1f}s   {text}', flush=True)


def run(page):
    page.set_default_timeout(30000)
    def stable():
        page.wait_for_function('!document.body.classList.contains("flying")')
        page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')

    def select(selector):
        item = page.locator(selector)
        if args.mobile:
            item.tap()
        else:
            item.click()
        stable()

    def capture(name):
        if args.screenshots:
            args.screenshots.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(args.screenshots/(name+'.png')))

    def frame():
        return page.locator('#campus').screenshot()

    def fits(selector):
        box = page.locator(selector).bounding_box()
        assert box and box['x'] >= 0 and box['y'] >= 0, (selector, box)
        assert box['x']+box['width'] <= page.viewport_size['width']+1, (selector, box)
        assert box['y']+box['height'] <= page.viewport_size['height']+1, (selector, box)

    def check_pins():
        assert page.locator('.map-pin').evaluate_all("""items=>items.every((p,i)=>{
            const a=p.getBoundingClientRect(), parent=p.parentNode.getBoundingClientRect()
            return a.x>=parent.x&&a.right<=parent.right&&a.y>=parent.y&&a.bottom<=parent.bottom&&items.every((q,j)=>{
              const b=q.getBoundingClientRect()
              return i===j||Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2)>=(a.width+b.width)*.5
            })
        })"""), 'Clipped or overlapping map pins'

    offline = urlsplit(args.url).scheme == 'file'
    problems = []
    page.on('pageerror', lambda error: problems.append(str(error)))
    page.on('requestfailed', lambda req: problems.append(req.url[:200]))
    page.on('console', lambda msg: problems.append(msg.text[:550]) if msg.type == 'error' else None)
    if offline:
        page.context.set_offline(True)
        page.on('request', lambda r: problems.append(r.url[:200]) if r.url.startswith(('http:', 'https:')) else None)
    if args.inline:
        assert offline
        page.set_content((ROOT/'release/Luojia.html').read_text(encoding='utf8'), wait_until='domcontentloaded')
    else:
        page.goto(args.url, wait_until='domcontentloaded')
    page.locator('#loading').wait_for(state='hidden', timeout=60000)
    stable()
    assert not problems, problems
    assert '武汉大学' in page.title()
    assert page.locator('.shortcut').count() == 7
    expect(page.locator('.credit b')).to_have_text('cuiyiming')
    assert page.locator('meta[name=author]').get_attribute('content')=='cuiyiming'
    fits('.signature')
    fits('#help')
    fits('.dock')
    fits('#walk')
    capture('overview')
    report('Loaded with network disabled' if offline else 'Loaded over HTTP')

    select('.marker[data-place=library]')
    expect(page.locator('#card h2')).to_have_text('老图书馆')
    assert page.url.endswith('#library')
    fits('#card')
    fits('.card-actions button:last-child')
    capture('library')
    select('#collapse')
    select('#reopen')
    select('[data-action=next]')
    expect(page.locator('#card h2')).to_have_text('行政楼')
    capture('administration')
    select('[data-action=prev]')
    select('[data-place=more]')
    expect(page.locator('#modal')).to_be_visible()
    assert page.locator('.map-site').count() == 16
    expect(page.locator('.map-pin[data-place=kunpeng]')).to_have_text('55')
    expect(page.locator('.map-pin[data-place=arts]')).to_have_text('9')
    expect(page.locator('.map-pin[data-place=law]')).to_have_text('10')
    capture('map')
    check_pins()
    select('.map-pin[data-place=mountain]')
    expect(page.locator('#card h2')).to_have_text('珞珈山')
    capture('mountain')
    select('[data-place=more]')
    select('.map-pin[data-place=villas]')
    expect(page.locator('#card h2')).to_have_text('十八栋')
    capture('villas')
    select('[data-action=next]')
    expect(page.locator('#card h2')).to_have_text('六一纪念亭')
    capture('pavilion')
    report('Landmarks, information cards, camera flights and full map')

    select('[data-place=more]')
    select('.map-pin[data-place=lingbo]')
    expect(page.locator('#card h2')).to_have_text('凌波门栈桥')
    fits('#card .sunrise')
    capture('lingbo')
    if args.mobile:
        portrait = page.viewport_size
        page.set_viewport_size({'width':portrait['height'], 'height':portrait['width']})
        stable()
        fits('#card .sunrise')
        fits('#card [data-action=walk]')
        capture('lingbo-landscape')
        page.set_viewport_size(portrait)
        stable()
    select('#card .sunrise')
    assert page.url.endswith('#lingbo/sunrise')
    expect(page.locator('#walk-guide b')).to_have_text('凌波门栈桥')
    capture('lingbo-sunrise')
    select('#weather')
    expect(page.locator('[data-time="2"]')).to_have_attribute('aria-pressed','true')
    select('[data-time="0"]')
    assert page.url.endswith('#lingbo/walk')
    select('#walk')
    assert page.url.endswith('#lingbo')
    select('#card [data-action=walk]')
    expect(page.locator('#trail')).to_have_text('沿栈桥看东湖')
    fits('#trail')
    capture('lingbo-steps')
    select('#trail')
    expect(page.locator('#trail')).to_have_attribute('aria-pressed','true')
    if args.tour:
        page.locator('#trail').wait_for(state='hidden',timeout=180000)
        stable()
        expect(page.locator('#walk-guide b')).to_have_text('凌波门栈桥 · 湖上平台')
        capture('lingbo-platform')
    else:
        select('#trail')
    select('#walk')
    report('Lingbomen pier, sunrise and the walk above East Lake')

    select('.shortcut[data-place=wanlin]')
    expect(page.locator('#card h2')).to_have_text('万林艺术博物馆')
    capture('wanlin')
    select('[data-place=more]')
    expect(page.locator('[data-group=campus]')).to_have_attribute('aria-pressed','true')
    expect(page.locator('[data-group=campus] small')).to_have_text('7')
    expect(page.locator('.map-site')).to_have_count(7)
    expect(page.locator('.map-pin')).to_have_count(7)
    expect(page.locator('#modal [data-place=biology]')).to_have_count(0)
    # The campus tab leaves the historic roofs clear of the numbered callouts.
    # Sample the library, Old Arts and Old Law on the native-resolution map.
    colours=page.locator('#sheet canvas').evaluate("""canvas=>{
        const ctx=canvas.getContext('2d')
        return [[896,505],[983,505],[828,533]].map(([x,y])=>[...ctx.getImageData(x,y,1,1).data])
    }""")
    assert colours == [[68,116,115,255]]*3, colours
    capture('campus')
    check_pins()
    select('[data-group=classes]')
    for i in range(1,7):
        fits(f'.map-pin[data-place=teaching{i}]')
    capture('classrooms')
    check_pins()
    select('[data-group=schools]')
    expect(page.locator('[data-group=schools] small')).to_have_text('26')
    expect(page.locator('.map-pin[data-place=biology]')).to_have_text('19')
    select('.map-pin[data-place=biology]')
    expect(page.locator('#card h2')).to_have_text('生命科学学院')
    assert page.url.endswith('#biology')
    select('[data-place=more]')
    expect(page.locator('[data-group=schools]')).to_have_attribute('aria-pressed','true')
    expect(page.locator('[data-district=west]')).to_have_attribute('aria-pressed','true')
    expect(page.locator('.map-site[data-place=biology]')).to_have_attribute('aria-pressed','true')
    for key, count in [('west',11),('middle',9),('east',6)]:
        select(f'[data-district={key}]')
        expect(page.locator('.map-site')).to_have_count(count)
        expect(page.locator('.map-pin')).to_have_count(count)
        assert page.url.endswith('#schools/'+key)
        check_pins()
        assert page.locator('#modal').evaluate('dialog=>dialog.scrollHeight<=dialog.clientHeight+1'), key
        fits('.map-site:last-child')
        capture('schools-'+key)
    select('.map-pin[data-place=lawschool]')
    expect(page.locator('#card h2')).to_have_text('法学院')
    select('#card [data-action=walk]')
    expect(page.locator('#walk-guide b')).to_have_text('法学院')
    assert page.url.endswith('#lawschool/walk')
    capture('lawschool-entrance')
    select('#walk')
    select('[data-place=more]')
    expect(page.locator('[data-district=east]')).to_have_attribute('aria-pressed','true')
    search=page.locator('#landmark')
    search.fill('院系')
    expect(page.locator('.map-site')).to_have_count(26)
    check_pins()
    report('Regional maps, school entrances and shared buildings')
    for query,ident in [('生科院','biology'),('教1','teaching1'),('新体育馆','zall'),('总馆','central'),
                        ('教五','teaching5'),('草坪','quad'),('温室','greenhouse'),('主路','ziqiang'),
                        ('文学院','zhenhua'),('老文学院','arts'),('法学院','lawschool'),('老法学院','law'),
                        ('机器人学院','leijun'),('新传院','journalism'),('政管','humanities'),
                        ('科技与产业学院','banshan'),('物理科学与技术学院','physics'),
                        ('叉院','aais'),('杜伦学院','durham'),('国家卓越工程师学院','advanced'),
                        ('国学院','guoxue'),('弘毅学堂','hongyi'),
                        ('东湖','lingbo'),('凌波门','lingbo'),('栈桥','lingbo'),
                        ('鲲鹏','kunpeng'),('鲲鹏雕塑','kunpeng'),('樱顶','dorm'),
                        ('牌坊','gate'),('鉴湖','lake')]:
        search.fill(query)
        expect(page.locator('.map-site')).to_have_count(1)
        expect(page.locator('.map-site')).to_have_attribute('data-place',ident)
    select('.map-site[data-place=lake]')
    select('#card [data-action=walk]')
    assert page.url.endswith('#lake/walk')
    expect(page.locator('#trail')).to_have_text('沿湖走到万林馆')
    capture('lake')
    select('#trail')
    expect(page.locator('#trail')).to_have_attribute('aria-pressed','true')
    select('#trail')
    select('#walk')
    select('[data-place=more]')
    select('.map-pin[data-place=central]')
    expect(page.locator('#card h2')).to_have_text('图书馆总馆')
    capture('central')
    report('New campus, classroom numbers, search and waterfront walk')

    select('[data-place=more]')
    select('[data-group=classic]')
    select('.map-pin[data-place=kunpeng]')
    expect(page.locator('#card h2')).to_have_text('鲲鹏广场')
    assert page.url.endswith('#kunpeng')
    capture('kunpeng')
    select('#card [data-action=walk]')
    assert page.url.endswith('#kunpeng/walk')
    expect(page.locator('#trail')).to_have_text('沿樱花大道到老斋舍')
    capture('kunpeng-walk')
    if args.tour:
        select('#trail')
        expect(page.locator('#trail')).to_have_text('自动走到老图书馆',timeout=180000)
        expect(page.locator('#walk-guide b')).to_have_text('老斋舍')
    select('#walk')
    report('Kunpeng Square and the avenue to the dormitories')

    select('.shortcut[data-place=dorm]')
    fits('#card [data-action=terrace]')
    select('#card [data-action=terrace]')
    assert page.url.endswith('#dorm/terrace')
    expect(page.locator('#walk-guide b')).to_have_text('樱顶')
    capture('terrace')
    select('#walk')
    assert page.url.endswith('#dorm')
    select('#card [data-action=walk]')
    assert page.url.endswith('#dorm/walk')
    fits('#stick')
    fits('#trail')
    capture('dorm-entry')
    before = frame()
    if args.mobile:
        box = page.locator('#stick').bounding_box()
        session = page.context.new_cdp_session(page)
        point = dict(x=box['x']+box['width']/2, y=box['y']+box['height']/2-32)
        session.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[point]))
        page.wait_for_timeout(800)
        session.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        session.detach()
    else:
        page.keyboard.down('w')
        page.wait_for_timeout(750)
        page.keyboard.up('w')
    page.wait_for_timeout(550)
    assert before != frame(), 'Movement did not change the viewport'
    select('#trail')
    expect(page.locator('#trail')).to_have_attribute('aria-pressed','true')
    page.wait_for_timeout(1200)
    select('#trail')
    expect(page.locator('#trail')).to_have_attribute('aria-pressed','false')
    if args.tour:
        select('#trail')
        expect(page.locator('#trail')).to_have_text('走到樱顶观景',timeout=80000)
        stable()
        expect(page.locator('#walk-guide b')).to_have_text('老图书馆')
        capture('summit')
        select('#trail')
        page.locator('#trail').wait_for(state='hidden',timeout=80000)
        stable()
        expect(page.locator('#walk-guide b')).to_have_text('樱顶')
        capture('terrace-arrival')
    select('#walk')
    assert page.url.endswith('#dorm')
    report('Street level, touch stick or keyboard, pause and return to aerial view')

    select('[data-action=reset]')
    select('#weather')
    select('[data-season="2"]')
    expect(page.locator('#weather')).to_contain_text('秋日霜叶')
    select('#weather')
    select('[data-time="1"]')
    capture('autumn-dusk')
    select('#tags')
    assert not page.locator('.marker:visible').count()
    select('#tags')
    select('#help')
    page.locator('details summary').click()
    with page.expect_download() as event:
        page.locator('a[download]').click()
    assert event.value.suggested_filename == 'campus.json'
    assert event.value.path().stat().st_size > 200000
    select('#close')
    page.keyboard.press('h')
    expect(page.locator('.dock')).to_be_hidden()
    page.keyboard.press('h')
    expect(page.locator('.dock')).to_be_visible()
    select('.mini')
    page.keyboard.press('Escape')
    expect(page.locator('#modal')).to_be_hidden()
    assert not problems, problems
    report('Seasons, light, labels, help, data export and shortcuts')


if __name__ == '__main__':
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch(executable_path=args.chromium, args=['--disable-gpu','--disable-dev-shm-usage'])
        options = dict(viewport={'width':390,'height':844} if args.mobile else {'width':1344,'height':840},
                       is_mobile=args.mobile,has_touch=args.mobile,device_scale_factor=1,
                       accept_downloads=True,reduced_motion='reduce' if args.mobile else 'no-preference')
        try:
            run(browser.new_page(**options))
        finally:
            browser.close()
