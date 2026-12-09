# Circuit Scout
Requires Python 3.10+ and Ollama. From this folder run:

```sh
ollama pull qwen3:4b
python -m pip install -r requirements.txt
python -m uvicorn backend:app
```

Open http://127.0.0.1:8000, choose Catalog mode, then Use local Qwen. Submit a search. The app filters first and streams a model explanation of matching records. On Windows, start the Ollama desktop app before running the commands.

The hosted edition searches a eight-device catalog. Illustrations are bundled. Product links open saved source pages and reference prices are snapshots. Live shopping search is a future adapter. See docs/ for all eight project phases.

To reuse this work in GitHub, copy this folder into a feature branch of your project, review git diff and commit it. No API keys are needed.

so to run this in the file .env you should paste your own serapi key you can get it from google after that only the project can run
