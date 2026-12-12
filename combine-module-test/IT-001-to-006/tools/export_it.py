"""Validate + export the IT suite to Markdown and an xlsx laid out like the Rikkei IT/ST TC template.

The KOGENT install (template + fill_test_cases.py) is no longer on this machine, so this mirrors its
Layer-1 validation and its Module_1 column map (header row 8, data from row 11, columns A-L).
Usage: python tools/export_it.py <IT folder> [--validate]
"""
import json
import sys
from collections import Counter
from pathlib import Path

import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter

ROOT = Path(sys.argv[1])
J = ROOT / "manual-test-cases" / "json"
SLUG = "IT-001-to-006"
REQUIRED = ["tc_id", "module", "test_title", "pre_condition", "test_steps", "expected_result", "priority"]

tcd = json.loads((J / "04_test_cases" / f"{SLUG}.json").read_text(encoding="utf-8"))
tr = json.loads((J / "05_traceability" / "traceability_matrix.json").read_text(encoding="utf-8"))
risk = json.loads((J / "02_risk_profile" / f"{SLUG}.json").read_text(encoding="utf-8"))
amb = json.loads((J / "02_ambiguity" / f"{SLUG}.json").read_text(encoding="utf-8"))
scen = {s["id"]: s for s in json.loads((J / "03_scenarios" / f"{SLUG}.json").read_text(encoding="utf-8"))["scenarios"]}
tcs = tcd["test_cases"]

# Layer 1 validation (same three checks as fill_test_cases.py --validate)
errors = []
for t in tcs:
    errors += [f"{t.get('tc_id')}: missing {f}" for f in REQUIRED if not str(t.get(f, "")).strip()]
dups = [k for k, n in Counter(t["tc_id"] for t in tcs).items() if n > 1]
errors += [f"duplicate tc_id {d}" for d in dups]
ids = {t["tc_id"] for t in tcs}
for row in tr["matrix"]:
    if row["coverage"] == "covered" and not ids.intersection(row["tc_ids"]):
        errors.append(f"{row['req_id']} covered but no TC present")
if errors:
    print("\n".join(errors), file=sys.stderr)
    sys.exit(1)
print(f"Validation passed — {len(tcs)} TCs, no errors.")
if "--validate" in sys.argv:
    sys.exit(0)

stem = f"SAT_TestCase_{SLUG}_v1.0"
groups = list(dict.fromkeys(t["module"] for t in tcs))


# ---------- Markdown ----------
def cell(v):
    return str(v or "").replace("|", "\\|").replace("\n", "<br>")


md = [f"# SAT — Integration Test Cases ({SLUG}) v1.0", "",
      f"- Dự án: SAT · Mã: SAT · Ngày: {tcd['created_at']} · Phạm vi: module 001–006 + 008",
      f"- Tổng: **{len(tcs)} TC** · {len(scen)} kịch bản · {tr['total_frs']} AC/NFR liên module được phủ", ""]
md += ["## Tóm tắt theo nhóm", "", "| Nhóm | Số TC | Critical | High | Medium | Regression |", "|---|---|---|---|---|---|"]
for g in groups:
    gs = [t for t in tcs if t["module"] == g]
    p = Counter(t["priority"] for t in gs)
    md.append(f"| {g} | {len(gs)} | {p['Critical']} | {p['High']} | {p['Medium']} | {sum(t['type'] == 'Regression' for t in gs)} |")
md += ["", "## Test cases", ""]
for g in groups:
    md += [f"### {g}", "", "| TC ID | Req ID | Sub Category | Testcase name | Pre-condition | Step | Test data | Expected result | Priority | Type |",
           "|---|---|---|---|---|---|---|---|---|---|"]
    for t in (t for t in tcs if t["module"] == g):
        md.append("| " + " | ".join(cell(x) for x in [
            t["tc_id"], ", ".join(t["fr_refs"]), t["sub_category"], t["test_title"], t["pre_condition"], t["test_steps"],
            t.get("test_data", ""), t["expected_result"], t["priority"],
            t["type"] + (f" ({t['regression_reason']})" if t.get("regression_reason") else "")]) + " |")
    md.append("")
