// Negative fixture (AC 4): a second protocol owner outside src/protocol.
export const COMMAND_DISCRIMINANTS = ['session.start'];

export interface CompetingEnvelope {
  version: number;
}

export const rawMessage = {
  protocol_version: 1,
  message_type: 'command',
  discriminant: 'session.start',
};
