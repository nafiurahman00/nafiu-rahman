import json
import os

data_dir = os.path.dirname(os.path.abspath(__file__))

def load(filename):
    with open(os.path.join(data_dir, filename), encoding='utf-8') as f:
        return json.load(f)

all_data = {
    "profile":      load("profile.json"),
    "education":    load("education.json"),
    "research":     load("research.json"),
    "projects":     load("projects.json"),
    "work":         load("work.json"),
    "achievements": load("achievements.json"),
    "skills":       load("skills.json"),
    "talks":        load("talks.json"),
    "services":     load("services.json"),
    "coursework":   load("coursework.json"),
    "news":         load("news.json"),
    "opensource":   load("opensource.json"),
}

output_path = os.path.join(data_dir, "all.json")
with open(output_path, 'w', encoding='utf-8') as f:
    json.dump(all_data, f, indent=2, ensure_ascii=False)

print(f"Written to {output_path}", flush=True)

# Build the pages from the merged data (scripts/build.js writes the finished HTML).
import shutil
import subprocess
import sys

node = shutil.which("node")
if not node:
    sys.exit("Node.js was not found, so the pages were NOT rebuilt. Install Node, then run: node scripts/build.js")
subprocess.run([node, os.path.join(data_dir, "..", "scripts", "build.js")], check=True)
