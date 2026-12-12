<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Architecture

- Keep the public index as the only leaf at `/` and the admin page under the pathless authentication layout at `/admin`; a childless authentication layout conflicts with the public index during route generation.
- The public landing page and the client-gated `/admin` app use TanStack Start routes; browser Supabase calls use only the public publishable key and are protected by SQL RLS/RPC policies.
- Keep app connection helpers in `src/lib/supabase.ts` and validate JSON settings at read boundaries; generated Supabase files can be replaced on reconnect and expose generic JSON types.
- `db/schema.sql` is the idempotent setup script for the user's external Supabase project; do not move it into platform-managed migration folders.
- Published landing content lives in `content_json`, while edits are staged in `draft_json` until Publish Changes copies the draft over.
- Public analytics writes go only through the validated, rate-limited `record_tracking_event` RPC; anonymous roles receive no direct table writes.
- Meta Pixel is loaded client-side only after configuration and consent allow it; future server-side conversion work must use authenticated server boundaries without exposing tokens.
- Use the shared Sheet for mobile admin navigation and shrinkable containers for admin cards, fields, charts, and tables; focus containment and intrinsic-width control keep every view usable on phones.

- Keep template section visibility, order, copy, palettes, and media in the published/draft landing JSON; normalize missing fields for existing content so old pages remain compatible.
- Upload template images through Supabase Storage with administrator-only object writes and HTTPS public reads; never embed uploaded file bytes in content JSON.
