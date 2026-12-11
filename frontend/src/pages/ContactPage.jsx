import {
    useState
} from "react";

import {
    sendContact
} from "../api/contactApi.js";


function ContactPage() {

    // formulier waardes
    const [naam, setNaam] =
        useState("");

    const [email, setEmail] =
        useState("");

    const [bericht, setBericht] =
        useState("");


    // foutmeldingen
    const [naamFout, setNaamFout] =
        useState("");

    const [emailFout, setEmailFout] =
        useState("");

    const [berichtFout, setBerichtFout] =
        useState("");


    // melding na versturen
    const [melding, setMelding] =
        useState("");

    const [fout, setFout] =
        useState("");


    // voorkomen dat gebruiker meerdere keren klikt
    const [bezig, setBezig] =
        useState(false);


    // formulier versturen
    async function handleSubmit(event) {

        // voorkom dat pagina opnieuw laadt
        event.preventDefault();


        // oude meldingen verwijderen
        setNaamFout("");

        setEmailFout("");

        setBerichtFout("");

        setMelding("");

        setFout("");


        let geldig = true;


        // naam controleren
        if (naam.trim() === "") {

            setNaamFout(
                "Vul je naam in."
            );

            geldig = false;
        }
        else if (
            naam.trim().length < 3
        ) {

            setNaamFout(
                "Naam moet minimaal 3 letters bevatten."
            );

            geldig = false;
        }


        // email controleren
        const emailPatroon =
            /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;


        if (email.trim() === "") {

            setEmailFout(
                "Vul je e-mailadres in."
            );

            geldig = false;
        }
        else if (
            !emailPatroon.test(
                email.trim()
            )
        ) {

            setEmailFout(
                "Vul een geldig e-mailadres in."
            );

            geldig = false;
        }


        // bericht controleren
        if (bericht.trim() === "") {

            setBerichtFout(
                "Vul een bericht in."
            );

            geldig = false;
        }
        else if (
            bericht.trim().length < 10
        ) {

            setBerichtFout(
                "Bericht moet minimaal 10 tekens bevatten."
            );

            geldig = false;
        }


        // stop als formulier niet geldig is
        if (!geldig) {
            return;
        }


        setBezig(true);


        try {

            // bericht versturen via Web3Forms
            await sendContact(
                naam.trim(),
                email.trim(),
                bericht.trim()
            );


            // succesmelding
            setMelding(
                "✓ Bericht succesvol verstuurd."
            );


            // formulier leegmaken
            setNaam("");

            setEmail("");

            setBericht("");
        }
        catch (error) {

            setFout(
                `✕ ${error.message}`
            );
        }
        finally {

            setBezig(false);
        }
    }


    return (

        <main>

            <section className="contact-pagina">


                <div className="contact-intro">

                    <h1>
                        Contact
                    </h1>


                    <p>

                        Ben je op zoek naar een enthousiaste
                        en leergierige stagiair, of wil je meer
                        weten over mijn projecten en vaardigheden?{" "}

                        <b>
                            Neem gerust contact met mij op.
                            Ik maak graag kennis.
                        </b>

                    </p>

                </div>


                <div className="contact-grid">


                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                        noValidate
                    >


                        {/* naam */}

                        <div className="form-groep">

                            <label htmlFor="naam">
                                Naam *
                            </label>


                            <input
                                type="text"
                                id="naam"
                                name="naam"
                                value={naam}
                                onChange={(event) =>
                                    setNaam(
                                        event.target.value
                                    )
                                }
                                aria-invalid={
                                    naamFout
                                        ? "true"
                                        : "false"
                                }
                                aria-describedby="naam-fout"
                                disabled={bezig}
                            />


                            <small
                                className="foutmelding"
                                id="naam-fout"
                            >
                                {naamFout}
                            </small>

                        </div>


                        {/* email */}

                        <div className="form-groep">

                            <label htmlFor="email">
                                E-mail *
                            </label>


                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(
                                        event.target.value
                                    )
                                }
                                aria-invalid={
                                    emailFout
                                        ? "true"
                                        : "false"
                                }
                                aria-describedby="email-fout"
                                disabled={bezig}
                            />


                            <small
                                className="foutmelding"
                                id="email-fout"
                            >
                                {emailFout}
                            </small>

                        </div>


                        {/* bericht */}

                        <div className="form-groep">

                            <label htmlFor="bericht">
                                Bericht *
                            </label>


                            <textarea
                                id="bericht"
                                name="bericht"
                                value={bericht}
                                onChange={(event) =>
                                    setBericht(
                                        event.target.value
                                    )
                                }
                                aria-invalid={
                                    berichtFout
                                        ? "true"
                                        : "false"
                                }
                                aria-describedby="bericht-fout"
                                disabled={bezig}
                            ></textarea>


                            <small
                                className="foutmelding"
                                id="bericht-fout"
                            >
                                {berichtFout}
                            </small>

                        </div>


                        {/* versturen */}

                        <button
                            type="submit"
                            className="button licht-blauw"
                            disabled={bezig}
                        >

                            {bezig
                                ? "Bericht wordt verstuurd..."
                                : "Versturen"}

                        </button>


                        {/* succesmelding */}

                        {melding && (

                            <p
                                className="contact-succes"
                                role="status"
                            >
                                {melding}
                            </p>

                        )}


                        {/* foutmelding */}

                        {fout && (

                            <p
                                className="contact-error"
                                role="alert"
                            >
                                {fout}
                            </p>

                        )}

                    </form>


                    <div className="contact-links">


                        <div>

                            <span>
                                ✉
                            </span>


                            <div>

                                <b>
                                    Contact
                                </b>

                                <small>
                                    Stuur mij een bericht via het formulier
                                </small>

                            </div>

                        </div>


                        <div>

                            <span>
                                ✓
                            </span>


                            <div>

                                <b>
                                    Rechtstreeks naar mijn inbox
                                </b>

                                <small>
                                    Je bericht wordt via Web3Forms naar mijn e-mail gestuurd
                                </small>

                            </div>

                        </div>


                        <div>

                            <span>
                                ↩
                            </span>


                            <div>

                                <b>
                                    Antwoord
                                </b>

                                <small>
                                    Ik kan reageren op het e-mailadres dat je invult
                                </small>

                            </div>

                        </div>


                    </div>


                </div>

            </section>

        </main>
    );
}


export default ContactPage;