#!/usr/bin/env python3
"""Convert an MDPI JATS XML article to clean Markdown.

Key behaviors:
- Body sections render in order; floats (figures, tables, display formulas)
  are placed inline at their first in-text reference point, so the reading
  flow matches the original article.
- MathML is converted to a readable inline LaTeX-ish form.
- Figure graphics are rewritten to localized image paths.
- References are rendered as a clean numbered list.
"""
import re
import sys
from xml.etree import ElementTree as ET

MMLNS = "http://www.w3.org/1998/Math/MathML"
XLNS = "http://www.w3.org/1999/xlink"
MML = "{%s}" % MMLNS
XL = "{%s}" % XLNS

MATHVARIANT = {
    "sans-serif": r"\mathsf{%s}",
    "bold": r"\mathbf{%s}",
    "italic": r"\mathit{%s}",
    "script": r"\mathcal{%s}",
    "double-struck": r"\mathbb{%s}",
    "fraktur": r"\mathfrak{%s}",
}


def tag(el):
    return el.tag.split("}")[-1]


# ---------- MathML -> LaTeX-ish ----------

def convert_mathml(el):
    t = tag(el)
    if t == "math":
        return "".join(convert_mathml(c) for c in el)
    if t == "semantics":
        kids = list(el)
        return convert_mathml(kids[0]) if kids else ""
    if t in ("mrow", "mpadded", "mstyle", "mphantom"):
        return "".join(convert_mathml(c) for c in el)
    if t == "mi":
        txt = (el.text or "").strip()
        variant = el.get("mathvariant")
        if variant in MATHVARIANT and len(txt) > 1:
            return MATHVARIANT[variant] % txt
        return txt
    if t == "mn":
        return el.text or ""
    if t == "mo":
        return (el.text or "").strip()
    if t == "mtext":
        return (el.text or "").strip()
    if t == "mspace":
        return " "
    if t == "msub":
        kids = list(el)
        if len(kids) == 2:
            return "%s_{%s}" % (convert_mathml(kids[0]), convert_mathml(kids[1]))
    if t == "msup":
        kids = list(el)
        if len(kids) == 2:
            return "%s^{%s}" % (convert_mathml(kids[0]), convert_mathml(kids[1]))
    if t == "msubsup":
        kids = list(el)
        if len(kids) == 3:
            return "%s_{%s}^{%s}" % (
                convert_mathml(kids[0]),
                convert_mathml(kids[1]),
                convert_mathml(kids[2]),
            )
    if t == "mfrac":
        kids = list(el)
        if len(kids) == 2:
            return r"\frac{%s}{%s}" % (convert_mathml(kids[0]), convert_mathml(kids[1]))
    if t == "msqrt":
        return r"\sqrt{%s}" % "".join(convert_mathml(c) for c in el)
    if t == "mover" or t == "munder":
        kids = list(el)
        if len(kids) == 2:
            return "%s%s" % (convert_mathml(kids[0]), convert_mathml(kids[1]))
    # fallback
    inner = "".join(convert_mathml(c) for c in el)
    if el.text:
        inner = el.text + inner
    return inner


def math_to_md(el, display=False):
    latex = re.sub(r"\s+", " ", convert_mathml(el).strip())
    if display:
        return "$$%s$$" % latex
    return "$`%s`$" % latex


# ---------- inline rendering ----------

def get_text(el):
    return "".join(el.itertext())


