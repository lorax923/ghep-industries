# GHEP 420 v4

Due app Next.js, ognuna è un progetto Vercel separato:
- cliente/  -> piattaforma clienti
- gestore/  -> pannello del gestore (PIN predefinito: 1010)

Entrambi i progetti devono essere collegati allo STESSO database Upstash Redis.
Variabili facoltative:  ADMIN_PIN (gestore, 4 cifre)  ·  NEXT_PUBLIC_CLIENT_URL (gestore, link clienti)
