import {
    useEffect,
    useState
} from "react";

import {
    Routes,
    Route
} from "react-router-dom";


import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";


import HomePage from "./pages/HomePage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectDetailPage from "./pages/ProjectDetailPage.jsx";
import BlogPage from "./pages/BlogPage.jsx";
import BlogDetailPage from "./pages/BlogDetailPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import BeheerPage from "./pages/BeheerPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";


import {
    getCurrentUser
} from "./api/authApi.js";


function App() {

    // huidige ingelogde gebruiker
    const [user, setUser] =
        useState(null);


    // wachten totdat login status is gecontroleerd
    const [
        loadingUser,
        setLoadingUser
    ] = useState(true);


    // controleer bij openen of verversen wie is ingelogd
    useEffect(() => {

        async function laadGebruiker() {

            try {

                const currentUser =
                    await getCurrentUser();


                setUser(currentUser);
            }
            catch {

                setUser(null);
            }
            finally {

                setLoadingUser(false);
            }
        }


        laadGebruiker();

    }, []);


    // wachten op login controle
    if (loadingUser) {

        return (

            <main className="heel-pagina">

                <p>
                    Gebruiker wordt geladen...
                </p>

            </main>
        );
    }


    return (

        <>

            <Header
                user={user}
                onUserChange={setUser}
            />


            <Routes>

                <Route
                    path="/"
                    element={<HomePage />}
                />


                <Route
                    path="/projects"
                    element={<ProjectsPage />}
                />


                <Route
                    path="/projects/:id"
                    element={<ProjectDetailPage />}
                />


                <Route
                    path="/blogposts"
                    element={<BlogPage />}
                />


                <Route
                    path="/blogposts/:id"
                    element={<BlogDetailPage />}
                />


                <Route
                    path="/contact"
                    element={<ContactPage />}
                />


                <Route
                    path="/login"
                    element={
                        <LoginPage
                            onUserChange={setUser}
                        />
                    }
                />


                <Route
                    path="/beheer"
                    element={
                        <BeheerPage
                            user={user}
                        />
                    }
                />


                <Route
                    path="*"
                    element={<NotFoundPage />}
                />

            </Routes>


            <Footer />

        </>
    );
}


export default App;