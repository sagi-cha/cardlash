#!/usr/bin/env python3
"""Cardlash card editor.

Standalone local web tool for creating and editing cards in
shared/cards.ts, shared/types.ts and client/cardArt.ts through a GUI.
It is NOT part of the game app and NOT included in the Docker image.

Run from the repo root:

    python3 tools/card_editor.py            # http://127.0.0.1:8765
    python3 tools/card_editor.py --port 9000
    python3 tools/card_editor.py --check    # parse files and print a summary

Stdlib only, no pip install. Saves write to the working tree after a
diff preview; previous file versions are backed up under
tools/.editor-backups/ (gitignored) and can be restored with Undo.
"""
import argparse
import difflib
import hmac
import json
import re
import secrets
import subprocess
import sys
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

CARD_TYPES = ["attack", "skill", "power", "aside"]

# CardContext actions -> ordered step fields. Pseudo-action shatterAll
# generates a while loop over shatterOldestWard().
ACTIONS = {
    "dealDamage": ["amount"],
    "loseHpSelf": ["amount"],
    "leaveWard": ["amount"],
    "applyVulnerable": ["amount"],
    "applyWeak": ["amount"],
    "applyVulnerableToSelf": ["amount"],
    "gainStrength": ["amount"],
    "healSelf": ["amount"],
    "healTarget": ["amount"],
    "drawCards": ["amount"],
    "gainEnergy": ["amount"],
    "removeVulnerable": [],
    "shatterOldestWard": [],
    "stealOldestWard": [],
    "duplicateNewestWard": [],
    "echoLastAside": [],
    "shatterAll": [],
    "poisonAside": ["amount", "rounds", "kind"],
    "leaveAside": ["amount", "rounds", "kind"],
    "leaveAsideOnTarget": ["amount", "rounds", "kind"],
}
ACTION_LABELS = {
    "dealDamage": "Deal damage to enemy",
    "loseHpSelf": "Lose HP (self)",
    "leaveWard": "Leave ward (Block)",
    "applyVulnerable": "Apply Vulnerable to enemy",
    "applyWeak": "Apply Weak to enemy",
    "applyVulnerableToSelf": "Become Vulnerable (self)",
    "gainStrength": "Gain Strength",
    "healSelf": "Heal self",
    "healTarget": "Heal enemy",
    "drawCards": "Draw cards",
    "gainEnergy": "Gain Energy",
    "removeVulnerable": "Remove own Vulnerable",
    "shatterOldestWard": "Shatter enemy oldest ward",
    "stealOldestWard": "Steal enemy oldest ward",
    "duplicateNewestWard": "Duplicate own newest ward",
    "echoLastAside": "Repeat last aside effect",
    "shatterAll": "Shatter ALL enemy wards",
    "poisonAside": "Poison enemy (aside)",
    "leaveAside": "Aside beside=self (caster)",
    "leaveAsideOnTarget": "Aside beside target (enemy)",
}
RESULT_ACTIONS = {"dealDamage", "loseHpSelf"}
DEFAULT_ASIDE_KINDS = ["poisonTarget", "healSelf", "curseTarget", "curseSelf", "thornsSelf", "strengthSelf"]
FILES = {
    "cards": Path("shared/cards.ts"),
    "types": Path("shared/types.ts"),
    "art": Path("client/cardArt.ts"),
}
BACKUP_DIR = Path("tools/.editor-backups")

# --------------------------------------------------------------------------
# small TS-aware scanners (strings, template literals, comments, brackets)
# --------------------------------------------------------------------------

def skip_string(s, i):
    q = s[i]
    i += 1
    n = len(s)
    while i < n:
        c = s[i]
        if c == "\\":
            i += 2
            continue
        if q == "`" and c == "$" and i + 1 < n and s[i + 1] == "{":
            i = scan_balanced(s, i + 1)
            continue
        if c == q:
            return i + 1
        i += 1
    return n


def scan_balanced(s, i):
    """s[i] is an opening bracket; return index just after its match."""
    pairs = {"{": "}", "[": "]", "(": ")"}
    stack = [pairs[s[i]]]
    i += 1
    n = len(s)
    while i < n and stack:
        c = s[i]
        if c in "'\"`":
            i = skip_string(s, i)
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "/":
            j = s.find("\n", i)
            i = n if j < 0 else j
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "*":
            j = s.find("*/", i + 2)
            i = n if j < 0 else j + 2
            continue
        if c in pairs:
            stack.append(pairs[c])
        elif c in "})]":
            while stack and stack[-1] != c:
                stack.pop()
            if stack:
                stack.pop()
        i += 1
    return i


def find_block(text, needle):
    """Return (inner_start, inner_end) for the {...} block after needle."""
    idx = text.index(needle)
    brace = text.index("{", idx)
    end = scan_balanced(text, brace)
    return brace + 1, end - 1


def strip_comments(s):
    out = []
    i = 0
    n = len(s)
    while i < n:
        c = s[i]
        if c in "'\"`":
            j = skip_string(s, i)
            out.append(s[i:j])
            i = j
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "/":
            j = s.find("\n", i)
            i = n if j < 0 else j
            out.append("\n")
            continue
        if c == "/" and i + 1 < n and s[i + 1] == "*":
            j = s.find("*/", i + 2)
            i = n if j < 0 else j + 2
            out.append(" ")
            continue
        out.append(c)
        i += 1
    return "".join(out)


def split_top(body, sep=","):
    parts = []
    depth = 0
    start = 0
    i = 0
    n = len(body)
    while i < n:
        c = body[i]
        if c in "'\"`":
            i = skip_string(body, i)
            continue
        if c in "{[(":
            depth += 1
        elif c in "})]":
            depth -= 1
        elif c == sep and depth == 0:
            parts.append(body[start:i])
            start = i + 1
        i += 1
    parts.append(body[start:])
    return parts


def split_statements(body):
    return [p for p in split_top(strip_comments(body), ";") if p.strip()]


def parse_record_entries(body):
    """Parse `key: expr, ...` at top level -> [(key, expr_text)]."""
    out = []
    for part in split_top(strip_comments(body)):
        part = part.strip()
        if not part:
            continue
        m = re.match(r"([A-Za-z_$][\w$]*)\s*:\s*(.*)$", part, re.S)
        if m:
            out.append((m.group(1), m.group(2).strip()))
    return out


def ts_unquote(s):
    out = []
    i = 0
    while i < len(s):
        c = s[i]
        if c == "\\" and i + 1 < len(s):
            nx = s[i + 1]
            if nx == "u" and i + 6 <= len(s):
                try:
                    out.append(chr(int(s[i + 2:i + 6], 16)))
                    i += 6
                    continue
                except ValueError:
                    pass
            out.append({"n": "\n", "t": "\t", "r": "\r"}.get(nx, nx))
            i += 2
            continue
        out.append(c)
        i += 1
    return "".join(out)


def ts_quote(s):
    return "'" + str(s).replace("\\", "\\\\").replace("'", "\\'").replace("\n", "\\n") + "'"


def unquote_ts_string(text):
    text = text.strip()
    if len(text) >= 2 and text[0] == "'" and text[-1] == "'":
        return ts_unquote(text[1:-1])
    return text


# --------------------------------------------------------------------------
# effect-body parser: TS play() body -> step list (or None = raw mode)
# --------------------------------------------------------------------------

def new_step(action):
    st = {"action": action, "repeat": 1, "guard": False, "cond": "", "cond_bonus": 0, "stop_lethal": False}
    for f in ACTIONS.get(action, []):
        st[f] = "" if f == "kind" else 0
    return st


def parse_call_args(arg_text):
    args = []
    for part in split_top(arg_text):
        part = part.strip()
        if not part:
            continue
        if re.fullmatch(r"-?\d+", part):
            args.append(int(part))
        elif part.startswith("'"):
            args.append(unquote_ts_string(part))
        else:
            args.append(part)  # expression, e.g. wasVuln ? 24 : 14
    return args


def parse_ctx_call(expr, was_vuln):
    """Parse one ctx.xxx(...) expression into a step, or None."""
    m = re.fullmatch(r"ctx\.(\w+)\((.*)\)", expr.strip(), re.S)
    if not m:
        return None
    method, arg_text = m.group(1), m.group(2)
    if method == "shatterOldestWard" and re.search(r">\s*0", arg_text):
        return new_step("shatterAll")
    if method not in ACTIONS:
        return None
    args = parse_call_args(arg_text)
    fields = ACTIONS[method]
    st = new_step(method)
    if method == "dealDamage" and args and isinstance(args[0], str):
        mm = re.fullmatch(r"wasVuln\s*\?\s*(\d+)\s*:\s*(\d+)", args[0])
        if not (was_vuln and mm):
            return None
        st["amount"] = int(mm.group(2))
        st["cond"] = "targetVuln"
        st["cond_bonus"] = int(mm.group(1)) - int(mm.group(2))
        return st
    for f, v in zip(fields, args):
        if isinstance(v, str) and not (f == "kind"):
            return None
        st[f] = v
    if len(args) > len(fields):
        return None
    return st


