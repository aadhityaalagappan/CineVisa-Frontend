<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Frontend rules

- Keep countdown timing and country-based passport counting in the browser-safe presentation module, with focused unit tests, so visual copy stays accurate without changing the mock API layer.
- Use the shared Button component for CineVisa actions and semantic global color tokens for passport, visa, and flight styling so controls and theme changes stay consistent.
