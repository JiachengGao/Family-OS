import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { listMyHouseholds } from "../../services/households";

export function HouseholdGate() {
  const [state, setState] = useState<
    "loading" | "ready" | "missing" | "error"
  >("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then((households) => {
        if (active) setState(households.length > 0 ? "ready" : "missing");
      })
      .catch((caught) => {
        if (active) {
          setError(
            caught instanceof Error
              ? caught.message
              : "Unable to verify household membership."
          );
          setState("error");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (state === "loading") {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" />
      </div>
    );
  }

  if (state === "missing") return <Navigate to="/household/new" replace />;
  if (state === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
        <div role="alert" className="max-w-lg rounded-2xl border border-red-200 bg-white p-6">
          <h1 className="text-lg font-bold text-slate-900">
            Unable to verify your household
          </h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
        </div>
      </main>
    );
  }
  return <Outlet />;
}
