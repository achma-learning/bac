# bac

Static website with three sections:

- **1bac** (1re année du bac)
- **2bac-sm** (2e année du bac, sciences maths)
- **concours** (Ensam, médecine)

## Add data

1. Upload the files to an [Internet Archive](https://archive.org) item. Folders become headings on the page.
2. Put the item's identifier in `config.js`, under the right section:

```js
"1bac": { items: ["my-item"] },
```

The site reads the file list live, so files added to the item later appear without another change here. Audio files get a player.

Small files can also be stored here, under `files/<section>/<folder>/`, and listed in `config.js` under `files`.

If the item holds a zip, build an index of it from a local copy, then list its folders in `config.js` under `zips`:

```bash
python3 tools/build_catalog.py my-item my-file.zip > data/my-item.json
```

## Preview

```bash
python3 -m http.server
```
