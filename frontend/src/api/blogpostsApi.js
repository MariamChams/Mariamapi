import { csrfFetch as fetch } from "./csrfApi.js";
// foutmelding uit backend lezen
async function leesFoutmelding(
    response,
    standaardMelding
) {

    const tekst = await response.text();


    // backend geeft geen tekst terug
    if (!tekst) {
        return standaardMelding;
    }


    try {

        // probeer response als JSON te lezen
        const data = JSON.parse(tekst);


        return (
            data.message ||
            data.title ||
            standaardMelding
        );
    }
    catch {

        // gewone tekst teruggeven
        return tekst;
    }
}


// alle blogposts ophalen
export async function getBlogposts() {

    // GET request naar backend
    const response = await fetch(
        "/api/blogposts",
        {
            credentials: "include"
        }
    );


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Blogposts konden niet worden opgehaald"
            )
        );
    }


    return await response.json();
}


// blogpost ophalen met id
export async function getBlogpost(
    id,
    signal
) {

    // GET request voor een blogpost
    const response = await fetch(
        `/api/blogposts/${id}`,
        {
            credentials: "include",
            signal
        }
    );


    // onbekend id
    if (response.status === 404) {
        return null;
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Blogpost kon niet worden opgehaald"
            )
        );
    }


    return await response.json();
}


// blogpost toevoegen
export async function createBlogpost(blogpost) {

    // POST stuurt blogpost naar backend
    const response = await fetch(
        "/api/blogposts",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(blogpost)
        }
    );


    // niet ingelogd
    if (response.status === 401) {
        throw new Error(
            "Je bent niet ingelogd"
        );
    }


    // geen Editor of Admin
    if (response.status === 403) {
        throw new Error(
            "Je hebt geen rechten om blogposts toe te voegen"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Blogpost toevoegen is mislukt"
            )
        );
    }


    return await response.json();
}


// blogpost wijzigen
export async function updateBlogpost(
    id,
    blogpost
) {

    // PUT wijzigt bestaande blogpost
    const response = await fetch(
        `/api/blogposts/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(blogpost)
        }
    );


    // niet ingelogd
    if (response.status === 401) {
        throw new Error(
            "Je bent niet ingelogd"
        );
    }


    // geen Editor of Admin
    if (response.status === 403) {
        throw new Error(
            "Je hebt geen rechten om blogposts te wijzigen"
        );
    }


    // onbekend id
    if (response.status === 404) {
        throw new Error(
            "Blogpost bestaat niet"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Blogpost wijzigen is mislukt"
            )
        );
    }


    return await response.json();
}


// blogpost verwijderen
export async function deleteBlogpost(id) {

    // DELETE verwijdert bestaande blogpost
    const response = await fetch(
        `/api/blogposts/${id}`,
        {
            method: "DELETE",
            credentials: "include"
        }
    );


    // niet ingelogd
    if (response.status === 401) {
        throw new Error(
            "Je bent niet ingelogd"
        );
    }


    // geen Editor of Admin
    if (response.status === 403) {
        throw new Error(
            "Je hebt geen rechten om blogposts te verwijderen"
        );
    }


    // onbekend id
    if (response.status === 404) {
        throw new Error(
            "Blogpost bestaat niet"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Blogpost verwijderen is mislukt"
            )
        );
    }
}