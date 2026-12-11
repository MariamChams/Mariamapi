1. .NET-versie
.NET 10

----------------------------------------------------------

2. API-stijl
API-stijl:
Controller-based ASP.NET Core Web API


----------------------------------------------------------

3. Codestructuur
Controllers
Services
Data
Models
DTOs

----------------------------------------------------------

4. SQL Server-configuratie
connection string in appsettings.json

----------------------------------------------------------

5. Database-aanmaak
EF Core migration
dotnet ef migrations add InitialCreate
dotnet ef database update


----------------------------------------------------------

6. Startinstructies met dotnet run
dotnet run
daarna Swagger openen
of play knop drukken in vs
en dan krijg je de link locaal waar die draait
doe wel /swagger achter de link die je krijgt


----------------------------------------------------------

7. users en rolen editor en admin gegevens en ww


locaal:

$env:ASPNETCORE_ENVIRONMENT = "Development"
$env:LOCAL_EDITOR_EMAIL = "editor@edit.nl"
$env:LOCAL_ADMIN_EMAIL = "admin@admin.nl"

ww: Sterkww123!







of via mangment server:

dotnet run --project MariamPortfolio.csproj

INSERT INTO AspNetUserRoles (UserId, RoleId)
SELECT u.Id, r.Id
FROM AspNetUsers u
CROSS JOIN AspNetRoles r
WHERE (
    (u.Email = 'editor@edit.nl' AND r.Name = 'Editor')
    OR
    (u.Email = 'admin@admin.nl' AND r.Name = 'Admin')
)
AND NOT EXISTS (
    SELECT 1
    FROM AspNetUserRoles ur
    WHERE ur.UserId = u.Id AND ur.RoleId = r.Id
);




als je gaat veranderen van rollen dan log je natuurlijk in en uit maar dat spreekt voorzich.



---------------------------------------------------------

8. Autorisatie en authenticatie 


Voor gebruikersaccounts gebruik ik ASP.NET Core Identity met Entity Framework Core.

De User class erft van IdentityUser. Hierdoor regelt Identity onder andere gebruikersgegevens en het veilig opslaan van wachtwoordhashes.



Registreren

Route: POST /api/auth/register

Gebruikers kunnen een account aanmaken met een mail en wachtwoord.

De registratie gebruikt UserManager<User>. Iedere nieuwe gebruiker krijgt automatisch de rol Gast.


Inloggen

Route: POST /api/auth/login

Bij het inloggen controleert SignInManager<User> de gebruikersgegevens.

Na een succesvolle login geeft de API een authenticatiecookie terug. Deze cookie wordt gebruikt om de gebruiker bij volgende verzoeken te herkennen.


Uitloggen

Route: POST /api/auth/logout

Met SignInManager.SignOutAsync() wordt de gebruiker uitgelogd en wordt de authenticatiecookie afgemeld.



Voor het beveiligen van de CRUD-routes gebruik ik de policy `CanEditContent`. Deze policy staat alleen Editor en Admin toe om projecten en blogposts aan te maken, te wijzigen en te verwijderen.

De GET-routes zijn voor iedereen toegankelijk.





// wie mag wat:

Gast: mag projecten en blogposts bekijken.

Editor: mag projecten en blogposts bekijken, aanmaken, wijzigen en verwijderen.

Admin: mag projecten en blogposts bekijken, aanmaken, wijzigen en verwijderen.



- geen geldig aanmelding = 401 error Unathorized 

- ingelogd maar geen toegang door rol = 403 Forbidden



---------------------------------------------------------




9. Code coverage

Voor testen van de backend heb ik xUnit gebruikt.

Ik heb HTTP intergatietests gemaakt voor mijn crud. Bij project en bij blogpost heb ik GET, POST, PUT en DELETE getest, ook getest of de waardes bestaan of niet.

De testen gebruiken de AAA structuur dus Arrange, Act en Assert.



Ook de regestratie en login met Identity heb ik getest en gecontroleerd of gebruikers juiste rechten hebben.

Alle tests gebruiken in memory DB zodat mijn echte DB niet wordt aangepast.



en ik heb met Coverlet de code coverage gemeten. De totaal line coverage was 23,4%.

Het is een matig % omdat ik heb gekozen om te focusen op de crud, regestratie en login. ook vroeg de opdracht niet specifiek naar meer. 

Note wel dat ik het heb over unit testen en dat ik alles wel zelf handmatig heb getest natuurlijk.

Dus authorisatie en authenticatie heb ik via swagger steeds tussen door zelf getest. En ik heb gecontroleerd met verschillende rollen of alles blijft werken zoals het hoort. En dat i shet geval.


-----------------------------------------------------------


10. beveiliging

Identity slaat ww als hashes in db. De API gebruikt HTTPS en authenticatiecookies.

Belangrijk gegevens, zoals wachtwoorden en sleutels, worden niet in de repo opgeslagen.



-----------------------------------------------------------


11. Starten

De hoofdmap van het project(lokaal):
cd C:\Users\bertg\Downloads\portfolioDOC\3\MariamPortfolio\MariamPortfolio

Start ASP.NET Core API:
dotnet run

De API draait lokaal op:
https://localhost:62230

Swagger is beschikbaar via:
https://localhost:62230/swagger


React:

De locaal map
cd C:\Users\bertg\Downloads\portfolioDOC\3\MariamPortfolio\MariamPortfolio\frontend

Start React:
npm run dev

De frontend is vervolgens beschikbaar op:
http://localhost:5173


Backend testen runnen
dotnet test
of via test dan run all tests