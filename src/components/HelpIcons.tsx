// Jednoduché čárové ikony pro nápovědu (místo emoji), kreslené stejně jako vzor v pozadí chatu.
const P: Record<string, string> = {
  key: 'M14.5 4a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM10.6 13.4 3 21m3.5-3.5 2.5 2.5M5 19l2 2M14.5 7.5h.01',
  paw: 'M12 13c-3 0-5.5 2.6-5.5 5 0 1.6 1.3 2.5 2.8 2.2 1-.2 1.8-.7 2.7-.7s1.7.5 2.7.7c1.5.3 2.8-.6 2.8-2.2 0-2.4-2.5-5-5.5-5ZM8.5 5.5a1.8 2.3 0 1 0 0 .01M15.5 5.5a1.8 2.3 0 1 0 0 .01M4.5 10a1.7 2.1 0 1 0 0 .01M19.5 10a1.7 2.1 0 1 0 0 .01',
  chili: 'M17 6c2 1.5 2.5 4 1.5 7-1.6 4.7-6.4 7.8-12.5 8 4-2.5 6-5.5 6.8-9.5.5-2.7 2.2-5 4.2-5.5ZM17 6c0-1.5.8-2.6 2-3',
  dice: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.5 8.5h.01M15.5 8.5h.01M12 12h.01M8.5 15.5h.01M15.5 15.5h.01',
  book: 'M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5ZM12 6.5v13',
  hourglass: 'M6.5 3h11M6.5 21h11M7.5 3c0 4.5 4.5 6 4.5 9s-4.5 4.5-4.5 9M16.5 3c0 4.5-4.5 6-4.5 9s4.5 4.5 4.5 9M9.5 18.5h5',
  lock: 'M6 10.5h12a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8.5a1 1 0 0 1 1-1ZM8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5',
  bell: 'M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2ZM10 20.5a2 2 0 0 0 4 0',
};
export const HelpIcon = ({ name }: { name: string }) => (
  <svg viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={P[name]} />
  </svg>
);
