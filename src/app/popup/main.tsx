import '../../ui/tokens/generated/tokens.css';

import { createRoot } from 'react-dom/client';
import { requireRoot } from '../../ui/components/bootstrap_surface';
import { PopupRoot } from './popup_root';

const root = requireRoot(document);
createRoot(root).render(<PopupRoot />);