def parse_play_body(body):
    """Return step list, or None if the body is not steps-shaped (raw)."""
    stmts = split_statements(body)
    steps = []
    state = {"was_vuln": False, "ok": True}

    def add_stmt(stmt, guard=False):
        s = stmt.strip()
        if not s:
            return
        if re.fullmatch(r"const\s+wasVuln\s*=\s*ctx\.targetVuln\s*>\s*0", s):
            state["was_vuln"] = True
            return
        m = re.fullmatch(r"const\s+r\s*=\s*(.+)", s, re.S)
        if m:
            st = parse_ctx_call(m.group(1), state["was_vuln"])
            if st is None:
                state["ok"] = False
                return
            st["guard"] = guard
            steps.append(st)
            return
        m = re.fullmatch(r"if\s*\(\s*!r\.lethal\s*\)\s*\{(.*)\}", s, re.S)
        if m:
            for inner in split_statements(strip_comments(m.group(1))):
                add_stmt(inner, guard=True)
            return
        m = re.fullmatch(r"if\s*\(\s*!r\.lethal\s*\)\s*(.+)", s, re.S)
        if m:
            add_stmt(m.group(1), guard=True)
            return
        m = re.fullmatch(
            r"for\s*\(\s*let\s+i\s*=\s*0\s*;\s*i\s*<\s*(\d+)\s*;\s*i\+\+\s*\)\s*\{(.*)\}", s, re.S)
        if m:
            count = int(m.group(1))
            inners = split_statements(strip_comments(m.group(2)))
            if len(inners) != 1:
                state["ok"] = False
                return
            inner = inners[0].strip()
            mm = re.fullmatch(r"if\s*\(\s*ctx\.dealDamage\((\d+)\)\.lethal\s*\)\s*break", inner)
            if mm:
                st = new_step("dealDamage")
                st["amount"] = int(mm.group(1))
                st["repeat"] = count
                st["stop_lethal"] = True
                st["guard"] = guard
                steps.append(st)
                return
            st = parse_ctx_call(inner, state["was_vuln"])
            if st is None:
                state["ok"] = False
                return
            st["repeat"] = count
            st["guard"] = guard
            steps.append(st)
            return
        m = re.fullmatch(r"while\s*\(\s*ctx\.shatterOldestWard\(\)\s*>\s*0\s*\)\s*(\{.*\}|;)", s, re.S)
        if m:
            st = new_step("shatterAll")
            st["guard"] = guard
            steps.append(st)
            return
        st = parse_ctx_call(s, state["was_vuln"])
        if st is None:
            state["ok"] = False
            return
        st["guard"] = guard
        steps.append(st)

    for stmt in stmts:
        add_stmt(stmt)
        if not state["ok"]:
            return None
    return steps


# --------------------------------------------------------------------------
# steps -> TS play body; steps -> rules text (+ HTML description)
# --------------------------------------------------------------------------

def step_call(st):
    a = st["action"]
    if a == "shatterAll":
        return "while (ctx.shatterOldestWard() > 0) { /* shatter rest */ }"
    vals = []
    for f in ACTIONS[a]:
        if f == "kind":
            vals.append(ts_quote(st.get("kind") or "")) if st.get("kind") else None
        else:
            vals.append(str(int(st.get(f) or 0)))
    vals = [v for v in vals if v is not None]
    return f"ctx.{a}({', '.join(vals)})"


def steps_to_play(steps, raw=""):
    if raw.strip():
        return raw.strip()
    stmts = []
    if any(st.get("cond") == "targetVuln" for st in steps):
        stmts.append("const wasVuln = ctx.targetVuln > 0;")
    guard_bucket = []
    r_var_used = False
    for idx, st in enumerate(steps):
        a = st["action"]
        call = step_call(st)
        rep = int(st.get("repeat") or 1)
        cond = st.get("cond") or ""
        if cond == "targetVuln" and a == "dealDamage":
            base = int(st.get("amount") or 0)
            bonus = int(st.get("cond_bonus") or 0)
            call = f"ctx.dealDamage(wasVuln ? {base + bonus} : {base})"
        inner = call
        if rep > 1:
            if st.get("stop_lethal") and a == "dealDamage":
                inner = f"for (let i = 0; i < {rep}; i++) {{ if ({call}.lethal) break; }}"
            else:
                inner = f"for (let i = 0; i < {rep}; i++) {{ {call}; }}"
        if st.get("guard"):
            guard_bucket.append(inner)
            continue
        if guard_bucket:
            stmts.append("if (!r.lethal) { " + " ".join(guard_bucket) + " }")
            guard_bucket = []
            r_var_used = False
        if a in RESULT_ACTIONS and idx == 0 and rep == 1 and not inner.startswith(("for", "while")):
            stmts.append(f"const r = {inner};")
            r_var_used = True
        elif a in RESULT_ACTIONS and r_var_used:
            stmts.append(f"{{ const r2 = {inner}; }}")
        else:
            stmts.append(inner + ("" if inner.startswith("for") or inner.startswith("while") else ";"))
    if guard_bucket:
        stmts.append("if (!r.lethal) { " + " ".join(guard_bucket) + " }")
    return " ".join(stmts)


def html_escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def step_sentences(st, html=False):
    a = st["action"]
    amt = int(st.get("amount") or 0)
    rep = int(st.get("repeat") or 1)
    b = (lambda s: f"<b>{s}</b>") if html else (lambda s: s)

    def damage_sentence():
        s = f"Deal {b(amt)} damage"
        if rep > 1:
            s += f" {b(rep)} times"
        if st.get("cond") == "targetVuln":
            s += f". {b('+' + str(int(st.get('cond_bonus') or 0)))} if enemy Vulnerable"
        return s

    if a == "dealDamage":
        return damage_sentence() + "."
    if a == "loseHpSelf":
        return f"Lose {b(amt)} HP."
    if a == "leaveWard":
        return f"Leave a {b(amt)} Block ward."
    if a == "applyVulnerable":
        return f"Apply {b(amt)} Vulnerable."
    if a == "applyWeak":
        return f"Apply {b(amt)} Weak."
    if a == "applyVulnerableToSelf":
        return f"You become {b(amt)} Vulnerable."
    if a == "gainStrength":
        return f"Gain {b(amt)} Strength."
    if a == "healSelf":
        return f"Heal {b(amt)} HP."
    if a == "healTarget":
        return f"Heal enemy {b(amt)} HP."
    if a == "drawCards":
        return "Draw a card." if amt == 1 else f"Draw {b(amt)} cards."
    if a == "gainEnergy":
        return f"Gain {b(amt)} Energy."
    if a == "removeVulnerable":
        return "Remove all your Vulnerable."
    if a == "shatterOldestWard":
        return "Shatter the enemy's oldest ward."
    if a == "shatterAll":
        return "Shatter ALL enemy wards."
    if a == "stealOldestWard":
        return "Steal the enemy's oldest ward as your own."
    if a == "duplicateNewestWard":
        return "Duplicate your newest ward."
    if a == "echoLastAside":
        return "Repeat your most recent aside effect."
    if a == "poisonAside":
        r = int(st.get("rounds") or 0)
        return f"Poison the enemy for {b(r)} rounds ({b(amt)} damage at their turn start)."
    if a == "leaveAside":
        r = int(st.get("rounds") or 0)
        k = st.get("kind") or ""
        if k == "healSelf":
            return f"Heal {b(amt)} HP at the start of your turn for {b(r)} rounds."
        if k == "curseSelf":
            return f"Curse yourself: lose {b(amt)} HP at your turn start for {b(r)} rounds, gain 1 Energy each turn."
        if k == "thornsSelf":
            return f"Thorns for {b(r)} rounds: when your wards absorb damage, the attacker loses {b(amt)} HP."
        if k == "strengthSelf":
            return f"Gain {b(amt)} Strength at the start of your turn for {b(r)} rounds."
        return f"Leave an aside for {b(r)} rounds ({b(amt)} per turn)."
    if a == "leaveAsideOnTarget":
        r = int(st.get("rounds") or 0)
        k = st.get("kind") or ""
        if k == "curseTarget":
            return f"Curse them: {b(amt)} damage at their turn start for {b(r)} rounds."
        return f"Curse the enemy for {b(r)} rounds ({b(amt)} per turn)."
    return ""


def steps_to_text(steps, raw=""):
    if raw.strip():
        return raw.strip()
    parts = [step_sentences(st) for st in steps]
    # combine top-level applyVulnerable+applyWeak like "Apply 1 Weak and 1 Vulnerable."
    return " ".join(p for p in parts if p)


def steps_to_html(steps, raw=""):
    if raw.strip():
        return raw.strip()
    parts = [step_sentences(st, html=True) for st in steps]
    return "<br>".join(p for p in parts if p)


def suggest_pill(card):
    main = None
    for st in card.get("steps") or []:
        if st["action"] == "dealDamage":
            main = (st, "sword", int(st.get("amount") or 0))
            break
    if not main:
        for st in card.get("steps") or []:
            a = st["action"]
            amt = int(st.get("amount") or 0)
            cand = {
                "leaveWard": ("shield", amt),
                "healSelf": ("heart", amt),
                "gainStrength": ("flame", amt),
                "loseHpSelf": ("drop", amt),
                "applyVulnerableToSelf": ("bolt", amt),
                "applyVulnerable": ("bolt", amt),
                "applyWeak": ("bolt", amt),
                "poisonAside": ("drop", amt),
                "leaveAside": ("leaf", amt),
                "leaveAsideOnTarget": ("flame", amt),
                "drawCards": ("cards", amt),
                "gainEnergy": ("bolt", amt),
            }.get(a)
            if cand:
                main = (st, cand[0], cand[1])
                break
    if not main:
        return {"icon": "star", "value": 0}
    return {"icon": main[1], "value": main[2]}


# --------------------------------------------------------------------------
# art: shape templates (mirror client/cardArt.ts helpers) + raw SVG
# --------------------------------------------------------------------------

def art_wrap(bg, inner):
    return f'<svg viewBox="0 0 120 80" width="100%" height="100%"><circle cx="60" cy="40" r="33" fill="{bg}"/>{inner}</svg>'


