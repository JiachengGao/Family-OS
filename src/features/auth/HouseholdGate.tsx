import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { listMyHouseholds } from "../../services/households";

export function HouseholdGate() {
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let active = true;
    void listMyHouseholds()
      .then((households) => {
        if (active) setState(households.length > 0 ? "ready" : "missing");
      })
      .catch(() => {
        if (active) setState("missing");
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
  return <Outlet />;
}
