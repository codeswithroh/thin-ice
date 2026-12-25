type Nullable<T> = T | null | undefined
declare function KtSingleton<T>(): T & (abstract new() => any);
export declare class ThinIce {
    constructor(archiveText: string, seasonJson: string, secondDivision: string);
    directoryJson(): string;
    briefJson(requestJson: string): string;
    forecastJson(requestJson: string): string;
    challengeJson(requestJson: string): string;
    update(gamesJson: string, fixturesJson: string): void;
    field(teamsJson: string): void;
}
export declare namespace ThinIce {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ThinIce;
    }
}
export declare class CheckIn {
    constructor(player: number, champion: number, games: number, avoid: boolean);
    get player(): number;
    get champion(): number;
    get games(): number;
    get avoid(): boolean;
}
export declare namespace CheckIn {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => CheckIn;
    }
}
export declare class EnteredGame {
    constructor(won: boolean, picks: Array<number>);
    get won(): boolean;
    get picks(): Array<number>;
}
export declare namespace EnteredGame {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => EnteredGame;
    }
}
export declare class BriefRequest {
    constructor(teams: Array<number>, players: Array<Array<number>>, bestOf: number, beforeSeries: number, day: number, blocks: number, checkIns: Array<CheckIn>, live?: boolean, entered?: Array<EnteredGame>);
    get teams(): Array<number>;
    get players(): Array<Array<number>>;
    get bestOf(): number;
    get beforeSeries(): number;
    get day(): number;
    get blocks(): number;
    get checkIns(): Array<CheckIn>;
    get live(): boolean;
    get entered(): Array<EnteredGame>;
}
export declare namespace BriefRequest {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => BriefRequest;
    }
}
export declare class ChampionOutlook {
    constructor(champion: number, experience: number, scrims: number, lastPlayedDaysAgo: number, byGame: Array<number>, open: Array<number>, lateChance: number);
    get champion(): number;
    get experience(): number;
    get scrims(): number;
    get lastPlayedDaysAgo(): number;
    get byGame(): Array<number>;
    get open(): Array<number>;
    get lateChance(): number;
}
export declare namespace ChampionOutlook {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ChampionOutlook;
    }
}
export declare class SeatView {
    constructor(player: number, role: number, games: number, thin: Array<number>, lateThin: number, champions: Array<ChampionOutlook>);
    get player(): number;
    get role(): number;
    get games(): number;
    get thin(): Array<number>;
    get lateThin(): number;
    get champions(): Array<ChampionOutlook>;
}
export declare namespace SeatView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SeatView;
    }
}
export declare class SideView {
    constructor(team: number, seats: Array<SeatView>, bans: Array<number>);
    get team(): number;
    get seats(): Array<SeatView>;
    get bans(): Array<number>;
}
export declare namespace SideView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SideView;
    }
}
export declare class PracticeStep {
    constructor(player: number, role: number, champion: number, experience: number, lateChance: number, before: number, after: number, thinBefore: Array<number>, thinAfter: Array<number>, sources: SourcesView);
    get player(): number;
    get role(): number;
    get champion(): number;
    get experience(): number;
    get lateChance(): number;
    get before(): number;
    get after(): number;
    get thinBefore(): Array<number>;
    get thinAfter(): Array<number>;
    get sources(): SourcesView;
}
export declare namespace PracticeStep {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => PracticeStep;
    }
}
export declare class SourcesView {
    constructor(worldwide: number, region: number, recent: number, habit: number);
    get worldwide(): number;
    get region(): number;
    get recent(): number;
    get habit(): number;
}
export declare namespace SourcesView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SourcesView;
    }
}
export declare class ScrimView {
    constructor(champions: Array<number>, practice: Array<boolean>, anchor: Array<number>, anchorGames: number);
    get champions(): Array<number>;
    get practice(): Array<boolean>;
    get anchor(): Array<number>;
    get anchorGames(): number;
}
export declare namespace ScrimView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ScrimView;
    }
}
export declare class SkipView {
    constructor(player: number, role: number, champion: number, settled: boolean, experience: number, lateChance: number);
    get player(): number;
    get role(): number;
    get champion(): number;
    get settled(): boolean;
    get experience(): number;
    get lateChance(): number;
}
export declare namespace SkipView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SkipView;
    }
}
export declare class SqueezeView {
    constructor(player: number, role: number, champions: Array<number>, ladder: Array<number>, thinByStep: Array<Array<number>>);
    get player(): number;
    get role(): number;
    get champions(): Array<number>;
    get ladder(): Array<number>;
    get thinByStep(): Array<Array<number>>;
}
export declare namespace SqueezeView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SqueezeView;
    }
}
export declare class DraftedPick {
    constructor(player: number, role: number, champion: number, experience: number, forecastRank: number);
    get player(): number;
    get role(): number;
    get champion(): number;
    get experience(): number;
    get forecastRank(): number;
}
export declare namespace DraftedPick {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => DraftedPick;
    }
}
export declare class PlayedGame {
    constructor(winner: number, picks: Array<DraftedPick>);
    get winner(): number;
    get picks(): Array<DraftedPick>;
}
export declare namespace PlayedGame {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => PlayedGame;
    }
}
export declare class SpendView {
    constructor(champion: number, experience: number, chance: number, price: number);
    get champion(): number;
    get experience(): number;
    get chance(): number;
    get price(): number;
}
export declare namespace SpendView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SpendView;
    }
}
export declare class BanView {
    constructor(player: number, role: number, champion: number, before: number, after: number);
    get player(): number;
    get role(): number;
    get champion(): number;
    get before(): number;
    get after(): number;
}
export declare namespace BanView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => BanView;
    }
}
export declare class NextGameView {
    constructor(game: number, spending: Array<Array<SpendView>>, bans: Array<BanView>, threats: Array<BanView>);
    get game(): number;
    get spending(): Array<Array<SpendView>>;
    get bans(): Array<BanView>;
    get threats(): Array<BanView>;
}
export declare namespace NextGameView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => NextGameView;
    }
}
export declare class BriefView {
    constructor(day: number, bestOf: number, reach: Array<number>, sides: Array<SideView>, plan: Array<PracticeStep>, scrims: Array<ScrimView>, options: Array<PracticeStep>, skips: Array<SkipView>, squeezes: Array<SqueezeView>, played: Array<PlayedGame>, next: Nullable<NextGameView>);
    get day(): number;
    get bestOf(): number;
    get reach(): Array<number>;
    get sides(): Array<SideView>;
    get plan(): Array<PracticeStep>;
    get scrims(): Array<ScrimView>;
    get options(): Array<PracticeStep>;
    get skips(): Array<SkipView>;
    get squeezes(): Array<SqueezeView>;
    get played(): Array<PlayedGame>;
    get next(): Nullable<NextGameView>;
}
export declare namespace BriefView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => BriefView;
    }
}
export declare class TeamView {
    constructor(id: number, name: string, lastDay: number, players: Array<number>, games: number, current: boolean, own: boolean);
    get id(): number;
    get name(): string;
    get lastDay(): number;
    get players(): Array<number>;
    get games(): number;
    get current(): boolean;
    get own(): boolean;
}
export declare namespace TeamView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => TeamView;
    }
}
export declare class PlayerView {
    constructor(id: number, name: string, role: number, team: number, games: number, lastDay: number);
    get id(): number;
    get name(): string;
    get role(): number;
    get team(): number;
    get games(): number;
    get lastDay(): number;
}
export declare namespace PlayerView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => PlayerView;
    }
}
export declare class SeriesView {
    constructor(index: number, day: number, event: number, bestOf: number, teams: Array<number>, wins: Array<number>, players: Array<Array<number>>);
    get index(): number;
    get day(): number;
    get event(): number;
    get bestOf(): number;
    get teams(): Array<number>;
    get wins(): Array<number>;
    get players(): Array<Array<number>>;
}
export declare namespace SeriesView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => SeriesView;
    }
}
export declare class FixtureView {
    constructor(day: number, event: number, bestOf: number, teams: Array<number>);
    get day(): number;
    get event(): number;
    get bestOf(): number;
    get teams(): Array<number>;
}
export declare namespace FixtureView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => FixtureView;
    }
}
export declare class ForecastView {
    constructor(expected: Array<Array<number>>, checked: Array<GameCheck>, error: number);
    get expected(): Array<Array<number>>;
    get checked(): Array<GameCheck>;
    get error(): number;
}
export declare namespace ForecastView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ForecastView;
    }
}
export declare class GameCheck {
    constructor(game: number, picks: number, thin: number, forecast: number);
    get game(): number;
    get picks(): number;
    get thin(): number;
    get forecast(): number;
}
export declare namespace GameCheck {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => GameCheck;
    }
}
export declare class ChallengeRequest {
    constructor(brief: BriefRequest, seat: number, seed: number, bans: Array<Array<number>>, held: Array<number>, odds?: boolean);
    get brief(): BriefRequest;
    get seat(): number;
    get seed(): number;
    get bans(): Array<Array<number>>;
    get held(): Array<number>;
    get odds(): boolean;
}
export declare namespace ChallengeRequest {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ChallengeRequest;
    }
}
export declare class RoundView {
    constructor(risk: number, champion: number, experience: number, fell: boolean, picks: Array<number>);
    get risk(): number;
    get champion(): number;
    get experience(): number;
    get fell(): boolean;
    get picks(): Array<number>;
}
export declare namespace RoundView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => RoundView;
    }
}
export declare class TargetView {
    constructor(champion: number, experience: number, chance: number, riskIfBanned: number);
    get champion(): number;
    get experience(): number;
    get chance(): number;
    get riskIfBanned(): number;
}
export declare namespace TargetView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => TargetView;
    }
}
export declare class ChallengeView {
    constructor(rounds: Array<RoundView>, risk: number, targets: Array<TargetView>, fallChance: number);
    get rounds(): Array<RoundView>;
    get risk(): number;
    get targets(): Array<TargetView>;
    get fallChance(): number;
}
export declare namespace ChallengeView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => ChallengeView;
    }
}
export declare class DirectoryView {
    constructor(champions: Array<string>, events: Array<string>, teams: Array<TeamView>, players: Array<PlayerView>, series: Array<SeriesView>, fixtures: Array<FixtureView>, games: number, seasonStart: number);
    get champions(): Array<string>;
    get events(): Array<string>;
    get teams(): Array<TeamView>;
    get players(): Array<PlayerView>;
    get series(): Array<SeriesView>;
    get fixtures(): Array<FixtureView>;
    get games(): number;
    get seasonStart(): number;
}
export declare namespace DirectoryView {
    /** @deprecated $metadata$ is used for internal purposes, please don't use it in your code, because it can be removed at any moment */
    namespace $metadata$ {
        const constructor: abstract new () => DirectoryView;
    }
}