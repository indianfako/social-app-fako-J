export const OFFICIAL_OZ_AGENDA_2026_11_18 = [
  {
    number: 1,
    title: 'Otvorenie /štátna hymna/',
    subitems: [
      'a/ Oznámenie výsledkov voľby starostu a volieb do OZ a odovzdanie osvedčení o zvolení novozvolenému starostovi a poslancom novozvoleného OZ – predsedníčka miestnej volebnej komisie',
      'b/ Zloženie sľubu novozvoleného starostu, prevzatie insignií, a prevzatie vedenia ustanovujúceho zasadnutia novozvoleným starostom',
      'c/ Zloženie sľubu poslancov novozvoleného OZ',
      'd/ Vystúpenie novozvoleného starostu obce',
    ],
  },
  { number: 2, title: 'Schválenie programu' },
  { number: 3, title: 'Určenie overovateľov a zapisovateľa zápisnice' },
  { number: 4, title: 'Poverenie zástupcu starostu' },
  { number: 5, title: 'Poverenie poslanca OZ, ktorý bude oprávnený zvolávať a viesť zasadnutia OZ' },
  { number: 6, title: 'Voľba mandátovej, návrhovej a volebnej komisie' },
  { number: 7, title: 'Návrh na náhradu platu za nevyčerpanú dovolenku starostu obce' },
  { number: 8, title: 'Určenie platu starostu obce' },
  { number: 9, title: 'Diskusia' },
  { number: 10, title: 'Záver' },
];

export const DEFAULT_COUNCILLORS = Array.from({ length: 9 }, (_, i) => ({
  id: i + 1,
  name: `Poslanec OZ ${i + 1}`,
  present: true,
  vote: 'none',
}));

export const DEFAULT_WATERMARK_CONFIG = {
  showTvLogo: true,
  showMunicipalCrest: true,
  tvLogoScale: 1.0,
  municipalCrestScale: 1.0,
  opacity: 0.95,
};

export const DEFAULT_OZ_SESSION = {
  overlayMode: 'hidden',
  sessionTitle: 'Ustanovujúce zasadnutie Obecného zastupiteľstva obce Plešivec',
  sessionDate: '18.11.2026',
  currentAgendaNumber: 1,
  currentAgendaTitle: OFFICIAL_OZ_AGENDA_2026_11_18[0].title,
  agendaItems: OFFICIAL_OZ_AGENDA_2026_11_18,
  agendaVotes: {},
  councillors: DEFAULT_COUNCILLORS,
  useManualCounts: false,
  manualPresentCount: 9,
  manualVotedCount: 0,
  manualForCount: 0,
  manualAgainstCount: 0,
  manualAbstainCount: 0,
  votingResult: 'auto',
  keepOverlayInCleanScreen: true,
};

export const DEFAULT_RESPONDENT = {
  name: 'Johan Fako',
  role: 'Obecné zastupiteľstvo Plešivec',
  topic: 'Rokovanie Obecného zastupiteľstva v Plešivci',
  active: true,
  keepForViewers: true,
};

export const PRESET_RESPONDENTS = [
  {
    label: 'OZ Plešivec',
    data: {
      name: 'Obecné zastupiteľstvo Plešivec',
      role: 'Priamy prenos zo zasadnutia OZ (9 poslancov)',
      topic: 'Rozhodovanie o obecných záležitostiach a rozvoji obce',
    },
  },
  {
    label: 'Johan Fako',
    data: {
      name: 'Johan Fako',
      role: 'Obyvateľ obce Plešivec',
      topic: 'Rozvoj obce a život občanov v Plešivci',
    },
  },
  {
    label: 'Starosta obce',
    data: {
      name: 'Starosta obce',
      role: 'Obec Plešivec · Vedenie zasadnutia OZ',
      topic: 'Predkladanie návrhov a uznesení obecného zastupiteľstva',
    },
  },
  {
    label: 'Poslanec OZ',
    data: {
      name: 'Poslanec OZ Plešivec',
      role: 'Obecné zastupiteľstvo obce Plešivec',
      topic: 'Rozprava k aktuálnemu bodu programu OZ',
    },
  },
];

