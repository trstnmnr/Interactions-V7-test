"""Depuis le dépôt, avec Playwright Python et Chromium installés,
exécuter python3 tests/differe.py. CHROMIUM peut désigner un exécutable local.
Pour tester aussi la mise à jour, définir IX_PREVIOUS avec le dossier de la V7.16.0.
Serveur de boucle locale et navigateur éphémère, sans carnet existant.
"""

import http.server
import os
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

target = Path(__file__).resolve().parents[1]
root = Path(os.environ.get("IX_PREVIOUS", target)).resolve()


class Server(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(root), **kwargs)

    def log_message(self, *a):
        pass


h = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Server)
threading.Thread(target=h.serve_forever, daemon=True).start()
url = f"http://127.0.0.1:{h.server_port}/"
with sync_playwright() as pw:
    b = pw.chromium.launch(
        executable_path=os.environ.get("CHROMIUM"), args=["--disable-gpu"]
    )
    c = b.new_context(
        viewport={"width": 375, "height": 667}, timezone_id="Europe/Paris"
    )
    p = c.new_page()
    p.set_default_timeout(10000)

    def wait(expr):
        for i in range(100):
            if p.evaluate(expr):
                return
            p.wait_for_timeout(50)
        raise AssertionError(expr, p.locator("body").inner_text()[:600])

    errors = []
    c.on("weberror", lambda e: errors.append(str(e.error)))
    p.goto(url)
    p.wait_for_selector("#choices7")
    payload = p.evaluate("""()=>{
 const st=fresh(3),d="2026-11-04";
 capture(st,2,+new Date(d+'T09:00'));const z=finish(st,+new Date(d+'T09:15'));
 st.notes634=[{id:'note-test',at:z.end,edited:z.end,text:'Test',links:[{key:'eleve:2',label:'L02'}],
 late635:{id:2,d:'2026-11-05',values:{rappel:5},from:'11:00',to:'11:20'}}];
 st.groups=[{id:'atelier-fictif',name:'Atelier',members:[1,2]}];
 const roll=(kind,id,date)=>changeRoll714(st,{kind,id,date,level:'CE1',name:'X04'},[z],'2026-12-30');
 roll('out',2,'2026-11-05');roll('in',undefined,'2026-11-10');roll('out',3,'2026-11-07');roll('back',3,'2026-11-12');
 return backup4(st,[z])}""")
    p.locator("#restorePicker716").set_input_files(
        {
            "name": "test.json",
            "mimeType": "application/json",
            "buffer": payload.encode(),
        }
    )
    p.click("#all7")
    wait("window.__l4Ready")
    p.wait_for_timeout(350)

    def cmd(a):
        p.evaluate("a=>dispatch(a)", a)

    def date(d):
        p.locator("#recall-calendar65").fill(d)
        wait("!pending")

    def ids():
        return p.locator("[data-recall]").evaluate_all(
            "els=>els.map(e=>Number(e.dataset.recall))"
        )

    def closeNews():
        if p.locator("#closeNews770").is_visible():
            p.click("#closeNews770")

    closeNews()

    def records():
        return p.evaluate("window.read79(s.run,s.rev)")

    if root != target:
        wait("document.documentElement.classList.contains('ready7')")
        assert p.inner_text("#welcome7 header small") == "V7.16.0"
        before = p.evaluate("[s,window.read79(s.run,s.rev)]")
        root = target
        p.evaluate("window.ixUpdate722.check()")
        wait('document.documentElement.classList.contains("update722")')
        assert not p.evaluate("window.ixBlock722()")
        with p.expect_navigation(timeout=14000):
            p.evaluate("()=>{void window.ixUpdate722.apply()}")
        wait("window.__l4Ready")
        assert p.inner_text("#welcome7 header small") == "V7.16.1"
        assert p.evaluate("[s,window.read79(s.run,s.rev)]") == before
        p.wait_for_selector("#closeNews770", timeout=12000)
        closeNews()
        print("Mise à jour, état et archives inchangés OK")
    original = records()
    assert len(original) == 1 and original[0]["events"][0]["p"] == 2
    assert p.evaluate("s.codes.map(c=>c.id)") == [1, 4, 3]

    def act(a):
        p.locator('[data-a="' + a + '"]').first.click()

    act("after47")
    p.locator('[data-a="recallMenu"]:visible').first.click()
    assert set(ids()) == {1, 3, 4}
    for d, expected in [
        ("04", [1, 2, 3]),
        ("05", [1, 2, 3]),
        ("06", [1, 3]),
        ("09", [1]),
        ("10", [1, 4]),
        ("12", [1, 3, 4]),
    ]:
        date("2026-11-" + d)
        assert ids() == expected, (d, ids())
    print("Grille, arrivée, départ, retour OK")
    date("2026-11-04")
    act("jump770:pupils")
    p.fill('[data-recall="2"]', "0")
    act("recallType62:aide")
    p.fill('[data-recall="1"]', "3")
    act("jump770:time")
    date("2026-11-06")
    assert p.locator("#recall-calendar65").input_value() == "2026-11-04"
    assert "L02" in p.locator('.sheet [role="alert"]').inner_text()
    act("recallType62:parole")
    assert p.locator('[data-recall="2"]').input_value() == "0"
    act("jump770:time")
    act("view636:time")
    p.fill("#recall-from", "1000")
    p.fill("#recall-to", "1015")
    act("recallSave")
    wait("!pending && !modal")
    added = records()
    assert added[:1] == original and len(added) == 2
    assert [(x["scene"], x["values"]) for x in added[1]["deferred"]] == [
        ("parole", [[2, 0]]),
        ("aide", [[1, 3]]),
    ]
    assert p.evaluate("s.codes.map(c=>c.id)") == [1, 4, 3]
    print("Zéro, brouillon et ajout séparé OK")
    act("openDeferredBilan64")
    wait("!pending")
    assert p.evaluate("selectedDay") == "2026-11-04"
    assert ["L02 (ancien)", "0"] in p.locator(".recall-saved626 li").evaluate_all(
        "els=>els.map(e=>[e.firstElementChild.textContent,e.querySelector('b').textContent])"
    )
    print("Bilan du jour de l’observation OK")
    cmd("notes634")
    p.click(".resume635")
    wait('modal?.type==="quickRecall"')
    assert "L02" in p.locator(".sheet").inner_text()
    p.click("#save635")
    wait("!pending && !modal")
    assert records()[-1]["deferred"][0]["values"] == [[2, 5]]
    assert p.evaluate(
        's.notes634[0].context635.includes("2026-11-05") && !s.notes634[0].late635'
    )
    print("Reprise d’une note antérieure au départ OK")
    p.evaluate('()=>{startNav64();nav64.cohort="atelier-fictif"}')
    cmd("recallMenu")
    date("2026-11-04")
    assert ids() == [1], ids()
    p.fill('[data-recall="1"]', "2")
    act("recallAll716")
    assert ids() == [1, 2, 3] and p.locator('[data-recall="1"]').input_value() == "2"
    assert p.evaluate("nav64.cohort") == "atelier-fictif"
    print("Groupe, élargissement temporaire OK")
    saved = records()
    wait("document.documentElement.classList.contains('ready7')")
    p.close()
    c.set_offline(True)
    p = c.new_page()
    p.goto(url)
    wait("window.__l4Ready")
    assert records() == saved
    print("Réouverture hors ligne, archives identiques OK")
    p.evaluate("work79()")
    p.fill("#date79", "2026-11-04")
    p.fill("#parole2", "0")
    p.check("#a3")
    p.fill("#date79", "2026-11-10")
    assert p.input_value("#date79") == "2026-11-04"
    assert p.input_value("#parole2") == "0" and p.is_checked("#a3")
    p.fill("#date79", "2026-11-05")
    assert p.input_value("#parole2") == "0" and p.is_checked("#a3")
    p.fill("#from79", "13:30")
    p.fill("#to79", "14:00")
    p.on("dialog", lambda dialog: dialog.accept())
    p.click("#submit79")
    wait('!pending && !document.querySelector("#work79")')
    assert records()[:-1] == saved
    entry = records()[-1]["deferred"][0]
    assert entry["paper79"]["absent"] == [3] and entry["values"] == [[2, 0]]
    print("Reprise papier et absences OK")
    assert not errors, errors
    b.close()
    h.shutdown()
