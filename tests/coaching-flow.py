import argparse
import json
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description='Check the BrainHive scouting story in Chromium.')
parser.add_argument('--base-url', default='http://127.0.0.1:3000')
parser.add_argument('--browser', default=shutil.which('chromium'))
parser.add_argument('--artifacts', help='Optional directory for screenshots')
parser.add_argument('--no-sandbox', action='store_true')
args = parser.parse_args()
out = Path(args.artifacts) if args.artifacts else None
if out:
    out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=args.browser,headless=True,args=['--no-sandbox'] if args.no_sandbox else [])
    context=browser.new_context(viewport={'width':1440,'height':1100},reduced_motion='reduce')
    page=context.new_page()
    page.set_default_timeout(8000)

    def capture(name):
        if out:
            page.screenshot(path=str(out/name),full_page=True,animations='disabled')

    errors=[];bad_assets=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('response',lambda response:bad_assets.append(response.url) if response.status>=400 and '/assets/' in response.url else None)
    page.goto(args.base_url.rstrip('/')+'/brainhive.html',wait_until='networkidle')
    page.locator('[data-act="newProfile"]').click()
    page.get_by_label('Nickname',exact=True).fill('Coach Test')
    page.get_by_label('Nickname',exact=True).press('Enter')
    page.locator('[data-act="classGate"][data-c="P4"]').click()
    if page.locator('#tutSkip').is_visible():page.locator('#tutSkip').click()
    if page.locator('[data-act="buzzSkip"]').is_visible():page.locator('[data-act="buzzSkip"]').click()
    page.locator('[data-act="open"][data-g="story"]').click()
    page.locator('[data-act="mgStart"]').click()
    assert page.get_by_role('heading',name='Build your midfield.').is_visible()
    assert page.locator('.coach-player').count()==2
    assert page.locator('#coachReason').is_hidden()
    assert page.locator('.coach-wallet').inner_text()=='Club budget\nUGX 10,000,000'
    assert not page.locator('#toast').evaluate('(el)=>el.classList.contains("show")')
    for width in [320,375,390,540,768,1024,1440]:
        page.set_viewport_size({'width':width,'height':1000})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),f'Overflow at {width}'
        assert page.locator('.coach-comparison thead th').count()==2
    capture('scouting-desktop.png')
    page.set_viewport_size({'width':390,'height':844})
    for selector in ['.coach-back','#coachRead','#coachPrevious','#coachNext','.coach-definition summary','.coaching-active #topbar .iconbtn']:
        for box in page.locator(selector).evaluate_all('(els)=>els.map(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}))'):
            assert box['height']>=44,(selector,box)
    assert page.locator('.coach-cost-row').evaluate('(el)=>el.getBoundingClientRect().bottom') <= 844
    page.locator('.coach-player').nth(1).click()
    assert page.locator('#coachReason').is_hidden()
    assert page.locator('#coachExplain').inner_text().startswith('Continue with Player Y')
    page.locator('[data-coach-line="0"]').click()
    capture('scouting-mobile.png')
    page.locator('#coachNext').click()
    assert page.locator('#coachSpeaker').inner_text()=='Scout A'
    assert '88%' in page.locator('#coachDialogue').inner_text()
    capture('scout-a-mobile.png')
    page.evaluate('window.originalVoiceSay=Voice.say; Voice.say=(text)=>{window.lastSpoken=text; return true;}')
    page.locator('#coachRead').click()
    assert '4,000,000 Ugandan shillings' in page.evaluate('window.lastSpoken')
    assert '88%' in page.evaluate('window.lastSpoken')
    page.locator('#coachNext').click()
    assert page.locator('#coachSpeaker').inner_text()=='Scout B'
    assert '55%' in page.locator('#coachDialogue').inner_text()
    capture('scout-b-mobile.png')
    page.locator('#coachRead').click()
    assert '4,500,000 Ugandan shillings' in page.evaluate('window.lastSpoken')
    page.evaluate('Voice.say=()=>false')
    page.locator('#coachRead').click()
    assert 'not available' in page.locator('#toast').inner_text()
    page.evaluate('Voice.say=window.originalVoiceSay')
    assert '88%' in page.locator('.coach-comparison tbody').inner_text()
    page.locator('#coachNext').click()
    assert page.locator('input[name="mopt"]:checked').evaluate('(el)=>el===document.activeElement')
    page.keyboard.press('ArrowLeft')
    page.locator('#coachExplain').click()
    assert page.locator('#coachDecisionDialog').is_visible()
    assert page.locator('#coachReason').is_visible()
    assert page.locator('#coachReasonClose').is_visible()
    assert page.locator('#mText').evaluate('(el)=>parseFloat(getComputedStyle(el).fontSize)')>=16
    capture('reason-mobile.png')
    page.keyboard.press('Escape')
    assert page.locator('#coachDecisionDialog').is_hidden()
    assert page.locator('#coachExplain').evaluate('(el)=>el===document.activeElement')
    page.locator('#coachExplain').click()
    page.locator('#mText').fill('He keeps the ball with 88 percent passing and saves money.')
    page.keyboard.press('Escape')
    page.locator('[data-coach-line="0"]').click()
    assert page.locator('#mText').input_value().startswith('He keeps the ball')
    assert page.locator('input[name="mopt"]:checked').input_value()=='0'
    page.locator('.coach-player').nth(1).click()
    assert page.locator('#coachSelected').inner_text()=='You picked Player Y.'
    assert page.locator('#mText').input_value().startswith('He keeps the ball')
    page.locator('.coach-player').nth(0).click()
    page.locator('#coachExplain').click()
    page.locator('#mText').fill('one')
    page.locator('#mSubmit').click()
    assert 'few words' in page.locator('#toast').inner_text()
    page.locator('#mText').fill('He keeps the ball with 88 percent passing and saves money.')
    page.locator('#mSubmit').click()
    assert page.locator('.coach-result').is_visible()
    assert page.locator('#coachDecisionDialog').is_visible()
    assert page.locator('#coachReason').is_hidden()
    assert page.locator('#coachReasonClose').is_hidden()
    page.keyboard.press('Escape')
    assert page.locator('.coach-result').is_visible()
    assert page.locator('input[name="mopt"]').nth(0).is_disabled()
    assert page.locator('#mText').get_attribute('readonly') is not None
    assert page.evaluate('Mgr.st.cash')==10000000
    assert page.get_by_text('UGX 6,000,000',exact=True).is_visible()
    page.get_by_text('For grown-ups: scoring & feedback',exact=True).click()
    page.locator('[data-act="mgPick"][data-v="8"]').click()
    assert '8 out of 10' in page.locator('#coachAdjustedScore').inner_text()
    assert page.locator('[data-act="mgPick"][data-v="8"]').get_attribute('aria-pressed')=='true'
    capture('decision-mobile.png')
    page.locator('[data-act="mgConfirm"]').click()
    assert page.get_by_role('heading',name='Player X joins your team.').is_visible()
    assert page.locator('.coach-decision-dialog').count()==0
    assert not page.locator('#toast').evaluate('(el)=>el.classList.contains("show")')
    assert page.evaluate('Mgr.st.cash')==6000000
    assert page.evaluate('Mgr.st.morale')==58
    assert page.evaluate('Mgr.st.log.length')==1
    page.evaluate('Mgr.confirm()')
    assert page.evaluate('Mgr.st.cash')==6000000
    capture('signing-mobile.png')
    page.locator('[data-act="mgContinueStory"]').click()
    assert page.get_by_role('heading',name='Halftime troubleshooting',exact=True).is_visible()
    assert page.locator('#mText').is_editable()
    page.locator('#mText').fill('They push too high and leave space behind. Drop the defensive line deeper.')
    page.locator('#mSubmit').click()
    page.locator('[data-act="mgConfirm"]').click()
    assert page.get_by_role('heading',name='Creativity',exact=True).is_visible()
    assert page.evaluate('Mgr.st.log.length')==2
    assert page.evaluate('Mgr.st.cash')==6000000
    page.evaluate('Mgr.mode="0"; Mgr.start()')
    page.locator('.coach-player').nth(1).click()
    page.locator('#coachExplain').click()
    page.locator('#mText').fill('I chose the player who scores more goals.')
    page.locator('#mSubmit').click()
    page.locator('[data-act="mgConfirm"]').click()
    assert page.get_by_role('heading',name='Player Y joins your team.').is_visible()
    assert page.evaluate('Mgr.st.cash')==5500000
    assert page.evaluate('Mgr.st.log.length')==1
    page.evaluate('Mgr.pack=Object.keys(PACKS).find(key=>key!=="club"); Mgr.mode="all"; Mgr.start()')
    assert page.locator('[data-act="mgGo"]').is_visible()
    page.locator('[data-act="mgGo"]').click()
    assert page.locator('.story').is_visible()
    assert page.locator('.coach-game').count()==0
    page.evaluate('() => { Mgr.pack="club"; Mgr.mode="all"; Mgr.start(); show("mgr"); window.savedMarkText=markText; markText=()=>new Promise(resolve=>window.finishDelayedMark=resolve); }')
    page.locator('.coach-player').nth(0).click()
    page.locator('#coachExplain').click()
    page.locator('#mText').fill('He passes well and costs less money.')
    page.locator('#mSubmit').click()
    assert page.locator('#mSubmit').is_disabled()
    page.locator('#coachReasonClose').click()
    page.locator('.coach-back').click()
    assert page.locator('#cmYes').is_visible()
    page.locator('[data-act="modalClose"]').click()
    assert page.locator('.coach-game').is_visible()
    page.locator('.coach-back').click()
    page.locator('#cmYes').click()
    assert page.locator('#s-home').is_visible()
    page.evaluate('() => { window.finishDelayedMark({score:5,praise:"Good reasoning.",tip:"Keep thinking.",ai:false}); markText=window.savedMarkText; }')
    assert page.locator('#s-home').is_visible()
    assert page.evaluate('Mgr.st.cash')==10000000
    page.evaluate('Mgr.start(); show("mgr")')
    page.set_viewport_size({'width':390,'height':844})
    page.evaluate('document.querySelector("#toast").classList.remove("show")')
    page.mouse.move(0,0)
    capture('scouting-mobile.png')
    page.set_viewport_size({'width':320,'height':700})
    page.evaluate('document.documentElement.style.fontSize="200%"')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert page.locator('#coachNext').evaluate('(el)=>el.getBoundingClientRect().right') <= 320
    page.evaluate('document.documentElement.style.fontSize=""')
    page.set_viewport_size({'width':1440,'height':1100})
    capture('scouting-desktop.png')
    assert not errors,errors
    assert not bad_assets,bad_assets
    print(json.dumps({'result':'passed','viewport_widths':[320,375,390,540,768,1024,1440],'runtime_errors':errors,'failed_assets':bad_assets,'screenshots':str(out) if out else None}))
    browser.close()
