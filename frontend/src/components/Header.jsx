import {
    NavLink,
    useNavigate
} from "react-router-dom";

import {
    logout
} from "../api/authApi.js";


function Header({ user, onUserChange }) {

    const navigate = useNavigate();


    // controleer of gebruiker beheer rechten heeft
    const magBeheren =
        user?.roles?.includes("Editor") ||
        user?.roles?.includes("Admin");


    // gebruiker uitloggen
    async function handleLogout(event) {

        event.preventDefault();


        try {

            // backend logout uitvoeren
            await logout();


            // gebruiker uit React state halen
            onUserChange(null);


            // terug naar home
            navigate("/");
        }
        catch {

            alert(
                "Uitloggen is mislukt."
            );
        }
    }


    return (

        <header>

            <nav aria-label="Hoofdnavigatie">


                {/* logo */}

                <NavLink
                    className="logo"
                    to="/"
                    aria-label="Homepagina"
                >

                    <img
                        src="/media/icon.png"
                        alt="Logo MC"
                    />

                </NavLink>


                <div className="nav">


                    {/* home */}

                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            isActive ? "active" : ""
                        }
                    >
                        whoami
                    </NavLink>


                    {/* projecten */}

                    <NavLink
                        to="/projects"
                        className={({ isActive }) =>
                            isActive ? "active" : ""
                        }
                    >
                        projecten
                    </NavLink>


                    {/* blog */}

                    <NavLink
                        to="/blogposts"
                        className={({ isActive }) =>
                            isActive ? "active" : ""
                        }
                    >
                        blog
                    </NavLink>


                    {/* contact */}

                    <NavLink
                        to="/contact"
                        className={({ isActive }) =>
                            isActive ? "active" : ""
                        }
                    >
                        contact
                    </NavLink>


                    {/* alleen Editor en Admin zien beheer */}

                    {magBeheren && (

                        <NavLink
                            to="/beheer"
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            beheer
                        </NavLink>

                    )}


                    {/* toon inloggen als niemand is ingelogd */}

                    {!user && (

                        <NavLink
                            to="/login"
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            inloggen
                        </NavLink>

                    )}

                    {/* toon Gast als gebruiker de rol Gast heeft */}

                    {user?.roles?.includes("Gast") && !magBeheren && (
                        <span>Gast</span>
                    )}



                    {/* toon uitloggen als iemand is ingelogd */}

                    {user && (

                        <button
                            type="button"
                            className="nav-logout"
                            onClick={handleLogout}
                        >
                            uitloggen
                        </button>

                    )}

                </div>

            </nav>


            {/* scroll progress bar */}

            <div
                role="progressbar"
                className="progress"
            ></div>

        </header>
    );
}


export default Header;