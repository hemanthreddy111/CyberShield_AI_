import { Download, PackageCheck, ScanLine, ListChecks, ShieldCheck } from 'lucide-react';
const STEPS = [
  [Download, 'Download', 'Get the Windows installer from this page.'],
  [PackageCheck, 'Install', 'Run it. No Python or admin rights needed.'],
  [ScanLine, 'Scan', 'Click “Scan this PC” when you choose to.'],
  [ListChecks, 'Review', 'Your private dashboard opens with findings.'],
  [ShieldCheck, 'Act', 'Follow the advice for each finding.'],
];
export default function Steps() {
  return <ol className="steps">{STEPS.map(([Icon, title, text], i) =>
    <li key={title}><Icon /><b>0{i + 1}</b><h3>{title}</h3><p>{text}</p></li>)}</ol>;
}
