import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./ui";

describe("EmptyState accessibility contract", () => {
  it("TC-207 renders the selected-view live-region semantics", () => {
    const alertMarkup = renderToStaticMarkup(<EmptyState role="alert" title="Error" description="Reintentá." />);
    const statusMarkup = renderToStaticMarkup(<EmptyState role="status" title="Cargando" description="Esperá." />);
    expect(alertMarkup).toContain('role="alert"');
    expect(alertMarkup).toContain('aria-live="assertive"');
    expect(statusMarkup).toContain('role="status"');
    expect(statusMarkup).toContain('aria-live="polite"');
  });
});
