"""Keep the Matsu portrait command available at its original path."""
from pathlib import Path
from runpy import run_path
run_path(str(Path(__file__).resolve().parents[1]/'period'/'portrait.py'))