def render_art_preview(art):
    mode = art.get("mode") or "template"
    if mode == "raw" and (art.get("raw") or "").strip():
        return art["raw"].strip()
    shape = art.get("shape") or "sword"
    bg = art.get("bg") or "rgba(255,130,90,0.28)"
    c1 = art.get("c1") or "#fff1e8"
    c2 = art.get("c2") or "#e3a79a"
    rot = int(art.get("rot") or 42)
    if shape == "sword":
        inner = (f'<g transform="rotate({rot} 62 40)"><polygon points="62,4 69,16 68,54 56,54 55,16" fill="{c1}"/>'
                 f'<polygon points="62,4 69,16 68,54 62,54" fill="{c2}"/><rect x="48" y="54" width="28" height="5" rx="2.5" fill="#e5bf62"/>'
                 f'<rect x="59" y="59" width="6" height="12" rx="1" fill="#634522"/></g>')
    elif shape == "shield":
        inner = (f'<path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 C44,69 30,59 30,42 L30,19 Z" fill="{c1}" stroke="#eef3fc" stroke-width="2.8" stroke-linejoin="round"/>'
                 f'<path d="M60,8 L90,19 L90,42 C90,59 76,69 60,74 Z" fill="{c2}"/><path d="M60,26 L66,36 L60,50 L54,36 Z" fill="#ffe5a0"/>')
    elif shape == "flame":
        inner = (f'<path d="M60,6 C72,22 78,34 72,50 C68,62 52,64 46,52 C40,40 48,30 54,24 C53,32 56,36 58,38 C58,28 59,16 60,6 Z" fill="{c1}" stroke="{c2}" stroke-width="1.8" stroke-linejoin="round"/>'
                 f'<circle cx="60" cy="50" r="7" fill="{c2}"/>')
    elif shape == "star":
        pt = "M60,14 l7.3,18.8 19.7,0.72 -15.7,12 5.9,18.7 -17.2,-11 -17.2,11 5.9,-18.7 -15.7,-12 19.7,-0.72 Z"
        inner = f'<path d="{pt}" fill="{c1}" stroke="#fff3cf" stroke-width="1.8" stroke-linejoin="round"/><circle cx="60" cy="40" r="4" fill="#291b04"/>'
    elif shape == "heart":
        inner = f'<path d="M60,68 C34,48 26,34 34,22 C42,12 56,16 60,28 C64,16 78,12 86,22 C94,34 86,48 60,68 Z" fill="{c1}" stroke="#ffd9d2" stroke-width="2" stroke-linejoin="round"/>'
    elif shape == "drop":
        inner = f'<path d="M60,10 C72,28 78,38 78,50 a18,16 0 1 1 -36,0 C42,38 48,28 60,10 Z" fill="{c1}" stroke="#ffd9d2" stroke-width="2"/>'
    elif shape == "leaf":
        inner = (f'<path d="M60,70 C60,52 60,42 60,32" stroke="{c1}" stroke-width="3" fill="none" stroke-linecap="round"/>'
                 f'<path d="M60,44 C48,40 40,30 40,20 C52,22 60,32 60,44 Z" fill="{c2}" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>'
                 f'<path d="M60,38 C72,34 80,24 80,14 C68,16 60,26 60,38 Z" fill="{c1}" stroke="#d2ffd9" stroke-width="1.8" stroke-linejoin="round"/>')
    elif shape == "thorn":
        inner = ('<path d="M20,64 Q60,44 100,64" stroke="#7fe0a0" stroke-width="3" fill="none" stroke-linecap="round"/>'
                 f'<path d="M34,56 L28,34 L46,46 Z" fill="{c1}"/><path d="M60,50 L60,22 L76,38 Z" fill="{c2}"/><path d="M86,56 L92,34 L74,46 Z" fill="{c1}"/>')
    elif shape == "banner":
        inner = (f'<rect x="34" y="8" width="5" height="64" fill="#634522"/><polygon points="39,10 92,18 92,40 39,32" fill="{c1}" stroke="#ffd9d2" stroke-width="1.6"/>'
                 f'<path d="M66,20 l2,5 5,1 -4,3 1,5 -4,-3 -4,3 1,-5 -4,-3 5,-1 Z" fill="#ffe9a8"/>')
    elif shape == "echo":
        inner = (f'<path d="M92,20 a34,34 0 1 0 8,30" stroke="{c1}" stroke-width="4" fill="none" stroke-linecap="round"/>'
                 f'<polygon points="92,8 100,22 84,24" fill="{c2}"/><text x="60" y="50" text-anchor="middle" font-size="22" font-weight="bold" fill="#eafff0">x2</text>')
    elif shape == "crystal":
        inner = (f'<polygon points="60,6 84,26 76,58 60,74 44,58 36,26" fill="{c1}" stroke="#eef3fc" stroke-width="2.4" stroke-linejoin="round"/>'
                 f'<polygon points="60,6 84,26 60,40 36,26" fill="{c2}"/><polygon points="60,40 76,58 60,74 44,58" fill="{c2}" opacity="0.7"/>')
    elif shape == "bolt":
        inner = f'<polygon points="66,4 36,46 56,46 50,76 84,32 64,32" fill="{c1}" stroke="{c2}" stroke-width="2" stroke-linejoin="round"/>'
    elif shape == "skull":
        inner = (f'<path d="M60,10 C76,10 86,24 86,40 C86,52 80,58 74,62 L74,72 L46,72 L46,62 C40,58 34,52 34,40 C34,24 44,10 60,10 Z" fill="{c1}" stroke="#ffd9d2" stroke-width="2"/>'
                 f'<circle cx="49" cy="43" r="6" fill="#241a3d"/><circle cx="71" cy="43" r="6" fill="#241a3d"/><path d="M60,52 L56,62 L64,62 Z" fill="#241a3d"/>')
    else:
        inner = f'<circle cx="60" cy="40" r="18" fill="{c1}" stroke="{c2}" stroke-width="3"/>'
    return art_wrap(bg, inner)


def art_to_ts(art):
    """Emit the CARD_ART entry expression for this art config."""
    if (art.get("mode") or "template") == "raw" and (art.get("raw") or "").strip():
        return "`" + art["raw"].strip().replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${") + "`"
    shape = art.get("shape") or "sword"
    bg = art.get("bg") or "rgba(255,130,90,0.28)"
    c1 = art.get("c1") or "#fff1e8"
    c2 = art.get("c2") or "#e3a79a"
    rot = int(art.get("rot") or 42)
    q = ts_quote
    if shape == "sword":
        return f"swordArt({q(bg)}, {q(c1)}, {q(c2)}, {rot})"
    if shape == "shield":
        return f"shieldArt({q(bg)}, {q(c1)}, {q(c2)})"
    if shape == "flame":
        extra = art.get("gem") or ""
        if extra:
            return f"flameArt({q(bg)}, {q(c1)}, {q(c2)}, {q(extra)})"
        return f"flameArt({q(bg)}, {q(c1)}, {q(c2)})"
    if shape == "star":
        return f"starArt({q(bg)}, {q(c1)}, 4)"
    if shape == "heart":
        return f"heartArt({q(bg)}, {q(c1)})"
    if shape == "thorn":
        return f"thornArt({q(bg)})"
    if shape == "banner":
        return f"bannerArt({q(bg)})"
    if shape == "echo":
        return f"echoArt({q(bg)})"
    # shapes without a helper in cardArt.ts: emit the rendered inline SVG
    return "`" + render_art_preview(art).replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${") + "`"


def preview_svg(card):
    return render_art_preview(card.get("art") or {})


# --------------------------------------------------------------------------
# read the three source files into one model
# --------------------------------------------------------------------------

def parse_art_expr(expr):
    expr = expr.strip()
    art = {"mode": "template", "shape": "sword", "bg": "rgba(255,130,90,0.28)", "c1": "#fff1e8", "c2": "#e3a79a", "rot": 42, "gem": "", "raw": ""}
    m = re.fullmatch(r"(swordArt|shieldArt|flameArt|starArt|heartArt|thornArt|bannerArt|echoArt|artWrap)\((.*)\)", expr, re.S)
    if m:
        args = []
        for part in split_top(m.group(2)):
            part = part.strip()
            if part.startswith("'"):
                args.append(unquote_ts_string(part))
            elif re.fullmatch(r"\d+", part):
                args.append(int(part))
            else:
                args.append(part)
        shape_map = {"swordArt": "sword", "shieldArt": "shield", "flameArt": "flame", "starArt": "star",
                     "heartArt": "heart", "thornArt": "thorn", "bannerArt": "banner", "echoArt": "echo"}
        if m.group(1) in shape_map:
            art["shape"] = shape_map[m.group(1)]
            if len(args) > 0:
                art["bg"] = args[0]
            if len(args) > 1:
                art["c1"] = args[1]
            if len(args) > 2 and isinstance(args[2], str):
                art["c2"] = args[2]
            if m.group(1) == "swordArt" and len(args) > 3 and isinstance(args[3], int):
                art["rot"] = args[3]
            if m.group(1) == "flameArt" and len(args) > 3:
                art["gem"] = args[3]
            return art
        art["mode"] = "raw"
        art["raw"] = expr
        return art
    if expr.startswith("`"):
        art["mode"] = "raw"
        art["raw"] = expr.strip("`").replace("\\`", "`").replace("\\${", "${").replace("\\\\", "\\")
        return art
    art["mode"] = "raw"
    art["raw"] = expr
    return art


def parse_card_def(expr):
    s, e = find_block(expr, "play") if "play" in expr else (len(expr), len(expr))
    play_inner = expr[s:e]
    head = strip_comments(expr[:expr.index("play")]) if "play" in expr else strip_comments(expr)
    if head.strip().startswith("{") and head.strip().endswith(","):
        head = head.strip()[1:-1]
    fields = {}
    for part in split_top(head):
        m = re.match(r"\s*(\w+)\s*:\s*(.*)$", part.strip(), re.S)
        if m:
            fields[m.group(1)] = m.group(2).strip()
    steps = parse_play_body(play_inner)
    return {
        "name": unquote_ts_string(fields.get("name", "''")),
        "cost": int(fields.get("cost", "0")),
        "type": unquote_ts_string(fields.get("type", "'attack'")),
        "text": unquote_ts_string(fields.get("text", "''")),
        "steps": steps,
        "raw": "" if steps is not None else play_inner.strip(),
        "raw_mode": steps is None,
    }


def extract_record(text, marker):
    s, e = find_block(text, marker)
    return text[s:e]


def extract_pill_icons(text):
    m = re.search(r"export type PillIcon\s*=([^;]+);", text)
    if not m:
        return [], {}
    icons = re.findall(r"'([\w-]+)'", m.group(1))
    svgs = {}
    try:
        inner = extract_record(text, "export const PILL_ICON_SVG")
        for key, expr in parse_record_entries(inner):
            svgs[key] = unquote_ts_string(expr)
    except ValueError:
        pass
    return icons, svgs


