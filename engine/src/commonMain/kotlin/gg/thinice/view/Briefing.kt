package gg.thinice.view

import gg.thinice.forecast.Ledger
import gg.thinice.forecast.MAX_GAMES
import gg.thinice.forecast.Matchup
import gg.thinice.forecast.Outlook
import gg.thinice.forecast.ROSTER_A
import gg.thinice.forecast.ROSTER_B
import gg.thinice.forecast.Score
import gg.thinice.forecast.Seat
import gg.thinice.forecast.Side
import gg.thinice.forecast.Simulation
import gg.thinice.model.Archive
import gg.thinice.model.MISSING
import gg.thinice.model.ROLES
import gg.thinice.model.Season
import gg.thinice.model.Series
import gg.thinice.planner.Challenge
import gg.thinice.planner.ESTABLISHED_GAMES
import gg.thinice.planner.Exposure
import gg.thinice.planner.NextGamePlanner
import gg.thinice.planner.PracticeChoice
import gg.thinice.planner.PracticePlanner
import gg.thinice.planner.PressurePlanner
import gg.thinice.planner.Scrim
import gg.thinice.planner.ScrimScheduler
import gg.thinice.planner.SkipReason
import gg.thinice.planner.lateChecks

class Briefing(private val archive: Archive, private val season: Season? = null) {
    private var ledger = Ledger(archive.catalog)
    private var recorded = 0

    fun brief(request: BriefRequest): BriefView {
        val replayed = archive.series.getOrNull(request.beforeSeries)
        val day = dayOf(request, replayed)
        val opening = adjusted(openingOf(request, replayed), request.checkIns)
        val matchup = resumed(opening, request.entered)
        val exposure = Exposure(matchup, Simulation(matchup, RUNS, SEED), request.bestOf)
        val planner = PracticePlanner(exposure, ROSTER_A)
        val plan = planner.plan(request.blocks)
        return BriefView(
            day = day,
            bestOf = request.bestOf,
            reach = exposure.reach.toTypedArray(),
            sides = matchup.sides.mapIndexed { index, side -> sideView(side, index * ROLES, exposure, day, request.checkIns) }.toTypedArray(),
            plan = plan.map { stepView(it, exposure, day) }.toTypedArray(),
            scrims = ScrimScheduler(matchup.sides.first().seats, ledger.pairings).schedule(plan).map(::scrimView).toTypedArray(),
            options = planner.options.values.flatten().map { stepView(it, exposure, day) }.toTypedArray(),
            skips = ROSTER_A.flatMap { planner.skips(it, recentPicks(exposure.seat(it), day)) }
                .map { SkipView(exposure.seat(it.seat).player, it.seat, it.champion, it.reason == SkipReason.SETTLED, it.experience, it.lateChance) }
                .toTypedArray(),
            squeezes = PressurePlanner(exposure, ROSTER_B).squeezes(SQUEEZE_DEPTH).map {
                SqueezeView(
                    exposure.seat(it.seat).player,
                    it.seat - ROLES,
                    it.champions.toTypedArray(),
                    it.ladder.toTypedArray(),
                    it.thinByStep.map(DoubleArray::toTypedArray).toTypedArray()
                )
            }.toTypedArray(),
            played = replayed?.takeIf { it.teams.toSet() == request.teams.toSet() }?.let { playedGames(it, matchup, exposure) }.orEmpty().toTypedArray(),
            next = if (request.live && exposure.isOpen) nextGame(exposure) else null,
        )
    }

    fun forecast(request: BriefRequest): ForecastView {
        val replayed = archive.series.getOrNull(request.beforeSeries)
        val matchup = openingOf(request, replayed)
        val simulation = Simulation(matchup, FORECAST_RUNS, SEED)
        val outlooks = matchup.seats.indices.map(simulation::outlook)
        val checks = replayed?.let { series ->
            outlooks.flatMapIndexed { index, outlook -> if (isEstablished(matchup.seats[index])) lateChecks(matchup, index, outlook, series) else emptyList() }
        }.orEmpty()
        return ForecastView(
            expected = outlooks.chunked(ROLES) { side -> Array(request.bestOf) { game -> side.sumOf { it.thin[game] } } }.toTypedArray(),
            checked = checks.groupBy { it.game }.map { [game, picks] -> GameCheck(game, picks.size, picks.count { it.thin }, picks.sumOf { it.forecast }) }
                .toTypedArray(),
            error = checks.sumOf { it.error },
        )
    }

