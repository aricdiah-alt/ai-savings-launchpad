import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_CONTENT } from "@/lib/default-content";

const store = vi.hoisted(() => ({ row: {} as Record<string, unknown> }));
vi.mock("@/lib/supabase", () => ({
  requireSupabase: () => ({
    from: (table: string) => {
      const query = {
        select: () => query,
        eq: () => query,
        order: () => query,
        limit: () => query,
        maybeSingle: async () => ({ data: table === "campaigns" ? null : store.row, error: null }),
        upsert: async (row: Record<string, unknown>) => {
          store.row = structuredClone(row);
          return { error: null };
        },
      };
      return query;
    },
  }),
}));
import { ContentEditor } from "@/components/admin/ContentEditor";

describe("Template draft and publication", () => {
  it("keeps disabled sections and replacement media private until publish, then reads them back", async () => {
    store.row = {
      content_json: structuredClone(DEFAULT_CONTENT),
      draft_json: structuredClone(DEFAULT_CONTENT),
      is_published: true,
    };
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const editor = render(
      <QueryClientProvider client={queryClient}>
        <ContentEditor />
      </QueryClientProvider>,
    );
    await waitFor(() => expect(editor.getByRole("switch", { name: "Benefits" })).toBeDefined());
    fireEvent.click(editor.getByRole("switch", { name: "Benefits" }));
    fireEvent.change(editor.getByLabelText("Site name"), { target: { value: "Creative Studio" } });
    fireEvent.change(editor.getByLabelText("Site logo icon"), { target: { value: "icon:Heart" } });
    fireEvent.click(editor.getByRole("button", { name: "Save Changes" }));
    await waitFor(() =>
      expect(store.row["draft_json"]).toMatchObject({
        show_benefits: false,
        brand_name: "Creative Studio",
        media: { brand: "icon:Heart" },
      }),
    );
    expect(store.row["content_json"]).toMatchObject({
      show_benefits: true,
      brand_name: "AI SUBSCRIPTION MASTERCLASS",
    });
    fireEvent.click(editor.getByRole("button", { name: "Publish Changes" }));
    await waitFor(() =>
      expect(store.row["content_json"]).toMatchObject({
        show_benefits: false,
        brand_name: "Creative Studio",
        media: { brand: "icon:Heart" },
      }),
    );
    editor.unmount();
    const reopened = render(
      <QueryClientProvider client={new QueryClient()}>
        <ContentEditor />
      </QueryClientProvider>,
    );
    await waitFor(() =>
      expect(reopened.getByRole("switch", { name: "Benefits" }).getAttribute("aria-checked")).toBe(
        "false",
      ),
    );
    expect((reopened.getByLabelText("Site name") as HTMLInputElement).value).toBe(
      "Creative Studio",
    );
    reopened.unmount();
  });
});
