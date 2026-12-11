import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    login,
    register,
    getCurrentUser
} from "../api/authApi.js";


function LoginPage({ onUserChange }) {

    const navigate = useNavigate();


    // bepaalt of login of registratie wordt getoond
    const [isLogin, setIsLogin] = useState(true);


    // waardes uit het formulier
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");


    // scherm toestanden
    const [loading, setLoading] = useState(false);
    const [melding, setMelding] = useState("");
    const [error, setError] = useState("");


    // formulier versturen
    async function handleSubmit(event) {

        // voorkom standaard refresh van formulier
        event.preventDefault();

        setError("");
        setMelding("");
        setLoading(true);


        try {

            // gebruiker wil inloggen
            if (isLogin) {

                await login(
                    email,
                    password
                );


                // vraag na login opnieuw gebruiker en rol op
                const user = await getCurrentUser();


                // geef gebruiker door aan App
                onUserChange(user);


                // Editor en Admin gaan naar beheer
                if (
                    user?.roles?.includes("Editor") ||
                    user?.roles?.includes("Admin")
                ) {
                    navigate("/beheer");
                }

                // Gast gaat terug naar home
                else {
                    navigate("/");
                }
            }


            // gebruiker wil registreren
            else {

                await register(
                    email,
                    password
                );


                setMelding(
                    "Account aangemaakt als Gast. Je kunt nu inloggen."
                );


                // na registratie login scherm tonen
                setIsLogin(true);

                setPassword("");
            }
        }
        catch (error) {

            setError(
                error.message
            );
        }
        finally {

            setLoading(false);
        }
    }


    return (

        <main className="heel-pagina">

            <section className="auth-section">


                <h1>
                    {isLogin
                        ? "Inloggen"
                        : "Registreren"}
                </h1>


                {/* foutmelding tonen */}

                {error && (

                    <p role="alert">
                        {error}
                    </p>

                )}


                {/* succesmelding tonen */}

                {melding && (

                    <p role="status">
                        {melding}
                    </p>

                )}


                <form onSubmit={handleSubmit}>


                    {/* email */}

                    <div className="form-groep">

                        <label htmlFor="login-email">
                            E-mail
                        </label>

                        <input
                            id="login-email"
                            type="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(
                                    event.target.value
                                )
                            }
                            required
                        />

                    </div>


                    {/* wachtwoord */}

                    <div className="form-groep">

                        <label htmlFor="login-password">
                            Wachtwoord
                        </label>

                        <input
                            id="login-password"
                            type="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(
                                    event.target.value
                                )
                            }
                            required
                        />

                    </div>


                    {/* versturen */}

                    <button
                        type="submit"
                        className="button"
                        disabled={loading}
                    >

                        {loading
                            ? "Bezig..."
                            : isLogin
                                ? "Inloggen"
                                : "Registreren"}

                    </button>

                </form>


                {/* wisselen tussen login en registreren */}

                <button
                    type="button"
                    onClick={() => {

                        setIsLogin(!isLogin);

                        setError("");

                        setMelding("");
                    }}
                >

                    {isLogin
                        ? "Nog geen account? Registreren"
                        : "Al een account? Inloggen"}

                </button>

            </section>

        </main>
    );
}


export default LoginPage;