    fun challenge(request: ChallengeRequest): ChallengeView {
        val challenge = Challenge(adjusted(openingOf(request.brief, null), request.brief.checkIns), request.seat, request.seed)
        val bans = request.bans.map { it.toSet() }
        val rounds = challenge.play(bans)
        val standoff = if (rounds.size < MAX_GAMES && rounds.none { it.fell }) challenge.standoff(rounds, request.held.toSet()) else null
        return ChallengeView(
            rounds = rounds.map { RoundView(it.risk, it.champion, it.experience, it.fell, it.picks.toTypedArray()) }.toTypedArray(),
            risk = standoff?.risk ?: rounds.last().risk,
            targets = standoff?.targets.orEmpty().map { TargetView(it.champion, it.experience, it.chance, it.riskIfBanned) }.toTypedArray(),
            fallChance = if (request.odds) challenge.fallChance(bans) else 0.0,
        )
    }

    private fun isEstablished(seat: Seat) = ledger.appearancesOf(seat.player).size >= ESTABLISHED_GAMES

    private fun dayOf(request: BriefRequest, replayed: Series?): Double = replayed?.day ?: maxOf(request.day, archive.series.last().day)

    private fun openingOf(request: BriefRequest, replayed: Series?): Matchup {
        advanceTo(replayed?.index ?: archive.series.size)
        return Matchup.of(ledger, dayOf(request, replayed), request.teams.toList(), request.players.map { it.toList() })
    }

    private fun resumed(matchup: Matchup, entered: Array<EnteredGame>): Matchup {
        if (entered.isEmpty()) return matchup
        val wins = entered.count { it.won }
        val spent = entered.flatMap { it.picks.toList() }.filter { it != MISSING }.toSet()
        return matchup.after(Score(wins, entered.size - wins), spent)
    }

    private fun nextGame(exposure: Exposure): NextGameView {
        val planner = NextGamePlanner(exposure)
        return NextGameView(
            game = exposure.matchup.score.played,
            spending = exposure.matchup.seats.mapIndexed { index, seat ->
                planner.spending(index).map { SpendView(it.champion, seat.experience[it.champion], it.chance, it.price) }.toTypedArray()
            }.toTypedArray(),
            bans = banViews(ROSTER_B, planner, exposure),
            threats = banViews(ROSTER_A, planner, exposure),
        )
    }

    private fun banViews(roster: IntRange, planner: NextGamePlanner, exposure: Exposure): Array<BanView> = planner.bans(roster, LISTED_BANS).map {
        val seat = exposure.seat(it.seat)
        BanView(seat.player, seat.role, it.champion, it.before, it.after)
    }.toTypedArray()

    private fun advanceTo(index: Int) {
        if (index < recorded) {
            ledger = Ledger(archive.catalog)
            recorded = 0
        }
        while (recorded < index) {
            ledger.record(archive.series[recorded++])
            if (recorded == season?.firstSeries) season.priors.forEach(ledger::recordPrior)
        }
    }

    private fun adjusted(matchup: Matchup, checkIns: Array<CheckIn>): Matchup {
        if (checkIns.isEmpty()) return matchup
        val byPlayer = checkIns.groupBy { it.player }
        val sides = matchup.sides.map { side -> Side(side.team, side.seats.map { seat -> byPlayer[seat.player].orEmpty().fold(seat, ::applied) }, side.bans) }
        return Matchup(sides, matchup.gameWinChance, matchup.score)
    }

    private fun applied(seat: Seat, checkIn: CheckIn): Seat =
        if (checkIn.avoid) seat.without(checkIn.champion) else seat.practise(checkIn.champion, checkIn.games)

