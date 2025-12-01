// RESTful Movie List 

// Base API URL
const API = "http://localhost:3000/movies";

// DOM Elements
const movieContainer = document.querySelector("#movie-list");
const searchBox = document.querySelector("#search-input");
const addForm = document.querySelector("#add-movie-form");

let moviesData = [];

// Render function 
function showMovies(list) {
    movieContainer.innerHTML = "";

    if (!list || list.length === 0) {
        movieContainer.innerHTML = `<p class="empty-message">No movies found.</p>`;
        return;
    }

    list.forEach(item => {
        const wrapper = document.createElement("div");
        wrapper.className = "movie-item";

        const details = document.createElement("div");
        details.className = "movie-info";
        details.innerHTML = `${item.title} (${item.year}) - ${item.genre}`;

        const btnGroup = document.createElement("div");
        btnGroup.className = "movie-actions";

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.classList.add("btn", "secondary");
        editBtn.onclick = () => openEditDialog(item);

        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Delete";
        removeBtn.classList.add("btn", "danger");
        removeBtn.onclick = () => removeMovie(item.id);

        btnGroup.append(editBtn, removeBtn);
        wrapper.append(details, btnGroup);

        movieContainer.appendChild(wrapper);
    });
}

// Load movies (GET)
async function loadMovies() {
    try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Unable to fetch data");

        moviesData = await res.json();
        showMovies(moviesData);
    } catch (err) {
        console.error(err);
        movieContainer.innerHTML = `<p class="empty-message">Failed to load movies. Check server.</p>`;
    }
}

// Initial fetch
loadMovies();

// Search movies (rewritten differently)
searchBox.addEventListener("input", () => {
    const text = searchBox.value.toLowerCase();

    const filtered = moviesData.filter(m => {
        return (
            m.title.toLowerCase().includes(text) ||
            (m.genre || "").toLowerCase().includes(text)
        );
    });

    showMovies(filtered);
});

// Add movie (POST)
addForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const newEntry = {
        title: document.querySelector("#title").value.trim(),
        genre: document.querySelector("#genre").value.trim(),
        year: Number(document.querySelector("#year").value)
    };

    if (!newEntry.title || !newEntry.year) {
        alert("Title and year are required.");
        return;
    }

    try {
        const res = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newEntry)
        });

        if (!res.ok) throw new Error("Failed to add movie");

        addForm.reset();
        loadMovies();
    } catch (err) {
        console.error(err);
    }
});

// Edit movie 
function openEditDialog(movie) {
    const title = prompt("New Title:", movie.title);
    if (!title) return;

    const yearStr = prompt("New Year:", movie.year);
    if (!yearStr) return;

    const genre = prompt("New Genre:", movie.genre || "");
    if (genre === null) return;

    const updated = {
        id: movie.id,
        title: title.trim(),
        year: Number(yearStr),
        genre: genre.trim()
    };

    if (!updated.title || !updated.year) {
        alert("Title and year cannot be empty.");
        return;
    }

    saveMovieUpdate(movie.id, updated);
}

// Update movie (PUT)
async function saveMovieUpdate(id, data) {
    try {
        const res = await fetch(`${API}/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        if (!res.ok) throw new Error("Failed to update");

        loadMovies();
    } catch (err) {
        console.error(err);
    }
}

// Delete movie (DELETE)
async function removeMovie(id) {
    const confirmDelete = confirm("Delete this movie?");
    if (!confirmDelete) return;

    try {
        const res = await fetch(`${API}/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to delete");

        loadMovies();
    } catch (err) {
        console.error(err);
    }
}
