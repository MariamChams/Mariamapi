import {
    useEffect,
    useState
} from "react";

import {
    Link
} from "react-router-dom";

import ProjectCard from "../components/ProjectCard.jsx";
import Weather from "../components/Weather.jsx";

import {
    getProjects
} from "../api/projectsApi.js";


function HomePage() {

    // projecten uit de API
    const [projects, setProjects] =
        useState([]);


    // scherm toestanden
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // projecten ophalen wanneer homepage opent
    useEffect(() => {

        async function laadProjecten() {

            try {

                setLoading(true);

                setError("");


                // projecten ophalen uit backend
                const data =
                    await getProjects();


                // controleer of backend echt een lijst teruggeeft
                if (Array.isArray(data)) {
                    setProjects(data);
                }
                else {
                    setProjects([]);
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


        laadProjecten();

    }, []);


    // alleen eerste twee projecten op homepage
    const laatsteProjecten =
        projects.slice(0, 2);


    return (

        <main>


            {/* over mij */}

            <section className="over-mij">

                <div className="over-mij-tekst">

                    <h1>
                        Welkom op mijn portfolio
                    </h1>


                    <p>
                        Mijn naam is{" "}
                        <b>
                            Mariam Chamseddin
                        </b>{" "}
                        een developer die graag praktische,
                        duidelijke en moderne digitale oplossingen
                        maakt. Ik werk met frontend en backend en
                        zorg dat projecten netjes, responsive en
                        gebruiksvriendelijk worden gebouwd
                    </p>


                    <p>
                        Mijn focus ligt op blijven leren,
                        schoon werken en projecten stap voor stap
                        sterker maken met HTML, CSS en JavaScript
                        tot PHP, Java, C#, Python en SQL
                    </p>


                    <div className="buttons">

                        <a
                            className="button"
                            href="/media/CV_MariamChamseddin.pdf"
                            target="_blank"
                            rel="noreferrer"
                        >
                            CV
                        </a>


                        <Link
                            className="button licht-blauw"
                            to="/contact"
                        >
                            contact
                        </Link>

                    </div>

                </div>


                {/* profielfoto */}

                <div className="profiel-foto">

                    <img
                        src="/media/mee.jpg"
                        alt="Profielfoto van Mariam Chamseddin"
                    />

                </div>

            </section>


            {/* technieken balk */}

            <div className="marquee">
                HTML - CSS - JavaScript - PHP - SQL - Python - Java
            </div>


            {/* laatste projecten */}

            <section className="home-onderdeel">

                <h2>
                    Mijn laatste projecten
                </h2>


                {/* projecten laden */}

                {loading && (

                    <p>
                        Projecten worden geladen...
                    </p>

                )}


                {/* fout bij projecten */}

                {!loading && error && (

                    <p role="alert">
                        {error}
                    </p>

                )}


                {/* geen projecten */}

                {!loading &&
                    !error &&
                    laatsteProjecten.length === 0 && (

                        <p>
                            Er zijn nog geen projecten
                        </p>

                    )}


                {/* projecten tonen */}

                {!loading &&
                    !error &&
                    laatsteProjecten.length > 0 && (

                        <div className="projecten-home">

                            {laatsteProjecten.map(
                                (project) => (

                                    <ProjectCard
                                        key={project.id}
                                        project={project}
                                    />

                                )
                            )}

                        </div>

                    )}


                <Link
                    className="button project-button"
                    to="/projects"
                >
                    Bekijk alle projecten
                </Link>

            </section>


            {/* blog */}

            <section className="home-onderdeel">

                <h2>
                    Blog
                </h2>


                <article className="blog-kaart">

                    <div className="blog-tekst">

                        <h3>
                            Mijn blogposts
                        </h3>


                        <p>
                            Bekijk mijn blogposts over mijn
                            projecten, ervaringen en wat ik leer
                            tijdens mijn opleiding
                        </p>


                        <Link
                            className="button blog-button"
                            to="/blogposts"
                        >
                            Bekijk blog
                        </Link>

                    </div>

                </article>

            </section>


            {/* weer */}

            <Weather />


        </main>
    );
}


export default HomePage;