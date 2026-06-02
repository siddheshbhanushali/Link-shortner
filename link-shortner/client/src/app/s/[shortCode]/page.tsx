"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import axios from "axios";
import { REDIRECT_BASE_URL } from "@/lib/constants";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Spinner from "@/components/ui/Spinner";
import { FiLock, FiLink, FiAlertCircle } from "react-icons/fi";

export default function RedirectPage() {
  const params = useParams();
  const shortCode = params.shortCode as string;

  const [status, setStatus] = useState<
    "loading" | "password" | "error" | "redirecting"
  >("loading");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // Try to redirect
    const checkLink = async () => {
      try {
        // We make a fetch with redirect: manual to catch the response
        const res = await fetch(`${REDIRECT_BASE_URL}/${shortCode}`, {
          headers: {
            "Accept": "application/json",
          },
          redirect: "manual",
        });

        if (
          res.type === "opaqueredirect" ||
          res.status === 301 ||
          res.status === 302
        ) {
          // Browser will handle redirect
          window.location.href = `${REDIRECT_BASE_URL}/${shortCode}`;
          return;
        }

        const data = await res.json();

        if (data.data?.requiresPassword) {
          setStatus("password");
        } else {
          setStatus("error");
          setError("Link not found");
        }
      } catch {
        // If fetch fails with redirect, it means it worked
        window.location.href = `${REDIRECT_BASE_URL}/${shortCode}`;
      }
    };

    checkLink();
  }, [shortCode]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const res = await axios.post(`${REDIRECT_BASE_URL}/${shortCode}/verify`, {
        password,
      });
      if (res.data.data?.redirectUrl) {
        setStatus("redirecting");
        window.location.href = res.data.data.redirectUrl;
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Incorrect password");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (status === "loading" || status === "redirecting") {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <Spinner size="lg" />
          <p className="text-zinc-400 mt-4">Redirecting...</p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center">
          <FiAlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">Link Not Found</h1>
          <p className="text-zinc-400 mb-6">
            {error || "This link may have expired or been removed."}
          </p>
          <Button onClick={() => (window.location.href = "/")}>
            Go to Home
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      <Card className="max-w-md w-full">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-indigo-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FiLock className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-xl font-bold text-white mb-1">
            Password Protected
          </h1>
          <p className="text-sm text-zinc-400">
            This link requires a password to access
          </p>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            icon={<FiLock className="w-4 h-4" />}
            error={error}
            required
          />
          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            <FiLink className="w-4 h-4" />
            Access Link
          </Button>
        </form>
      </Card>
    </div>
  );
}
