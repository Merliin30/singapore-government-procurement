"""Create a deterministic MCP bundle with its third-party notices."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import hashlib
import json

root = Path(__file__).resolve().parent
bundle = root / "singapore-procurement.mcpb"
members = {"manifest.json": (root / "manifest.json"), "server/index.mjs": root / "dist/server.mjs"}
for pkg in sorted(json.loads((root / "package-lock.json").read_bytes())["packages"]):
    if pkg:
        for path in sorted((root / pkg).glob("*")):
            if path.is_file() and path.name.lower().startswith(("license", "licence", "notice")):
                members["notices/" + pkg + "/" + path.name] = path
with ZipFile(bundle,"w") as archive:
    for name, path in sorted(members.items()):
        archive.writestr(ZipInfo(name, (2026,1,1,0,0,0)),path.read_bytes(),compress_type=ZIP_DEFLATED)
project = "https://github.com/Merliin30/singapore-government-procurement"
record = {"$schema":"https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
          "name":"io.github.Merliin30/singapore-procurement", "title":"Singapore Procurement",
          "description":"Find recurring suppliers in Singapore government contracts. Get a GeBIZ report via testnet x402.",
          "version":"0.1.0","repository":{"url":project,"source":"github"},
          "websiteUrl":"https://merliin30.github.io/singapore-government-procurement/",
          "packages":[{"registryType":"mcpb","identifier":project+"/releases/download/v0.1.0/"+bundle.name,
                       "fileSha256":hashlib.sha256(bundle.read_bytes()).hexdigest(),"transport":{"type":"stdio"}}]}
(root / "server.json").write_text(json.dumps(record,indent=2)+"\n",encoding="utf-8")

