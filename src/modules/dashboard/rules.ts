/**
 * An object that defines Regex tests for French typography.
 * Fields: id (string), message (string), test (string => boolean)
*/ 
const nbsp = "\u00a0"

export type TypographyRule = {
    id: string,
    class: "error" | "warning",
    message: string,
    test: (text: string) => boolean,
    fix?: (text: string) => string
}


export const FrenchRules: TypographyRule[] = [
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
        test: (text) => /( )[!?:;]/g.test(text),
        fix: (text) => text.replace(/\s*([;:!?])/g, `${nbsp}$1`)
    },
    {
        id: "digits",
        class: "error",
        message: "Digits need a trailing non-breaking space",
        test: (text) => /(?<=\d)((?![\u00a0])[^\S\r\n])+/.test(text),
        fix: (text) => text.replace(/(?<=\d)((?![\u00a0])[^\S\r\n])+/g, nbsp),
    },
    {
        id: "ellipsis",
        class: "error",
        message: "An ellipsis in the middle of text should be surrounded by brackets and non-breaking spaces",
        test: (text) => {
            const fixed = text.replace(/(?<=\S)\s*(?:\[\s*(?:\.{3}|…)\s*\]|\.{3}|…)\s*(?=\S)/g,`\u00A0[…]\u00A0`)
            return fixed !== text
        },
        fix: (text) => text.replace(/(?<=\S)\s*(?:\[\s*(?:\.{3}|…)\s*\]|\.{3}|…)\s*(?=\S)/g, `\u00A0[…]\u00A0`)
    },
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
        test: (text) => /\S<[^>]+>\S/.test(text)
    }
] 