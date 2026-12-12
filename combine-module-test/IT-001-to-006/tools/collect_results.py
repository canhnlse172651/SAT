"""Collect test-results/<GROUP>/verdicts.json → fill Excel results column + Test Report, write test-results/summary.json.
Usage: python tools/collect_results.py <IT folder> "<run label>"   (run after tools/export_it.py if the TC set changed)
"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import openpyxl
from openpyxl.styles import Font, PatternFill

ROOT = Path(sys.argv[1])
RUN_LABEL = sys.argv[2] if len(sys.argv) > 2 else "Round1 · develop"
tcs = json.loads((ROOT / "manual-test-cases/json/04_test_cases/IT-001-to-006.json").read_text(encoding="utf-8"))["test_cases"]
by_id = {t["tc_id"]: t for t in tcs}

verdicts = {}
for f in sorted((ROOT / "test-results").glob("*/verdicts.json")):
    for v in json.loads(f.read_text(encoding="utf-8")):
        verdicts[v["tc_id"]] = {**v, "group_dir": f.parent.name}
missing = [t for t in by_id if t not in verdicts]
for t in missing:
    verdicts[t] = {"tc_id": t, "status": "Not run", "cause": None}

status = Counter(v["status"] for v in verdicts.values())
causes = Counter(v.get("cause") for v in verdicts.values() if v["status"] == "NG")
per_group = defaultdict(Counter)
for tid, v in verdicts.items():
    per_group[by_id[tid]["module"]][v["status"]] += 1

summary = {"run": RUN_LABEL, "total": len(by_id), "status": dict(status), "ng_causes": dict(causes),
           "per_group": {g: dict(c) for g, c in per_group.items()}, "missing": missing,
           "verdicts": [verdicts[t] for t in by_id]}
(ROOT / "test-results" / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")

xp = next((ROOT / "manual-test-cases/excel").glob("*.xlsx"))
wb = openpyxl.load_workbook(xp)
ws = wb["Module_1"]
fills = {"OK": "C6EFCE", "NG": "FFC7CE", "Blocked": "FFEB9C", "Not run": "D9D9D9"}
for row in ws.iter_rows(min_row=11):
    tid = row[0].value
    if tid in verdicts:
        v = verdicts[tid]
        c = row[11]
        c.value = v["status"] + (f" ({v['cause']})" if v.get("cause") else "")
        c.fill = PatternFill("solid", fgColor=fills.get(v["status"], "FFFFFF"))
        c.font = Font(name="Arial", size=10, bold=v["status"] != "OK")
ws["A4"], ws["A5"], ws["A6"] = "Pass (OK)", "Fail (NG)", "Blocked / Not run"
ws["B4"], ws["B5"], ws["B6"] = status["OK"], status["NG"], status["Blocked"] + status["Not run"]
rep = wb["Test Report"]
rep.delete_rows(2, rep.max_row)
for j, h in enumerate(["Nhóm IT", "Số TC", "OK", "NG", "Blocked", "Not run"], 1):
    rep.cell(row=1, column=j, value=h)
groups = list(dict.fromkeys(t["module"] for t in tcs))
for i, g in enumerate(groups, 2):
    c = per_group[g]
    for j, val in enumerate([g, sum(c.values()), c["OK"], c["NG"], c["Blocked"], c["Not run"]], 1):
        rep.cell(row=i, column=j, value=val).font = Font(name="Arial", size=10)
i = len(groups) + 2
for j, val in enumerate(["Tổng", len(by_id), status["OK"], status["NG"], status["Blocked"], status["Not run"]], 1):
    rep.cell(row=i, column=j, value=val).font = Font(name="Arial", size=10, bold=True)
rep.cell(row=i + 2, column=1, value=f"Lần chạy: {RUN_LABEL}").font = Font(name="Arial", size=10, italic=True)
wb.save(xp)

print(json.dumps({k: summary[k] for k in ("total", "status", "ng_causes", "missing")}, ensure_ascii=False))
for g in groups:
    print(g, dict(per_group[g]))
