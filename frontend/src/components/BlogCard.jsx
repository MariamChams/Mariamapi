import { Link } from "react-router-dom";


function BlogCard({ blogpost }) {

    // voorkom dat React crasht zonder blogpost
    if (!blogpost) {
        return null;
    }


    // datum leesbaar maken
    const datum = blogpost.publicationDate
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


    // lange tekst inkorten voor overzicht
    const korteTekst =
        blogpost.content?.length > 220
            ? `${blogpost.content.substring(0, 220)}...`
            : blogpost.content;


    return (

        <article className="blog-kaart">

            <div className="blog-tekst">

                <h2>
                    {blogpost.title}
                </h2>


                <p className="blog-card-datum">
                    {datum}
                </p>


                <p>
                    {korteTekst}
                </p>


                <Link
                    className="button blog-button"
                    to={`/blogposts/${blogpost.id}`}
                >
                    Lees verder
                </Link>

            </div>

        </article>
    );
}


export default BlogCard;