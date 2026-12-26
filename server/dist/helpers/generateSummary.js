"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateMasterSummary = generateMasterSummary;
const geminiApi_1 = require("../lib/geminiApi");
const prompt_1 = require("../prompt");
const withTimeout_1 = require("./withTimeout");
function generateMasterSummary(summarizedChunks, userSettings) {
    return __awaiter(this, void 0, void 0, function* () {
        try {
            const summarizedChunksString = summarizedChunks === null || summarizedChunks === void 0 ? void 0 : summarizedChunks.join(" ");
            const res = yield (0, withTimeout_1.withTimeout)(geminiApi_1.llm.invoke([
                {
                    role: "system",
                    content: `${prompt_1.masterSummaryPrompt}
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
            ]), 30000, "LLM generate master summary");
            return res;
        }
        catch (err) {
            console.log("Error while generating master summary", err);
            throw err;
        }
    });
}
