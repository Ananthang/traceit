// Negative fixture (AC 4): the protocol layer depending on browser TYPES
// rather than browser values, which the member-access guard cannot see.
export type BridgeHandler = (event: MessageEvent, view: Window) => void;
