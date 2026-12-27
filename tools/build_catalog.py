#!/usr/bin/env python3
"""Index a zip hosted on Internet Archive so the site can link to each file in it.

Usage: build_catalog.py ITEM_ID LOCAL_COPY.zip > data/ITEM_ID.json
"""
import json
import os
import sys
import urllib.parse
import zipfile

item, path = sys.argv[1:3]
zip_name = sys.argv[3] if len(sys.argv) > 3 else os.path.basename(path)
files = []
with zipfile.ZipFile(path) as z:
    for info in z.infolist():
        name = info.filename.rsplit("/", 1)[-1]
        if info.is_dir() or name.startswith("."):  # folders, hidden and trashed files
            continue
        entry = {"path": info.filename, "size": info.file_size}
        if name.lower().endswith(".txt"):
            entry["text"] = z.read(info).decode("utf-8-sig").strip()
        files.append(entry)
base = f"https://archive.org/download/{item}/{urllib.parse.quote(zip_name)}/"
json.dump({"base": base, "files": files}, sys.stdout, ensure_ascii=False, indent=1)
print()
