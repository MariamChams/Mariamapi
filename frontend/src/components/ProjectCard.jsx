import { Link } from "react-router-dom";


function ProjectCard({ project }) {

    // voorkom dat React crasht als project ontbreekt
    if (!project) {
        return null;
    }


    return (

        <article className="project-kaart">


            {/* afbeelding */}

            <div className="project-foto">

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


            {/* categorie */}

            {project.category && (

                <div className="technieken">

                    <span>
                        {project.category}
                    </span>

                </div>

            )}


            {/* titel */}

            <h2>
                {project.title}
            </h2>


            {/* beschrijving */}

            <p>
                {project.description}
            </p>


            {/* detail pagina */}

            <Link
                className="button project-button"
                to={`/projects/${project.id}`}
            >
                Bekijk project
            </Link>


        </article>
    );
}


export default ProjectCard;