export const DEFAULT_TICKER_TEXT =
  'OZ PLEŠIVEC (18.11.2026) • PROGRAM ZASADNUTIA (9 poslancov): 1. Otvorenie /štátna hymna/ · 2. Schválenie programu · 3. Overovatelia a zapisovateľ · 4. Zástupca starostu · 5. Poverenie poslanca OZ · 6. Komisie · 7. Náhrada dovolenky starostu · 8. Plat starostu · 9. Diskusia · 10. Záver';

export function buildAgendaTickerSummary(agendaItems, currentAgendaNumber, sessionDate) {
  const activeItem = agendaItems.find((a) => a.number === currentAgendaNumber);
  const nextItem = agendaItems.find((a) => a.number === currentAgendaNumber + 1);
  const listStr = agendaItems.map((a) => `${a.number}. ${a.title}`).join(' · ');
  const prefix = activeItem
    ? `AKTUÁLNE BOD ${activeItem.number}: ${activeItem.title}${
        nextItem ? ` · NASLEDUJE BOD ${nextItem.number}: ${nextItem.title}` : ''
      }`
    : `OZ PLEŠIVEC (${sessionDate})`;
  return `${prefix} • PROGRAM (${sessionDate}): ${listStr}`;
}

export function computeOzSessionStats(session) {
  if (session.useManualCounts) {
    const presentCount = Math.max(0, Math.min(9, session.manualPresentCount));
    const forCount = Math.max(0, Math.min(9, session.manualForCount));
    const againstCount = Math.max(0, Math.min(9, session.manualAgainstCount));
    const abstainCount = Math.max(0, Math.min(9, session.manualAbstainCount));
    const votedCount = Math.max(0, Math.min(9, session.manualVotedCount));
    const absentCount = Math.max(0, 9 - presentCount);
    const autoResult =
      votedCount === 0
        ? 'active'
        : forCount > Math.floor(presentCount / 2)
        ? 'approved'
        : 'rejected';
    const result = session.votingResult === 'auto' ? autoResult : session.votingResult;
    return {
      totalCouncillors: 9,
      presentCount,
      absentCount,
      votedCount,
      forCount,
      againstCount,
      abstainCount,
      notVotedCount: Math.max(0, presentCount - votedCount),
      quorumMet: presentCount >= 5,
      result,
    };
  }

  const presentCouncillors = session.councillors.filter((c) => c.present);
  const presentCount = presentCouncillors.length;
  const absentCount = session.councillors.length - presentCount;
  const forCount = presentCouncillors.filter((c) => c.vote === 'for').length;
  const againstCount = presentCouncillors.filter((c) => c.vote === 'against').length;
  const abstainCount = presentCouncillors.filter((c) => c.vote === 'abstain').length;
  const votedCount = forCount + againstCount + abstainCount;
  const notVotedCount = Math.max(0, presentCount - votedCount);

  const autoResult =
    votedCount === 0
      ? 'active'
      : forCount > Math.floor(presentCount / 2)
      ? 'approved'
      : 'rejected';

  const result = session.votingResult === 'auto' ? autoResult : session.votingResult;

  return {
    totalCouncillors: session.councillors.length,
    presentCount,
    absentCount,
    votedCount,
    forCount,
    againstCount,
    abstainCount,
    notVotedCount,
    quorumMet: presentCount >= 5,
    result,
  };
}

export function buildSnapshotForAgenda(session, councillors) {
  const mergedSession = { ...session, councillors };
  const stats = computeOzSessionStats(mergedSession);
  const memberVotes = {};
  councillors.forEach((c) => {
    memberVotes[c.id] = c.present ? c.vote : 'none';
  });

  return {
    agendaNumber: session.currentAgendaNumber,
    agendaTitle: session.currentAgendaTitle,
    presentCount: stats.presentCount,
    votedCount: stats.votedCount,
    forCount: stats.forCount,
    againstCount: stats.againstCount,
    abstainCount: stats.abstainCount,
    result: stats.result,
    memberVotes,
    updatedAt: new Date().toLocaleTimeString('sk-SK'),
  };
}

