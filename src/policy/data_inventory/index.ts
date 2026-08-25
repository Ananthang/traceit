export type DataClass = 
  | 'video'
  | 'audio'
  | 'console'
  | 'networkMetadata'
  | 'networkBodies'
  | 'userActions';

export interface DataInventoryEntry {
  dataClass: DataClass;
  purpose: string;
  defaultState: 'on' | 'off';
  permissions: string[];
  persistence: string;
  transmission: string;
  retention: string;
  thirdParty: string;
  humanAccess: string;
}

export const DATA_INVENTORY: Record<DataClass, DataInventoryEntry> = {
  video: {
    dataClass: 'video',
    purpose: 'Records the visible content of the selected tab or screen to provide visual context for bug reports.',
    defaultState: 'on',
    permissions: ['tabCapture' /* or desktopCapture */],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  },
  audio: {
    dataClass: 'audio',
    purpose: 'Records microphone audio to allow spoken narration during capture.',
    defaultState: 'off',
    permissions: ['tabCapture' /* or microphone */],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  },
  console: {
    dataClass: 'console',
    purpose: 'Captures browser console logs, warnings, and errors to aid in debugging.',
    defaultState: 'on',
    permissions: ['debugger'],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  },
  networkMetadata: {
    dataClass: 'networkMetadata',
    purpose: 'Captures network request URLs, methods, and status codes to diagnose network issues.',
    defaultState: 'on',
    permissions: ['debugger'],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  },
  networkBodies: {
    dataClass: 'networkBodies',
    purpose: 'Captures the request and response bodies of network calls for deep inspection.',
    defaultState: 'off',
    permissions: ['debugger'],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  },
  userActions: {
    dataClass: 'userActions',
    purpose: 'Records clicks, typing, and navigation events to reproduce user steps.',
    defaultState: 'on',
    permissions: ['debugger'],
    persistence: 'Local IndexedDB',
    transmission: 'No automatic transmission. Exported manually by user.',
    retention: 'Until manually deleted or session limits reached.',
    thirdParty: 'None',
    humanAccess: 'Viewable locally in Review and exported Archive.'
  }
};

export const CURRENT_POLICY_VERSION = 1;