class Converter:
    def __init__(self, root):
        self.root = root
        self.floats = {}  # id -> ('fig'|'table-wrap') element
        self.used_floats = set()
        self._index_floats()

    def _index_floats(self):
        for el in self.root.iter():
            t = tag(el)
            if t in ("fig", "table-wrap"):
                fid = el.get("id")
                if fid:
                    self.floats[fid] = el

    # -- inline children --
    def render_inline(self, el):
        t = tag(el)
        if t == "xref":
            return self.render_xref(el)
        if t in ("ext-link", "uri"):
            return self.render_ext_link(el)
        if t == "italic":
            return "*%s*" % self.render_children(el).strip()
        if t == "bold":
            return "**%s**" % self.render_children(el).strip()
        if t in ("monospace", "code"):
            return "`%s`" % self.render_children(el).strip()
        if t == "sub":
            return "_%s_" % self.render_children(el).strip()
        if t == "sup":
            return "^%s^" % self.render_children(el).strip()
        if t == "inline-formula":
            m = el.find(MML + "math")
            if m is None:
                m = el.find("math")
            if m is not None:
                return math_to_md(m, display=False)
            return get_text(el)
        if t == "break":
            return "\n"
        if t == "tab":
            return " "
        if t == "fn":
            return self.render_children(el)
        if t == "disp-formula":
            fid = el.get("id")
            if fid and fid in self.floats and fid not in self.used_floats:
                self.used_floats.add(fid)
                return self.render_disp_formula_inline(el)
            m = el.find(MML + "math") or el.find("math")
            if m is not None:
                return math_to_md(m, display=False)
            return get_text(el)
        return self.render_children(el)

    def render_children(self, el):
        parts = []
        if el.text:
            parts.append(el.text)
        for child in el:
            parts.append(self.render_inline(child))
            if child.tail:
                parts.append(child.tail)
        return "".join(parts)

    def render_xref(self, el):
        rt = el.get("ref-type", "")
        rid = el.get("rid", "")
        txt = get_text(el).strip()
        if rt == "bibr":
            # Single bibr xref -> [n]; a run of adjacent xrefs is merged later.
            m = re.search(r"B(\d+)", rid)
            return "%s" % (m.group(1) if m else "")
        if rt in ("fig", "fig-group"):
            fid = rid
            if fid in self.floats and fid not in self.used_floats:
                self.used_floats.add(fid)
                # Stand the figure on its own lines so it is not glued to prose.
                return "\n\n" + self.render_fig(self.floats[fid]) + "\n\n"
            return txt  # subsequent references just say "Figure N"
        if rt in ("table", "table-wrap"):
            fid = rid
            if fid in self.floats and fid not in self.used_floats:
                self.used_floats.add(fid)
                return self.render_table_wrap(self.floats[fid])
            return txt
        if rt == "disp-formula":
            return txt
        # sec refs etc.
        return txt

    def render_ext_link(self, el):
        href = el.get(XL + "href") or el.get("href") or ""
        txt = get_text(el).strip()
        if not href:
            return txt
        if not txt:
            return "<%s>" % href
        return "[%s](%s)" % (txt, href)

    # -- block rendering --
    def render_para(self, el):
        txt = self.render_children(el).strip()
        txt = re.sub(r"[ \t]+", " ", txt)
        txt = re.sub(r"\n{2,}", "\n", txt)
        return txt

    def render_list(self, el):
        list_type = el.get("list-type", "bullet")
        items = el.findall("list-item")
        lines = []
        idx = 1
        for item in items:
            paras = item.findall("p")
            nested = [c for c in item if tag(c) == "list"]
            content = " ".join(self.render_para(p) for p in paras).strip()
            if not content:
                content = get_text(item).strip()
            prefix = "%d." % idx if list_type == "order" else "-"
            if list_type == "order":
                idx += 1
            line = "%s %s" % (prefix, content)
            for nl in nested:
                sub = self.render_list(nl)
                line += "\n" + self._indent(sub, "    ")
            lines.append(line)
        return "\n\n".join(lines)

    def _indent(self, text, prefix):
        return "\n".join(prefix + ln if ln.strip() else ln for ln in text.split("\n"))

    def render_table(self, el):
        rows = []
        for tr in el.iter("tr"):
            cells = []
            for c in tr:
                if tag(c) in ("td", "th"):
                    cell = self.render_children(c).strip()
                    cell = re.sub(r"\s+", " ", cell).replace("|", "\\|")
                    cells.append(cell)
            if cells:
                rows.append(cells)
        if not rows:
            return ""
        ncol = max(len(r) for r in rows)

        def pad(r):
            return r + [""] * (ncol - len(r))

        lines = ["| " + " | ".join(pad(rows[0])) + " |"]
        lines.append("| " + " | ".join(["---"] * ncol) + " |")
        for r in rows[1:]:
            lines.append("| " + " | ".join(pad(r)) + " |")
        return "\n".join(lines)

    def render_table_wrap(self, el):
        out = []
        caption = el.find("caption")
        # Table label lives at the <table-wrap> level (e.g. "Table 1.").
        lab_el = el.find("label")
        label = get_text(lab_el).strip() if lab_el is not None else None
        if caption is not None:
            cap_text = self.render_children(caption).strip()
            out.append("**%s** %s" % (label or "Table", cap_text))
            out.append("")
        tbl = el.find("table")
        if tbl is not None:
            t = self.render_table(tbl)
            if t:
                out.append(t)
                out.append("")
        fng = el.find("table-wrap-foot")
        if fng is not None:
            notes = []
            for fn in fng.findall("fn"):
                ft = self.render_children(fn).strip()
                if ft:
                    notes.append("> %s" % ft)
            if notes:
                out.append("\n".join(notes))
                out.append("")
        return "\n".join(out)

    def render_fig(self, el):
        out = []
        graphic = el.find("graphic")
        cap_el = el.find("caption")
        # Figure label lives at the <fig> level (e.g. "Figure 1.").
        lab_el = el.find("label")
        label = get_text(lab_el).strip() if lab_el is not None else None
        if graphic is not None:
            href = graphic.get(XL + "href") or graphic.get("href")
            if href:
                m = re.search(r"-g0*(\d+)\.(?:tif|png|jpg|jpeg)$", href)
                if m:
                    n = int(m.group(1))
                    local = "/blog/llm-multi-agent-orchestration-survey/figure-%d.png" % n
                    out.append("![Figure %d](%s)" % (n, local))
                    out.append("")
        if cap_el is not None:
            cap_text = self.render_children(cap_el).strip()
            out.append("**%s** %s" % (label or "Figure", cap_text))
            out.append("")
        return "\n".join(out)

    def render_disp_formula(self, el, inline=False):
        label = el.find("label")
        m = el.find(MML + "math") or el.find("math")
        lab_txt = get_text(label).strip() if label is not None else ""
        if m is not None:
            latex = re.sub(r"\s+", " ", convert_mathml(m).strip())
            if inline:
                return "$`%s`$ %s" % (latex, lab_txt)
            suffix = ("  %s" % lab_txt) if lab_txt else ""
            return "$$%s$$%s" % (latex, suffix)
        return self.render_children(el)

    def render_disp_formula_inline(self, el):
        return "\n\n" + self.render_disp_formula(el, inline=True) + "\n\n"

    def render_boxed(self, el):
        paras = [self.render_para(p) for p in el.findall("p")]
        return "\n\n".join("> " + p for p in paras if p)

    def render_statement(self, el):
        label = el.find("label")
        title = el.find("title")
        head = ""
        if label is not None:
            head += get_text(label).strip() + " "
        if title is not None:
            head += get_text(title).strip()
        head = head.strip()
        body = " ".join(self.render_para(p) for p in el.findall("p")).strip()
        if head:
            return "**%s.** %s" % (head, body)
        return body

    def render_element(self, el, depth=1):
        t = tag(el)
        if t == "p":
            return self.render_para(el) + "\n\n"
        if t == "list":
            return self.render_list(el) + "\n\n"
        if t == "table-wrap":
            fid = el.get("id")
            if fid in self.used_floats:
                return ""  # already placed inline at its reference
            self.used_floats.add(fid)
            return self.render_table_wrap(el) + "\n"
        if t == "fig":
            fid = el.get("id")
            if fid in self.used_floats:
                return ""
            self.used_floats.add(fid)
            return self.render_fig(el) + "\n"
        if t == "disp-formula":
            fid = el.get("id")
            if fid in self.used_floats:
                return ""
            self.used_floats.add(fid)
            return self.render_disp_formula(el) + "\n\n"
        if t == "boxed-text":
            return self.render_boxed(el) + "\n\n"
        if t == "statement":
            return self.render_statement(el) + "\n\n"
        if t == "sec":
            return self.render_section(el, depth)
        if t == "fn-group":
            return ""
        return "".join(self.render_element(c, depth) for c in el)

    def render_section(self, sec, depth=1):
        out = []
        title_el = sec.find("title")
        heading = get_text(title_el).strip() if title_el is not None else ""
        if heading:
            hashes = "#" * min(depth + 1, 6)
            out.append("%s %s\n\n" % (hashes, heading))
        for child in sec:
            if tag(child) == "title":
                continue
            out.append(self.render_element(child, depth + 1))
        return "".join(out)

    # -- references --
    def render_references(self, ref_list):
        out = ["## References\n\n"]
        refs = ref_list.findall("ref")
        for ref in refs:
            label_el = ref.find("label")
            label = get_text(label_el).strip() if label_el is not None else ""
            ec = ref.find("element-citation")
            if ec is None:
                ec = ref.find("mixed-citation")
            body = self.render_citation(ec) if ec is not None else get_text(ref).strip()
            body = re.sub(r"\s+", " ", body).strip()
            out.append("%s %s\n\n" % (label, body))
        return "".join(out)

    def render_citation(self, ec):
        parts = []
        pg = ec.find("person-group")
        if pg is not None:
            names = []
            for n in pg.findall("name"):
                sn = n.find("surname")
                gn = n.find("given-names")
                nm = ""
                if gn is not None:
                    nm += get_text(gn).strip() + " "
                if sn is not None:
                    nm += get_text(sn).strip()
                names.append(nm.strip())
            if names:
                parts.append(", ".join(names))
            if pg.find("etal") is not None:
                parts.append("et al.")
        for tt in ec.findall("article-title") + ec.findall("title"):
            parts.append(get_text(tt).strip())
        for src in ec.findall("source"):
            parts.append("*%s*" % get_text(src).strip())
        yr = ec.find("year")
        if yr is not None:
            parts.append(get_text(yr).strip())
        vol = ec.find("volume")
        if vol is not None:
            parts.append("vol. %s" % get_text(vol).strip())
        fpage = ec.find("fpage")
        lpage = ec.find("lpage")
        if fpage is not None:
            pg = get_text(fpage).strip()
            if lpage is not None:
                pg += "-" + get_text(lpage).strip()
            parts.append("pp. %s" % pg)
        for pid in ec.findall("pub-id"):
            pt = pid.get("pub-id-type", "")
            v = get_text(pid).strip()
            if pt == "arxiv":
                parts.append("arXiv:%s" % v)
            elif pt == "doi":
                parts.append("doi:%s" % v)
            elif pt == "url":
                parts.append(v)
        return ". ".join(p for p in parts if p) + "."


