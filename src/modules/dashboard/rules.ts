/**
 * An object that defines Regex tests for French typography.
 * Fields: id (string), message (string), test (string => boolean)
 * 
 * WARNING: THESE OPERATIONS ARE APPLIED IN ORDER, 
 * DO NOT CHANGE ORDER UNLESS YOU KNOW WHAT YOU ARE DOING.
 * 
 */

const nbsp = "\u00a0"

export type TypographyRule = {
    id: string,
    class: "error" | "warning",
    message: string,
    test: (text: string) => boolean,
    fix?: (text: string) => string
}

// Book name (optional leading 1/2/3), chapter, colon, verse
const SCRIPTURE_RE =
    /\b((?:[123][ \t\u00A0\u202F]+)?[A-Za-zÀ-ÿ]+(?:[ \t\u00A0\u202F]+[A-Za-zÀ-ÿ]+)*)[ \t\u00A0\u202F]+(\d+)[ \t\u00A0\u202F]*:[ \t\u00A0\u202F]*(\d+)\b/g

const scriptureReplacement = `$1${nbsp}$2${nbsp}:${nbsp}$3`

const ELLIPSIS_RE =
    /(?<=[A-Za-zÀ-ÿ0-9])\s*(?:\[\s*(?:\.{3}|…)\s*\]|\.{3}|…)\s*(?=[A-Za-zÀ-ÿ0-9])/g


export const FrenchRules: TypographyRule[] = [
    /**
     * Errors
     * (activates "resolve" button)
    */
    {
        id: "guillemet-open",
        class: "error",
        message: "Missing non-breaking space after opening guillemet",
        test: (text) => /« /.test(text),
        fix: (text) => text.replace(/«\s+/g, `«${nbsp}`)
    },
    {
        id: "guillemet-close",
        class: "error",
        message: "Missing non-breaking space after closing guillemet",
        test: (text) => / »/.test(text),
        fix: (text) => text.replace(/\s+»/g, `${nbsp}»`)
    },
    {
        id: "punctuation",
        class: "error",
        message: "Missing a non-breaking space before one of the following: ! ? : ;",
        // A space before ":" right after a digit is a chapter:verse colon,
        // handled by the scripture-ref rule instead.
        test: (text) => / [!?;]|(?<!\d) :/.test(text),
        fix: (text) =>
            text
                // ; ! ? — always exactly one nbsp (absorbs existing spaces/nbsps)
                .replace(/[ \u00a0]*([;!?])/g, `${nbsp}$1`)
                // : — only when not a digit/chapter:verse colon
                .replace(/(?<!\d)[ ]+:/g, `${nbsp}:`)
    },
    {
        id: "digits",
        class: "error",
        message: "Digits need a trailing non-breaking space",
        test: (text) => /(?<=\d)(?![^\S\r\n]*:)((?![\u00a0])[^\S\r\n])+/.test(text),
        fix: (text) =>
            text.replace(/(?<=\d)(?![^\S\r\n]*:)((?![\u00a0])[^\S\r\n])+/g, nbsp),
    },
    {
        id: "ellipsis",
        class: "error",
        message: "An ellipsis in the middle of text should be surrounded by brackets and non-breaking spaces",
        test: (text) => text.replace(ELLIPSIS_RE, `${nbsp}[…]${nbsp}`) !== text,
        fix: (text) => text.replace(ELLIPSIS_RE, `${nbsp}[…]${nbsp}`),
    },
    {
        id: "scripture-ref",
        class: "error",
        message: "Scripture reference is missing non-breaking spaces",
        // Normalizes to exactly one nbsp between book/chapter, before the colon,
        // and after the colon. Already-correct refs produce identical output,
        // so they are not flagged.
        test: (text) => text.replace(SCRIPTURE_RE, scriptureReplacement) !== text,
        // Keep this rule after punctuation + digits so it wins and normalizes
        fix: (text) => text.replace(SCRIPTURE_RE, scriptureReplacement),
    },
    {
        id: "double-space",
        class: "error",
        message: "Double space is present in the translation",
        // Only regular spaces — do not match NBSP used by other rules
        test: (text) => / {2,}/.test(text),
        fix: (text) => text.replace(/ {2,}/g, " "),
    },


    /**
     * Warnings
     * (does not activate "resolve" button)
    */
    {
        id: "warning-units",
        class: "warning",
        message: "The translation appears to contain imperial units, please convert to metric",
        test: (text) => /\b(miles|milles|pouces?)\b/i.test(text),
    },
    {
        id: "warning-tags-spacing",
        class: "warning",
        message: "Translation contains one or more format tags with no space on either side, please check if this is intentional.",
        test: (text) => /\S<[^>]+>\S/.test(text),
    },
]