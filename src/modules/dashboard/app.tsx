import {
  editor,
  events,
  getContext,
  type TranslationObject,
  type TextareaEditedPayload
} from "@crowdin/serverless-apps-sdk"

import { useEffect, useState } from "react"

export function App() {
  const [targetText, setTargetText] = useState<string | null>("")

  useEffect(() => {
    try {
      const activeTranslation: TranslationObject | null = await editor.getTopTranslation()
      setTargetText(activeTranslation?.text ?? null)
    } catch (error) {
      error instanceof Error ? console.log(error) : console.log("Unknown error")
    }
  })

  return (
    <div className="flex flex-col min-h-screen bg-[#373e48] text-white p-4">
      <p>This tool applies French typography to the current target string.</p>
      <button
        className="bg-green-500 hover:bg-green-700 p-2 rounded cursor-pointer m-4"
      >
        Apply
      </button>
    </div>
  )
}