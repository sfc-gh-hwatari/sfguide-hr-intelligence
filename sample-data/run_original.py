# Runs one of the original data scripts (scripts/*.py) against the local PGlite server
# started by build.mjs, without editing the script: the original connects with
# sslmode=require for Snowflake Postgres, the local server has no TLS.
#   python run_original.py ../scripts/generate_data.py
import importlib.util
import sys
import time

path = sys.argv[1]
spec = importlib.util.spec_from_file_location("original", path)
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
mod.CONN_PARAMS["sslmode"] = "disable"
t0 = time.time()
mod.main()
print(f"[{path.split('/')[-1]}] {time.time() - t0:.1f}s")
