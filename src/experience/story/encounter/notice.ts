import { create } from 'zustand';

/** Whether the witness has looked up from the work yet, and how long the line is that follows. */
export const useNotice = create<{ met: string | null; length: number }>(() => ({ met: null, length: 0 }));
export const meetingKey = (visit: string | null, beat: string | null) => `${visit}/${beat}`;