    private fun sideView(side: Side, offset: Int, exposure: Exposure, day: Double, checkIns: Array<CheckIn>) = SideView(
        team = side.team,
        seats = side.seats.mapIndexed { role, seat -> seatView(seat, exposure.outlook(offset + role), exposure, day, checkIns) }.toTypedArray(),
        bans = side.bans.indices.sortedByDescending { side.bans[it] }.take(LISTED_BANS).toTypedArray(),
    )

    private fun seatView(seat: Seat, outlook: Outlook, exposure: Exposure, day: Double, checkIns: Array<CheckIn>): SeatView {
        val history = ledger.appearancesOf(seat.player)
        val lastPlayed = history.groupingBy { it.champion }.fold(0.0) { latest, played -> maxOf(latest, played.day) }
        val stage = ledger.experienceOf(seat.player)
        val listed = seat.pool.indices.filter { champion -> outlook.picks.any { it[champion] >= LISTED_CHANCE } || stage[champion] > 0 }
        return SeatView(
            player = seat.player,
            role = seat.role,
            games = history.size,
            thin = outlook.thin.toTypedArray(),
            lateThin = exposure.lateThin(outlook),
            champions = listed.map { champion ->
                ChampionOutlook(
                    champion = champion,
                    experience = stage[champion],
                    scrims = checkIns.filter { it.player == seat.player && it.champion == champion }.sumOf { it.games },
                    lastPlayedDaysAgo = lastPlayed[champion]?.let { (day - it).toInt() } ?: NEVER,
                    byGame = Array(MAX_GAMES) { outlook.picks[it][champion] },
                    open = Array(MAX_GAMES) { outlook.open[it][champion] },
                    lateChance = exposure.lateChance(outlook, champion),
                )
            }.sortedByDescending { it.lateChance }.toTypedArray(),
        )
    }

    private fun stepView(choice: PracticeChoice, exposure: Exposure, day: Double): PracticeStep {
        val seat = exposure.seat(choice.seat)
        val [worldwide, region, recent, habit] = ledger.affinityOf(seat.player, seat.role, day).sharesOf(choice.champion)
        return PracticeStep(
            seat.player,
            seat.role,
            choice.champion,
            seat.experience[choice.champion],
            choice.lateChance,
            choice.before,
            choice.after,
            choice.thinBefore.toTypedArray(),
            choice.thinAfter.toTypedArray(),
            SourcesView(worldwide, region, recent, habit),
        )
    }

    private fun scrimView(scrim: Scrim) = ScrimView(
        champions = scrim.slots.map { it.champion }.toTypedArray(),
        practice = scrim.slots.map { it.practice }.toTypedArray(),
        anchor = scrim.anchor.toList().toTypedArray(),
        anchorGames = ledger.pairings.gamesTogether(scrim.anchor.first, scrim.anchor.second),
    )

    private fun recentPicks(seat: Seat, day: Double): Map<Int, Int> =
        ledger.appearancesOf(seat.player).filter { day - it.day <= RECENT_DAYS }.groupingBy { it.champion }.eachCount()

    private fun playedGames(series: Series, matchup: Matchup, exposure: Exposure): List<PlayedGame> {
        val seats = matchup.seats.withIndex().associateBy { it.value.player }
        return series.games.mapIndexed { number, game ->
            val picks = matchup.sides.flatMap { side ->
                val lineup = game.lineupOf(side.team)
                lineup.players.mapIndexed { role, player ->
                    val champion = lineup.picks[role]
                    val seat = seats[player]
                    val chances = seat?.let { exposure.outlook(it.index).picks[number] }
                    val rank = chances?.count { it > chances[champion] }?.plus(1) ?: NEVER
                    DraftedPick(player, role, champion, ledger.experienceOf(player)[champion], rank)
                }
            }
            PlayedGame(game.winner, picks.toTypedArray())
        }
    }

    private companion object {
        const val RUNS = 400
        const val FORECAST_RUNS = 200
        const val SEED = 20260113
        const val RECENT_DAYS = 90.0
        const val LISTED_BANS = 6
        const val LISTED_CHANCE = 0.01
        const val SQUEEZE_DEPTH = 3
        const val NEVER = -1
    }
}
