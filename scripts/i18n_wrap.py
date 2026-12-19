# Wraps visible English text in JSX files with tr("...") for translation. Usage: python3 i18n_wrap.py file1.jsx file2.jsx ...
import re, sys, json

ATTRS = r'(title|placeholder|aria-label|label|description|hint|alt|tooltip|text|subtitle|confirmLabel|emptyText)'
TOAST = r'(toast(?:\.(?:success|error|info|warning|message|loading))?)\('


def looks_text(s):
    s2 = s.strip()
    if len(s2) < 2 or not re.search(r'[A-Za-z]{2}', s2):
        return False
    if re.search(r'[{}=;<>]|&&|\|\||=>|\\n|^https?:|^/|^#|\.(jsx?|png|jpe?g|svg|mp4|mkv)$|^[a-z0-9_-]+$|^[A-Z0-9_]+$', s2):
        return False
    if re.fullmatch(r'[\w.-]+@[\w.-]+', s2):
        return False
    return True


def q(s):
    return json.dumps(s, ensure_ascii=False)


def tpl_to_call(body):
    # `Hello ${a.b} x` -> tr("Hello {v0} x", { v0: a.b })
    exprs = []
    def sub(m):
        exprs.append(m.group(1).strip())
        return '{v%d}' % (len(exprs) - 1)
    text = re.sub(r'\$\{([^{}`]+)\}', sub, body)
    if '${' in text or not looks_text(re.sub(r'\{v\d+\}', 'x', text)):
        return None
    if not exprs:
        return 'tr(%s)' % q(text)
    return 'tr(%s, { %s })' % (q(text), ', '.join('v%d: %s' % (i, e) for i, e in enumerate(exprs)))


def wrap(src):
    n = 0
    def jsx_text(m):
        nonlocal n
        lead, text, trail = m.group(1), m.group(2), m.group(3)
        if not looks_text(text):
            return m.group(0)
        n += 1
        return '%s{tr(%s)}%s' % (lead, q(text.strip()), trail) if text == text.strip() else '%s%s{tr(%s)}%s%s' % (lead, text[:len(text) - len(text.lstrip())], q(text.strip()), text[len(text.rstrip()):], trail)
    # text between a closing '>' and an opening '<' or '{' on the same line
    src = re.sub(r'((?<=[\w"\'}/\]])>)([^<>{}\n`]*[A-Za-z][^<>{}\n`]*?)(<|\{)', jsx_text, src)
    # text alone on its own line inside JSX
    def own_line(m):
        nonlocal n
        indent, text = m.group(1), m.group(2)
        if not looks_text(text) or text.strip().startswith(('//', '*', '/*')) or re.search(r"[()'\"`,:\[\]]$|^(return|const|let|var|if|else|import|export)\b", text.strip()):
            return m.group(0)
        n += 1
        return '%s{tr(%s)}' % (indent, q(text.strip()))
    src = re.sub(r'(?<=[>}]\n)([ \t]+)([A-Za-z][^<>{}\n`=;]*?)(?=\n[ \t]*(<|\{))', own_line, src)
    # text after a tag at the end of a line: <Icon /> Search TMDB
    def line_end(m):
        nonlocal n
        text = m.group(2)
        if not looks_text(text) or re.search(r"[()'\"`,:\[\]]$", text.strip()) and not text.strip().endswith(')'):
            return m.group(0)
        n += 1
        return '%s%s{tr(%s)}' % (m.group(1), m.group(2)[:len(m.group(2)) - len(m.group(2).lstrip())], q(text.strip()))
    src = re.sub(r'(?m)((?<=[\w"\'}/\]])>)([ \t]*[A-Za-z][^<>{}\n`=;]*?)[ \t]*$', line_end, src)
    # ternaries in JSX: {cond ? 'Text' : 'Other'}
    def tern(m):
        nonlocal n
        a, b = m.group(2), m.group(4)
        if not (looks_text(a) and looks_text(b)):
            return m.group(0)
        n += 1
        return '%s tr(%s)%s tr(%s)%s' % (m.group(1), q(a), m.group(3), q(b), m.group(5))
    src = re.sub(r"(\?)\s*'([A-Z][^'\n]*)'(\s*:)\s*'([A-Z][^'\n]*)'(\s*[}\)])", tern, src)
    # label/desc/hint/title/description fields in option lists
    def field(m):
        nonlocal n
        if not looks_text(m.group(3)):
            return m.group(0)
        n += 1
        return '%s%s' % (m.group(1), 'tr(%s)' % q(m.group(3).replace("\\'", "'")))
    src = re.sub(r"(\b(label|desc|hint|title|description|subtitle|sub|text|tip|personality): )'((?:[^'\\\n]|\\.)*[A-Za-z](?:[^'\\\n]|\\.)*)'", field, src)
    # attributes
    def attr(m):
        nonlocal n
        if not looks_text(m.group(2)) or ' ' not in m.group(2).strip() and not m.group(2)[:1].isupper():
            return m.group(0)
        n += 1
        return '%s={tr(%s)}' % (m.group(1), q(m.group(2)))
    src = re.sub(r'(?<![\w-])' + ATTRS + r'="([^"\n{}]+)"', attr, src)
    # toast("...") / toast.x('...') / toast(`...`)
    def toast_lit(m):
        nonlocal n
        fn, quote, body = m.group(1), m.group(2), m.group(3)
        if quote == '`':
            call = tpl_to_call(body)
            if not call:
                return m.group(0)
        else:
            if not looks_text(body):
                return m.group(0)
            call = 'tr(%s)' % q(body.replace("\\'", "'"))
        n += 1
        return '%s(%s' % (fn, call)
    src = re.sub(TOAST + r"(['\"`])((?:(?!\2)[^\\\n]|\\.)*)\2", toast_lit, src)
    # description: '...' inside toast option objects
    src = re.sub(r"(description: )(['\"])((?:(?!\2)[^\\\n])*)\2", lambda m: m.group(1) + ('tr(%s)' % q(m.group(3)) if looks_text(m.group(3)) else m.group(2) + m.group(3) + m.group(2)), src)
    return src, n


for path in sys.argv[1:]:
    src = open(path).read()
    out, n = wrap(src)
    if n and 'import { tr }' not in out and ' tr }' not in out:
        lines = out.split('\n')
        # insert after the last top-level import statement
        last = 0
        for i, l in enumerate(lines):
            if l.startswith('import ') or (l.startswith('} from ') and i > 0):
                last = i
        lines.insert(last + 1, 'import { tr } from "@/lib/i18n";')
        out = '\n'.join(lines)
    open(path, 'w').write(out)
    print(n, path)