export function transitionAgendaItem(prev, targetNumber, targetTitle) {
  const items =
    prev.agendaItems && prev.agendaItems.length > 0
      ? prev.agendaItems
      : OFFICIAL_OZ_AGENDA_2026_11_18;
  const found = items.find((i) => i.number === targetNumber);
  const nextTitle = targetTitle ?? found?.title ?? `Bod programu č. ${targetNumber}`;

  const currentSnapshot = buildSnapshotForAgenda(prev, prev.councillors);
  const nextAgendaVotes = {
    ...(prev.agendaVotes || {}),
    [prev.currentAgendaNumber]: currentSnapshot,
  };

  if (targetNumber === prev.currentAgendaNumber) {
    return {
      ...prev,
      currentAgendaTitle: nextTitle,
      agendaVotes: nextAgendaVotes,
    };
  }

  const targetSnap = nextAgendaVotes[targetNumber];
  const nextCouncillors = prev.councillors.map((c) => ({
    ...c,
    vote: c.present ? targetSnap?.memberVotes?.[c.id] ?? 'none' : 'none',
  }));

  return {
    ...prev,
    currentAgendaNumber: targetNumber,
    currentAgendaTitle: nextTitle,
    agendaVotes: nextAgendaVotes,
    councillors: nextCouncillors,
    manualVotedCount: targetSnap ? targetSnap.votedCount : 0,
    manualForCount: targetSnap ? targetSnap.forCount : 0,
    manualAgainstCount: targetSnap ? targetSnap.againstCount : 0,
    manualAbstainCount: targetSnap ? targetSnap.abstainCount : 0,
    votingResult: 'auto',
  };
}

export function toggleMemberPresenceInSession(prev, id) {
  const nextCouncillors = prev.councillors.map((c) => {
    if (c.id !== id) return c;
    const nextPresent = !c.present;
    return {
      ...c,
      present: nextPresent,
      vote: nextPresent ? c.vote : 'none',
    };
  });
  const updated = { ...prev, useManualCounts: false, councillors: nextCouncillors };
  const snap = buildSnapshotForAgenda(updated, nextCouncillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}

export function setMemberVoteInSession(prev, id, vote) {
  const nextCouncillors = prev.councillors.map((c) =>
    c.id === id ? { ...c, present: true, vote } : c
  );
  const updated = { ...prev, useManualCounts: false, councillors: nextCouncillors };
  const snap = buildSnapshotForAgenda(updated, nextCouncillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}

export function setAllMembersPresentInSession(prev, present) {
  const nextCouncillors = prev.councillors.map((c) => ({
    ...c,
    present,
    vote: present ? c.vote : 'none',
  }));
  const updated = {
    ...prev,
    useManualCounts: false,
    manualPresentCount: present ? 9 : 0,
    councillors: nextCouncillors,
  };
  const snap = buildSnapshotForAgenda(updated, nextCouncillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}

export function setAllPresentForInSession(prev) {
  const nextCouncillors = prev.councillors.map((c) => ({
    ...c,
    vote: c.present ? 'for' : 'none',
  }));
  const updated = { ...prev, useManualCounts: false, councillors: nextCouncillors };
  const snap = buildSnapshotForAgenda(updated, nextCouncillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}

export function resetAllVotesInSession(prev) {
  const nextCouncillors = prev.councillors.map((c) => ({ ...c, vote: 'none' }));
  const updated = {
    ...prev,
    manualVotedCount: 0,
    manualForCount: 0,
    manualAgainstCount: 0,
    manualAbstainCount: 0,
    votingResult: 'auto',
    councillors: nextCouncillors,
  };
  const snap = buildSnapshotForAgenda(updated, nextCouncillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}

export function adjustManualCountInSession(prev, field, delta) {
  const nextVal = Math.max(0, Math.min(9, prev[field] + delta));
  const updated = {
    ...prev,
    useManualCounts: true,
    [field]: nextVal,
  };
  if (
    field === 'manualForCount' ||
    field === 'manualAgainstCount' ||
    field === 'manualAbstainCount'
  ) {
    updated.manualVotedCount = Math.min(
      9,
      updated.manualForCount + updated.manualAgainstCount + updated.manualAbstainCount
    );
  }
  const snap = buildSnapshotForAgenda(updated, updated.councillors);
  return {
    ...updated,
    agendaVotes: { ...(prev.agendaVotes || {}), [prev.currentAgendaNumber]: snap },
  };
}
