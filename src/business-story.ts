import { overhead, type Career } from './engine.ts'

export function businessStage(game: Career) {
 const weeks = game.history.slice(-3)
 const profit = weeks.reduce((total, week) => total + week.profit, 0)
 const buffer = game.cash / overhead(game)
 const satisfaction = game.run?.satisfaction ?? Math.round((game.trust + game.quality) / 2)
 if ((game.expansion?.branches??0)>=3&&game.city?.branch&&game.expanded&&game.staff>=3&&buffer>=8&&profit>=6000&&satisfaction>=82) return 6
 if (game.expanded && game.staff >= 3 && weeks.length === 3 && profit >= 6000 && buffer >= 8 && satisfaction >= 82) return 5
 if (game.expanded && game.staff >= 2 && profit >= 3200 && buffer >= 5 && game.trust >= 78) return 4
 if (game.staff >= 1 && weeks.length >= 2 && profit >= 1000 && buffer >= 3 && game.trust >= 70) return 3
 if (weeks.some(week => week.sold > 0) && profit > 0 && buffer >= 2) return 2
 return 1
}

export const stageNames = ['Rented shop', 'Small business', 'Established business', 'Flagship', 'National brand', 'Business empire'] as const

export function recovered(game: Career) {
 return game.history.slice(0, -1).some(week => week.endCash < overhead(game) && week.profit < 0)
  && game.cash >= 3 * overhead(game) && game.history.slice(-2).every(week => week.profit > 0)
}
