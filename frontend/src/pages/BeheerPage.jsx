import {
    useEffect,
    useState
} from "react";

import {
    getProjects,
    createProject,
    updateProject,
    deleteProject,
    uploadProjectImage
} from "../api/projectsApi.js";

import {
    getBlogposts,
    createBlogpost,
    updateBlogpost,
    deleteBlogpost
} from "../api/blogpostsApi.js";


function BeheerPage({ user }) {

    // projecten uit de API
    const [projects, setProjects] =
        useState([]);


    // blogposts uit de API
    const [blogposts, setBlogposts] =
        useState([]);


    // laden projecten
    const [
        loadingProjects,
        setLoadingProjects
    ] = useState(true);


    // laden blogposts
    const [
        loadingBlogposts,
        setLoadingBlogposts
    ] = useState(true);


    // opslaan project
    const [
        projectOpslaan,
        setProjectOpslaan
    ] = useState(false);


    // opslaan blogpost
    const [
        blogOpslaan,
        setBlogOpslaan
    ] = useState(false);


    // meldingen
    const [error, setError] =
        useState("");

    const [melding, setMelding] =
        useState("");


    // project formulier tonen
    const [
        toonProjectFormulier,
        setToonProjectFormulier
    ] = useState(false);


    // blog formulier tonen
    const [
        toonBlogFormulier,
        setToonBlogFormulier
    ] = useState(false);


    // project dat wordt bewerkt
    const [
        bewerkProjectId,
        setBewerkProjectId
    ] = useState(null);


    // blogpost die wordt bewerkt
    const [
        bewerkBlogId,
        setBewerkBlogId
    ] = useState(null);


    // project formulier waardes
    const [title, setTitle] =
        useState("");

    const [description, setDescription] =
        useState("");

    const [category, setCategory] =
        useState("");

    const [githubUrl, setGithubUrl] =
        useState("");

    const [date, setDate] =
        useState("");

    const [imageUrl, setImageUrl] =
        useState("");

    const [imageFile, setImageFile] =
        useState(null);


    // blog formulier waardes
    const [blogTitle, setBlogTitle] =
        useState("");

    const [blogContent, setBlogContent] =
        useState("");

    const [
        publicationDate,
        setPublicationDate
    ] = useState("");


    // alleen Editor en Admin mogen beheren
    const magBeheren =
        user?.roles?.includes("Editor") ||
        user?.roles?.includes("Admin");


    // projecten ophalen
    async function laadProjecten() {

        try {

            setLoadingProjects(true);


            const data =
                await getProjects();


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

            setLoadingProjects(false);
        }
    }


    // blogposts ophalen
    async function laadBlogposts() {

        try {

            setLoadingBlogposts(true);


            const data =
                await getBlogposts();


            if (Array.isArray(data)) {
                setBlogposts(data);
            }
            else {
                setBlogposts([]);
            }
        }
        catch (error) {

            setError(
                error.message
            );
        }
        finally {

            setLoadingBlogposts(false);
        }
    }


    // gegevens laden wanneer beheer opent
    useEffect(() => {

        if (magBeheren) {

            laadProjecten();

            laadBlogposts();

        }

    }, [magBeheren]);


    // nieuw project formulier openen
    function openProjectFormulier() {

        setTitle("");

        setDescription("");

        setCategory("");

        setGithubUrl("");

        setDate("");

        setImageUrl("");

        setImageFile(null);


        setBewerkProjectId(null);

        setError("");

        setMelding("");

        setToonProjectFormulier(true);
    }


    // project formulier sluiten
    function sluitProjectFormulier() {

        setTitle("");

        setDescription("");

        setCategory("");

        setGithubUrl("");

        setDate("");

        setImageUrl("");

        setImageFile(null);


        setBewerkProjectId(null);

        setToonProjectFormulier(false);
    }


    // project toevoegen of wijzigen
    async function handleProjectSubmit(event) {

        // voorkom refresh van pagina
        event.preventDefault();


        setError("");

        setMelding(
            "Project wordt opgeslagen..."
        );

        setProjectOpslaan(true);


        try {

            // bestaande afbeelding behouden
            let opgeslagenImageUrl =
                imageUrl;


            // nieuwe afbeelding uploaden
            if (imageFile) {

                setMelding(
                    "Afbeelding wordt geüpload..."
                );


                const uploadResult =
                    await uploadProjectImage(
                        imageFile
                    );


                opgeslagenImageUrl =
                    uploadResult.imageUrl;
            }


            // nieuw project moet afbeelding hebben
            if (
                bewerkProjectId === null &&
                !opgeslagenImageUrl
            ) {
                throw new Error(
                    "Kies eerst een afbeelding"
                );
            }


            // gegevens voor backend
            const projectData = {

                title,

                description,

                category,

                githubUrl,

                imageUrl:
                    opgeslagenImageUrl,

                date:
                    `${date}T00:00:00`
            };


            // bestaand project wijzigen
            if (
                bewerkProjectId !== null
            ) {

                await updateProject(
                    bewerkProjectId,
                    projectData
                );


                await laadProjecten();


                setMelding(
                    "✓ Project succesvol gewijzigd"
                );
            }


            // nieuw project toevoegen
            else {

                await createProject(
                    projectData
                );


                await laadProjecten();


                setMelding(
                    "✓ Project succesvol opgeslagen"
                );
            }


            sluitProjectFormulier();
        }
        catch (error) {

            setMelding("");

            setError(
                `✕ Project opslaan mislukt: ${error.message}`
            );
        }
        finally {

            setProjectOpslaan(false);
        }
    }


    // project bewerken
    function handleProjectBewerken(project) {

        setBewerkProjectId(
            project.id
        );


        setTitle(
            project.title ?? ""
        );

        setDescription(
            project.description ?? ""
        );

        setCategory(
            project.category ?? ""
        );

        setGithubUrl(
            project.githubUrl ?? ""
        );

        setImageUrl(
            project.imageUrl ?? ""
        );

        setImageFile(null);


        if (project.date) {

            setDate(
                project.date.substring(
                    0,
                    10
                )
            );
        }
        else {

            setDate("");
        }


        setError("");

        setMelding("");

        setToonProjectFormulier(true);
    }


    // project verwijderen
    async function handleProjectVerwijderen(id) {

        const bevestiging =
            window.confirm(
                "Weet je zeker dat je dit project wilt verwijderen?"
            );


        if (!bevestiging) {
            return;
        }


        try {

            setError("");

            setMelding(
                "Project wordt verwijderd..."
            );


            await deleteProject(id);

            await laadProjecten();


            setMelding(
                "✓ Project succesvol verwijderd"
            );
        }
        catch (error) {

            setMelding("");

            setError(
                `✕ Project verwijderen mislukt: ${error.message}`
            );
        }
    }


    // nieuw blog formulier openen
    function openBlogFormulier() {

        setBlogTitle("");

        setBlogContent("");

        setPublicationDate("");


        setBewerkBlogId(null);

        setError("");

        setMelding("");

        setToonBlogFormulier(true);
    }


    // blog formulier sluiten
    function sluitBlogFormulier() {

        setBlogTitle("");

        setBlogContent("");

        setPublicationDate("");


        setBewerkBlogId(null);

        setToonBlogFormulier(false);
    }


    // blogpost toevoegen of wijzigen
    async function handleBlogSubmit(event) {

        // voorkom refresh van pagina
        event.preventDefault();


        setError("");

        setMelding(
            "Blogpost wordt opgeslagen..."
        );

        setBlogOpslaan(true);


        // gegevens voor backend
        const blogData = {

            title:
                blogTitle,

            content:
                blogContent,

            publicationDate:
                `${publicationDate}T00:00:00`
        };


        try {

            // bestaande blogpost wijzigen
            if (
                bewerkBlogId !== null
            ) {

                await updateBlogpost(
                    bewerkBlogId,
                    blogData
                );


                await laadBlogposts();


                setMelding(
                    "✓ Blogpost succesvol gewijzigd"
                );
            }


            // nieuwe blogpost toevoegen
            else {

                await createBlogpost(
                    blogData
                );


                await laadBlogposts();


                setMelding(
                    "✓ Blogpost succesvol opgeslagen"
                );
            }


            sluitBlogFormulier();
        }
        catch (error) {

            setMelding("");

            setError(
                `✕ Blogpost opslaan mislukt: ${error.message}`
            );
        }
        finally {

            setBlogOpslaan(false);
        }
    }


    // blogpost bewerken
    function handleBlogBewerken(blogpost) {

        setBewerkBlogId(
            blogpost.id
        );


        setBlogTitle(
            blogpost.title ?? ""
        );

        setBlogContent(
            blogpost.content ?? ""
        );


        if (
            blogpost.publicationDate
        ) {

            setPublicationDate(
                blogpost.publicationDate.substring(
                    0,
                    10
                )
            );
        }
        else {

            setPublicationDate("");
        }


        setError("");

        setMelding("");

        setToonBlogFormulier(true);
    }


    // blogpost verwijderen
    async function handleBlogVerwijderen(id) {

        const bevestiging =
            window.confirm(
                "Weet je zeker dat je deze blogpost wilt verwijderen?"
            );


        if (!bevestiging) {
            return;
        }


        try {

            setError("");

            setMelding(
                "Blogpost wordt verwijderd..."
            );


            await deleteBlogpost(id);

            await laadBlogposts();


            setMelding(
                "✓ Blogpost succesvol verwijderd"
            );
        }
        catch (error) {

            setMelding("");

            setError(
                `✕ Blogpost verwijderen mislukt: ${error.message}`
            );
        }
    }


    // niet ingelogd
    if (!user) {

        return (

            <main className="heel-pagina">

                <h1>
                    401 - Niet ingelogd
                </h1>

                <p>
                    Je moet eerst inloggen.
                </p>

            </main>
        );
    }


    // onvoldoende rechten
    if (!magBeheren) {

        return (

            <main className="heel-pagina">

                <h1>
                    403 - Geen toegang
                </h1>

                <p>
                    Alleen Editor en Admin kunnen
                    projecten en blogposts beheren.
                </p>

            </main>
        );
    }


    return (

        <main className="heel-pagina">

            <section className="beheer-section">

                <h1>
                    Beheer
                </h1>


                <p>
                    Ingelogd als: {user?.email}
                </p>


                {/* foutmelding */}

                {error && (

                    <div
                        className="beheer-melding fout"
                        role="alert"
                    >
                        {error}
                    </div>

                )}


                {/* succesmelding */}

                {melding && (

                    <div
                        className="beheer-melding succes"
                        role="status"
                        aria-live="polite"
                    >
                        {melding}
                    </div>

                )}


                {/* projecten */}

                <section>

                    <div className="beheer-titel">

                        <h2>
                            Projecten
                        </h2>


                        <button
                            type="button"
                            className="button"
                            onClick={
                                openProjectFormulier
                            }
                        >
                            Project toevoegen
                        </button>

                    </div>


                    {/* project formulier */}

                    {toonProjectFormulier && (

                        <form
                            className="beheer-formulier"
                            onSubmit={
                                handleProjectSubmit
                            }
                        >

                            <h3>

                                {bewerkProjectId !== null
                                    ? "Project bewerken"
                                    : "Nieuw project"}

                            </h3>


                            <div className="form-groep">

                                <label htmlFor="project-title">
                                    Titel
                                </label>

                                <input
                                    id="project-title"
                                    type="text"
                                    value={title}
                                    onChange={(event) =>
                                        setTitle(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="form-groep">

                                <label htmlFor="project-description">
                                    Beschrijving
                                </label>

                                <textarea
                                    id="project-description"
                                    value={description}
                                    onChange={(event) =>
                                        setDescription(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="form-groep">

                                <label htmlFor="project-category">
                                    Categorie
                                </label>

                                <select
                                    id="project-category"
                                    value={category}
                                    onChange={(event) =>
                                        setCategory(
                                            event.target.value
                                        )
                                    }
                                    required
                                >

                                    <option value="">
                                        Kies een categorie
                                    </option>

                                    <option value="Groepsopdracht">
                                        Groepsopdracht
                                    </option>

                                    <option value="Zelfstandige opdracht">
                                        Zelfstandige opdracht
                                    </option>

                                </select>

                            </div>


                            <div className="form-groep">

                                <label htmlFor="project-github">
                                    GitHub URL
                                </label>

                                <input
                                    id="project-github"
                                    type="url"
                                    value={githubUrl}
                                    onChange={(event) =>
                                        setGithubUrl(
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            <div className="form-groep">

                                <label htmlFor="project-image">
                                    Afbeelding
                                </label>

                                <input
                                    id="project-image"
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp"
                                    onChange={(event) =>
                                        setImageFile(
                                            event.target.files?.[0] ?? null
                                        )
                                    }
                                    required={
                                        bewerkProjectId === null &&
                                        !imageUrl
                                    }
                                />


                                {imageFile && (

                                    <p>
                                        Gekozen: {imageFile.name}
                                    </p>

                                )}


                                {!imageFile &&
                                    imageUrl && (

                                        <img
                                            className="beheer-preview"
                                            src={imageUrl}
                                            alt={`Afbeelding van ${title}`}
                                        />

                                    )}

                            </div>


                            <div className="form-groep">

                                <label htmlFor="project-date">
                                    Datum
                                </label>

                                <input
                                    id="project-date"
                                    type="date"
                                    value={date}
                                    onChange={(event) =>
                                        setDate(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="beheer-form-buttons">

                                <button
                                    type="submit"
                                    className="button"
                                    disabled={
                                        projectOpslaan
                                    }
                                >

                                    {projectOpslaan
                                        ? "Bezig met opslaan..."
                                        : bewerkProjectId !== null
                                            ? "Wijzigingen opslaan"
                                            : "Project opslaan"}

                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        sluitProjectFormulier
                                    }
                                    disabled={
                                        projectOpslaan
                                    }
                                >
                                    Annuleren
                                </button>

                            </div>

                        </form>
                    )}


                    {loadingProjects && (

                        <p>
                            Projecten worden geladen...
                        </p>

                    )}


                    {!loadingProjects &&
                        projects.length === 0 && (

                            <p>
                                Er zijn nog geen projecten
                            </p>

                        )}


                    {!loadingProjects &&
                        projects.map(
                            (project) => (

                                <article
                                    key={project.id}
                                    className="beheer-item"
                                >

                                    {project.imageUrl && (

                                        <div className="beheer-project-foto">

                                            <img
                                                src={project.imageUrl}
                                                alt={`Afbeelding van ${project.title}`}
                                            />

                                        </div>

                                    )}


                                    <h3>
                                        {project.title}
                                    </h3>


                                    <p>
                                        {project.description}
                                    </p>


                                    <p>

                                        <strong>
                                            Categorie:
                                        </strong>{" "}

                                        {project.category}

                                    </p>


                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleProjectBewerken(
                                                project
                                            )
                                        }
                                    >
                                        Bewerken
                                    </button>


                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleProjectVerwijderen(
                                                project.id
                                            )
                                        }
                                    >
                                        Verwijderen
                                    </button>

                                </article>

                            )
                        )}

                </section>


                {/* blogposts */}

                <section>

                    <div className="beheer-titel">

                        <h2>
                            Blogposts
                        </h2>


                        <button
                            type="button"
                            className="button"
                            onClick={
                                openBlogFormulier
                            }
                        >
                            Blogpost toevoegen
                        </button>

                    </div>


                    {/* blog formulier */}

                    {toonBlogFormulier && (

                        <form
                            className="beheer-formulier"
                            onSubmit={
                                handleBlogSubmit
                            }
                        >

                            <h3>

                                {bewerkBlogId !== null
                                    ? "Blogpost bewerken"
                                    : "Nieuwe blogpost"}

                            </h3>


                            <div className="form-groep">

                                <label htmlFor="blog-title">
                                    Titel
                                </label>

                                <input
                                    id="blog-title"
                                    type="text"
                                    value={blogTitle}
                                    onChange={(event) =>
                                        setBlogTitle(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="form-groep">

                                <label htmlFor="blog-content">
                                    Inhoud
                                </label>

                                <textarea
                                    id="blog-content"
                                    value={blogContent}
                                    onChange={(event) =>
                                        setBlogContent(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="form-groep">

                                <label htmlFor="blog-date">
                                    Publicatiedatum
                                </label>

                                <input
                                    id="blog-date"
                                    type="date"
                                    value={publicationDate}
                                    onChange={(event) =>
                                        setPublicationDate(
                                            event.target.value
                                        )
                                    }
                                    required
                                />

                            </div>


                            <div className="beheer-form-buttons">

                                <button
                                    type="submit"
                                    className="button"
                                    disabled={
                                        blogOpslaan
                                    }
                                >

                                    {blogOpslaan
                                        ? "Bezig met opslaan..."
                                        : bewerkBlogId !== null
                                            ? "Wijzigingen opslaan"
                                            : "Blogpost opslaan"}

                                </button>


                                <button
                                    type="button"
                                    onClick={
                                        sluitBlogFormulier
                                    }
                                    disabled={
                                        blogOpslaan
                                    }
                                >
                                    Annuleren
                                </button>

                            </div>

                        </form>
                    )}


                    {loadingBlogposts && (

                        <p>
                            Blogposts worden geladen...
                        </p>

                    )}


                    {!loadingBlogposts &&
                        blogposts.length === 0 && (

                            <p>
                                Er zijn nog geen blogposts
                            </p>

                        )}


                    {!loadingBlogposts &&
                        blogposts.map(
                            (blogpost) => (

                                <article
                                    key={blogpost.id}
                                    className="beheer-item"
                                >

                                    <h3>
                                        {blogpost.title}
                                    </h3>


                                    <p>
                                        {blogpost.content}
                                    </p>


                                    <p>

                                        <strong>
                                            Publicatiedatum:
                                        </strong>{" "}

                                        {blogpost.publicationDate
                                            ? new Date(
                                                blogpost.publicationDate
                                            ).toLocaleDateString(
                                                "nl-NL"
                                            )
                                            : "Geen datum"}

                                    </p>


                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleBlogBewerken(
                                                blogpost
                                            )
                                        }
                                    >
                                        Bewerken
                                    </button>


                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleBlogVerwijderen(
                                                blogpost.id
                                            )
                                        }
                                    >
                                        Verwijderen
                                    </button>

                                </article>

                            )
                        )}

                </section>

            </section>

        </main>
    );
}


export default BeheerPage;