export type VerifiedAtsBoard = {
  id: string;
  provider: "greenhouse" | "lever" | "ashby";
  board: string;
  companyName: string;
  careersUrl: string;
  verificationSource: string;
  verifiedOn: string;
  active: boolean;
  statusReason?: string;
  lastQueriedOn: string;
};

/** Local allowlist of public company boards verified by a bounded read-only probe. */
const VERIFIED_ATS_BOARDS: readonly VerifiedAtsBoard[] = [
  {
    id: "gitlab",
    provider: "greenhouse",
    board: "gitlab",
    companyName: "GitLab",
    careersUrl: "https://about.gitlab.com/jobs/",
    verificationSource: "https://boards-api.greenhouse.io/v1/boards/gitlab/jobs?content=true",
    verifiedOn: "2026-11-19",
    active: true,
    lastQueriedOn: "2026-11-19",
  },
  {
    id: "stripe",
    provider: "greenhouse",
    board: "stripe",
    companyName: "Stripe",
    careersUrl: "https://stripe.com/careers",
    verificationSource: "https://boards-api.greenhouse.io/v1/boards/stripe/jobs?content=true",
    verifiedOn: "2026-11-19",
    active: false,
    statusReason: "Respuesta content=true supera el limite local de 4 MB",
    lastQueriedOn: "2026-11-19",
  },
  {
    id: "cloudflare",
    provider: "greenhouse",
    board: "cloudflare",
    companyName: "Cloudflare",
    careersUrl: "https://www.cloudflare.com/careers/jobs/",
    verificationSource: "https://boards-api.greenhouse.io/v1/boards/cloudflare/jobs?content=true",
    verifiedOn: "2026-11-19",
    active: false,
    statusReason: "Respuesta content=true supera el limite local de 4 MB",
    lastQueriedOn: "2026-11-19",
  },
  {
    id: "asana",
    provider: "greenhouse",
    board: "asana",
    companyName: "Asana",
    careersUrl: "https://asana.com/jobs",
    verificationSource: "https://boards-api.greenhouse.io/v1/boards/asana/jobs?content=true",
    verifiedOn: "2026-11-19",
    active: true,
    lastQueriedOn: "2026-11-19",
  },
  {
    id: "caseware",
    provider: "lever",
    board: "caseware",
    companyName: "Caseware",
    careersUrl: "https://jobs.lever.co/caseware",
    verificationSource: "https://api.lever.co/v0/postings/caseware?mode=json&skip=0&limit=1",
    verifiedOn: "2026-11-19",
    active: true,
    lastQueriedOn: "2026-11-19",
  },
  {
    id: "linear",
    provider: "ashby",
    board: "linear",
    companyName: "Linear",
    careersUrl: "https://linear.app/careers",
    verificationSource: "https://api.ashbyhq.com/posting-api/job-board/linear",
    verifiedOn: "2026-11-19",
    active: true,
    lastQueriedOn: "2026-11-19",
  },
];

export function listVerifiedAtsBoards(): readonly VerifiedAtsBoard[] {
  return VERIFIED_ATS_BOARDS;
}

export function resolveVerifiedAtsBoard(id: string): { source: VerifiedAtsBoard["provider"]; board: string } {
  const board = VERIFIED_ATS_BOARDS.find((entry) => entry.id === id);
  if (!board) throw new Error(`Tablero verificado inexistente: ${id}`);
  if (!board.active) throw new Error(`Tablero verificado inactivo: ${id}`);
  return { source: board.provider, board: board.board };
}
