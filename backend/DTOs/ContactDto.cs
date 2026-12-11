using System.ComponentModel.DataAnnotations;

namespace MariamPortfolio.backend.DTOs;


public class ContactDto
{
    // naam van degene die contact opneemt
    [Required(ErrorMessage = "Vul je naam in")]
    [MinLength(3, ErrorMessage = "Naam moet minimaal 3 tekens bevatten")]
    [MaxLength(100, ErrorMessage = "Naam mag maximaal 100 tekens bevatten")]
    public string Naam { get; set; } = string.Empty;


    // email van degene die contact opneemt
    [Required(ErrorMessage = "Vul je e-mailadres in")]
    [EmailAddress(ErrorMessage = "Vul een geldig e-mailadres in")]
    [MaxLength(200)]
    public string Email { get; set; } = string.Empty;


    // bericht van degene die contact opneemt
    [Required(ErrorMessage = "Vul een bericht in")]
    [MinLength(10, ErrorMessage = "Bericht moet minimaal 10 tekens bevatten")]
    [MaxLength(5000, ErrorMessage = "Bericht mag maximaal 5000 tekens bevatten")]
    public string Bericht { get; set; } = string.Empty;
}