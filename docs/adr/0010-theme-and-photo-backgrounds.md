# ADR-0010: Svetlý a tmavý režim, fotky na pozadie

- **Stav:** Prijaté
- **Dátum:** 2026-11-11

## Kontext
Dashboard mal len tmavý vzhľad. Používateľ chce prepínať režim (svetlý, tmavý, podľa systému) a vybrať si pekné fotky na pozadie bez hľadania vlastného obrázka.

## Rozhodnutie
**Režim**
- `Settings.theme`: `system` | `light` | `dark` (predvolene `system`).
- `App.svelte` nastaví `data-theme` na `<html>`. Pri `system` sleduje `prefers-color-scheme`.
- Všetky farby sú tokeny (CSS premenné) v `app.css`. `:root[data-theme='light']` prepíše tie isté tokeny. Komponenty nesmú obsahovať farby natvrdo.
- Posledný režim je aj v `localStorage`. `public/theme-init.js` ho nastaví pred načítaním aplikácie, aby svetlý režim pri otvorení karty nezablikal tmavo.
- Prekrytie pozadia je v tmavom režime čierne, vo svetlom biele.

**Fotky**
- 22 fotiek z Unsplash v kategóriách Príroda, Mesto, Abstraktné (`src/lib/photos.ts`). Unsplash License dovoľuje bezplatné použitie.
- Pozadie typu `{ kind: 'photo', id }`. Vybraná fotka sa stiahne raz (2560 px) a uloží do IndexedDB (kľúč `photo`). Ďalšie karty ju ukážu hneď a aj bez siete.
- Cache uloží len fotku, ktorá je práve vybraná. Pomalé sťahovanie staršej voľby ju neprepíše.
- Predvolené pozadie po inštalácii: fotka „Hmlisté hrebene“.

## Zvážené možnosti
- Fotky priamo v balíčku: funguje bez siete, ale balíček by mal niekoľko MB a repozitár by obsahoval binárne súbory.
- Unsplash API s kľúčom: viac fotiek, ale kľúč nemôže byť v kóde extension.

## Dôsledky
- Galéria v nastaveniach a prvé zobrazenie fotky robia požiadavky na `images.unsplash.com`. Je to uvedené v privacy policy.
- Nový komponent musí používať tokeny (`--surface`, `--card-bg`, `--btn-bg`…). Inak bude vo svetlom režime nečitateľný.