def main(xml_path, out_path):
    tree = ET.parse(xml_path)
    root = tree.getroot()
    conv = Converter(root)

    body = root.find("body")
    md = []
    for sec in body.findall("sec"):
        md.append(conv.render_section(sec, depth=1))

    back = root.find("back")

    # Appendices (app-group) before references
    if back is not None:
        appmd = []
        app_group = back.find("app-group")
        if app_group is not None:
            for app in app_group.findall("app"):
                title_el = app.find("title")
                heading = get_text(title_el).strip() if title_el is not None else "Appendix"
                appmd.append("## %s\n\n" % heading)
                for child in app:
                    if tag(child) == "title":
                        continue
                    appmd.append(conv.render_element(child, depth=1))
        md.append("".join(appmd))

        # Any floats not yet placed inline -> append here (e.g. display objects)
        leftover = []
        display_sec = back.find("sec[@sec-type='display-objects']")
        if display_sec is not None:
            for child in display_sec.iter():
                t = tag(child)
                if t in ("fig", "table-wrap") and child.get("id") and child.get("id") not in conv.used_floats:
                    leftover.append(child)
        for el in leftover:
            t = tag(el)
            if t == "fig":
                leftover_md = conv.render_fig(el)
            else:
                leftover_md = conv.render_table_wrap(el)
            conv.used_floats.add(el.get("id"))
            md.append(leftover_md + "\n")

        # References
        reflist = back.find("ref-list")
        if reflist is not None:
            md.append(conv.render_references(reflist))

    text = "".join(md)
    # Merge runs of adjacent citations: [18] and [19], [20] -> [18] and [19,20]
    text = re.sub(r"\](,\s*|\s+and\s+)\[", r",\1", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    with open(out_path, "w", encoding="utf-8") as f:
        f.write(text)
    print("Wrote %s (%d chars, %d floats used of %d)" % (out_path, len(text), len(conv.used_floats), len(conv.floats)))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
