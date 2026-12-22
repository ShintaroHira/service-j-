import re,sys
f=sys.argv[1]; classes=sys.argv[2:]
h=open(f,encoding='utf-8').read()
for attr,css in re.findall(r'<style([^>]*)>(.*?)</style>',h,re.S):
    m=re.search(r'media="([^"]+)"',attr); media=m.group(1) if m else 'base'
    for sel,body in re.findall(r'([^{}]+)\{([^{}]*)\}',css):
        for c in classes:
            if re.search(re.escape(c)+r'(?![\w-])',sel):
                print(f'[{media}] {sel.strip()} {{ {body.strip()} }}'); break
