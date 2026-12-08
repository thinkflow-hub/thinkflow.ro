# Manual thinkflow.ro (pentru om)

Autor: Claude · claude-sonnet-5-5 · 07.12.2026. Acoperă deocamdată doar publicarea și consumul Vercel.

## Cum se publică
- Orice `git push` pe `main` pornește un deploy automat pe Vercel.
- Pipeline-ul de știri face push la fiecare 4 ore. Un commit local lăsat pe `main` pleacă odată cu el.

## De ce contează cache-ul
Planul gratuit Vercel are limite lunare. Când paginile se generau la fiecare vizită, limitele s-au depășit și contul a stat pe pauză (07.11 - 07.12.2026).
Cu modificarea din ramura `fix/cache-static`, paginile se generează o dată, la publicare, și se servesc din cache. Articolele de știri se generează la prima vizită.
Paginile de topic există doar pentru cuvintele cheie cu știri în ultimele 14 zile; orice altă adresă de topic răspunde 404, fără să consume cache.

## Ce verifici
- Vercel > Usage: "Fluid Active CPU" (limită 4h) și "Function Invocations" (limită 1 milion).
- Dacă cresc iar repede, cere unui agent să compare tabelul de rute din build cu regulile din AGENTS.md.