def load_model(root):
    texts = {k: (root / v).read_text(encoding="utf-8") for k, v in FILES.items()}
    cards_text, types_text, art_text = texts["cards"], texts["types"], texts["art"]
    m = re.search(r"export const DECK_SIZE\s*=\s*(\d+)", cards_text)
    deck_size = int(m.group(1)) if m else 30
    cards_inner = extract_record(cards_text, "export const CARDS")
    cards = {}
    order = []
    for cid, expr in parse_record_entries(cards_inner):
        d = parse_card_def(expr)
        d["id"] = cid
        cards[cid] = d
        order.append(cid)
    m = re.search(r"export const STARTER_DECK[^\n]*\n", cards_text)
    starter_line = m.group(0) if m else ""
    m2 = re.search(r"=\s*\[([^\]]*)\]", starter_line)
    in_deck = None
    if m2:
        listed = re.findall(r"'([\w-]+)'", m2.group(1))
        if listed and "CARD_IDS" not in starter_line:
            in_deck = set(listed)
    if in_deck is None:
        in_deck = set(order)
    for cid in order:
        cards[cid]["in_deck"] = cid in in_deck

    art_map, desc_map, pill_map = {}, {}, {}
    try:
        for cid, expr in parse_record_entries(extract_record(art_text, "export const CARD_ART")):
            art_map[cid] = parse_art_expr(expr)
    except ValueError:
        pass
    try:
        for cid, expr in parse_record_entries(extract_record(art_text, "export const CARD_DESC_HTML")):
            desc_map[cid] = unquote_ts_string(expr)
    except ValueError:
        pass
    try:
        for cid, expr in parse_record_entries(extract_record(art_text, "export const PILL_INFO")):
            mm = re.search(r"icon:\s*'([\w-]+)'\s*,\s*value:\s*(-?\d+)", expr)
            if mm:
                pill_map[cid] = {"icon": mm.group(1), "value": int(mm.group(2))}
    except ValueError:
        pass
    icons, icon_svgs = extract_pill_icons(art_text)
    for cid in order:
        art = art_map.get(cid) or {"mode": "template", "shape": "sword", "bg": "rgba(255,130,90,0.28)", "c1": "#fff1e8", "c2": "#e3a79a", "rot": 42, "gem": "", "raw": ""}
        cards[cid]["art"] = art
        cards[cid]["desc_html"] = desc_map.get(cid, "")
        cards[cid]["desc_manual"] = bool(desc_map.get(cid))
        pill = pill_map.get(cid) or suggest_pill(cards[cid])
        cards[cid]["pill_icon"] = pill["icon"]
        cards[cid]["pill_value"] = pill["value"]
        if cards[cid]["steps"] is not None:
            gen = steps_to_html(cards[cid]["steps"])
            cards[cid]["desc_manual"] = bool(desc_map.get(cid)) and desc_map.get(cid) != gen
    return {
        "texts": texts,
        "cards": cards,
        "order": order,
        "deck_size": deck_size,
        "pill_icons": icons or ["sword", "shield", "flame", "drop", "leaf", "heart", "star", "bolt", "cards", "thorn"],
        "pill_icon_svgs": icon_svgs,
    }


# --------------------------------------------------------------------------
# validation + surgical file rewrites
# --------------------------------------------------------------------------

ID_RE = re.compile(r"^[a-z][a-z0-9_]*$")
COLOR_RE = re.compile(r"^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$")
SVG_OK_RE = re.compile(r"^[\w\s:./#(),;=%\"'\[\]-]+$")


def deck_cards_of(payload):
    return [c for c in payload.get("cards") or [] if c.get("in_deck")]


def validate_payload(payload):
    errs, warns = [], []
    cards = payload.get("cards") or []
    ids = [c.get("id") for c in cards]
    if len(set(ids)) != len(ids):
        errs.append("Duplicate card ids.")
    for c in cards:
        cid = c.get("id") or ""
        if not ID_RE.match(cid):
            errs.append(f"Bad card id '{cid}' (lowercase letters, digits, _).")
        if not (c.get("name") or "").strip():
            errs.append(f"{cid}: name is empty.")
        if len(c.get("name") or "") > 40:
            errs.append(f"{cid}: name over 40 chars.")
        if c.get("type") not in CARD_TYPES:
            errs.append(f"{cid}: bad type '{c.get('type')}'.")
        if not isinstance(c.get("cost"), int) or not (0 <= c["cost"] <= 10):
            errs.append(f"{cid}: cost must be 0-10.")
        if c.get("raw_mode"):
            if not (c.get("raw") or "").strip():
                errs.append(f"{cid}: raw effect body is empty.")
        else:
            if not c.get("steps"):
                errs.append(f"{cid}: needs at least one effect step (or Raw mode).")
            for st in c.get("steps") or []:
                a = st.get("action")
                if a not in ACTIONS:
                    errs.append(f"{cid}: unknown action '{a}'.")
                    continue
                for f in ACTIONS[a]:
                    if f == "kind":
                        if st.get("kind") and st["kind"] not in DEFAULT_ASIDE_KINDS:
                            errs.append(f"{cid}: bad aside kind '{st['kind']}'.")
                    elif not isinstance(st.get(f), int) or not (0 <= st[f] <= 999):
                        errs.append(f"{cid}: step {a} field {f} must be 0-999.")
                if not (1 <= int(st.get("repeat") or 1) <= 20):
                    errs.append(f"{cid}: repeat must be 1-20.")
                if not (0 <= int(st.get("cond_bonus") or 0) <= 999):
                    errs.append(f"{cid}: bonus must be 0-999.")
        art = c.get("art") or {}
        if (art.get("mode") or "template") == "raw" and (art.get("raw") or "").strip():
            if "<script" in art["raw"] or "javascript:" in art["raw"] or len(art["raw"]) > 20000:
                errs.append(f"{cid}: raw SVG rejected (script/size).")
        else:
            for f in ("c1", "c2", "gem"):
                v = art.get(f) or ""
                if v and not isinstance(v, str):
                    errs.append(f"{cid}: {f} must be a color string.")
                    continue
                if v and not COLOR_RE.match(v):
                    errs.append(f"{cid}: bad color '{v}' in {f}.")
                if v and not SVG_OK_RE.match(v):
                    errs.append(f"{cid}: bad characters in {f}.")
            bg = art.get("bg") or ""
            if bg and (not isinstance(bg, str) or not SVG_OK_RE.match(bg)):
                errs.append(f"{cid}: bad characters in bg.")
        if c.get("pill_new_icon") and c.get("pill_new_svg"):
            if not ID_RE.match(c["pill_new_icon"]):
                errs.append(f"{cid}: bad new pill icon id.")
            if "<script" in c["pill_new_svg"] or len(c["pill_new_svg"]) > 20000:
                errs.append(f"{cid}: new pill icon SVG rejected.")
    deck_size = payload.get("deck_size")
    in_count = len(deck_cards_of(payload))
    if not isinstance(deck_size, int) or not (1 <= deck_size <= 200):
        errs.append("Deck size must be 1-200.")
    elif deck_size != in_count:
        warns.append(f"DECK_SIZE is {deck_size} but {in_count} card(s) are toggled in-deck. "
                     "Save will set DECK_SIZE to the in-deck count so tests stay consistent.")
    return errs, warns


def card_entry_ts(c):
    steps = c.get("steps") or []
    play_body = (c.get("raw") or "").strip() if c.get("raw_mode") else steps_to_play(steps)
    text = (c.get("text") or "").strip() or ("" if c.get("raw_mode") else steps_to_text(steps))
    return (f"{c['id']}: {{ id: {ts_quote(c['id'])}, name: {ts_quote(c['name'])}, "
            f"cost: {int(c['cost'])}, type: {ts_quote(c['type'])}, text: {ts_quote(text)}, "
            f"play: ctx => {{ {play_body} }} }},")


def rewrite_cards_ts(text, payload, model):
    orig_ids = set(model["order"])
    new_cards = {c["id"]: c for c in payload.get("cards") or []}
    deck_ids = [c["id"] for c in payload.get("cards") or [] if c.get("in_deck")]
    out = re.sub(r"export const DECK_SIZE\s*=\s*\d+;", f"export const DECK_SIZE = {len(deck_ids)};", text, count=1)
    s, e = find_block(out, "export const CARDS")
    inner = out[s:e]
    entries = parse_record_entries(inner)
    lines = inner.split("\n")
    keep = {}
    for cid, expr in entries:
        if cid in new_cards and cid in orig_ids:
            orig = model["cards"][cid]
            same = (orig["name"] == new_cards[cid]["name"] and orig["cost"] == new_cards[cid]["cost"]
                    and orig["type"] == new_cards[cid]["type"] and orig["text"] == (new_cards[cid].get("text") or "")
                    and orig["steps"] == new_cards[cid].get("steps")
                    and bool(orig["raw_mode"]) == bool(new_cards[cid].get("raw_mode"))
                    and (orig.get("raw") or "") == (new_cards[cid].get("raw") or ""))
            if same:
                keep[cid] = expr
    new_inner_lines = []
    seen = set()
    for line in lines:
        stripped = line.strip()
        m = re.match(r"^\s*([A-Za-z_$][\w$]*)\s*:", line)
        if m and m.group(1) in orig_ids:
            cid = m.group(1)
            seen.add(cid)
            if cid not in new_cards:
                continue
            if cid in keep:
                new_inner_lines.append(line)
            else:
                new_inner_lines.append("  " + card_entry_ts(new_cards[cid]))
            continue
        new_inner_lines.append(line)
    # append new cards before the closing brace line
    addition = []
    for c in payload.get("cards") or []:
        if c["id"] not in orig_ids:
            addition.append("  " + card_entry_ts(c))
    body = "\n".join(new_inner_lines)
    if addition:
        if body.rstrip().endswith("}"):
            pos = body.rfind("\n}")
            if pos >= 0:
                body = body[:pos] + "\n" + "\n".join(addition) + body[pos:]
            else:
                body = body.rstrip() + "\n" + "\n".join(addition) + "\n"
        else:
            body = body.rstrip("\n") + "\n" + "\n".join(addition) + "\n"
    out = out[:s] + body + out[e:]
    comment = "Editor-managed deck: one copy of each in-deck card (see tools/card_editor.py)."
    deck_list = ", ".join(ts_quote(i) for i in deck_ids)
    new_deck = f"/** {comment} */\nexport const STARTER_DECK: readonly CardId[] = [{deck_list}];\n"
    out = re.sub(r"/\*\*[^*]*\*/\s*export const STARTER_DECK[^\n]*\n", lambda m: new_deck, out, count=1)
    if "export const STARTER_DECK" not in out:
        out = out.replace("export function wardTotal", new_deck.strip() + "\n\nexport function wardTotal", 1)
    return out


