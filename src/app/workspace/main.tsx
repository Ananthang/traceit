import { createRoot } from 'react-dom/client';
import '../../ui/tokens/generated/tokens.css';
import { ReviewWorkspace } from './review/index';

function App() {
  const hash = window.location.hash;
  const match = hash.match(/^#\/review\/(.+)$/);
  const sessionId = match ? match[1] : '';

  if (!sessionId) {
    return <div className="p-4 text-text-muted">No session ID specified</div>;
  }

  return <ReviewWorkspace sessionId={sessionId} />;
}

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<App />);
}
