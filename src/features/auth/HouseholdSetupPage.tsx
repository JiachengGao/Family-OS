import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createHousehold } from "../../services/households";
import { Button } from "../../components/ui/Button";

export function HouseholdSetupPage() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await createHousehold(name);
      navigate("/dashboard", { replace: true });
    } catch (caught) {
      const message =
        caught instanceof Error
          ? caught.message
          : "Unable to create household.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-4">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xl">
        <h1 className="text-2xl font-bold">Create your household</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          A household gives family members a secure shared workspace.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block text-sm font-medium text-slate-700">
            Household name
            <input
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-brand-500"
            />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Creating…" : "Create household"}
          </Button>
        </form>
      </section>
    </main>
  );
}
