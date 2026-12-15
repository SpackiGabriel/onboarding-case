set -e
B=$HOME/.agents/skills/blender-cinematic-scene
python3 production/score.py
"$B/.venv/bin/python" "$B/scripts/scene_manifest.py" validate production/scene_manifest.json
"$B/.venv/bin/python" "$B/scripts/run_blender_job.py" --manifest production/scene_manifest.json --recipe production/braid.recipe.json --project-dir "$PWD/production/studio"
