# GHEP Industries: piattaforma ordini + pannello gestore

Cartelle:
- `backend/`  → API condivisa (Node.js/Express). Qui compili i nomi in `backend/seed.js`
- `cliente/`  → piattaforma clienti (link da mandare ai clienti)
- `gestore/`  → pannello gestore (link privato)

Guida completa passo passo: vedi la risposta in chat. Riassunto prova locale:

    cd backend  && npm install && npm start    # http://localhost:5001
    cd cliente  && npm install && npm start    # http://localhost:3000
    cd gestore  && npm install && npm start    # http://localhost:3001 (password: ghep-admin)

Dove scrivere i nomi dei prodotti: cerca ">>> ✏️ COMPILA <<<" in backend/seed.js
Messaggi rapidi del gestore: array RAPIDE in gestore/src/Chat.jsx
