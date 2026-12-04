/**
 * Accent-folded text match that also accepts a typo or a swapped pair of
 * letters. Every word of the query has to hit the name or the tagline.
 */

const FOLD_FROM = 'áàäâãéèëêíìïîóòöôõúùüûñç'
const FOLD_TO = 'aaaaaeeeeiiiiooooouuuunc'

export function foldText(value: string): string {
  let out = ''
  for (const ch of value.toLocaleLowerCase('es')) {
    const i = FOLD_FROM.indexOf(ch)
    out += i === -1 ? ch : FOLD_TO[i]
  }
  return out
}

function maxEdits(word: string): number {
  // One edit on short words already matches unrelated terms ("operia" ~ "operar").
  if (word.length < 5) return 0
  if (word.length < 8) return 1
  return 2
}

/** Damerau-Levenshtein, capped so a distant pair stops early. */
function editDistance(a: string, b: string, max: number): number {
  if (a === b) return 0
  if (Math.abs(a.length - b.length) > max) return max + 1

  const rows = a.length + 1
  const cols = b.length + 1
  const dp: number[][] = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0),
  )
  for (let i = 0; i < rows; i++) dp[i][0] = i
  for (let j = 0; j < cols; j++) dp[0][j] = j

  for (let i = 1; i < rows; i++) {
    let rowMin = max + 1
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      )
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1)
      }
      dp[i][j] = best
      if (best < rowMin) rowMin = best
    }
    if (rowMin > max) return max + 1
  }
  return dp[a.length][b.length]
}

function wordHits(word: string, haystack: string): boolean {
  if (haystack.includes(word)) return true
  const max = maxEdits(word)
  if (max === 0) return false
  const tokens = haystack.split(/[^a-z0-9]+/)
  return tokens.some((token) => {
    if (!token || Math.abs(token.length - word.length) > max) return false
    return editDistance(word, token, max) <= max
  })
}

export function matchesFuzzyQuery(
  query: string,
  ...fields: Array<string | null | undefined>
): boolean {
  const words = foldText(query).split(' ').filter(Boolean)
  if (words.length === 0) return true
  const haystacks = fields
    .filter(
      (field): field is string => typeof field === 'string' && field.length > 0,
    )
    .map(foldText)
  return words.every((word) =>
    haystacks.some((haystack) => wordHits(word, haystack)),
  )
}
