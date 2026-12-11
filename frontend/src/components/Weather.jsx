import { useEffect, useState } from "react";

function Weather() {
    const [weer, setWeer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function haalWeerOp() {
            try {
                const response = await fetch(
                    "https://api.open-meteo.com/v1/forecast?latitude=52.08&longitude=4.31&current=temperature_2m,wind_speed_10m"
                );

                if (!response.ok) {
                    throw new Error();
                }

                const data = await response.json();

                setWeer({
                    temperatuur: data.current.temperature_2m,
                    wind: data.current.wind_speed_10m
                });
            }
            catch {
                setError("Het weer kon niet worden geladen.");
            }
            finally {
                setLoading(false);
            }
        }

        haalWeerOp();
    }, []);

    if (loading) {
        return (
            <section className="weer-section">
                <h2>Weer vandaag in Den Haag</h2>
                <p>Weer wordt geladen...</p>
            </section>
        );
    }

    if (error) {
        return (
            <section className="weer-section">
                <h2>Weer vandaag in Den Haag</h2>
                <p>{error}</p>
            </section>
        );
    }

    let emoji;
    let weerClass;

    if (weer.temperatuur < 10) {
        emoji = "❄️";
        weerClass = "weer-koud";
    }
    else if (weer.temperatuur < 20) {
        emoji = "☁️";
        weerClass = "weer-bewolkt";
    }
    else {
        emoji = "☀️";
        weerClass = "weer-zonnig";
    }

    return (
        <section className="weer-section">
            <h2>Weer vandaag in Den Haag</h2>

            <div id="weer" className={weerClass}>
                <div id="weer-emoji">
                    {emoji}
                </div>

                <p>
                    Temperatuur: {weer.temperatuur} °C
                </p>

                <p>
                    Windsnelheid: {weer.wind} km/u
                </p>
            </div>
        </section>
    );
}

export default Weather;