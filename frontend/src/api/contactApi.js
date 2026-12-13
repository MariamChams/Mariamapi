import { csrfFetch as fetch } from "./csrfApi.js";
// contactformulier versturen
export async function sendContact(
    naam,
    email,
    bericht
) {

    const formData =
        new FormData();


    // Web3Forms access key
    formData.append(
        "access_key",
        "56608328-8d2d-4042-8d0b-a7696b3fa259"
    );


    // gegevens van bezoeker
    formData.append(
        "name",
        naam
    );

    formData.append(
        "email",
        email
    );

    formData.append(
        "message",
        bericht
    );


    // onderwerp van email
    formData.append(
        "subject",
        `Nieuw portfolio bericht van ${naam}`
    );


    // versturen naar Web3Forms
    const response = await fetch(
        "https://api.web3forms.com/submit",
        {
            method: "POST",
            body: formData
        }
    );


    const data =
        await response.json();


    // Web3Forms geeft fout terug
    if (
        !response.ok ||
        !data.success
    ) {

        throw new Error(
            data.message ||
            "Bericht kon niet worden verstuurd"
        );
    }


    return data;
}