// Contactformulier versturen
export async function sendContact(naam, email, bericht) {

    const formData = new FormData();

    // Web3Forms access key
    formData.append("access_key", "56608328-8d2d-4042-8d0b-a7696b3fa259");

    // Gegevens van bezoeker
    formData.append("name", naam);
    formData.append("email", email);
    formData.append("message", bericht);

    // Onderwerp van de e-mail
    formData.append("subject", `Nieuw portfolio bericht van ${naam}`);

    // Versturen naar Web3Forms
    const response = await fetch(
        "https://api.web3forms.com/submit",
        {
            method: "POST",
            body: formData
        }
    );

    // Antwoord van Web3Forms uitlezen
    const data = await response.json();

    // Controleren of het versturen is mislukt
    if (!response.ok || !data.success) {
        throw new Error(
            data.message || "Bericht kon niet worden verstuurd"
        );
    }

    return data;
}