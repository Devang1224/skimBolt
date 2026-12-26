"use client";

import { api } from "@/utils/axoisInstance";
import Image from "next/image";
import { signIn, useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

declare const chrome: any;

type Provider = "google" | "twitter" | "apple";

export default function SignInClient() {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const router = useRouter();

  const error = searchParams?.get("error");

  const accessToken = session?.accessToken;

  const inFlightRef = useRef(false);
  const syncedTokenRef = useRef<string | null>(null);

  const [isSynced, setIsSynced] = useState(false);
console.log("Accesstoekn",accessToken)
  useEffect(() => {
    if (!accessToken) {
      console.log("mp Accesstoekn present ");
      setIsSynced(false);
      return;
    }
    console.log("INFLIGHT REQUES",inFlightRef.current);
    // Avoid duplicate API requests
    if (inFlightRef.current) return;
    
    // Avoid syncing the same token again
    if (syncedTokenRef.current === accessToken) {
      console.log("ACCestoekn already synced",accessToken);
      setIsSynced(true);
      return;
    }
    console.log("Accesstoken changed");
    
    let cancelled = false;

    const saveUserDetails = async () => {
      inFlightRef.current = true;

      try {
        console.log("Syncing user with backend...");

        const res = await api.post(
          "auth/signin",
          {},
          {
            headers: {
              authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        const body = res?.data;

        if (!body?.success) {
          throw new Error(
            body?.message || "Backend authentication failed"
          );
        }
        
        if (cancelled) return;

      
        document.cookie =
          `auth-token=${encodeURIComponent(accessToken)}; ` +
          `path=/; SameSite=Lax; Max-Age=2592000` +
          (process.env.NODE_ENV === "production"
            ? "; Secure"
            : "");
  console.log("DOCUMENT COOKIEEEEE",document.cookie);
        if (
          typeof chrome !== "undefined" &&
          chrome.runtime?.sendMessage
        ) {
          chrome.runtime.sendMessage(
            process.env.NEXT_PUBLIC_EXTENSION_ID,
            {
              action: "TOKEN_FROM_WEBSITE",
              token: accessToken,
            },
            (response: any) => {
              if (chrome.runtime.lastError) {
                console.warn(
                  "Extension message error:",
                  chrome.runtime.lastError.message
                );
                return;
              }

              console.log("Extension response:", response);
            }
          );
        } else {
          console.warn(
            "Extension not installed or not accessible."
          );
        }

        syncedTokenRef.current = accessToken;
        setIsSynced(true);
        router.push("/");

        console.log("Backend authentication successful");
      } catch (err: any) {
        console.error(
          "Backend signin failed:",
          err?.response?.data || err?.message || err
        );

        if (!cancelled) {
          toast.error(
            err?.response?.data?.message ||
            err?.message ||
            "Unable to SignIn at this moment. Please Try again later"
          );
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    saveUserDetails();

    return () => {
      console.log("CANCELLING THE REQUEST");
      cancelled = true;
    };
  }, [accessToken]);

  const handleSignIn = async (provider: Provider) => {
    try {
      await signIn(provider);
    } catch (err) {
      toast.error(
        "Unable to SignIn at this moment. Please Try again later"
      );

      console.error("OAuth signin error:", err);
    }
  };

  if (
    status === "loading" ||
    (accessToken && !isSynced)
  ) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#eff6ff] via-[#faf5ff] to-[#f8fafc]">
        <div className="bg-white/90 shadow-2xl rounded-2xl px-10 py-12 flex flex-col items-center max-w-md w-full">
          <Image
            src="/skimboltLogo.svg"
            alt="SkimBolt logo"
            width={56}
            height={56}
            className="rounded-2xl shadow-md mb-4"
          />

          <h2 className="text-xl font-bold text-[#1e293b]">
            Signing you in...
          </h2>

          <p className="text-[#64748b] mt-2 text-sm">
            Please wait while we complete authentication.
          </p>
        </div>
      </div>
    );
  }

 
  if (session && isSynced) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#eff6ff] via-[#faf5ff] to-[#f8fafc]">
        <div className="bg-white/90 shadow-2xl rounded-2xl px-10 py-12 flex flex-col items-center max-w-md w-full">
          <div className="mb-6 flex flex-col items-center">
            <Image
              src="/skimboltLogo.svg"
              alt="SkimBolt logo"
              width={56}
              height={56}
              className="rounded-2xl shadow-md mb-2"
            />

            <h2 className="text-2xl font-bold text-[#1e293b]">
              You are signed in
            </h2>

            <p className="text-[#64748b] mt-2">
              {session?.user?.email}
            </p>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-[#eff6ff] via-[#faf5ff] to-[#f8fafc]">
      <div className="bg-white/90 shadow-2xl rounded-2xl px-10 py-12 flex flex-col items-center max-w-md w-full">
        <div className="mb-6 flex flex-col items-center">
          <Image
            src="/skimboltLogo.svg"
            alt="SkimBolt logo"
            width={64}
            height={64}
            className="rounded-2xl shadow-lg mb-3"
          />

          <h1 className="text-3xl font-bold mb-2 text-[#1e293b]">
            Sign in to SkimBolt
          </h1>

          <p className="text-[#64748b] text-sm">
            Get started with your favorite provider
          </p>
        </div>

        {error && (
          <div className="mb-4 text-red-600 w-full text-center">
            Sign in failed. Please try again.
          </div>
        )}

        <button
          onClick={() => handleSignIn("google")}
          className="w-full mb-4 py-3 px-4 bg-white border border-[#e2e8f0] rounded-lg font-semibold text-[#3b82f6] shadow-sm hover:shadow-md hover:bg-[#f8fafc] transition-all flex items-center justify-center gap-3 group"
        >
          <svg className="w-5 h-5" viewBox="0 0 48 48">
            <g>
              <path
                fill="#4285F4"
                d="M24 9.5c3.54 0 6.73 1.22 9.24 3.23l6.92-6.92C36.68 2.36 30.7 0 24 0 14.82 0 6.71 5.48 2.69 13.44l8.06 6.26C12.6 13.13 17.88 9.5 24 9.5z"
              />
              <path
                fill="#34A853"
                d="M46.1 24.55c0-1.64-.15-3.22-.42-4.74H24v9.01h12.42c-.54 2.9-2.18 5.36-4.66 7.01l7.19 5.6C43.98 37.13 46.1 31.3 46.1 24.55z"
              />
              <path
                fill="#FBBC05"
                d="M10.75 28.7c-1.13-3.36-1.13-6.98 0-10.34l-8.06-6.26C.9 16.1 0 19.94 0 24c0 4.06.9 7.9 2.69 11.9l8.06-6.26z"
              />
              <path
                fill="#EA4335"
                d="M24 48c6.7 0 12.68-2.36 17.16-6.41l-7.19-5.6c-2.01 1.35-4.6 2.16-7.47 2.16-6.12 0-11.4-3.63-13.25-8.9l-8.06 6.26C6.71 42.52 14.82 48 24 48z"
              />
              <path fill="none" d="M0 0h48v48H0z" />
            </g>
          </svg>

          <span className="group-hover:text-[#4285F4] transition-colors">
            Sign in with Google
          </span>
        </button>

        <footer className="mt-4 text-xs text-[#b0b0b0] text-center w-full">
          &copy; {new Date().getFullYear()} SkimBolt. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
