"""Isolated real-browser contract for the reusable search (no server or private data)."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
HTML = '''<meta name="viewport" content="width=device-width, initial-scale=1"><style>
body{font:16px sans-serif} [role=option]{padding:12px;cursor:pointer} [hidden]{display:none}
</style><input id="q" role="combobox" aria-controls="choices"><button id="apply">Buscar</button>
<button id="clear">Limpiar</button><div id="choices" role="listbox" hidden></div><div id="live"></div>
<div id="label"></div><div id="results"></div><button id="outside">Fuera</button>'''
SETUP = '''const data=[{id:1,family_name:'García',attendee_names:'Ana García',table_name:'Mesa 1'},
{id:2,family_name:'García',attendee_names:'Luis García',table_name:'Mesa 2'},
{id:3,family_name:'López',attendee_names:'José'}];
const $=id=>document.getElementById(id);const S=EventStudioSearch;
let index=S.buildIndex(data);window.applied=0;
function render(f={}){window.applied++;$('results').textContent=S.filter(index,f).map(g=>g.id).join(',');}
window.controller=S.mount({input:$('q'),list:$('choices'),applyButton:$('apply'),clearButton:$('clear'),
live:$('live'),activeLabel:$('label'),getSuggestions:q=>S.suggest(index,q),onApply:render});render();'''
with sync_playwright() as p:
    opts={"headless":True}
    if os.environ.get("EVENTSTUDIO_CHROMIUM"):
        opts["executable_path"]=os.environ["EVENTSTUDIO_CHROMIUM"]
    browser=p.chromium.launch(**opts)
    for mobile in (False,True):
        page=browser.new_page(viewport={"width":390 if mobile else 1280,"height":844},has_touch=mobile,is_mobile=mobile)
        page.set_content(HTML)
        page.add_script_tag(path=str(ROOT/'public/search-assist.js'))
        page.evaluate(SETUP)
        q=page.locator('#q')
        q.press_sequentially('garcia')
        assert page.locator('#results').inner_text()=='1,2,3'
        assert page.evaluate('window.applied')==1
        assert page.get_by_role('option').count()==2
        option=page.get_by_role('option').nth(1)
        (option.tap() if mobile else option.click())
        assert page.locator('#results').inner_text()=='2'
        assert page.evaluate('window.applied')==2
        q.fill('jose')
        assert page.locator('#results').inner_text()=='2'
        q.press('ArrowDown');q.press('Enter')
        assert page.locator('#results').inner_text()=='3'
        q.fill('garcia');q.press('Escape')
        assert page.get_by_role('option').count()==0
        assert page.locator('#results').inner_text()=='3'
        page.locator('#apply').click()
        assert page.locator('#results').inner_text()=='1,2'
        page.locator('#clear').click()
        assert page.locator('#results').inner_text()=='1,2,3'
        q.fill('sin coincidencias');q.press('Enter')
        assert page.locator('#results').inner_text()==''
        page.evaluate('window.controller.clear(false)')
        assert q.input_value()==''
        assert page.get_by_role('option').count()==0
        print('UX01 browser:', 'touch' if mobile else 'desktop', 'PASS')
        page.close()
    browser.close()
