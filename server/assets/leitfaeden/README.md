# Leitfäden fürs Team (E-472)

Die PDFs unter „Skripte“ im Office kommen über den Einmal-Lauf `server/lib/fiaon-leitfaeden.ts` in die Datenbank
(`fiaon_scripts`). Sie sind intern — das Repo ist öffentlich. Deshalb liegen sie hier nur **verschlüsselt**
(AES-256-GCM: 12 Byte IV ‖ 16 Byte Tag ‖ Chiffrat, der Dateiname des Leitfadens als AAD).

Den Schlüssel kennt nur die Render-Umgebung (`LEITFADEN_SCHLUESSEL`, 32 Byte als Base64). Ohne Schlüssel legt der
Lauf nichts an. Die Prüfsumme jeder PDF steht in `LEITFAEDEN_NEU`.

Neue Fassung: neue PDF mit neuem Dateinamen verschlüsseln, in `LEITFAEDEN_NEU` eintragen, die alte Fassung in
`LEITFAEDEN_ALT` (wird abgeschaltet, nie gelöscht).
