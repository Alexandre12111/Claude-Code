import re, json
TOK = re.compile(r'<!--\s+(/?)wp:([a-z0-9/-]+)(\s+(\{.*?\}))?\s+(/?)-->', re.S)
def parse(src):
    """Parse WordPress block markup into a tree: {'name','attrs','inner','html'}"""
    root = {'name': 'root', 'attrs': {}, 'inner': [], 'html': ''}
    stack = [root]; pos = 0
    for m in TOK.finditer(src):
        txt = src[pos:m.start()]
        if txt.strip(): stack[-1]['html'] += txt
        closing, name, _, attrs, selfclose = m.groups()
        name = name if '/' in name else 'core/' + name
        if closing:
            node = stack.pop(); assert node['name'] == name, (node['name'], name)
        else:
            node = {'name': name, 'attrs': json.loads(attrs) if attrs else {}, 'inner': [], 'html': ''}
            stack[-1]['inner'].append(node)
            if not selfclose: stack.append(node)
        pos = m.end()
    return root['inner']