def rewrite_types_ts(text, payload):
    ids = [c["id"] for c in payload.get("cards") or []]
    lines = text.split("\n")
    out_lines = []
    in_union = False
    for line in lines:
        if line.startswith("export type CardId"):
            in_union = True
            out_lines.append("export type CardId =")
            grouped = [ids[i:i + 6] for i in range(0, len(ids), 6)]
            for gi, group in enumerate(grouped):
                suffix = ";" if gi == len(grouped) - 1 else ""
                out_lines.append("  | " + " | ".join(ts_quote(i) for i in group) + suffix)
            continue
        if in_union:
            if line.strip().endswith(";"):
                in_union = False
            continue
        out_lines.append(line)
    return "\n".join(out_lines)


def record_body_lines(text, marker):
    s, e = find_block(text, marker)
    return s, e, text[s:e].split("\n")


def rewrite_art_ts(text, payload, model):
    orig_ids = set(model["order"])
    new_cards = {c["id"]: c for c in payload.get("cards") or []}
    out = text
    # CARD_ART
    s, e, lines = record_body_lines(out, "export const CARD_ART")
    nl = []
    for line in lines:
        m = re.match(r"^\s*([A-Za-z_$][\w$]*)\s*:", line)
        if m and m.group(1) in orig_ids:
            cid = m.group(1)
            if cid not in new_cards:
                continue
            if new_cards[cid].get("art") == model["cards"][cid].get("art"):
                nl.append(line)
            else:
                nl.append(f"  {cid}: {art_to_ts(new_cards[cid].get('art') or {})},")
            continue
        nl.append(line)
    body = "\n".join(nl)
    for c in payload.get("cards") or []:
        if c["id"] not in orig_ids:
            entry = f"  {c['id']}: {art_to_ts(c.get('art') or {})},"
            pos = body.rfind("\n};")
            if pos >= 0:
                body = body[:pos] + "\n" + entry + body[pos:]
            else:
                body = body.rstrip() + "\n" + entry + "\n"
    out = out[:s] + body + out[e:]
    # CARD_DESC_HTML
    s, e, lines = record_body_lines(out, "export const CARD_DESC_HTML")
    nl = []
    for line in lines:
        m = re.match(r"^\s*([A-Za-z_$][\w$]*)\s*:", line)
        if m and m.group(1) in orig_ids:
            cid = m.group(1)
            if cid not in new_cards:
                continue
            c = new_cards[cid]
            if c.get("desc_manual") and (c.get("desc_html") or "").strip():
                desc = c["desc_html"]
            elif c.get("raw_mode"):
                desc = model["cards"][cid]["desc_html"] if cid in model["cards"] else steps_to_html(c.get("steps") or [], c.get("raw") or "")
            else:
                desc = steps_to_html(c.get("steps") or [])
            sig_orig = (model["cards"][cid]["desc_html"], model["cards"][cid].get("desc_manual"))
            sig_new = (desc, bool(c.get("desc_manual")))
            if cid in model["cards"] and sig_orig == sig_new:
                nl.append(line)
            else:
                nl.append(f"  {cid}: {ts_quote(desc)},")
            continue
        nl.append(line)
    body = "\n".join(nl)
    for c in payload.get("cards") or []:
        if c["id"] not in orig_ids:
            desc = (c.get("desc_html") or "").strip() if c.get("desc_manual") else steps_to_html(c.get("steps") or [], c.get("raw") or "")
            entry = f"  {c['id']}: {ts_quote(desc)},"
            pos = body.rfind("\n};")
            if pos >= 0:
                body = body[:pos] + "\n" + entry + body[pos:]
    out = out[:s] + body + out[e:]
    # PILL_INFO
    s, e, lines = record_body_lines(out, "export const PILL_INFO")
    nl = []
    for line in lines:
        m = re.match(r"^\s*([A-Za-z_$][\w$]*)\s*:", line)
        if m and m.group(1) in orig_ids:
            cid = m.group(1)
            if cid not in new_cards:
                continue
            c = new_cards[cid]
            icon = c.get("pill_icon") or "star"
            val = int(c.get("pill_value") or 0)
            o = model["cards"][cid]
            if icon == o.get("pill_icon") and val == o.get("pill_value"):
                nl.append(line)
            else:
                nl.append(f"  {cid}: {{ icon: {ts_quote(icon)}, value: {val} }},")
            continue
        nl.append(line)
    body = "\n".join(nl)
    for c in payload.get("cards") or []:
        if c["id"] not in orig_ids:
            entry = f"  {c['id']}: {{ icon: {ts_quote(c.get('pill_icon') or 'star')}, value: {int(c.get('pill_value') or 0)} }},"
            pos = body.rfind("\n};")
            if pos >= 0:
                body = body[:pos] + "\n" + entry + body[pos:]
    out = out[:s] + body + out[e:]
    # new pill icons (optional custom icon svg per card)
    for c in payload.get("cards") or []:
        ni, ns = c.get("pill_new_icon") or "", c.get("pill_new_svg") or ""
        if ni and ns and ni not in model.get("pill_icons", []):
            out = add_pill_icon(out, ni, ns)
    return out


def add_pill_icon(text, icon_id, svg):
    m = re.search(r"export type PillIcon\s*=([^;]+);", text)
    if not m:
        return text
    new_union = re.sub(r"\s*;\s*$", "", m.group(0))
    new_union = new_union.rstrip() + f" | {ts_quote(icon_id)};"
    out = text[:m.start()] + new_union + text[m.end():]
    s, e = find_block(out, "export const PILL_ICON_SVG")
    inner = out[s:e]
    entry = f"  {icon_id}: {ts_quote(svg)},"
    pos = inner.rfind("\n}")
    if pos >= 0:
        inner = inner[:pos] + "\n" + entry + inner[pos:]
    else:
        inner = inner.rstrip() + "\n" + entry + "\n"
    return out[:s] + inner + out[e:]


def build_outputs(root, payload):
    model = load_model(root)
    cards_out = rewrite_cards_ts(model["texts"]["cards"], payload, model)
    types_out = rewrite_types_ts(model["texts"]["types"], payload)
    art_out = rewrite_art_ts(model["texts"]["art"], payload, model)
    return {"cards": cards_out, "types": types_out, "art": art_out}, model


def make_diff(old, new, path):
    return "".join(difflib.unified_diff(
        old.splitlines(True), new.splitlines(True),
        fromfile=f"a/{path}", tofile=f"b/{path}"))


def backup_files(root):
    BACKUP_DIR.mkdir(parents=True, exist_ok=True)
    stamp = time.strftime("%Y%m%d-%H%M%S")
    dest = BACKUP_DIR / stamp
    dest.mkdir(parents=True, exist_ok=True)
    for key, rel in FILES.items():
        (dest / rel.name).write_text((root / rel).read_text(encoding="utf-8"), encoding="utf-8")
    return dest


def latest_backup(root):
    if not BACKUP_DIR.exists():
        return None
    dirs = sorted([d for d in BACKUP_DIR.iterdir() if d.is_dir()])
    return dirs[-1] if dirs else None


# --------------------------------------------------------------------------
# HTTP server + single-page UI (stdlib only, binds 127.0.0.1)
# --------------------------------------------------------------------------

ROOT = Path(__file__).resolve().parent.parent
if not (ROOT / "shared" / "cards.ts").exists():
    ROOT = Path.cwd()
BACKUP_DIR = ROOT / "tools" / ".editor-backups"
TOKEN = secrets.token_hex(16)

