// CSRF token ophalen vanuit de backend
async function getCsrfToken() {

    const response = await fetch(
        "/api/security/csrf",
        {
            credentials: "include",
            cache: "no-store"
        }
    );


    if (!response.ok) {
        throw new Error(
            "CSRF-token kon niet worden opgehaald"
        );
    }


    const data = await response.json();

    return data.token;
}


// API verzoek met CSRF beveiliging
export async function csrfFetch(url, options = {}) {

    // GET is de standaard methode
    const methode =
        (options.method || "GET").toUpperCase();


    // Bestaande headers behouden
    const headers =
        new Headers(options.headers);


    // Bij schrijfacties een CSRF token ophalen
    if (
        methode === "POST" ||
        methode === "PUT" ||
        methode === "PATCH" ||
        methode === "DELETE"
    ) {

        const token = await getCsrfToken();


        // Token meesturen in requestheader
        headers.set(
            "X-CSRF-TOKEN",
            token
        );
    }


    // Verzoek naar de backend sturen
    return await fetch(url, {
        ...options,
        headers: headers,
        credentials: "include"
    });
}