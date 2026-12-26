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
exports.getHashedUrl = getHashedUrl;
function getHashedUrl(url, userSettings) {
    return __awaiter(this, void 0, void 0, function* () {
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
        const buffer = yield crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
        return Array.from(new Uint8Array(buffer))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    });
}
