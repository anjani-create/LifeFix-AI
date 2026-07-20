const OMDB_API_KEY = "d20884b9";
const YOUTUBE_API_KEY = "AIzaSyDcMa_TSVdpnFI1N2dnaLnmRraCl62L9zA";
const NEWS_API_KEY = "8032401f8492475b9b7329ae4ec6d464 ";

let currentMood = "calm"
const grid = document.getElementById("grid")


document.getElementById("moodInput").addEventListener("keypress", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        analyzeMood();
    }
});


function SetMoodText(mood) {
    document.getElementById("moodInput").value = `I am feeling ${mood}`;
    analyzeMood();
}

function detectMood(text) {
    text = text.toLowerCase();

    if (
        text.includes("sad") ||
        text.includes("cry") ||
        text.includes("depressed")
    ) {
        return "sad";
    }

    if (
        text.includes("happy") ||
        text.includes("great") ||
        text.includes("good")
    ) {
        return "happy";
    }

    if (
        text.includes("angry") ||
        text.includes("mad") ||
        text.includes("frustrated")
    ) {
        return "angry";
    }

    if (
        text.includes("anxious") ||
        text.includes("nervous") ||
        text.includes("ill")
    ) {
        return "anxious";
    }

    if (
        text.includes("stressed") ||
        text.includes("irritated") ||
        text.includes("overwhelmed")
    ) {
        return "stressed";
    }

    if (
        text.includes("lonely") ||
        text.includes("alone") ||
        text.includes("guilty")
    ) {
        return "lonely";
    }

    if (
        text.includes("tired") ||
        text.includes("exhausted") ||
        text.includes("dusty")
    ) {
        return "tired";
    }

    if (
        text.includes("confused") ||
        text.includes("overthinking") ||
        text.includes("fused")
    ) {
        return "confused";
    }

    return "calm";

}

function analyzeMood() {
    const value = document.getElementById("moodInput").value.trim();
    if (!value) {
        alert("Please enter your mood");
        return;
    }
    currentMood = detectMood(value);

    document.getElementById("title").innerText = `Curated for your ${currentMood.toUpperCase()} mood`;
    document.getElementById("result").classList.remove("hidden");
    // showToast("Mood saved successfully");
    loadMovies();
}

function addCard(image, title, desc, action) {
    grid.innerHTML += `
        <div class="item" onclick="${action}">
            <img src="${image}">
            <div class="content">
                <h3>${title}</h3>
                <p>${desc}</p>  
            </div>
        </div> 
    `;
}

async function loadMovies() {
    try {
        grid.innerHTML = "<h3> Loading Movies....</h3>";

        const response = await fetch(
            `http://www.omdbapi.com/?apikey=${OMDB_API_KEY}&s=${currentMood}&page=1`
        );

        const data = await response.json();

        grid.innerHTML = "";

        if (data.Search) {
            data.Search.forEach((movie) => {
                addCard(
                    movie.Poster !== "N/A"
                        ? movie.Poster
                        : "https://via.placeholder.com/300",
                    movie.Title,
                    "Movies Suggestion",
                    `alert('Movies: ${movie.Title}')`,
                );
            });
        }
    }

    catch (error) {
        grid.innerHTML = "<h3> Fail to load Movies</h3>"
    }

}



async function ytSearch(query, label) {
    try {
        grid.innerHTML = "<h3>Loading...</h3>";

        const response = await fetch(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&videoDuration=long&maxResults=50&order=relevance&key=${YOUTUBE_API_KEY}`
        );

        const data = await response.json();

        grid.innerHTML = "";

        if (!data.items || data.items.length === 0) {
            grid.innerHTML = "<h3> No videos found</h3>";
            return;
        }

        data.items.forEach((video) => {
            addCard(
                video.snippet.thumbnails.high.url,
                video.snippet.title,
                label,
                `openVideo('${video.id.videoId}')`,
            );
        });

    }

    catch (error) {
        console.log(error);
        grid.innerHTML = "<h3> Fail to load Videos </h3>"
    }

}

function loadVideos() {
    ytSearch(`${currentMood} Long video full length`, `Play full videos`)
}

function loadMusic() {
    ytSearch(`${currentMood} Music full songs`, `Play Music`)
}

function loadReels() {
    ytSearch(`${currentMood} Trending reels compilation`, `Play Reel`)
}

function loadMoodVideos() {
    ytSearch(`${currentMood} mood healing videos`, `Play mood videos`)
}

function loadSongs() {
    ytSearch(`${currentMood} mood healing videos`, `Play Songs`)
}





async function loadNews() {
    const response = await fetch(
        `http://newsapi.org/v2/everything?q=${currentMood}&pageSize=20&apikey=${NEWS_API_KEY}`,
    );

    const data = await response.json();

    grid.innerHTML = "";

    if (data.articles) {
        data.articles.forEach((news) => {
            addCard(
                news.urlToImage || "https://via.placeholder.com/300",
                news.title || "News",
                "Open News",
                `window.open('${news.url}','_blank')`,



                // movie.Poster !=="N/A"
                // ? movie.Poster
                // :"https://via.placeholder.com/300",
                // movie.Title,
                // "Open News",
                // `window.open('${news.url})','_blank'`,
            );
        });
    }
}