md += ["## Traceability (AC/NFR → TC)", "", "| Req ID | TC IDs |", "|---|---|"]
md += [f"| {r['req_id']} | {', '.join(r['tc_ids'])} |" for r in tr["matrix"]]
out_md = ROOT / "manual-test-cases" / "md" / f"{stem}.md"
out_md.write_text("\n".join(md) + "\n", encoding="utf-8")
print("OK:", out_md)

# ---------- Excel ----------
F = Font(name="Arial", size=10)
FB = Font(name="Arial", size=10, bold=True)
FT = Font(name="Arial", size=14, bold=True)
HEAD = PatternFill("solid", fgColor="BDD7EE")
GRP = PatternFill("solid", fgColor="E2EFDA")
thin = Side(style="thin", color="808080")
BOX = Border(left=thin, right=thin, top=thin, bottom=thin)
WRAP = Alignment(wrap_text=True, vertical="top")


def table(ws, row, headers, rows, widths):
    for c, (h, w) in enumerate(zip(headers, widths), 1):
        x = ws.cell(row=row, column=c, value=h)
        x.font, x.fill, x.border, x.alignment = FB, HEAD, BOX, Alignment(wrap_text=True, vertical="center", horizontal="center")
        ws.column_dimensions[get_column_letter(c)].width = w
    for r, vals in enumerate(rows, row + 1):
        for c, v in enumerate(vals, 1):
            x = ws.cell(row=r, column=c, value=v)
            x.font, x.border, x.alignment = F, BOX, WRAP
    ws.freeze_panes = ws.cell(row=row + 1, column=1)


wb = openpyxl.Workbook()
cover = wb.active
cover.title = "Cover"
cover["B2"], cover["B2"].font = "INTEGRATION TEST CASES", FT
for i, (k, v) in enumerate([("Project", "SAT — nền tảng dạy tiếng Trung"), ("Project code", "SAT"),
                            ("Document", f"{stem}.xlsx"), ("Version", "v1.0"), ("Effective date", "30/10/2026"),
                            ("Scope", "Integration giữa module 001, 002, 003, 004, 005, 006, 008"),
                            ("Sources", "specs/NNN-*/spec.md (contract) + specs/NNN-*/test-cases.md (module test cases)"),
                            ("Template note", "Bố cục theo Template_Testcase Integration and System Test (Module_1: header dòng 8, dữ liệu từ dòng 11). File template gốc không còn trên máy khi xuất.")], 4):
    cover.cell(row=i, column=2, value=k).font = FB
    cover.cell(row=i, column=3, value=v).font = F
cover.column_dimensions["B"].width, cover.column_dimensions["C"].width = 18, 110

lst = wb.create_sheet("Test Case List")
rows = []
for g in groups:
    gs = [t for t in tcs if t["module"] == g]
    p = Counter(t["priority"] for t in gs)
    mods = sorted({r.split(":")[0] for t in gs for r in t["fr_refs"]})
    rows.append([g, ", ".join(mods), len(gs), p["Critical"], p["High"], p["Medium"], sum(t["type"] == "Regression" for t in gs)])
rows.append(["Tổng", "", len(tcs), *(sum(r[i] for r in rows) for i in range(3, 7))])
table(lst, 1, ["Nhóm IT", "Module liên quan", "Số TC", "Critical", "High", "Medium", "Regression"], rows, [42, 34, 9, 10, 9, 10, 12])

rk = wb.create_sheet("Test Design")
table(rk, 1, ["Test item", "Risk category", "P", "I", "Score", "Depth", "Modules"],
      [[i["test_item"], i["risk_category"], i["probability"], i["impact"], i["score"], i["depth"], ", ".join(i["modules"])] for i in risk["items"]],
      [44, 14, 5, 5, 8, 8, 40])
