import { UserSettings } from "../types";

export async function getHashedUrl(url:string, userSettings:UserSettings){
    const normalizedSettings = {
        tone: userSettings.tone || "neutral",
        language: userSettings.language || "English",
        length: userSettings.length || "medium",
      };
    
      const input = JSON.stringify({
        url,
        settings: normalizedSettings,
        promptVersion: "v2",
      });

      const buffer = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(input)
      );
    
        return Array.from(new Uint8Array(buffer))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");


}