HTML = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Cardlash Card Editor</title>
<style>
  :root { color-scheme: dark; --bg:#14162b; --panel:#1b1e38; --line:#333a63; --txt:#eef1ff; --mut:#9aa3c7; --acc:#f0cd78; }
  * { box-sizing: border-box; }
  body { margin:0; font:14px/1.45 system-ui, sans-serif; background:var(--bg); color:var(--txt); }
  header { display:flex; gap:12px; align-items:center; flex-wrap:wrap; padding:10px 14px; background:var(--panel); border-bottom:1px solid var(--line); position:sticky; top:0; z-index:5; }
  header h1 { font-size:17px; margin:0 12px 0 0; }
  .wrap { display:grid; grid-template-columns: 300px 1fr 330px; gap:0; min-height:calc(100vh - 52px); }
  .col { padding:12px; overflow-y:auto; max-height:calc(100vh - 52px); }
  .col.left { border-right:1px solid var(--line); }
  .col.right { border-left:1px solid var(--line); }
  input, select, textarea { background:#0e1024; color:var(--txt); border:1px solid var(--line); border-radius:6px; padding:5px 7px; font:inherit; }
  textarea { width:100%; min-height:56px; font-family:ui-monospace, monospace; font-size:12px; }
  button { background:#2a3060; color:var(--txt); border:1px solid var(--line); border-radius:6px; padding:6px 10px; cursor:pointer; font:inherit; }
  button:hover { background:#39417c; }
  button.primary { background:#7d5a1d; border-color:#c99a3a; }
  button.danger { background:#6e2430; }
  button:disabled { opacity:.45; cursor:not-allowed; }
  label { display:block; font-size:12px; color:var(--mut); margin:10px 0 3px; }
  .row { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .cardrow { display:flex; gap:6px; align-items:center; padding:5px 7px; border:1px solid transparent; border-radius:8px; cursor:pointer; }
  .cardrow:hover { background:#20244a; }
  .cardrow.sel { background:#2a3060; border-color:var(--line); }
  .cardrow .nm { flex:1; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .tag { font-size:10px; padding:1px 5px; border-radius:8px; background:#39417c; color:#cfe0ff; }
  .tag.raw { background:#6e2430; color:#ffd9d2; }
  .tag.off { background:#3a3f5e; color:#9aa3c7; }
  .step { border:1px solid var(--line); border-radius:10px; padding:8px; margin:8px 0; background:#181b36; }
  .step .hd { display:flex; gap:6px; align-items:center; }
  .step .hd select { flex:1; }
  .step .fields { display:flex; gap:10px; flex-wrap:wrap; margin-top:6px; align-items:end; }
  .num { width:74px; }
  .hint { font-size:12px; color:var(--mut); }
  .err { color:#ff9d9d; white-space:pre-wrap; }
  .ok { color:#9fe8b1; white-space:pre-wrap; }
  pre.code { background:#0b0d20; border:1px solid var(--line); border-radius:8px; padding:10px; overflow:auto; font-size:12px; white-space:pre-wrap; }
  .mockcard { width:230px; margin:0 auto; border-radius:14px; border:3px solid #c99a3a; background:linear-gradient(180deg,#3a2c14,#191b33); padding:8px; }
  .mockcard.attack { border-color:#c94044; } .mockcard.skill { border-color:#2f78c9; }
  .mockcard.power { border-color:#c99a3a; } .mockcard.aside { border-color:#3f9e63; }
  .mockcard .cost { display:inline-block; background:#f0cd78; color:#291b04; font-weight:700; border-radius:50%; width:26px; height:26px; text-align:center; line-height:26px; }
  .mockcard .ttl { font-weight:700; text-align:center; }
  .mockcard .art { height:110px; } .mockcard .art svg { width:100%; height:100%; }
  .mockcard .dsc { min-height:64px; font-size:13px; text-align:center; padding:4px 8px; }
  .mockcard .pill { text-align:right; font-weight:700; }
  #diffbox { display:none; margin:12px; border:1px solid var(--line); border-radius:10px; background:var(--panel); padding:12px; }
  #diffbox pre { max-height:55vh; overflow:auto; background:#0b0d20; padding:10px; border-radius:8px; font-size:12px; }
  .hidden { display:none !important; }
</style>
</head>
<body>
<header>
  <h1>Cardlash Card Editor</h1>
  <span class="hint" id="rootline"></span>
  <label style="margin:0">Deck size <input id="deck_size" type="number" min="1" max="200" style="width:74px"></label>
  <span class="hint" id="deckcount"></span>
  <span style="flex:1"></span>
  <button id="btn_preview">Preview diff</button>
  <button id="btn_save" class="primary" disabled>Save</button>
  <button id="btn_undo">Undo last save</button>
  <button id="btn_checks">Run typecheck + tests</button>
</header>
<div class="wrap">
  <aside class="col left">
    <div class="row">
      <input id="search" type="search" placeholder="Search cards…" style="flex:1">
      <button id="btn_new">+ New</button>
    </div>
    <div class="row" style="margin-top:8px">
      <button id="btn_dup">Duplicate selected</button>
      <button id="btn_del" class="danger">Delete selected</button>
    </div>
    <p class="hint">Tick = card is in the starter deck (one copy each). DECK_SIZE on save = number of ticked cards.</p>
    <div id="cardlist"></div>
  </aside>
  <main class="col" id="editor"></main>
  <aside class="col right">
    <h3 style="margin-top:0">Live preview</h3>
    <div id="preview"></div>
    <label>Generated play()</label>
    <pre class="code" id="gen_play"></pre>
    <label>Generated rules text (auto)</label>
    <pre class="code" id="gen_text"></pre>
    <label>Generated description HTML (auto)</label>
    <pre class="code" id="gen_html"></pre>
    <div id="status"></div>
  </aside>
</div>
<section id="diffbox">
  <h3 style="margin-top:0">Diff — confirm to write to the working tree</h3>
  <div class="row">
    <button id="btn_confirm" class="primary">Confirm save</button>
    <button id="btn_cancel">Cancel</button>
    <span class="hint" id="diffwarn"></span>
  </div>
  <pre id="difftext"></pre>
</section>
<script>
const TOKEN = "__TOKEN__";
let S = null;          // {cards:[...], deck_size, pill_icons, pill_icon_svgs, actions, aside_kinds}
let sel = null;        // selected card id
let lastPreview = null;

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function api(path, body) {
  const r = await fetch(path, {method: body ? "POST" : "GET",
    headers: {"Content-Type":"application/json", "X-Editor-Token": TOKEN},
    body: body ? JSON.stringify(body) : undefined});
  return r.json();
}
function card() { return S.cards.find(c => c.id === sel); }
function inDeckCount() { return S.cards.filter(c => c.in_deck).length; }

function renderList() {
  const q = ($("search").value || "").toLowerCase();
  const el = $("cardlist"); el.innerHTML = "";
  for (const c of S.cards) {
    if (q && !(c.id + " " + c.name).toLowerCase().includes(q)) continue;
    const row = document.createElement("div");
    row.className = "cardrow" + (c.id === sel ? " sel" : "");
    const cb = document.createElement("input"); cb.type = "checkbox"; cb.checked = !!c.in_deck;
    cb.title = "In starter deck";
    cb.onchange = e => { e.stopPropagation(); c.in_deck = cb.checked; syncDeckLabel(); renderList(); renderPreview(); };
    const nm = document.createElement("span"); nm.className = "nm"; nm.textContent = c.name || c.id;
    const tags = document.createElement("span");
    tags.innerHTML = `<span class="tag">${esc(c.type)}</span> ` +
      (c.raw_mode ? `<span class="tag raw">RAW</span> ` : "") +
      (!c.in_deck ? `<span class="tag off">not in deck</span>` : "");
    row.append(cb, nm, tags);
    row.onclick = () => selectCard(c.id);
    el.append(row);
  }
  syncDeckLabel();
}
function syncDeckLabel() {
  $("deckcount").textContent = `in deck: ${inDeckCount()} / pool: ${S.cards.length}`;
  $("deck_size").value = S.deck_size;
}

function stepFieldsHTML(st) {
  const meta = S.actions[st.action] || [];
  let h = "";
  for (const f of meta) {
    if (f === "kind") {
      h += `<label style="margin:0">kind <select data-f="kind">` +
        `<option value="">(default)</option>` +
        S.aside_kinds.map(k => `<option value="${esc(k)}" ${st.kind === k ? "selected" : ""}>${esc(k)}</option>`).join("") +
        `</select></label>`;
    } else {
      h += `<label style="margin:0">${esc(f)} <input class="num" type="number" min="0" max="999" data-f="${esc(f)}" value="${st[f] ?? 0}"></label>`;
    }
  }
  return h;
}
function renderSteps(c) {
  const wrap = $("steps"); wrap.innerHTML = "";
  (c.steps || []).forEach((st, i) => {
    const div = document.createElement("div"); div.className = "step";
    div.innerHTML = `
      <div class="hd">
        <b>#${i + 1}</b>
        <select data-act>${Object.keys(S.actions).map(a => `<option value="${esc(a)}" ${a === st.action ? "selected" : ""}>${esc(S.action_labels[a] || a)}</option>`).join("")}</select>
        <button data-b="up" title="Move up">↑</button><button data-b="down" title="Move down">↓</button>
        <button data-b="del" class="danger">✕</button>
      </div>
      <div class="fields">${stepFieldsHTML(st)}
        <label style="margin:0">repeat <input class="num" type="number" min="1" max="20" data-f="repeat" value="${st.repeat ?? 1}"></label>
        <label style="margin:0"><input type="checkbox" data-f="guard" ${st.guard ? "checked" : ""}> only if not lethal</label>
        <label style="margin:0"><input type="checkbox" data-f="stop_lethal" ${st.stop_lethal ? "checked" : ""}> stop if lethal</label>
        <label style="margin:0">bonus if enemy Vulnerable <input class="num" type="number" min="0" max="999" data-f="cond_bonus" value="${st.cond_bonus ?? 0}"></label>
      </div>`;
    div.querySelector("[data-act]").onchange = e => {
      const na = e.target.value;
      const nst = {action: na, repeat: st.repeat ?? 1, guard: !!st.guard, cond: (st.cond_bonus > 0 ? "targetVuln" : ""), cond_bonus: st.cond_bonus ?? 0, stop_lethal: !!st.stop_lethal};
      for (const f of S.actions[na] || []) nst[f] = f === "kind" ? (st.kind || "") : (st[f] ?? 0);
      c.steps[i] = nst; collect(); renderEditor(); renderPreview();
    };
    div.querySelectorAll("[data-f]").forEach(inp => {
      inp.oninput = () => {
        const f = inp.dataset.f;
        if (inp.type === "checkbox") st[f] = inp.checked;
        else if (inp.type === "number") st[f] = parseInt(inp.value || "0", 10);
        else st[f] = inp.value;
        if (f === "cond_bonus") st.cond = (st[f] > 0 ? "targetVuln" : "");
        collect(false); renderPreview();
      };
    });
    div.querySelectorAll("[data-b]").forEach(b => b.onclick = () => {
      const k = b.dataset.b;
      if (k === "del") c.steps.splice(i, 1);
      else if (k === "up" && i > 0) [c.steps[i-1], c.steps[i]] = [c.steps[i], c.steps[i-1]];
      else if (k === "down" && i < c.steps.length - 1) [c.steps[i+1], c.steps[i]] = [c.steps[i], c.steps[i+1]];
      collect(); renderEditor(); renderPreview();
    });
    wrap.append(div);
  });
}

function renderEditor() {
  const c = card(); const ed = $("editor");
  if (!c) { ed.innerHTML = "<p class='hint'>Select or create a card.</p>"; return; }
  const isNew = !S.saved_ids.includes(c.id);
  ed.innerHTML = `
    <div class="row">
      <label style="margin:0">id <input id="f_id" value="${esc(c.id)}" ${isNew ? "" : "disabled"} style="width:170px"></label>
      <label style="margin:0">name <input id="f_name" value="${esc(c.name)}" style="width:170px"></label>
      <label style="margin:0">cost <input id="f_cost" type="number" min="0" max="10" value="${c.cost}" style="width:64px"></label>
      <label style="margin:0">type <select id="f_type">${["attack","skill","power","aside"].map(t => `<option ${c.type === t ? "selected" : ""}>${t}</option>`).join("")}</select></label>
      <label style="margin:0"><input id="f_indeck" type="checkbox" ${c.in_deck ? "checked" : ""}> in deck</label>
    </div>
    <p class="hint">${isNew ? "New card: id is editable until first save." : "id is fixed after save (renaming would break references)."}</p>
    <h3>Effects</h3>
    <label><input id="f_rawmode" type="checkbox" ${c.raw_mode ? "checked" : ""}> Raw TypeScript mode (escape hatch)</label>
    <div id="stepsbox" class="${c.raw_mode ? "hidden" : ""}">
      <div id="steps"></div>
      <div class="row">
        <select id="newstep_act">${Object.keys(S.actions).map(a => `<option value="${esc(a)}">${esc(S.action_labels[a] || a)}</option>`).join("")}</select>
        <button id="btn_addstep">+ Add step</button>
      </div>
      <p class="hint">Steps run in order. “only if not lethal” wraps following steps in <code>if (!r.lethal)</code> after a damage step. Bonus-if-Vulnerable only applies to Deal damage.</p>
    </div>
    <div id="rawbox" class="${c.raw_mode ? "" : "hidden"}">
      <label>play(ctx) body (verbatim)</label>
      <textarea id="f_raw" rows="6">${esc(c.raw || "")}</textarea>
    </div>
    <h3>Text</h3>
    <label>Rules text override (blank = auto from steps)</label>
    <textarea id="f_text" rows="2">${esc(c.text || "")}</textarea>
    <div class="row"><button id="btn_autotext">Clear → auto text</button></div>
    <label>Card description HTML override</label>
    <textarea id="f_desc" rows="3">${esc(c.desc_html || "")}</textarea>
    <label><input id="f_descmanual" type="checkbox" ${c.desc_manual ? "checked" : ""}> keep this description as manual (do not regenerate)</label>
    <div class="row"><button id="btn_autodesc">Clear → auto description</button></div>
    <h3>Pill badge</h3>
    <div class="row">
      <label style="margin:0">icon <select id="f_pillicon">${S.pill_icons.map(i => `<option value="${esc(i)}" ${c.pill_icon === i ? "selected" : ""}>${esc(i)}</option>`).join("")}</select></label>
      <label style="margin:0">value <input id="f_pillval" type="number" value="${c.pill_value ?? 0}" style="width:70px"></label>
      <button id="btn_autopill">Auto from main effect</button>
    </div>
    <label>New custom pill icon (id + inline SVG; applied on save)</label>
    <div class="row">
      <input id="f_newicon" placeholder="icon id e.g. skull" style="width:170px">
      <input id="f_newiconsvg" placeholder="<svg viewBox=&quot;0 0 24 24&quot;>…" style="flex:1">
    </div>
    <h3>Card art / icon</h3>
    <div class="row">
      <label style="margin:0">mode <select id="a_mode">
        <option value="template" ${c.art.mode !== "raw" ? "selected" : ""}>shape template</option>
        <option value="raw" ${c.art.mode === "raw" ? "selected" : ""}>raw SVG</option></select></label>
      <label style="margin:0">shape <select id="a_shape">${["sword","shield","flame","star","heart","drop","leaf","thorn","banner","echo","crystal","bolt","skull"].map(s => `<option ${c.art.shape === s ? "selected" : ""}>${s}</option>`).join("")}</select></label>
      <label style="margin:0">rotation <input id="a_rot" type="number" min="-180" max="180" value="${c.art.rot ?? 42}" style="width:70px"></label>
    </div>
    <div class="row" style="margin-top:6px">
      <label style="margin:0">bg glow <input id="a_bg" value="${esc(c.art.bg || "")}" style="width:210px"></label>
      <label style="margin:0">color1 <input id="a_c1" value="${esc(c.art.c1 || "")}" style="width:120px"></label>
      <label style="margin:0">color2 <input id="a_c2" value="${esc(c.art.c2 || "")}" style="width:120px"></label>
      <label style="margin:0">gem <input id="a_gem" value="${esc(c.art.gem || "")}" style="width:120px"></label>
    </div>
    <p class="hint">Template shapes map to swordArt/shieldArt/flameArt/starArt/heartArt/thornArt/bannerArt/echoArt helpers; other shapes are emitted as inline SVG.</p>
    <label>Raw SVG (used when mode = raw)</label>
    <textarea id="a_raw" rows="6">${esc(c.art.raw || "")}</textarea>`;
  const bind = (id, fn) => { const el = $(id); if (el) el.oninput = el.onchange = () => { fn(el); collect(false); renderPreview(); }; };
  bind("f_name", el => c.name = el.value);
  bind("f_cost", el => c.cost = parseInt(el.value || "0", 10));
  bind("f_type", el => { c.type = el.value; renderList(); });
  bind("f_indeck", el => { c.in_deck = el.checked; renderList(); });
  bind("f_raw", el => c.raw = el.value);
  bind("f_text", el => c.text = el.value);
  bind("f_desc", el => c.desc_html = el.value);
  bind("f_descmanual", el => c.desc_manual = el.checked);
  bind("f_pillicon", el => c.pill_icon = el.value);
  bind("f_pillval", el => c.pill_value = parseInt(el.value || "0", 10));
  bind("f_newicon", el => c.pill_new_icon = el.value.trim());
  bind("f_newiconsvg", el => c.pill_new_svg = el.value);
  bind("a_mode", el => { c.art.mode = el.value; renderEditor(); });
  bind("a_shape", el => { c.art.shape = el.value; renderPreview(); });
  bind("a_rot", el => c.art.rot = parseInt(el.value || "0", 10));
  bind("a_bg", el => c.art.bg = el.value);
  bind("a_c1", el => c.art.c1 = el.value);
  bind("a_c2", el => c.art.c2 = el.value);
  bind("a_gem", el => c.art.gem = el.value);
  bind("a_raw", el => c.art.raw = el.value);
  const idEl = $("f_id");
  if (idEl && isNew) idEl.oninput = () => { const old = c.id; c.id = idEl.value.trim(); if (S.cards.some(x => x !== c && x.id === c.id)) { c.id = old; return; } sel = c.id; renderList(); collect(false); };
  const rawCb = $("f_rawmode");
  rawCb.onchange = () => {
    c.raw_mode = rawCb.checked;
    if (c.raw_mode && !c.raw) c.raw = "ctx.dealDamage(6);";
    if (!c.raw_mode && (!c.steps || !c.steps.length)) c.steps = [{action: "dealDamage", amount: 6, repeat: 1, guard: false, cond: "", cond_bonus: 0, stop_lethal: false}];
    collect(); renderEditor(); renderPreview();
  };
  $("btn_addstep").onclick = () => {
    const a = $("newstep_act").value;
    const st = {action: a, repeat: 1, guard: false, cond: "", cond_bonus: 0, stop_lethal: false};
    for (const f of S.actions[a] || []) st[f] = f === "kind" ? "" : 0;
    c.steps.push(st); collect(); renderEditor(); renderPreview();
  };
  $("btn_autotext").onclick = () => { c.text = ""; collect(); renderEditor(); renderPreview(); };
  $("btn_autodesc").onclick = () => { c.desc_html = ""; c.desc_manual = false; collect(); renderEditor(); renderPreview(); };
  $("btn_autopill").onclick = async () => {
    const r = await api("/api/suggest", {card: payloadCard(c)});
    if (r.ok) { c.pill_icon = r.pill.icon; c.pill_value = r.pill.value; collect(); renderEditor(); renderPreview(); }
  };
  renderSteps(c);
}

function collect(rerender = true) {
  if (rerender) { /* inputs already bound into card objects */ }
  S.deck_size = parseInt($("deck_size").value || String(inDeckCount()), 10);
  $("btn_save").disabled = true;
}
function payloadCard(c) { return JSON.parse(JSON.stringify(c)); }
function payload() { return {cards: S.cards.map(payloadCard), deck_size: parseInt($("deck_size").value || "0", 10)}; }

let artTimer = null;
async function renderPreview() {
  const c = card(); if (!c) return;
  $("preview").innerHTML = `<div class="mockcard ${esc(c.type)}"><span class="cost">${esc(c.cost)}</span><div class="ttl">${esc(c.name || c.id)}</div><div class="art" id="mockart">…</div><div class="dsc" id="mockdesc"></div><div class="pill">${esc(c.pill_value ?? 0)}</div></div>`;
  clearTimeout(artTimer);
  artTimer = setTimeout(async () => {
    const r = await api("/api/preview-art", {card: payloadCard(c)});
    const m = $("mockart"); if (m && r.ok) m.innerHTML = r.svg;
  }, 180);
  const s = await api("/api/suggest", {card: payloadCard(c)});
  if (s.ok) {
    $("gen_play").textContent = s.play;
    $("gen_text").textContent = (c.text || "").trim() ? c.text + "  (manual)" : s.text;
    $("gen_html").textContent = c.desc_manual && c.desc_html ? c.desc_html + "  (manual)" : s.html;
    const d = $("mockdesc"); if (d) d.innerHTML = c.desc_manual && c.desc_html ? c.desc_html : s.html;
  }
}

function selectCard(id) { sel = id; collect(); renderList(); renderEditor(); renderPreview(); }

function setStatus(msg, cls) { const el = $("status"); el.className = cls || ""; el.textContent = msg; }

async function load() {
  S = await api("/api/state");
  $("rootline").textContent = S.root;
  if (S.cards.length) sel = S.cards[0].id;
  syncDeckLabel(); renderList(); renderEditor(); renderPreview();
}

$("search").oninput = renderList;
$("deck_size").oninput = () => collect(false);
$("btn_new").onclick = () => {
  let base = "newcard", id = base, n = 1;
  while (S.cards.some(c => c.id === id)) id = base + (++n);
  S.cards.push({id, name: "New Card", cost: 1, type: "attack", text: "", steps: [{action: "dealDamage", amount: 6, repeat: 1, guard: false, cond: "", cond_bonus: 0, stop_lethal: false}], raw: "", raw_mode: false, in_deck: true,
    art: {mode: "template", shape: "sword", bg: "rgba(255,130,90,0.28)", c1: "#fff1e8", c2: "#e3a79a", rot: 42, gem: "", raw: ""},
    pill_icon: "sword", pill_value: 6, desc_html: "", desc_manual: false, pill_new_icon: "", pill_new_svg: ""});
  sel = id; syncDeckLabel(); renderList(); renderEditor(); renderPreview();
};
$("btn_dup").onclick = () => {
  const c = card(); if (!c) return;
  const copy = JSON.parse(JSON.stringify(c));
  let id = c.id + "_copy", n = 1;
  while (S.cards.some(x => x.id === id)) id = c.id + "_copy" + (++n);
  copy.id = id; copy.name = (c.name || c.id) + " Copy";
  S.cards.splice(S.cards.indexOf(c) + 1, 0, copy);
  sel = id; syncDeckLabel(); renderList(); renderEditor(); renderPreview();
};
$("btn_del").onclick = () => {
  const c = card(); if (!c) return;
  if (!confirm(`Delete card '${c.id}'? (Applies on save; undo via git/backup.)`)) return;
  S.cards = S.cards.filter(x => x.id !== c.id);
  sel = S.cards[0] ? S.cards[0].id : null;
  syncDeckLabel(); renderList(); renderEditor(); renderPreview();
};
$("btn_preview").onclick = async () => {
  setStatus("Building diff…");
  const r = await api("/api/preview", payload());
  if (!r.ok) { setStatus((r.errors || []).join("\n") + "\n" + (r.warnings || []).join("\n"), "err"); return; }
  lastPreview = r;
  $("difftext").textContent = r.diff || "(no changes)";
  $("diffwarn").textContent = (r.warnings || []).join(" ");
  $("diffbox").style.display = "block";
  $("btn_save").disabled = false; $("btn_confirm").disabled = false;
  setStatus("Diff ready. Review it, then Save.", "ok");
  window.scrollTo(0, document.body.scrollHeight);
};
async function doSave() {
  setStatus("Saving…");
  const r = await api("/api/save", payload());
  if (!r.ok) { setStatus((r.errors || ["save failed"]).join("\n"), "err"); return; }
  setStatus(`Saved. Changed: ${r.changed.join(", ") || "none"}. Backup: ${r.backup}`, "ok");
  $("diffbox").style.display = "none"; $("btn_save").disabled = true;
  await load();
}
$("btn_save").onclick = doSave;
$("btn_confirm").onclick = doSave;
$("btn_cancel").onclick = () => { $("diffbox").style.display = "none"; };
$("btn_undo").onclick = async () => {
  if (!confirm("Restore the most recent editor backup?")) return;
  const r = await api("/api/undo", {});
  setStatus(r.ok ? `Restored backup ${r.restored}` : (r.error || "nothing to undo"), r.ok ? "ok" : "err");
  if (r.ok) await load();
};
$("btn_checks").onclick = async () => {
  setStatus("Running typecheck + tests…");
  const r = await api("/api/checks", {});
  const tc = r.typecheck, tt = r.test;
  setStatus(`typecheck rc=${tc.rc}\n${tc.out}\n--- tests rc=${tt.rc} ---\n${tt.out}`, (tc.rc === 0 && tt.rc === 0) ? "ok" : "err");
};
load();
</script>
</body>
</html>
"""


def model_to_state(root):
    model = load_model(root)
    cards = []
    for cid in model["order"]:
        c = dict(model["cards"][cid])
        c["preview_svg"] = preview_svg(c)
        cards.append(c)
    return {
        "root": str(root),
        "cards": cards,
        "deck_size": model["deck_size"],
        "pill_icons": model["pill_icons"],
        "pill_icon_svgs": model["pill_icon_svgs"],
        "saved_ids": model["order"],
        "actions": {k: v for k, v in ACTIONS.items()},
        "action_labels": ACTION_LABELS,
        "aside_kinds": DEFAULT_ASIDE_KINDS,
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def send_json(self, obj, code=200):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def read_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        if n <= 0 or n > 2_000_000:
            return {}
        return json.loads(self.rfile.read(n).decode("utf-8"))

    def authed(self):
        return hmac.compare_digest(self.headers.get("X-Editor-Token") or "", TOKEN)

    def do_GET(self):
        if self.path in ("/", "/index.html"):
            body = HTML.replace("__TOKEN__", TOKEN).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if self.path == "/api/state":
            if not self.authed():
                self.send_json({"error": "bad token"}, 403)
                return
            try:
                self.send_json(model_to_state(ROOT))
            except Exception as e:  # noqa: BLE001
                self.send_json({"error": str(e)}, 500)
            return
        self.send_json({"error": "not found"}, 404)

    def do_POST(self):
        if not self.authed():
            self.send_json({"error": "bad token"}, 403)
            return
        try:
            body = self.read_json()
        except Exception:  # noqa: BLE001
            self.send_json({"error": "bad json"}, 400)
            return
        try:
            if self.path == "/api/preview-art":
                c = body.get("card") or {}
                self.send_json({"ok": True, "svg": preview_svg(c), "ts": art_to_ts(c.get("art") or {})})
                return
            if self.path == "/api/suggest":
                c = body.get("card") or {}
                steps = c.get("steps") or []
                raw = (c.get("raw") or "") if c.get("raw_mode") else ""
                self.send_json({
                    "ok": True,
                    "play": steps_to_play(steps, raw),
                    "text": steps_to_text(steps, raw),
                    "html": steps_to_html(steps, raw),
                    "pill": suggest_pill(c),
                })
                return
            if self.path == "/api/preview":
                errs, warns = validate_payload(body)
                if errs:
                    self.send_json({"ok": False, "errors": errs, "warnings": warns})
                    return
                outputs, _model = build_outputs(ROOT, body)
                diff = ""
                for key in ("cards", "types", "art"):
                    d = make_diff(_model["texts"][key], outputs[key], str(FILES[key]))
                    if d:
                        diff += d + "\n"
                self.send_json({"ok": True, "warnings": warns, "diff": diff})
                return
            if self.path == "/api/save":
                errs, warns = validate_payload(body)
                if errs:
                    self.send_json({"ok": False, "errors": errs, "warnings": warns})
                    return
                outputs, model = build_outputs(ROOT, body)
                changed = [k for k in FILES if outputs[k] != model["texts"][k]]
                backup = None
                if changed:
                    dest = backup_files(ROOT)
                    backup = str(dest)
                    for k in changed:
                        (ROOT / FILES[k]).write_text(outputs[k], encoding="utf-8")
                self.send_json({"ok": True, "warnings": warns, "changed": [str(FILES[k]) for k in changed], "backup": backup})
                return
            if self.path == "/api/undo":
                dest = latest_backup(ROOT)
                if not dest:
                    self.send_json({"ok": False, "error": "no backups found"})
                    return
                for rel in FILES.values():
                    src = dest / rel.name
                    if src.exists():
                        (ROOT / rel).write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
                self.send_json({"ok": True, "restored": str(dest)})
                return
            if self.path == "/api/checks":
                def run(cmd):
                    p = subprocess.run(cmd, cwd=str(ROOT), capture_output=True, text=True, timeout=600)
                    out = (p.stdout + p.stderr)[-8000:]
                    return {"rc": p.returncode, "out": out}
                tc = run(["npm", "run", "typecheck"])
                tt = run(["npm", "test"]) if tc["rc"] == 0 else {"rc": -1, "out": "skipped (typecheck failed)"}
                self.send_json({"ok": tc["rc"] == 0 and tt["rc"] == 0, "typecheck": tc, "test": tt})
                return
            self.send_json({"error": "not found"}, 404)
        except Exception as e:  # noqa: BLE001
            self.send_json({"ok": False, "error": f"{type(e).__name__}: {e}"}, 500)


def main():
    ap = argparse.ArgumentParser(description="Cardlash card editor (local web UI)")
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--host", default="127.0.0.1")
    ap.add_argument("--check", action="store_true", help="parse the three source files and print a summary, then exit")
    args = ap.parse_args()
    if args.check:
        try:
            model = load_model(ROOT)
        except Exception as e:  # noqa: BLE001
            print(f"CHECK FAILED: {type(e).__name__}: {e}", file=sys.stderr)
            return 1
        raw = [cid for cid in model["order"] if model["cards"][cid]["raw_mode"]]
        manual = [cid for cid in model["order"] if model["cards"][cid].get("desc_manual")]
        print(f"OK root={ROOT}")
        print(f"cards={len(model['order'])} deck_size={model['deck_size']} "
              f"in_deck={sum(1 for c in model['order'] if model['cards'][c]['in_deck'])}")
        print(f"raw-mode cards: {', '.join(raw) or '(none)'}")
        print(f"manual-description cards: {', '.join(manual) or '(none)'}")
        print(f"pill icons: {', '.join(model['pill_icons'])}")
        return 0
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"Cardlash card editor: http://{args.host}:{args.port}/  (root={ROOT})")
    print("Ctrl+C to stop. Saves are diff-previewed and backed up under tools/.editor-backups/.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
