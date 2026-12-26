# bac

Static website with two sections:

- **1bac** (1re année du bac)
- **2bac-sm** (2e année du bac, sciences maths)

## Add data

1. Upload the files to an [Internet Archive](https://archive.org) item. Folders become headings on the page.
2. Put the item's identifier in `config.js`, under the right section:

```js
"1bac": { items: ["my-item"] },
```

The site reads the file list live, so files added to the item later appear without another change here. Audio files get a player.

Small files can also be stored here, under `files/<section>/<folder>/`, and listed in `config.js` under `files`.

## Preview

```bash
python3 -m http.server
```
