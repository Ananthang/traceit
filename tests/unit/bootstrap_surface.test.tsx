import {render, screen} from '@testing-library/react';
import {beforeEach, describe, expect, test, vi} from 'vitest';

const rootRender = vi.hoisted(() => vi.fn());
const createRoot = vi.hoisted(() => vi.fn(() => ({render: rootRender})));

vi.mock('react-dom/client', () => ({createRoot}));

import {
  BootstrapSurface,
  mountSurface,
  requireRoot,
} from '../../src/ui/components/bootstrap_surface';

describe('AC-2 shared bootstrap surface', () => {
  beforeEach(() => {
    createRoot.mockClear();
    rootRender.mockClear();
    document.body.innerHTML = '';
  });

  test('renders local semantic bootstrap content', () => {
    render(<BootstrapSurface surfaceName="Popup" />);
    const main = screen.getByRole('main');
    expect(main).toHaveAccessibleName('Popup');
    expect(
      screen.getByRole('heading', {level: 1, name: 'Popup'}),
    ).toBeInTheDocument();
    expect(screen.getByText('Tracet bootstrap is ready.')).toBeInTheDocument();
  });

  test('requires a declared root', () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.append(root);
    expect(requireRoot(document)).toBe(root);

    root.remove();
    expect(() => requireRoot(document)).toThrow('TRACET_ROOT_MISSING');
  });

  test('mounts every independent React entry', async () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.append(root);

    await import('../../src/app/popup/main');
    await import('../../src/app/workspace/main');
    await import('../../src/app/settings/main');
    await import('../../src/app/viewer/main');

    expect(createRoot).toHaveBeenCalledTimes(4);
    expect(rootRender).toHaveBeenCalledTimes(4);
    // Every surface must mount into the declared root, not a detached node.
    expect(createRoot).toHaveBeenCalledWith(root);
  });

  test('mounts an explicitly supplied surface', () => {
    const root = document.createElement('div');
    mountSurface('Test', root);
    expect(createRoot).toHaveBeenCalledWith(root);
    expect(rootRender).toHaveBeenCalledOnce();
  });
});
