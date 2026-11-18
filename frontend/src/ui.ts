/**
 * SOCIA browser entry. Server-rendered HTML upgrades here.
 *
 * ui-sdk components register their custom elements on import; the tags are
 * already in the page. Unstyled by design: app.css owns the look.
 */
import "@ui-sdk/web/tabs";
import "@ui-sdk/web/dialog";
import "@ui-sdk/web/collapsible";
import "@ui-sdk/web/toast";
import { toast } from "@ui-sdk/web";

// ---------------------------------------------------------------------------
// Create a case: fetch submit so a rejected alert JSON is never lost; the
// server's French error shows inline under the textarea.
// ---------------------------------------------------------------------------
const createForm = document.querySelector<HTMLFormElement>("[data-role='create-case']");
createForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const errorSlot = formErrorSlot(createForm);
  if (errorSlot) errorSlot.textContent = "";
  const submit = createForm.querySelector<HTMLButtonElement>("button[type='submit']");
  if (submit) submit.disabled = true;
  try {
    const response = await fetch(createForm.action, {
      method: "POST",
      body: new FormData(createForm),
      headers: { Accept: "application/json" },
    });
    const payload = (await response.json()) as {
      ok?: boolean;
      error?: string;
      location?: string;
    };
    if (response.ok && payload.ok && payload.location) {
      location.href = payload.location;
      return;
    }
    if (errorSlot) errorSlot.textContent = payload.error ?? "Création refusée.";
    toast("Création refusée", { description: payload.error ?? "JSON invalide." });
  } catch {
    if (errorSlot) errorSlot.textContent = "Erreur réseau locale.";
  } finally {
    if (submit) submit.disabled = false;
  }
});

function formErrorSlot(form: HTMLFormElement): HTMLElement | null {
  return form.querySelector("[data-role='form-error']");
}

// Print the report page (PDF via the browser's print dialog).
document.querySelector("[data-role='print']")?.addEventListener("click", () => {
  window.print();
});

export {};


// ---------------------------------------------------------------------------
// Analyze: long-running local model call. We POST, then poll until the run
// completes or fails, then reload to show the new state. If JS never runs,
// the button still works as a plain form POST and the page redirects.
// ---------------------------------------------------------------------------
const analyzeForm = document.querySelector<HTMLFormElement>("[data-role='analyze']");
const analyzeBanner = document.querySelector<HTMLElement>("[data-role='analyze-banner']");

async function pollAnalysisStatus(id: string): Promise<"completed" | "failed"> {
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    try {
      const response = await fetch(`/cases/${id}/analysis-status`, {
        headers: { Accept: "application/json" },
      });
      if (!response.ok) return "failed";
      const state = (await response.json()) as { status?: string };
      if (state.status === "completed" || state.status === "failed") return state.status;
    } catch {
      // Network hiccup: keep polling.
    }
  }
}

analyzeForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const id = analyzeForm.dataset.investigation ?? "";
  if (!id || analyzeForm.dataset.running === "1") return;
  analyzeForm.dataset.running = "1";
  const button = analyzeForm.querySelector("button");
  if (button) button.disabled = true;
  try {
    const response = await fetch(analyzeForm.action, { method: "POST" });
    if (response.ok) {
      if (analyzeBanner) {
        analyzeBanner.hidden = false;
        analyzeBanner.innerHTML =
          "<strong>Analyse lancée.</strong> Le modèle local travaille ; la page se rafraîchira à la fin.";
      }
      const outcome = await pollAnalysisStatus(id);
      toast(
        outcome === "completed" ? "Analyse terminée" : "Analyse échouée",
        outcome === "completed"
          ? { description: "La synthèse a été mise à jour." }
          : { description: "Consultez le journal de l'investigation." },
      );
      location.reload();
      return;
    }
    // Refused before launch (llama-server down, wrong port, still loading):
    // show the reason in place, keep the page and the button usable.
    let reason = "Analyse refusée.";
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload.error) reason = payload.error;
    } catch {
      // keep the generic reason
    }
    if (analyzeBanner) {
      analyzeBanner.hidden = false;
      analyzeBanner.classList.remove("banner-info");
      analyzeBanner.classList.add("banner-danger");
      analyzeBanner.textContent = reason;
    }
    toast("Analyse refusée", { description: reason });
  } catch {
    if (analyzeBanner) {
      analyzeBanner.hidden = false;
      analyzeBanner.textContent = "Erreur réseau locale pendant le lancement.";
    }
  } finally {
    analyzeForm.dataset.running = "";
    if (button) button.disabled = false;
  }
});

// A case already analyzing when the page loads (restart, reopened tab).
if (document.querySelector("[data-role='analyzing']")) {
  const id = document.querySelector<HTMLElement>("[data-role='case']")?.dataset.id ?? "";
  if (id) {
    pollAnalysisStatus(id).then(() => location.reload());
  }
}

// ---------------------------------------------------------------------------
// Copy KQL: the query is text the analyst copies into their own SIEM.
// ---------------------------------------------------------------------------
for (const button of document.querySelectorAll<HTMLButtonElement>("[data-role='copy-kql']")) {
  button.addEventListener("click", async () => {
    const target = document.querySelector<HTMLElement>(
      `[data-kql-for='${button.dataset.target ?? ""}']`,
    );
    const text = target?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      toast("Requête copiée", { description: "Collez-la dans votre SIEM." });
    } catch {
      toast("Copie refusée", { description: "Sélectionnez la requête et copiez-la manuellement." });
    }
  });
}

// ---------------------------------------------------------------------------
// Import a result: fetch submit so the analyst's pasted JSON is never lost on
// a validation error; the error shows inside the dialog.
// ---------------------------------------------------------------------------
for (const form of document.querySelectorAll<HTMLFormElement>("[data-role='import-result']")) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const errorSlot = form.querySelector<HTMLElement>("[data-role='import-error']");
    if (errorSlot) errorSlot.textContent = "";
    const submit = form.querySelector<HTMLButtonElement>("button[type='submit']");
    if (submit) submit.disabled = true;
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string; location?: string };
      if (response.ok && payload.ok && payload.location) {
        location.href = payload.location;
        return;
      }
      if (errorSlot) errorSlot.textContent = payload.error ?? "Import refusé.";
      toast("Import refusé", { description: payload.error ?? "JSON invalide." });
    } catch {
      if (errorSlot) errorSlot.textContent = "Erreur réseau locale.";
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
