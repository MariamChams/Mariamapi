import { csrfFetch as fetch } from "./csrfApi.js";
// registreren gebruiker
export async function register(email, password) {

    // stuur registratiegegevens naar de backend
    const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },

        // stuur Identity cookie mee
        credentials: "include",

        // zet JavaScript object om naar JSON
        body: JSON.stringify({
            email,
            password
        })
    });


    // controleer of registreren is gelukt
    if (!response.ok) {
        throw new Error(
            "Registreren is mislukt."
        );
    }
}


// inloggen gebruiker
export async function login(email, password) {

    // gebruik de login route van ASP.NET Identity
    const response = await fetch(
        "/login?useCookies=true",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },

            // cookie wordt gebruikt voor login
            credentials: "include",

            body: JSON.stringify({
                email,
                password
            })
        }
    );


    // verkeerde gegevens of andere login fout
    if (!response.ok) {
        throw new Error(
            "Inloggen is mislukt. Controleer je e-mail en wachtwoord."
        );
    }
}


// huidige gebruiker ophalen
export async function getCurrentUser() {

    // vraag aan backend wie is ingelogd
    const response = await fetch("/api/auth/me", {
        credentials: "include"
    });


    // 401 betekent dat niemand is ingelogd
    if (response.status === 401) {
        return null;
    }


    // andere fout vanuit backend
    if (!response.ok) {
        throw new Error(
            "Gebruiker kon niet worden opgehaald."
        );
    }


    // geeft bijvoorbeeld email en rollen terug
    return await response.json();
}


// gebruiker uitloggen
export async function logout() {

    // stuur logout request naar backend
    const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include"
    });


    // controleer of uitloggen is gelukt
    if (!response.ok) {
        throw new Error(
            "Uitloggen is mislukt."
        );
    }
}