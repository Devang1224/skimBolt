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
exports.verifyNextAuthToken = verifyNextAuthToken;
const jose_1 = require("jose");
function verifyNextAuthToken(req, res, next) {
    return __awaiter(this, void 0, void 0, function* () {
        var _a;
        const accessToken = (_a = req.headers["authorization"]) === null || _a === void 0 ? void 0 : _a.split(" ")[1];
        //   console.log("------reqbody------", accessToken);
        if (!accessToken) {
            res.status(400).json({
                message: "Token not provided",
            });
            return;
        }
        const sec_key = new TextEncoder().encode(process.env.JWT_SECRET);
        try {
            const { payload } = yield (0, jose_1.jwtVerify)(accessToken, sec_key);
            req.user = {
                name: payload.name,
                email: payload.email,
                provider: payload.provider,
                providerAccountId: payload.providerAccountId,
                auth_token: accessToken,
                hasSubscription: false,
                subscriptionEndsAt: null,
                usage: 5,
            };
            next();
        }
        catch (err) {
            if (err.code == 'ERR_JWT_EXPIRED') {
                res.status(401).json({
                    message: "Expired Token please relogin",
                    code: 'ERR_JWT_EXPIRED',
                    success: false
                });
                return;
            }
            res.status(401).json({
                success: false,
                message: "Invalid authentication token"
            });
            return;
        }
    });
}
