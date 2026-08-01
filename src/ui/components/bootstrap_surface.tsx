import {CircleCheckIcon} from 'lucide-react';
import {createElement} from 'react';
import {createRoot} from 'react-dom/client';

interface BootstrapSurfaceProperties {
  readonly surfaceName: string;
}

export function BootstrapSurface({
  surfaceName,
}: BootstrapSurfaceProperties): React.ReactElement {
  return (
    <main aria-labelledby="surface-title">
      <CircleCheckIcon aria-hidden="true" />
      <h1 id="surface-title">{surfaceName}</h1>
      <p>Tracet bootstrap is ready.</p>
    </main>
  );
}

export function requireRoot(
  ownerDocument: Pick<Document, 'getElementById'>,
): HTMLElement {
  const root = ownerDocument.getElementById('root');
  if (root === null) {
    throw new Error('TRACET_ROOT_MISSING');
  }
  return root;
}

export function mountSurface(surfaceName: string, root: HTMLElement): void {
  createRoot(root).render(createElement(BootstrapSurface, {surfaceName}));
}
