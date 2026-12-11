import {
    useEffect,
    useState
} from "react";

import BlogCard from "../components/BlogCard.jsx";

import {
    getBlogposts
} from "../api/blogpostsApi.js";


function BlogPage() {

    // blogposts uit de API
    const [blogposts, setBlogposts] =
        useState([]);


    // scherm toestanden
    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");


    // blogposts ophalen wanneer pagina opent
    useEffect(() => {

        async function laadBlogposts() {

            try {

                setLoading(true);

                setError("");


                // blogposts ophalen uit backend
                const data =
                    await getBlogposts();


                // controleer of backend een lijst teruggeeft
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

                setLoading(false);
            }
        }


        laadBlogposts();

    }, []);


    // laden
    if (loading) {

        return (

            <main className="heel-pagina">

                <p>
                    Blogposts worden geladen...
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

            <section className="blog-section">

                <h1>
                    Blog
                </h1>


                {/* lege lijst */}

                {blogposts.length === 0 ? (

                    <p className="geen-blogposts">
                        Er zijn nog geen blogposts
                    </p>

                ) : (

                    <div className="blog-lijst">

                        {blogposts.map(
                            (blogpost) => (

                                <BlogCard
                                    key={blogpost.id}
                                    blogpost={blogpost}
                                />

                            )
                        )}

                    </div>

                )}

            </section>

        </main>
    );
}


export default BlogPage;