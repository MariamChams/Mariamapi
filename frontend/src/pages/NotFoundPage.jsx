import { Link } from "react-router-dom";

function NotFoundPage() {
    return (
        <main className="heel-pagina">
            <h1>Pagina niet gevonden</h1>

            <p>De pagina die je probeert te openen bestaat niet.</p>

            <Link className="button" to="/">
                Terug naar home
            </Link>
        </main>
    );
}

export default NotFoundPage;