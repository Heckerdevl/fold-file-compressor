"""Run after npm run build and npm run preview -- --host 127.0.0.1."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os

Path('.work').mkdir(exist_ok=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel=os.getenv('BROWSER_CHANNEL') or None)
    for width in [1280,375,768]:
        p=browser.new_page(viewport={'width':width,'height':880},has_touch=width<500)
        p.set_default_timeout(10000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.add_init_script("""window.active = new Set()
          window.Worker = class extends Worker {
            constructor(...args){super(...args); active.add(this)}
            terminate(){active.delete(this); super.terminate()}
          }""")
        p.goto('http://127.0.0.1:4173/')
        def button(text):
            return p.get_by_role('button',name=text,exact=True)
        def upload(name,data):
            p.locator('input[type=file]').set_input_files(dict(name=name,mimeType='application/octet-stream',buffer=data))
        def shot(state):
            p.screenshot(path=f'.work/{width}-{state}.png',full_page=True)
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        def download(action):
            with p.expect_download() as result:
                button(action).click()
            assert p.evaluate('active.size===0')
            return result.value
        button('Compress').wait_for()
        shot('initial')
        button('Algorithm guide').click()
        button('Close').click()
        name='demo-Ω.bin'
        data=bytes(range(256))*32
        for alg in ['LZW','Huffman','RLE','LZ77','Auto Select']:
            upload(name,data)
            button(alg).click()
            button('Compress file').click()
            archive=download('Download archive')
            assert archive.suggested_filename==name+'.mdgc'
            blob=Path(archive.path()).read_bytes()
            button('Decompress').click()
            assert not button('Auto Select').count()
            upload('renamed.mdgc',blob)
            expect(button('Decompress file')).to_be_enabled()
            if alg!='Auto Select':
                assert alg in p.locator('.detected').inner_text()
            button('Decompress file').click()
            output=download('Download file')
            assert output.suggested_filename==name
            assert Path(output.path()).read_bytes()==data
            if alg=='LZW': shot('restore')
            button('Compress').click()
        p.evaluate('''() => {
          const dataTransfer = new DataTransfer()
          dataTransfer.items.add(new File([Uint8Array.from({length:8192},(_,i)=>i%256)],'demo-Ω.bin'))
          document.querySelector('.drop').dispatchEvent(new DragEvent('drop',{dataTransfer,bubbles:true}))
        }''')
        button('Compare algorithms').click()
        expect(p.locator('tbody tr')).to_have_count(4)
        shot('compare')
        assert p.locator('.scroll').evaluate('el=>el.scrollWidth<=el.clientWidth')
        assert Path(download('Download archive').path()).read_bytes()==blob
        assert Path(download('Download RLE').path()).read_bytes()[5]==2
        upload('empty',b'')
        assert not p.locator('table').count()
        button('Compress file').click()
        download('Keep original')
        upload('big',bytes(10485760))
        button('Compare algorithms').click()
        button('Cancel').click()
        assert p.evaluate('active.size===0')
        if width==1280:
            button('Compress file').click()
            full=download('Download archive')
            button('Decompress').click()
            upload('large.mdgc',Path(full.path()).read_bytes())
            button('Decompress file').click()
            assert Path(download('Download file').path()).read_bytes()==bytes(10485760)
        button('Decompress').click()
        upload('bad.mdgc',b'not an archive')
        p.get_by_role('alert').wait_for()
        expect(button('Decompress file')).to_be_disabled()
        assert not errors,errors
        print(width,'OK',flush=True)
        p.close()
    browser.close()

