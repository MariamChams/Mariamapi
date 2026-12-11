using MariamPortfolio.backend.DTOs.Projects;
using MariamPortfolio.backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;


namespace MariamPortfolio.backend.Controllers
{
    // is API controller
    [ApiController]

    // Basisroute /api/projects
    [Route("api/projects")]
    public class ProjectsController : ControllerBase
    {
        // controller gebruikt de ProjectService niet rechtstreeks met db
        private readonly ProjectService _projectService;


        // ASP.NET geeft automatisch de ProjectService mee
        // omdat die in Program.cs met dependency injection geregistreerd is
        public ProjectsController(ProjectService projectService)
        {
            _projectService = projectService;
        }







        // GET /api/projects
        // haalt alle projecten op
        [HttpGet]
        [AllowAnonymous]
        public async Task<ActionResult<List<ProjectDto>>> GetAll()
        {
            // service vragen om projecten
            var projects =
                await _projectService.GetAllAsync();


            // http 200 ok met projecten terug
            return Ok(projects);
        }







        // GET /api/projects/1
        // haalt een project op via id
        [HttpGet("{id:int}")]
        [AllowAnonymous]
        public async Task<ActionResult<ProjectDto>> GetById(int id)
        {
            // service vragen om project met dit id
            var project =
                await _projectService.GetByIdAsync(id);


            // als project niet bestaat geef 404 Not Found
            if (project == null)
            {
                return NotFound();
            }


            // als project bestaat geef 200 OK met project terug
            return Ok(project);
        }







        // POST /api/projects
        // maakt een nieuw project aan
        [HttpPost]
        [Authorize(Policy = "CanEditContent")]
        public async Task<ActionResult<ProjectDto>> Create(
            CreateProjectDto dto)
        {
            // service vragen om nieuw project aan te maken
            var project =
                await _projectService.CreateAsync(dto);


            // 201 Created teruggeven
            // en verwijzen naar GET /api/projects/{id}
            return CreatedAtAction(
                nameof(GetById),
                new
                {
                    id = project.Id
                },
                project
            );
        }







        // PUT /api/projects/1
        // wijzigt bestaand project via id
        [HttpPut("{id:int}")]
        [Authorize(Policy = "CanEditContent")]
        public async Task<ActionResult<ProjectDto>> Update(
            int id,
            UpdateProjectDto dto)
        {
            // service vragen om project te wijzigen
            var project =
                await _projectService.UpdateAsync(
                    id,
                    dto
                );


            // project met dit id bestaat niet
            if (project == null)
            {
                return NotFound();
            }


            // gewijzigd project teruggeven met 200 OK
            return Ok(project);
        }







        // DELETE /api/projects/1
        // verwijdert project via id
        [HttpDelete("{id:int}")]
        [Authorize(Policy = "CanEditContent")]
        public async Task<IActionResult> Delete(int id)
        {
            // service vragen om project te verwijderen
            var deleted =
                await _projectService.DeleteAsync(id);


            // project bestaat niet
            if (!deleted)
            {
                return NotFound();
            }


            // project verwijderd
            // 204 gelukt maar geen inhoud terugsturen
            return NoContent();
        }







        // POST /api/projects/upload-image
        // upload afbeelding voor project
        [HttpPost("upload-image")]
        [Authorize(Policy = "CanEditContent")]
        [Consumes("multipart/form-data")]
        [RequestSizeLimit(5_000_000)]
        public async Task<IActionResult> UploadImage(
            [FromForm] IFormFile file)
        {
            // controleer of bestand gekozen is
            if (file == null || file.Length == 0)
            {
                return BadRequest(new
                {
                    message = "Kies eerst een afbeelding"
                });
            }


            // controleer maximale grootte van 5 MB
            if (file.Length > 5_000_000)
            {
                return BadRequest(new
                {
                    message = "De afbeelding mag maximaal 5 MB zijn"
                });
            }


            // extensie van bestand ophalen
            var extension = Path
                .GetExtension(file.FileName)
                .ToLowerInvariant();


            // toegestane bestandstypes
            var toegestaneExtensies = new[]
            {
                ".jpg",
                ".jpeg",
                ".png",
                ".webp"
            };


            // controleer extensie
            if (!toegestaneExtensies.Contains(extension))
            {
                return BadRequest(new
                {
                    message = "Alleen JPG, PNG en WEBP zijn toegestaan"
                });
            }


            // toegestane afbeelding types
            var toegestaneTypes = new[]
            {
                "image/jpeg",
                "image/png",
                "image/webp"
            };


            // controleer of bestand echt een afbeelding type heeft
            if (
                string.IsNullOrWhiteSpace(file.ContentType) ||
                !toegestaneTypes.Contains(
                    file.ContentType.ToLowerInvariant()
                )
            )
            {
                return BadRequest(new
                {
                    message = "Het gekozen bestand is geen geldige afbeelding"
                });
            }


            // gebruik bestaande frontend media map
            var mediaMap = Path.Combine(
                Directory.GetCurrentDirectory(),
                "frontend",
                "public",
                "media"
            );


            // controleer of media map bestaat
            if (!Directory.Exists(mediaMap))
            {
                return BadRequest(new
                {
                    message = "De map frontend/public/media kon niet worden gevonden"
                });
            }


            // unieke naam maken zodat bestanden elkaar niet overschrijven
            var bestandsNaam =
                $"{Guid.NewGuid():N}{extension}";


            // volledig pad naar bestand
            var bestandPad = Path.Combine(
                mediaMap,
                bestandsNaam
            );


            // bestand opslaan in public media
            await using var stream =
                new FileStream(
                    bestandPad,
                    FileMode.CreateNew
                );


            await file.CopyToAsync(stream);


            // React kan bestanden uit public benaderen via /media
            return Ok(new
            {
                imageUrl =
                    $"/media/{bestandsNaam}"
            });
        }
    }
}