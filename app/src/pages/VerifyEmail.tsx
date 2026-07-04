import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, getApiErrorMessage } from "../lib/api";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Verifying your email…");

  useEffect(() => {
    const token = params.get("token");
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }

    api
      .post("/auth/verify-email", { token })
      .then(({ data }) => {
        setStatus("success");
        setMessage(data.message);
      })
      .catch((err) => {
        setStatus("error");
        setMessage(getApiErrorMessage(err));
      });
  }, [params]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="card max-w-sm text-center">
        <p className="eyebrow">Email verification</p>
        <h1 className="mt-2 text-xl font-semibold">
          {status === "success" ? "You're verified" : status === "error" ? "Verification failed" : "One moment"}
        </h1>
        <p className="mt-2 text-sm text-ink-300">{message}</p>
        {status !== "loading" && (
          <Link to="/sign-in" className="btn-primary mt-6 inline-flex">
            Go to sign in
          </Link>
        )}
      </div>
    </div>
  );
}
