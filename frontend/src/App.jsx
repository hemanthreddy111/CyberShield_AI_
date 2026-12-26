import { Download } from 'lucide-react';
import Kraken from './components/Kraken';
import Steps from './components/Steps';
import Dashboard from './components/Dashboard';

const INSTALLER = import.meta.env.VITE_DOWNLOAD_URL;

export default function App() {
  return <>
    <nav><strong>CyberShield AI</strong><a href="#results">My results</a></nav>
    <header>
      <div>
        <h1>Eight arms.<br /><em>One watchful guard.</em></h1>
        <p>Check your Windows PC’s processes, connections and startup items, then read what needs a closer look.</p>
        {INSTALLER ? <a className="download" href={INSTALLER}><Download size={20} />Download for Windows</a>
          : <span className="download off">Windows download coming soon</span>}
        <small>Windows 10 and 11. A monitoring tool, not an antivirus.</small>
      </div>
      <Kraken />
    </header>
    <main><h2>From download to answers</h2><Steps /><Dashboard /></main>
  </>;
}
