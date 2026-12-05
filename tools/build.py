"""写し src/read/{isaac,mary}.html から 現行(now) と 案a〜e を read/ に出す。usage: python3 tools/build.py"""
import pathlib, shutil
R = pathlib.Path(__file__).resolve().parent.parent
out = R/'read'; out.mkdir(exist_ok=True)
shutil.copytree(R/'src/read/img', out/'img', dirs_exist_ok=True)
for f in ['mark-bubble.png','favicon-bubble.png']: shutil.copy(R/'src'/f, R/f)
shutil.copy(R/'tools/lay.css', R/'lay.css'); shutil.copy(R/'tools/lay.js', R/'lay.js')
for g in ['isaac','mary']:
    s = (R/f'src/read/{g}.html').read_text()
    (out/f'{g}-now.html').write_text(s)
    for v in 'abcde':
        t = s.replace('<html lang="ja">', f'<html lang="ja" data-v="{v}">', 1)
        t = t.replace('</head>', '<link rel="stylesheet" href="../lay.css"><script defer src="../lay.js"></script></head>', 1)
        (out/f'{g}-{v}.html').write_text(t)
print('ok')
