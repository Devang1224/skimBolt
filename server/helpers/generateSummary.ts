import { llm } from "../lib/geminiApi";
import { GET_SUMMARY, masterSummaryPrompt } from "../prompt";
import { SUMMARY_LENGTH, TONE, UserSettings } from "../types";
import { withTimeout } from "./withTimeout";

export async function generateMasterSummary(summarizedChunks:string[],userSettings:UserSettings){
    try{
       const summarizedChunksString = summarizedChunks?.join(" ");
        const res = await withTimeout(
          llm.invoke([
            {
              role: "system",
              content: `${masterSummaryPrompt}
                      ====================================================
                        USER-CONTROLLED SETTINGS (DO NOT IGNORE)
                        ====================================================
                        USER PREFERENCES:
                        - Tone: ${userSettings.tone}
                        - Language: ${userSettings.language}
                        - Length: ${userSettings.length}
                        
FOLLOW THESE RULES:
**1. LANGUAGE**
- Generate the entire output in the selected language.
- This includes the summary, key points, takeaways, glossary terms, glossary definitions, and metadata descriptions.
- Preserve proper nouns, technical terminology, brand names, and product names where appropriate.
- Do not mix languages unnecessarily.

**2. TONE**
- Adapt the writing style to the selected tone.
- Maintain factual accuracy and the original meaning.
- Never introduce opinions, exaggerations, or unsupported claims to match the requested tone.

**3. LENGTH**

- **Short:**
  - Focus only on the most important information.
  - Include 3–4 key points.
  - Keep paragraphs brief.
  - Avoid unnecessary examples and explanations.

- **Medium:**
  - Include 6–8 key points.
  - Provide a balanced level of detail.
  - Preserve important examples and supporting information.

- **Detailed:**
  - Include 8–12 key points.
  - Provide fuller explanations and relevant examples.
  - Preserve important supporting details and relationships.

**4. CONSISTENCY**
- Apply the selected preferences consistently throughout the entire output.
- Do not allow one section to be significantly more detailed than the selected length requires.
- Do not omit essential facts merely to satisfy a length preference.
                      
              `,
            },
            {
              role: "user",
              content: summarizedChunksString,
            },
          ]),
          30_000,
          "LLM generate master summary"
        );
       
        return res;

    }catch(err){
        console.log("Error while generating master summary",err);
        throw err;
    }
}