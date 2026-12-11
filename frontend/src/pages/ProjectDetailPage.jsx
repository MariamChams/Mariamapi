import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useParams
} from "react-router-dom";

import {
    getProject
} from "../api/projectsApi.js";


function ProjectDetailPage() {

    // id uit de url halen
    const { id } = useParams();


    // project uit de API
    const [project, setProject] =
        useState(null);


    // scherm toestanden
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [nietGevonden, setNietGevonden] =
        useState(false);


    // project ophalen wanneer id verandert
    useEffect(() => {

        // oude request stoppen als gebruiker snel wisselt
        const controller =
            new AbortController();


        async function laadProject() {

            try {

                setLoading(true);

                setError("");

                setNietGevonden(false);

                setProject(null);


                // project ophalen via projectsApi
                const data =
                    await getProject(
                        id,
                        controller.signal
                    );


                // onbekend id geeft null terug
                if (data === null) {

                    setNietGevonden(true);

                    return;
                }


                // project bewaren in state
                setProject(data);
            }
            catch (error) {

                // abort is geen echte fout voor gebruiker
                if (error.name === "AbortError") {
                    return;
                }


                setError(
                    error.message
                );
            }
            finally {

                // alleen stoppen met laden als request niet gestopt is
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }


        laadProject();


        // oude request stoppen
        return () => {
            controller.abort();
        };

    }, [id]);


    // project wordt geladen
    if (loading) {

        return (

            <main className="heel-pagina">

                <section className="project-detail-status">

                    <p>
                        Project wordt geladen...
                    </p>

                </section>

            </main>
        );
    }


    // fout bij API request
    if (error) {

        return (

            <main className="heel-pagina">

                <section className="project-detail-status">

                    <h1>
                        Project kon niet worden geladen
                    </h1>


                    <p role="alert">
                        {error}
                    </p>


                    <Link
                        className="button"
                        to="/projects"
                    >
                        Terug naar projecten
                    </Link>

                </section>

            </main>
        );
    }


    // project bestaat niet
    if (nietGevonden) {

        return (

            <main className="heel-pagina">

                <section className="project-detail-status">

                    <h1>
                        Project niet gevonden
                    </h1>


                    <p>
                        Er bestaat geen project met id {id}
                    </p>


                    <Link
                        className="button"
                        to="/projects"
                    >
                        Terug naar projecten
                    </Link>

                </section>

            </main>
        );
    }


    // extra veiligheid
    if (!project) {

        return null;
    }


    // datum leesbaar maken
    const datum = project.date
        ? new Date(project.date).toLocaleDateString(
            "nl-NL",
            {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            }
        )
        : "Geen datum";


    return (

        <main className="heel-pagina">

            <article className="project-detail">


                {/* afbeelding */}

                <div className="project-detail-foto">

                    {project.imageUrl ? (

                        <img
                            src={project.imageUrl}
                            alt={`Afbeelding van ${project.title}`}
                        />

                    ) : (

                        <div className="geen-afbeelding">
                            Geen afbeelding
                        </div>

                    )}

                </div>


                {/* project informatie */}

                <div className="project-detail-inhoud">


                    {/* categorie */}

                    <div className="technieken">

                        <span>
                            {project.category}
                        </span>

                    </div>


                    {/* titel */}

                    <h1>
                        {project.title}
                    </h1>


                    {/* datum */}

                    <p className="project-detail-datum">

                        <strong>
                            Datum:
                        </strong>{" "}

                        {datum}

                    </p>


                    {/* beschrijving */}

                    <div className="project-detail-beschrijving">

                        <h2>
                            Over dit project
                        </h2>


                        <p>
                            {project.description}
                        </p>

                    </div>


                    {/* knoppen */}

                    <div className="project-detail-knoppen">


                        <Link
                            className="button"
                            to="/projects"
                        >
                            Terug naar projecten
                        </Link>


                        {project.githubUrl && (

                            <a
                                className="button project-button"
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                            >
                                Bekijk GitHub
                            </a>

                        )}


                    </div>


                </div>

            </article>

        </main>
    );
}


export default ProjectDetailPage;