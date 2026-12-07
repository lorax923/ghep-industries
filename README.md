# GHEP 420 v5

Due app Next.js, ognuna è un progetto Vercel separato:
- `cliente/` -> piattaforma clienti (Menu prodotti con foto, selezione importi 5€, 10€, 15€, 20€..., Carrello/Ordini e Chat live)
- `gestore/` -> pannello del gestore (PIN predefinito: 1010 — Gestione completa prodotti con aggiunta/modifica/eliminazione/foto, Ordini e Chat live con i clienti)

## Configurazione
Entrambi i progetti devono essere collegati allo **STESSO** database Upstash Redis tramite variabili d'ambiente su Vercel (o file `.env.local`):
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

Variabili facoltative:
- `ADMIN_PIN` (gestore, 4 cifre, default `1010`)
- `NEXT_PUBLIC_CLIENT_URL` (gestore, link alla piattaforma clienti)
