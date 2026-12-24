const ENDPOINT = 'https://lol.fandom.com/api.php'
const STORAGE_KEY = 'thin-ice:feed'
const FRESH_FOR_MS = 60 * 60 * 1000
const PATIENCE_MS = 15_000
const PAGE = 500
const MAX_PAGES = 4

const LEAGUES = [
  'League of Legends Championship Series',
  'LoL EMEA Championship',
  'LoL Champions Korea',
  'Tencent LoL Pro League',
  'League of Legends Championship Pacific',
  'Circuit Brazilian League of Legends',
  'Demacia Cup',
  'KeSPA Cup',
  'First Stand',
  'Mid-Season Invitational',
  'Esports World Cup',
  'World Championship',
]

const GAME_FIELDS = ['MatchId', 'Tournament', 'DateTime_UTC', 'Team1', 'Team2', 'WinTeam', 'Team1Picks', 'Team2Picks', 'Team1Bans', 'Team2Bans', 'Team1Players', 'Team2Players', 'N_GameInMatch']

type Row = Record<string, string | null>
export type Feed = { games: Row[]; fixtures: Row[]; checkedAt: number }

const inLeagues = `T.League IN (${LEAGUES.map((league) => `'${league}'`).join(',')})`
const timestamp = (ms: number) => new Date(ms).toISOString().slice(0, 19).replace('T', ' ')

const query = async (params: Record<string, string>, offset = 0): Promise<Row[]> => {
  const search = new URLSearchParams({ action: 'cargoquery', format: 'json', origin: '*', limit: String(PAGE), offset: String(offset), ...params })
  const response = await fetch(`${ENDPOINT}?${search}`, { signal: AbortSignal.timeout(PATIENCE_MS) })
  const body = (await response.json()) as { cargoquery?: { title: Row }[]; error?: { info: string } }
  if (!body.cargoquery) throw new Error(body.error?.info ?? `Leaguepedia answered ${response.status}`)
  return body.cargoquery.map(({ title }) => title)
}

const queryAll = async (params: Record<string, string>, page = 0): Promise<Row[]> => {
  const rows = await query(params, page * PAGE)
  return rows.length === PAGE && page + 1 < MAX_PAGES ? [...rows, ...(await queryAll(params, page + 1))] : rows
}

const gamesSince = (ms: number) =>
  queryAll({
    tables: 'ScoreboardGames=SG,MatchSchedule=MS,Tournaments=T',
    join_on: 'SG.MatchId=MS.MatchId,SG.OverviewPage=T.OverviewPage',
    fields: [...GAME_FIELDS.map((field) => `SG.${field}`), 'MS.BestOf'].join(','),
    where: `SG.DateTime_UTC>'${timestamp(ms)}' AND ${inLeagues}`,
    order_by: 'SG.DateTime_UTC',
  })

const upcoming = () =>
  query({
    tables: 'MatchSchedule=MS,Tournaments=T',
    join_on: 'MS.OverviewPage=T.OverviewPage',
    fields: 'T.Name=Tournament,MS.DateTime_UTC,MS.Team1,MS.Team2,MS.BestOf',
    where: `MS.DateTime_UTC>'${timestamp(Date.now())}' AND MS.Winner IS NULL AND MS.Team1!='TBD' AND MS.Team2!='TBD' AND ${inLeagues}`,
    order_by: 'MS.DateTime_UTC',
  })

const readStored = (): Feed | undefined => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') ?? undefined
  } catch {
    return undefined
  }
}

const store = (feed: Feed) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(feed))
  } catch {
    localStorage.removeItem(STORAGE_KEY)
  }
  return feed
}

const isPlayable = ({ BestOf, 'DateTime UTC': date }: Row) => Boolean(BestOf && date)

export const readFeed = async (since: number): Promise<Feed> => {
  const stored = readStored()
  if (stored && Date.now() - stored.checkedAt < FRESH_FOR_MS) return stored
  try {
    const [games, fixtures] = [await gamesSince(since), await upcoming()]
    return store({ games: games.filter(isPlayable), fixtures: fixtures.filter(isPlayable), checkedAt: Date.now() })
  } catch (error) {
    if (stored) return stored
    throw error
  }
}
