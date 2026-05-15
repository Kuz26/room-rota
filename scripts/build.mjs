import { copyFile, mkdir, rm } from 'node:fs/promises';

const outputDir = new URL('../dist/', import.meta.url);
await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });

for (const file of ['index.html', 'admin.html', 'app.js', 'styles.css']) {
  await copyFile(new URL(`../${file}`, import.meta.url), new URL(file, outputDir));
}
