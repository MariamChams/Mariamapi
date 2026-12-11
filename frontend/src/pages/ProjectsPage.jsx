import {
    useEffect,
    useState
} from "react";

import ProjectCard from "../components/ProjectCard.jsx";

import {
    getProjects
} from "../api/projectsApi.js";


function ProjectsPage() {

    // projecten uit de API
    const [projects, setProjects] =
        useState([]);


    // gekozen filter
    const [filter, setFilter] =
        useState("alles");


    // scherm toestanden
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // projecten ophalen wanneer pagina opent
    useEffect(() => {

        async function laadProjecten() {

            try {

                setLoading(true);

                setError("");


                // projecten ophalen uit backend
                const data =
                    await getProjects();


                setProjects(data);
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


    // standaard alle projecten tonen
    let gefilterdeProjecten =
        projects;


    // alleen groepsopdrachten
    if (filter === "groep") {

        gefilterdeProjecten =
            projects.filter(
                (project) =>
                    project.category
                        ?.toLowerCase() ===
                    "groepsopdracht"
            );
    }


    // alleen zelfstandige opdrachten
    if (filter === "zelfstandig") {

        gefilterdeProjecten =
            projects.filter(
                (project) =>
                    project.category
                        ?.toLowerCase() ===
                    "zelfstandige opdracht"
            );
    }


    // laden
    if (loading) {

        return (

            <main className="heel-pagina">

                <p>
                    Projecten worden geladen...
                </p>

            </main>
        );
    }


    // fout
    if (error) {

        return (

            <main className="heel-pagina">

                <p role="alert">
                    {error}
                </p>

            </main>
        );
    }


    return (

        <main className="heel-pagina">

            <section className="projecten-section">


                <h1>
                    Een selectie van mijn projecten
                </h1>


                {/* filters */}

                <div className="project-filters">


                    <button
                        type="button"
                        onClick={() =>
                            setFilter("alles")
                        }
                    >
                        Alles
                    </button>


                    <button
                        type="button"
                        onClick={() =>
                            setFilter("groep")
                        }
                    >
                        Groepsopdracht
                    </button>


                    <button
                        type="button"
                        onClick={() =>
                            setFilter("zelfstandig")
                        }
                    >
                        Zelfstandige opdracht
                    </button>


                </div>


                {/* geen projecten */}

                {gefilterdeProjecten.length === 0 ? (

                    <p className="geen-projecten">
                        Er zijn geen projecten gevonden
                    </p>

                ) : (

                    <div className="projecten-grid">

                        {gefilterdeProjecten.map(
                            (project) => (

                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                />

                            )
                        )}

                    </div>

                )}


            </section>

        </main>
    );
}


export default ProjectsPage;