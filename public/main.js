// import { response } from "express";

const billeder = ["rotte.png", "hveps.png"];
const billedeUrls = {};  // objekt til billed-blobs
let username

billeder.forEach(fil => {
    fetch(`/billeder/${fil}`)
        .then(res => res.blob())  // konverterer respons til Blob
        .then(blob => {
            // læg blob-data i objekt med filnavn som nøgle
            billedeUrls[fil] = URL.createObjectURL(blob);
        });
});

const form = document.querySelector('#formSag');
form.addEventListener('submit', e => {
    console.log("ny sag");
// e.preventDefault();  // gør at siden ikke opfriskes når man svarer
});

function hentSager() {
    console.log(billedeUrls)
    let attr = prompt("hvilken attribut? ");  // fx art
    const attribut = {};
    attribut[attr] = prompt("hvilken værdi i denne attribut?");  // fx Hvepse
    // kald get på routen sager og attribut-parameter
    // attribut-parameter er et objekt, som laves til json-streng
    // det indkodes som uri-ting for at håndtere eventuelle specialtegn2, fx ø og å
    // Det sikrer at URL’en kun indeholder gyldige tegn i en request
    fetch(`/sager?attribut=${encodeURIComponent(JSON.stringify(attribut))}`)
        .then(res => res.json())
        .then(data => {
            console.log(data);
            const sagContainer = document.querySelector("#main");
            data.forEach(sag => {
                const nyDiv = document.createElement("div");
                nyDiv.classList.add("box");
                const p = document.createElement("p");
                p.textContent = `${sag.adresse} - ${sag.art}`;
                sagContainer.append(nyDiv);
                nyDiv.append(p);
                if (sag.art === 'Rotter') {
                    const img = document.createElement("img");
                    img.src = billedeUrls["rotte.png"];
                    img.style.width = "10%";
                    img.style.height = "auto"; // holder proportionerne
                    nyDiv.append(img);
                }
                  else if (sag.art === 'Hvepse') {
                    const img = document.createElement("img");
                    img.src = billedeUrls["hveps.png"];
                    img.style.width = "7%";
                    img.style.height = "auto"; // holder proportionerne
                    nyDiv.append(img);
                }
            });
        })
        .catch(err => {
            console.log("Fejl ved hentning:", err);
            alert("attribut findes ikke");
        });
}

function opretSag() {
    const inputBokse = document.querySelector(".inputBokse");
    inputBokse.style.display = "block";
}

function lukSag() {
    const sag = { sagID: +prompt("Luk hvilken sag? ") };
    sag.status = false;
    
    fetch('/luksag', {
        method: "POST",
        body: JSON.stringify(sag),
        headers: { "Content-type": "application/json; charset=UTF-8" }
    })
        .then(response => response.json())
        .then(json => console.log(json));
}



async function uploadPost() {
  const content = document.querySelector("#textInput").value;
  const fileInput = document.querySelector("#imageInput");
  const file = fileInput.files[0];

  const formData = new FormData();
  formData.append("file", file);
  formData.append("content", content);
  formData.append("username", username);

  const res = await fetch("/posts/upload", {
    method: "POST",
    body: formData
  });

  const data = await res.json();
  console.log(data);
  onLoad()
}

async function onLoad() {
    username = "Maffe"
    if (localStorage.getItem("username") != undefined) {
        username = localStorage.getItem("username")
    }
    if (username == undefined){
        username = "Maffe"
        localStorage.setItem("username", username)
    }
  document.getElementById('selectedName').textContent = "Logget ind som: " + username
  try {
    const res = await fetch('/posts');
    const data = await res.json();
    console.log('Response:', data);
    await displayPosts(data)
  } catch (err) {
    console.error(err);
  }
}

async function displayPosts(posts) {
  const feed = document.querySelector("#feed");
  feed.innerHTML = ""; // clear feed on reloads

  // Fetch all likes
  let likesData = [];
  try {
    const res = await fetch("/posts/likes");
    likesData = await res.json();
    console.log(likesData)
  } catch (err) {
    console.error("Error fetching likes:", err);
  }

  posts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  posts.forEach(post => {
    const card = document.createElement("div");
    card.classList.add("post-card");

    // Username
    const user = document.createElement("h3");
    user.textContent = post.username;
    card.appendChild(user);

    // Content
    const text = document.createElement("p");
    text.textContent = post.content;
    card.appendChild(text);

    // Image (if present)
    if (post.image_url) {
      const img = document.createElement("img");
      img.src = post.image_url;
      img.classList.add("post-image");
      card.appendChild(img);
    }

    // Likes
    const postLikes = likesData.filter(like => like.post_id === post.id);
    let likedByUser = postLikes.some(like => like.username === username);
    let likesCount = postLikes.length;

    const likeButton = document.createElement("button");
    likeButton.classList.add("like-button");
    if (likedByUser) likeButton.classList.add("liked");
    likeButton.innerHTML = `👍 <span>${likesCount}</span>`;

    likeButton.addEventListener("click", async () => {
      try {
        const res = await fetch("/posts/like", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, postid: post.id })
        });
        const data = await res.json();

        // Update like button immediately
        if (data.liked) {
          likedByUser = true;
          likesCount++;
          likeButton.classList.add("liked");
        } else {
          likedByUser = false;
          likesCount--;
          likeButton.classList.remove("liked");
        }
        likeButton.querySelector("span").textContent = likesCount;
      } catch (err) {
        console.error(err);
      }
    });

    card.appendChild(likeButton);

    feed.appendChild(card);
  });
}

function changeAccount(name) {
    username = name
    localStorage.setItem("username",username)
    onLoad()
}

function save(){
    localStorage.setItem("username",username)
}

window.addEventListener('load', onLoad);

window.addEventListener('unload', save)