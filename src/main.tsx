import './reset'; import React from 'react'; import ReactDOM from 'react-dom/client'; import App from './App'; import AuthGate from './AuthGate'; import './styles.css'; import './accessibility.css'; import './postcards.css'; import { installLocalStorageTracking } from './cloudSync';
installLocalStorageTracking();
// crypto.randomUUID only exists on secure (https/localhost) pages; fall back so phone tests over plain http still work.
if(typeof crypto!=='undefined'&&!('randomUUID' in crypto)){(crypto as any).randomUUID=()=>'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return (c==='x'?r:(r&0x3|0x8)).toString(16)})}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><AuthGate><App/></AuthGate></React.StrictMode>);

// Register the installable app shell. Registration is intentionally non-blocking.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('/Mission-2027/sw.js', { scope: '/Mission-2027/' }).catch(() => { /* offline support is optional when registration is unavailable */ }); });
}
