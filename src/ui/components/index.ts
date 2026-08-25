/**
 * State-free composite seams for Tracet UI (AD-18).
 *
 * Composites live in `src/ui/components/` and build on the approved primitives
 * and native controls. They own presentation and behavior composition only;
 * product state remains in use-cases/projections. Story 1.3 establishes the
 * barrel import seam; later stories add the actual composite implementations
 * (WorkspaceShell, SessionTable, RecorderControlBar, ReviewWorkspace, etc.)
 * that the DESIGN.md `Components` table names.
 *
 * Barrel re-export so product surfaces import composites from one location:
 *   import {WorkspaceShell} from '../components';
 *
 * Not exported yet: every composite in the DESIGN.md table is owned by a later
 * story. This barrel publishes the existing scaffold surface only.
 */

export {BootstrapSurface, mountSurface, requireRoot} from './bootstrap_surface';
export {
  VIEWER_CAPABILITY_CONTRACT,
  type UiCapabilityContract,
} from '../capabilities/contract';

export {RecorderControlBar, type RecorderControlBarProps} from './recorder_control_bar';

export {CaptureHealthPopover, StateIndicator} from './capture_health';
