# Fold — Local file compressor

**[Live Demo](https://fold-compressor.vercel.app/)**

Fold compresses and restores files up to 10 MiB in your browser. Compare Huffman, RLE, LZ77 and LZW, then download a verified archive. A Web Worker processes the bytes locally. Your files stay on your device.

![Desktop compression results](docs/screenshots/desktop.png)

<details><summary>Mobile comparison view</summary>

<img src="docs/screenshots/mobile.png" width="375" alt="Fold algorithm comparison and download controls on mobile">

</details>

**Auto Select** encodes and verifies each candidate sequentially and keeps the smallest complete archive. **Compare algorithms** shows timings and per-codec downloads. Selecting another row repeats its encoding to limit memory use.

## Benchmarks

[Baseline measurements](docs/before.csv) and [updated measurements](docs/after.csv) record single local runs including header, payload and CRC checks. Ratio is original bytes divided by archive bytes. Negative savings mean growth. Empty inputs have no defined percentage. Timings vary with hardware and warm-up. Run `node tests/benchmark.mjs` to refresh the updated measurements. The historical baseline is included as a CSV. Running `--baseline` requires a separate local v1 backup that is excluded from this repository.

## Compress and restore a file

1. Select a single file up to 10 MiB, choose an algorithm and click **Compress file**.
2. Download the resulting `.mdgc` archive. Keep the original until you verify recovery.
3. Switch to **Decompress**, select the archive and click **Decompress file**. The header selects the decoder automatically.
4. Download the restored file. To verify on Windows, place the original and recovered files in separate directories and compare them with `fc.exe /b original\sample.bin recovered\sample.bin`.

Text and binary data use the same byte path. Already compressed formats such as JPEG and ZIP can grow. The app does not extract ZIP files or read older raw codec output. Keep the previous version for legacy files.

## Algorithms

| Codec | Method |
| --- | --- |
| Huffman | Assigns shorter bit codes to frequent bytes using a frequency tree. |
| RLE | Stores runs of identical bytes as counts and values. |
| LZ77 | Refers back to matching byte sequences in a sliding window. |
| LZW | Builds a phrase dictionary and emits 9–16 bit codes. The dictionary freezes at 65,536 entries. |

New archives use MDGC v2. The decoder also supports v1. The header stores a version, algorithm ID, original byte count, UTF-8 filename, encoded data and CRC-32 checks for the original bytes and archive. Checksums detect accidental corruption. They provide no authentication or encryption. Filenames are limited to 1,024 UTF-8 bytes and unsafe path characters are rejected. Browser and OS download rules may rename files. Permissions and timestamps are omitted.

The ratio divides original bytes by total archive bytes, including metadata. Savings equal 100 × (1 − archive size / original size). Negative savings indicate growth. An empty input has no meaningful ratio or savings percentage. Worker processing time excludes file selection and download. Files are processed in memory.

## Development

Use Node.js 22.12+ and npm. The UI uses React and Tailwind CSS with Vite.

```sh
npm ci --ignore-scripts
npm run dev
```

Open the URL printed by Vite. Run the following from the repository root for production verification.

```sh
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

For optional browser tests, leave preview running and use a second terminal with Python and Playwright in a virtual environment.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
```

The browser suite downloads archives, reopens renamed archives and checks restored bytes and filenames at desktop, tablet and mobile widths. Screenshots are written to `.work/`.

## Project structure

- `src/pages/Index.jsx` manages file selection, worker state and results.
- `src/components/` contains the algorithm controls, size bars and download UI.
- `src/worker.js` runs operations off the UI thread and measures processing time.
- `src/utils/archive.js` handles metadata and validation alongside the four codec modules.
- `tests/` contains byte-level and browser tests.

## Static deployment

Serve the contents of `dist/` at the site root over HTTPS. For Vercel select the Vite preset, repository root, build command `npm run build` and output directory `dist`. No application environment variables are required. Verify a fresh download and recovery on the deployed URL before sharing it.

## Future work

Test additional browser engines and explore streaming for larger files.

## License

MIT License © 2025 Piyush Bhaskar
