import fs from 'node:fs/promises';
import path from 'node:path';

const dir = path.join(import.meta.dirname, 'output');
const rows = JSON.parse(await fs.readFile(path.join(dir, 'results.json'), 'utf8'));
const headers = ['Node', 'Capture', 'Figma bounds', 'Browser bounds', 'Difference'];
const body = rows.map(row => {
  const browser = row.bounds && [row.bounds.x, row.bounds.y, row.bounds.width, row.bounds.height].map(n => n.toFixed(1)).join(', ');
  return [row.id, row.capture, row.figmaBounds?.join(', ') || '—', browser || '—', row.boundsDelta?.join(', ') || '—'];
});
const report = [
  '# Browser bounds against decoded Figma bounds',
  '',
  'Difference is browser minus Figma in x, y, width and height, measured in CSS pixels. A substitute or partial capture does not establish fidelity of the missing design state. No raster accuracy score is calculated.',
  '',
  `| ${headers.join(' | ')} |`,
  `| ${headers.map(() => '---').join(' | ')} |`,
  ...body.map(values => `| ${values.join(' | ')} |`),
  '',
];
await fs.writeFile(path.join(dir, 'bounds-comparison.md'), report.join('\n'));
console.log('Compared bounds for', rows.filter(row => row.boundsDelta).length, 'of', rows.length, 'frames');
