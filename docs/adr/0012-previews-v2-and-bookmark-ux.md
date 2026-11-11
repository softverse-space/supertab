# ADR-0012: Náhľady v2 a práca s bookmarkami

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Náhľad vznikal až po návšteve stránky a pri intranete často zachytil prihlasovaciu obrazovku. Veľké skupiny (35 položiek) boli s kartami príliš rozsiahle a bookmark sa nedal rýchlo nájsť.

## Rozhodnutie
**Náhľady**
- **og:image pred prvou návštevou.** Karta bez náhľadu pošle service workeru správu `og-request`. Service worker stiahne HTML stránky **bez cookies** (`credentials: 'omit'`), nájde `og:image` / `twitter:image` / `image_src`, obrázok oreže na stred 16:10 a uloží so `source: 'og'`. Rad má max. 3 súbežné požiadavky a časový limit 8 s.
- URL bez obrázka sa zapíše do `previewMisses` a skúsi sa znova až po 7 dňoch.
- Screenshot má vždy prednosť pred og:image. og:image nikdy neprepíše screenshot.
- **Bez prihlasovacích stránok.** Screenshot sa neuloží, keď stránka presmerovala na inú doménu, URL obsahuje login/SSO cestu alebo titulok znie ako prihlásenie (`looksLikeLogin`).
- **Ostrejšie:** 640×400 px WebP, zdroj PNG v plnom rozlíšení obrazovky.
- **Náhľad pri podržaní myši:** po 600 ms popover 440 px s titulkom, URL a zdrojom náhľadu.
- Signál náhľadov je po URL (`previews.byUrl`): po novom náhľade sa obnoví len jedna karta.

**Bookmarky**
- **Zobrazenie skupiny:** karty, ikony alebo zoznam (`GroupItem.view`). Modal priečinka má vlastný prepínač.
- **Paleta ⌘K / `/`:** hľadá vo všetkých bookmarkoch a priečinkoch bez ohľadu na diakritiku. Každé slovo musí sedieť. Poradie: celé slovo v názve, začiatok názvu, začiatok slova, časť názvu, URL, cesta.
- **Skupina kariet:** „Otvoriť ako skupinu kariet“ vytvorí skupinu kariet Chrome s názvom priečinka a stálou farbou podľa názvu. Oprávnenie `tabGroups` (bez varovania pri inštalácii).
- **Kratšie názvy:** `displayTitle()` vynechá všeobecné časti („Domov“, „Home“) a názov webu na konci („· GitHub“). Bookmark sa nemení, plný názov je v tooltipe.
- **Drag & drop:** ukazovateľ (čiara) ukáže miesto vloženia. Polovica dlaždice určuje „pred“ alebo „za“. Stred dlaždice priečinka znamená „do priečinka“. Ostatné dlaždice sa plynulo posunú (FLIP). Pustenie na hlavičku skupiny presunie položku na koniec.

## Zvážené možnosti
- Hromadné vytvorenie screenshotov v pomocnom okne: zatiaľ nie, závisí od správania macOS.
- og:image s cookies: zobrazilo by obsah za prihlásením, ale robilo by požiadavky v mene používateľa. Zamietnuté.

## Dôsledky
- Pri zapnutých náhľadoch extension sťahuje HTML stránok z bookmarkov (bez cookies). Je to v privacy policy.
- Intranetové stránky za SSO zvyčajne og:image nemajú. Náhľad pre ne vznikne až po návšteve.
