"""
Local Worker Finder — Selenium Test Runner
Executes test_local_worker_finder.py using unittest.TextTestRunner,
captures the exact terminal output, and writes execution_summary.json.
"""

import io
import json
import sys
import time
import unittest
from datetime import datetime
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
RESULTS_DIR = BASE_DIR / "evidence" / "test-results"
RESULTS_DIR.mkdir(parents=True, exist_ok=True)


def main() -> int:
    loader = unittest.TestLoader()
    suite = loader.loadTestsFromName("test_local_worker_finder")
    tests_list = [t for group in suite for t in group]

    output_buffer = io.StringIO()

    class TeeStream:
        def __init__(self, *streams):
            self.streams = streams

        def write(self, data):
            for s in self.streams:
                s.write(data)
            return len(data)

        def flush(self):
            for s in self.streams:
                s.flush()

    tee = TeeStream(sys.stdout, output_buffer)
    runner = unittest.TextTestRunner(stream=tee, verbosity=2)

    start_time = time.perf_counter()
    result = runner.run(suite)
    elapsed = round(time.perf_counter() - start_time, 3)

    terminal_log = RESULTS_DIR / "selenium_terminal_output.txt"
    terminal_log.write_text(output_buffer.getvalue(), encoding="utf-8")

    failures = {test.id(): err for test, err in result.failures}
    errors = {test.id(): err for test, err in result.errors}

    summary_rows = []
    for test in tests_list:
        tid = test.id()
        doc = (test.shortDescription() or "").strip()
        status = "FAIL" if (tid in failures or tid in errors) else "PASS"
        summary_rows.append({
            "test_id": tid.split(".")[-1],
            "description": doc,
            "status": status
        })

    payload = {
        "executed_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "framework": "Python unittest + Selenium WebDriver 4",
        "total_tests": result.testsRun,
        "passed": result.testsRun - len(result.failures) - len(result.errors),
        "failed": len(result.failures) + len(result.errors),
        "duration_seconds": elapsed,
        "overall_status": "PASS" if result.wasSuccessful() else "FAIL",
        "tests": summary_rows
    }
    (RESULTS_DIR / "execution_summary.json").write_text(
        json.dumps(payload, indent=2), encoding="utf-8"
    )
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    raise SystemExit(main())
