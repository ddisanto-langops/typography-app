import {
  editor,
  type TranslationObject,
  type TextareaEditedPayload
} from "@crowdin/serverless-apps-sdk"
import { useCrowdinEvent } from "@crowdin/serverless-apps-sdk/react"
import { useEffect, useState } from "react"
import { FrenchRules, type TypographyRule } from "./rules"

function fixTypography(text: string | null) {
  if (!text) return null
  return FrenchRules.reduce(
    (acc, rule) => (rule.fix ? rule.fix(acc) : acc),
    text
  )  
}

function getIssues(text: string | null): TypographyRule[] | null {
  if (!text) return null

  const issues = FrenchRules
    .filter((rule) => rule.test(text))
    .map((rule) => rule)

    return issues.length > 0 ? issues : null
   
}



export function App() {
  const [targetText, setTargetText] = useState<string | null>("")
  const [issues, setIssues] = useState<TypographyRule[] | null>([])

  const handleClick = () => {
    const newText = fixTypography(targetText)
    if (newText) {
      editor.setTranslation(newText)
      setTargetText(newText)
      setIssues(null)
    }
  }

  useEffect(() => {
    setIssues(getIssues(targetText))
  }, [targetText])

  useEffect(() => {
    async function getCurrentTranslation() {
      try {
        const activeTranslation: TranslationObject | null = await editor.getTopTranslation()
        setTargetText(activeTranslation?.text ?? null)
      } catch (error) {
        error instanceof Error ? console.log(error) : console.log("Unknown error")
      }
    }
    void getCurrentTranslation()
    
  }, [])

  useCrowdinEvent("string.change", async () => {
    try {
      const activeTranslation = await editor.getTopTranslation()
      setTargetText(activeTranslation?.text ?? null)
    } catch (error) {
      console.error(error instanceof Error ? error : "Unknown error")
    }
  })

  useCrowdinEvent("textarea.edited", (payload: TextareaEditedPayload) =>  {
    setTargetText(payload.newText ?? null)
  })

  const hasErrors = issues?.some((rule) => rule.class === "error")
  const hasWarnings = issues?.some((rule) => rule.class === "warning")
  const buttonText = () => {
    if (hasErrors) {
      return "Resolve Errors"
    } else if (!hasErrors && hasWarnings) {
      return "Please check & resolve manually"
    } else {
      return "No Problems Detected"
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#373e48] text-white p-4">
      <p className="m-6">Below are <span className="text-red-400">errors</span> and <span className="text-yellow-400">warnings</span>. Click the button to fix errors. Warnings are listed in yellow and must be fixed manually.</p>
      <div className="m-6">
        <h2 className="p-2">Errors & Warnings:</h2>
        {
          issues ? 
            issues.map((issue) => {
              return (
                <ul className={`list-disc list-outside pl-7 space-y-2 ${issue.class === "error" ? "text-red-400" : "text-yellow-400"}`}>
                  <li className="pl-2">{issue.message}</li>
                </ul>
              )
            }) :
            <span className="text-green-500 pl-5">None</span>
        }
      </div>

      <button
        disabled={!hasErrors}
        className="bg-green-500 hover:bg-green-600 p-2 rounded cursor-pointer m-4 disabled:bg-gray-400 disabled:hover:bg-gray-400 disabled:cursor-not-allowed"
        onClick={handleClick}
      >
        {buttonText()}
      </button>
    </div>
  )
}