/**
 * Where a phrase ends: after punctuation, where kana is followed by a new word,
 * with its お or ご, and after an amount (数十万円｜かかる). Not inside a word with
 * kana in it (受け付け、折り返し).
 */
const ENDS = /(?<=[、。])(?!$)|(?<=[ぁ-ん」）])(?<![おご]|受け|折り|打ち|問い|申し|見積)(?=[おご]?[^ぁ-ん、。？！」）・〜※\s])|(?<=円)(?=かか)/;

/**
 * Splits a short Japanese text into its phrases: 「KOMIKOMIが｜提供する｜主な…」.
 * Titles and the centred texts under them break their lines only there, also in
 * browsers that don't know `word-break: auto-phrase` (Safari).
 */
export const phrases = (text: string) => text.split(ENDS);
