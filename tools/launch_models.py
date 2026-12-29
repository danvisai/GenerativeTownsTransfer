"""Start the original SDFusion /arms comparison beside the offline exhibit.

Run with the path to an existing, trusted, configured SDFusion checkout on Linux.
No weights are downloaded. No service is exposed outside the loopback interface.
"""
import argparse
import json
from pathlib import Path
import subprocess
import time
import urllib.request
import urllib.error

BASE = "http://127.0.0.1:8767"


def command(repo):
    run = repo / "methods" / "run"
    service = repo / "methods" / "town_service" / "town_generate_service.py"
    if not run.is_file() or not service.is_file():
        raise FileNotFoundError("Expected methods/run and methods/town_service/town_generate_service.py")
    return [str(run), "town_service", "-m", "uvicorn", "town_generate_service:app",
            "--host", "127.0.0.1", "--port", "8767"]


def check():
    with urllib.request.urlopen(BASE + "/health", timeout=3) as res:
        health = json.load(res)
    with urllib.request.urlopen(BASE + "/arms", timeout=3) as res:
        if res.status != 200 or not res.read(128).strip():
            raise ValueError("Comparison page is empty.")
    print("Comparison page available at", BASE + "/arms")
    print("Health response fields:", ", ".join(health.keys()))
    print("Run the typed program on a U at 26 m or L at 18 m. Check for an actual result.")
    print("In Riverside open Model lab > Research results > Use a new run.")
    print("Transfer the typed program's vs-input value. Page availability alone does not verify inference.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repo", type=Path, nargs="?", help="Configured SDFusion root")
    parser.add_argument("--check", action="store_true", help="Check an existing service only")
    args = parser.parse_args()
    if args.check:
        try:
            return check()
        except (OSError, ValueError) as e:
            parser.error(f"Could not check the comparison service: {e}")
    if not args.repo:
        parser.error("Supply the configured checkout path or use --check.")
    repo = args.repo.resolve(strict=True)
    try:
        cmd = command(repo)
    except FileNotFoundError as e:
        parser.error(str(e))
    # Keep inherited stdout/stderr so loading errors are visible on the operator's console.
    with subprocess.Popen(cmd, cwd=repo) as child:
        try:
            deadline = time.monotonic() + 300
            while child.poll() is None:
                try:
                    check()
                    break
                except (OSError, ValueError):
                    if time.monotonic() > deadline:
                        raise SystemExit("No healthy /arms service after five minutes. Check model setup.")
                    time.sleep(2)
            raise SystemExit(child.wait())
        except KeyboardInterrupt:
            pass
        finally:
            if child.poll() is None:
                child.terminate()
                try:
                    child.wait(timeout=10)
                except subprocess.TimeoutExpired:
                    child.kill()


if __name__ == "__main__":
    main()
