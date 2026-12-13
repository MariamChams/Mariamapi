import { csrfFetch as fetch } from "./csrfApi.js";
// foutmelding uit backend lezen
async function leesFoutmelding(
    response,
    standaardMelding
) {

    const tekst =
        await response.text();


    // backend geeft geen tekst terug
    if (!tekst) {
        return standaardMelding;
    }


    try {

        // probeer response als JSON te lezen
        const data =
            JSON.parse(tekst);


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


// alle projecten ophalen
export async function getProjects() {

    // GET request naar backend
    const response = await fetch(
        "/api/projects",
        {
            credentials: "include"
        }
    );


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Projecten konden niet worden opgehaald"
            )
        );
    }


    return await response.json();
}


// project ophalen met id
export async function getProject(
    id,
    signal
) {

    // GET request voor één project
    const response = await fetch(
        `/api/projects/${id}`,
        {
            credentials: "include",
            signal: signal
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
                "Project kon niet worden opgehaald"
            )
        );
    }


    return await response.json();
}


// afbeelding uploaden
export async function uploadProjectImage(file) {

    // FormData gebruiken voor bestand
    const formData =
        new FormData();


    // afbeelding toevoegen
    formData.append(
        "file",
        file
    );


    // afbeelding naar backend sturen
    const response = await fetch(
        "/api/projects/upload-image",
        {
            method: "POST",
            credentials: "include",
            body: formData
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
            "Je hebt geen rechten om afbeeldingen te uploaden"
        );
    }


    // bestand te groot
    if (response.status === 413) {

        throw new Error(
            "De afbeelding is te groot"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Afbeelding uploaden is mislukt"
            )
        );
    }


    return await response.json();
}


// project toevoegen
export async function createProject(project) {

    // POST stuurt project naar backend
    const response = await fetch(
        "/api/projects",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(project)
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
            "Je hebt geen rechten om projecten toe te voegen"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Project toevoegen is mislukt"
            )
        );
    }


    return await response.json();
}


// project wijzigen
export async function updateProject(
    id,
    project
) {

    // PUT wijzigt bestaand project
    const response = await fetch(
        `/api/projects/${id}`,
        {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            credentials: "include",

            body: JSON.stringify(project)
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
            "Je hebt geen rechten om projecten te wijzigen"
        );
    }


    // project bestaat niet
    if (response.status === 404) {

        throw new Error(
            "Project bestaat niet"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Project wijzigen is mislukt"
            )
        );
    }


    return await response.json();
}


// project verwijderen
export async function deleteProject(id) {

    // DELETE verwijdert bestaand project
    const response = await fetch(
        `/api/projects/${id}`,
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
            "Je hebt geen rechten om projecten te verwijderen"
        );
    }


    // project bestaat niet
    if (response.status === 404) {

        throw new Error(
            "Project bestaat niet"
        );
    }


    if (!response.ok) {

        throw new Error(
            await leesFoutmelding(
                response,
                "Project verwijderen is mislukt"
            )
        );
    }
}