r0 = len(risk["items"]) + 4
rk.cell(row=r0 - 1, column=1, value="Scenarios").font = FB
table(rk, r0, ["Scenario ID", "Nhóm", "Kịch bản", "Technique", "Depth", "Source"],
      [[s["id"], s["module"], s["scenario"], ", ".join(s["technique"]), s["depth"], s["source_ref"]] for s in scen.values()],
      [44, 14, 60, 12, 8, 40])

ws = wb.create_sheet("Module_1")
ws["A1"], ws["A1"].font = f"Module: {SLUG} — Integration 001–006 + 008", FT
for i, (k, v) in enumerate([("Total TC", len(tcs)), ("Pass", None), ("Fail", None), ("Untested", len(tcs))], 3):
    ws.cell(row=i, column=1, value=k).font = FB
    ws.cell(row=i, column=2, value=v).font = F
headers = ["Test Case ID", "Design.ID/Req.ID", "Category", "Sub Category", "Testcase name", "Pre-condition", "Step",
           "Test data", "Expected result", "Image ID", "Priority", "Test Result Round1", "Type", "Scenario"]
widths = [11, 22, 24, 16, 40, 40, 60, 30, 60, 9, 10, 12, 16, 10]
for c, (h, w) in enumerate(zip(headers, widths), 1):
    x = ws.cell(row=8, column=c, value=h)
    x.font, x.fill, x.border, x.alignment = FB, HEAD, BOX, Alignment(wrap_text=True, vertical="center", horizontal="center")
    ws.column_dimensions[get_column_letter(c)].width = w
r = 11
for g in groups:
    x = ws.cell(row=r, column=1, value=g)
    x.font = FB
    for c in range(1, len(headers) + 1):
        ws.cell(row=r, column=c).fill, ws.cell(row=r, column=c).border = GRP, BOX
    r += 1
    for t in (t for t in tcs if t["module"] == g):
        vals = [t["tc_id"], "\n".join(t["fr_refs"]), g, t["sub_category"], t["test_title"], t["pre_condition"], t["test_steps"],
                t.get("test_data", ""), t["expected_result"], None, t["priority"], None,
                t["type"] + (f" ({t['regression_reason']})" if t.get("regression_reason") else ""), t["scenario_ref"]]
        for c, v in enumerate(vals, 1):
            x = ws.cell(row=r, column=c, value=v)
            x.font, x.border, x.alignment = F, BOX, WRAP
        lines = max(str(v or "").count("\n") + 1 + len(str(v or "")) // max(widths[i] * 1.1, 1) for i, v in enumerate(vals))
        ws.row_dimensions[r].height = min(409, 13 * lines)
        r += 1
ws.freeze_panes = "F9"
ws.auto_filter.ref = f"A8:{get_column_letter(len(headers))}{r - 1}"

trs = wb.create_sheet("Traceability")
table(trs, 1, ["Req ID", "Module", "Số TC", "TC IDs"],
      [[m["req_id"], m["req_id"].split(":")[0], len(m["tc_ids"]), ", ".join(m["tc_ids"])] for m in tr["matrix"]], [16, 9, 8, 90])

am = wb.create_sheet("Ambiguity Log")
table(am, 1, ["ID", "Vị trí", "Mô tả", "Giả định / quyết định", "Trạng thái", "Ghi chú"],
      [[a["id"], a["location"], a["description"], a["assumption"], a["status"], a["resolution"]] for a in amb["items"]],
      [10, 28, 40, 60, 11, 60])

rep = wb.create_sheet("Test Report")
table(rep, 1, ["Nhóm IT", "Số TC", "Pass", "Fail", "Untested", "Blocked"],
      [[g, sum(t["module"] == g for t in tcs), 0, 0, sum(t["module"] == g for t in tcs), 0] for g in groups], [42, 9, 8, 8, 10, 10])

out_x = ROOT / "manual-test-cases" / "excel" / f"{stem}.xlsx"
wb.save(out_x)
print("OK:", out_x)
