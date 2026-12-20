# Basic Numerics course site

A course website for basic numerical methods, taught as 14 conversations between a teacher and a student. Every one of the 87 topics has an exercise: Python tasks that run in the browser (through Pyodide) with checks and solutions, plus short concept quizzes. The reference text is the lecture notes "Basic Numerical Methods" (CMS-COR-NUM), and topic numbers match its sections.

## Run it

It is a static site with no build step. Serve the folder with any web server, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly from disk will not work, because the unit files are loaded with `fetch`. It also works on GitHub Pages: in Settings → Pages, deploy from the main branch, root folder.

## Layout

| File | What it holds |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Page shell, styles, router and views |
| `course.js` | Chapters, the 87 topics, the 14 units and the 11 notebook slots |
| `content/unit-NN.txt` | The dialogue and exercises of each unit (format described in `parse.js`) |
| `python.js` | Runs Python in the browser with Pyodide |
| `notebook.js` | Jupyter notebook importer and renderer |
| `notebooks/manifest.json` | Notebooks bundled with the site (empty for now) |
| `playground.html` | The five interactive labs |
| `notebook-template.ipynb` | Example of the notebook tagging conventions |

## Notebooks

Markdown cells tagged `teacher` or `student` render as dialogue, cells tagged `exercise` as tasks, `solution` cells stay hidden until asked for, and a `check` cell runs after the code cell above it. The notebook metadata key `basic_numerics` (`notebook`, `unit`, `topics`, `lab`, `title`) places it in the course.

Notebooks imported in the browser are stored only in that browser. To ship a notebook with the site, put the `.ipynb` in `notebooks/` and add `{"file": "name.ipynb", "notebook": 2}` to `notebooks/manifest.json`.
