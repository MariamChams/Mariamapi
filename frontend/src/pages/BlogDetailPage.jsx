import {
    useEffect,
    useState
} from "react";

import {
    Link,
    useParams
} from "react-router-dom";

import {
    getBlogpost
} from "../api/blogpostsApi.js";


function BlogDetailPage() {

    // id uit url halen
    const { id } =
        useParams();


    // blogpost uit API
    const [blogpost, setBlogpost] =
        useState(null);


    // scherm toestanden
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [
        nietGevonden,
        setNietGevonden
    ] = useState(false);


    // blogpost ophalen wanneer id verandert
    useEffect(() => {

        // oude request stoppen bij snel wisselen
        const controller =
            new AbortController();


        async function laadBlogpost() {

            try {

                setLoading(true);

                setError("");

                setNietGevonden(false);

                setBlogpost(null);


                // blogpost ophalen uit backend
                const data =
                    await getBlogpost(
                        id,
                        controller.signal
                    );


                // onbekend id
                if (data === null) {

                    setNietGevonden(true);

                    return;
                }


                setBlogpost(data);
            }
            catch (error) {

                // gestopte request niet als fout tonen
                if (
                    error.name ===
                    "AbortError"
                ) {
                    return;
                }


                setError(
                    error.message
                );
            }
            finally {

                if (
                    !controller.signal.aborted
                ) {
                    setLoading(false);
                }
            }
        }


        laadBlogpost();


        // oude request stoppen
        return () => {
            controller.abort();
        };

    }, [id]);


    // laden
    if (loading) {

        return (

            <main className="heel-pagina">

                <section className="blog-detail-status">

                    <p>
                        Blogpost wordt geladen...
                    </p>

                </section>

            </main>
        );
    }


    // fout
    if (error) {

        return (

            <main className="heel-pagina">

                <section className="blog-detail-status">

                    <h1>
                        Blogpost kon niet worden geladen
                    </h1>


                    <p role="alert">
                        {error}
                    </p>


                    <Link
                        className="button"
                        to="/blogposts"
                    >
                        Terug naar blog
                    </Link>

                </section>

            </main>
        );
    }


    // onbekend id
    if (nietGevonden) {

        return (

            <main className="heel-pagina">

                <section className="blog-detail-status">

                    <h1>
                        Blogpost niet gevonden
                    </h1>


                    <p>
                        Er bestaat geen blogpost met id {id}
                    </p>


                    <Link
                        className="button"
                        to="/blogposts"
                    >
                        Terug naar blog
                    </Link>

                </section>

            </main>
        );
    }


    if (!blogpost) {
        return null;
    }


    // datum leesbaar maken
    const datum =
        blogpost.publicationDate
            ? new Date(
                blogpost.publicationDate
            ).toLocaleDateString(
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

            <article className="blog-detail">

                <div className="blog-detail-inhoud">

                    <p className="blog-detail-datum">
                        {datum}
                    </p>


                    <h1>
                        {blogpost.title}
                    </h1>


                    <div className="blog-detail-content">

                        <p>
                            {blogpost.content}
                        </p>

                    </div>


                    <Link
                        className="button"
                        to="/blogposts"
                    >
                        Terug naar blog
                    </Link>

                </div>

            </article>

        </main>
    );
}


export default BlogDetailPage;