import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';

const rootDir = process.cwd();
const srcDir = path.join(rootDir, 'src');

function collectFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(collectFiles(fullPath));
    } else if (entry.isFile() && /\.(js|jsx|mjs)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

async function run() {
  const jsFiles = collectFiles(srcDir);
  if (fs.existsSync(path.join(rootDir, 'vite.config.js'))) {
    jsFiles.push(path.join(rootDir, 'vite.config.js'));
  }
  if (fs.existsSync(path.join(rootDir, 'server.js'))) {
    jsFiles.push(path.join(rootDir, 'server.js'));
  }

  let hasErrors = false;
  for (const file of jsFiles) {
    const code = fs.readFileSync(file, 'utf8');
    const loader = file.endsWith('.jsx') ? 'jsx' : 'js';
    try {
      await esbuild.transform(code, {
        loader,
        sourcefile: path.relative(rootDir, file),
      });
    } catch (err) {
      hasErrors = true;
      console.error(`Syntax error in ${path.relative(rootDir, file)}:`);
      console.error(err.message);
    }
  }

  const dataChecks = [
    { rel: path.join('src', 'data', 'games.json'), key: 'games' },
    { rel: path.join('src', 'data', 'downloads.json'), key: 'downloads' },
    { rel: path.join('public', 'data', 'games.json'), key: 'games' },
    { rel: path.join('public', 'data', 'downloads.json'), key: 'downloads' },
  ];

  for (const check of dataChecks) {
    const filePath = path.join(rootDir, check.rel);
    if (!fs.existsSync(filePath)) continue;
    try {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (!Array.isArray(parsed[check.key])) {
        throw new Error(`${check.rel} must contain a "${check.key}" array`);
      }
    } catch (err) {
      hasErrors = true;
      console.error(`Invalid ${check.rel}: ${err.message}`);
    }
  }

  if (hasErrors) {
    process.exit(1);
  }
  console.log(`Checked ${jsFiles.length} JavaScript files, games.json, and downloads.json with zero errors.`);
}

run();
