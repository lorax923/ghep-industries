# GHEP 420 v4.1

Due app Next.js, ognuna è un progetto Vercel separato:
- cliente/  -> piattaforma clienti
- gestore/  -> pannello del gestore (PIN predefinito: 1010)

Entrambi i progetti devono essere collegati allo STESSO database Upstash Redis.
Variabili facoltative:  ADMIN_PIN (gestore, 4 cifre)  ·  NEXT_PUBLIC_CLIENT_URL (gestore, link clienti)

## Novità 4.1
- Cliente: scheda "Menu" con foto, nome, descrizione e prezzi selezionabili (5, 10, 15, 20, 25 € ...), carrello con quantità, nota e totale.
- Gestore: scheda "Prodotti" per aggiungere, modificare, nascondere/mostrare ed eliminare i prodotti (foto, nome, descrizione, prezzi preimpostati o liberi).
- Ogni ordine ha la sua chat con invio di foto, su entrambe le piattaforme.
- Primo accesso: il cliente sceglie un nome e il telefono viene registrato; quando rientra dallo stesso dispositivo ritrova ordini e chat.
- Ordini e chat si cancellano automaticamente dopo 24 ore (sul server e sul telefono). Il gestore vede il numero di clienti registrati.
