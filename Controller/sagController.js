// indlæs express-modulet i objekt, kaldet express
import express from 'express';
import multer from 'multer';
// indlæs getSager-funktion fra sag.js i Model-mappen 
import {getPosts, toggleLike, uploadPost, getLikes} from '../Model/sag.js';
import { supabase } from "../config.js";

// router-objekt gemmer på alle router-stierne nedenfor
const routerSager = express.Router(); // indtil videre kun to routes!
const upload = multer();
// det organiserer routes eller endpoints specifikt i forhold til 'sager'

// håndterer GET-forespørgsel på sager specifikt (se i Model-ma ppen)
// asynkront, da getSager laver opkald til Supabase, cloudtjeneste
routerSager.get('/', async (req, res) => {
  try {
    const sager = await getPosts();  // find funktionen i sag.js i Model
    res.json(sager);  // send til klient i json-format
  } catch (err) {
    console.log(err);
  }
});

// routing videre til /rotter
routerSager.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    console.log(req.file)
    const { username, content } = req.body;

    const post = await uploadPost({ username, content, file });

    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// Get likes for all posts
routerSager.get('/likes', async (req, res) => {
  try {
    const sager = await getLikes();  // find funktionen i sag.js i Model
    res.json(sager);  // send til klient i json-format
  } catch (err) {
    console.log(err);
  }
});

// POST like/unlike a post
routerSager.post('/like', async (req, res) => {
  try {
    const { username, postid } = req.body;

    const post = await toggleLike(username, postid);

    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// eksporter router-objektet - gør det muligt at importe/kalde require på
export default routerSager;