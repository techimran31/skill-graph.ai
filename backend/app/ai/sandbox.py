import subprocess
import sys
import tempfile
from pathlib import Path

from app.config import settings


def run_python(source: str, timeout: int | None = None) -> dict:
    """Execute Python source in an isolated subprocess.

    This is a local-development sandbox: the subprocess has no network guarantees
    and runs with the API server's OS permissions. Deploy behind a container
    sandbox (e.g. gVisor, Firecracker, or a separate worker) before exposing it
    to untrusted users.
    """
    if not settings.code_execution_enabled:
        return {"stdout": "", "stderr": "Code execution is disabled on this server.", "exit_code": -1}

    timeout = timeout or settings.code_execution_timeout_seconds
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "main.py"
        path.write_text(source, encoding="utf-8")
        try:
            proc = subprocess.run(
                [sys.executable, "-I", str(path)],
                capture_output=True,
                text=True,
                timeout=timeout,
                cwd=tmp,
            )
            return {
                "stdout": proc.stdout[-8000:],
                "stderr": proc.stderr[-8000:],
                "exit_code": proc.returncode,
            }
        except subprocess.TimeoutExpired:
            return {"stdout": "", "stderr": f"Execution timed out after {timeout}s", "exit_code": -1}
