"""Isolated browser QA for public photo viewer, using synthetic images."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
HTML = '''<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{height:2000px;margin:0}.hidden{display:none!important}.no-scroll{overflow:hidden}#open{margin-top:400px}#root{position:fixed;inset:0;background:#101014;color:white;display:grid;grid-template-rows:56px minmax(0,1fr)}#stage{min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;touch-action:none}#image{max-width:100%;max-height:100%;width:auto;height:auto;flex:none;user-select:none}#prev,#next{position:absolute;top:50%}#next{right:0}#prev{left:0}</style><button id="open">Abrir</button><div id="root" class="hidden" role="dialog"><div><button id="close">Cerrar</button><span id="counter"></span><button id="zoom">Ampliar</button></div><div id="stage"><img id="image" draggable="false"></div><button id="prev">Anterior</button><button id="next">Siguiente</button></div>'''
SETUP = '''const $=id=>document.getElementById(id);window.photos=['red','green','blue'].map(c=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect width="800" height="600" fill="'+c+'"/></svg>'));window.viewer=EventStudioPhotoViewer.mount({root:$('root'),stage:$('stage'),image:$('image'),counter:$('counter'),previous:$('prev'),next:$('next'),close:$('close'),zoom:$('zoom'),getItems:()=>photos,labels:()=>({photo:'Foto',close:'Cerrar',previous:'Anterior',next:'Siguiente',zoomIn:'Ampliar',zoomOut:'Reducir'})});$('open').onclick=()=>viewer.open(0,document.getElementById('open'));'''
with sync_playwright() as p:
    opts={"headless":True}
    if os.environ.get("EVENTSTUDIO_CHROMIUM"):
        opts["executable_path"]=os.environ["EVENTSTUDIO_CHROMIUM"]
    browser=p.chromium.launch(**opts)
    for mobile in (False,True):
        page=browser.new_page(viewport={'width':390 if mobile else 1280,'height':844},has_touch=mobile,is_mobile=mobile)
        page.set_default_timeout(4000)
        page.set_content(HTML);page.add_script_tag(path=str(ROOT/'public/photo-viewer.js'));page.evaluate(SETUP)
        page.evaluate("document.getElementById('open').focus();viewer.open(0,document.getElementById('open'))");page.wait_for_function('document.getElementById("image").complete')
        assert page.locator('#counter').inner_text()=='1 / 3'
        page.locator('#next').click();assert page.locator('#counter').inner_text()=='2 / 3'
        page.keyboard.press('ArrowLeft');assert page.locator('#counter').inner_text()=='1 / 3'
        page.locator('#zoom').click();assert page.evaluate('viewer.getState().scale')==2.5
        page.locator('#zoom').click();assert page.evaluate('viewer.getState().scale')==1
        if mobile:
            client=page.context.new_cdp_session(page)
            def touch(kind,points):
                client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(points)]})
            touch('touchStart',[(285,400)]);touch('touchMove',[(100,400)]);touch('touchEnd',[])
            assert page.locator('#counter').inner_text()=='2 / 3'
            touch('touchStart',[(150,380),(240,380)]);touch('touchMove',[(100,380),(290,380)]);touch('touchEnd',[])
            assert page.evaluate('viewer.getState().scale')>1.5
            page.locator('#zoom').click();assert page.evaluate('viewer.getState().scale')==1
            touch('touchStart',[(190,300)]);touch('touchMove',[(190,465)]);touch('touchEnd',[])
            assert not page.evaluate('viewer.getState().opened')
        else:
            page.keyboard.press('Escape');assert not page.evaluate('viewer.getState().opened')
        assert not page.locator('#root').is_visible()
        assert not page.evaluate('document.body.classList.contains("no-scroll")')
        page.wait_for_function("document.activeElement.id==='open'")
        page.evaluate("photos=photos.slice(0,1);document.getElementById('open').focus();viewer.open(0,document.getElementById('open'))")
        assert not page.locator('#prev').is_visible() and not page.locator('#next').is_visible()
        page.locator('#close').click();print('UX02 browser:', 'touch/pinch' if mobile else 'desktop', 'PASS')
        page.close()
    browser.close()
