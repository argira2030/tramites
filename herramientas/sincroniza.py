# python herramientas/sincroniza.py ARCHIVO.html...  copia buscador.js dentro de <script id="buscador">
import re,sys,pathlib
js=(pathlib.Path(__file__).parent.parent/'buscador.js').read_text(encoding='utf-8')
for f in sys.argv[1:]:
    p=pathlib.Path(f);h=p.read_text(encoding='utf-8')
    h,n=re.subn(r'(<script id="buscador">\n).*?(</script>)',lambda m:m[1]+js+m[2],h,flags=re.S)
    if n!=1: sys.exit(f'{f}: no encuentro el bloque buscador; no se cambia')
    p.write_text(h,encoding='utf-8');print('actualizado',f)
