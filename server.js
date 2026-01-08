process.on('uncaughtException', err => {
  console.error('Uncaught Exception:', err);
});
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
// projektet bruger modulerne express, supabase samt dotenv til projekt-nøgle
// dette er serverside-programmets entry-point
import express from 'express';
const app = express();
const port = process.env.PORT || 3001;

// kun til logging af request 
app.use((req, res, next) => {
  console.log('Info om request: ', req.method, req.originalUrl, req.query, req.body);
    // original-url giver en underlig streng, da get-dataen er url-indkodet
  next(); // next() gør at næste middleware aktiveres
});

// server statiske filer fra mappen public (også billedfilerne)
app.use(express.static('public'));

// Middleware til at parse JSON‐body fra klient-request til ordinært js-objekt
// Skal ligge før opsætningen af diverse routes, og
// på klientsiden skal 
app.use(express.json());

// Sæt sager-ruten op, al routing i forhold til Sag-entitet
// samlet i et sag-router-modul - fx get, get-noget-specifikt, post osv.
import sagRuter from './Controller/sagController.js';

// brug router-modulet sagRuter, hvis klient-url via fetch-kald er /sager
app.use('/posts', sagRuter);
//app.post('/lukSag', sagRuter);
// app.use - alle request-typer, ikke kun GET, som i app.get

app.listen(port, () => {
  console.log(`App kører muntert på ${port}`);
});
