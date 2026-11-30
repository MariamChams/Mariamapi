
using System.ComponentModel.DataAnnotations;

namespace MariamPortfolio.backend.DTOs;

public class RegisterDto
{
    // geldig emailadres controle
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    // ww is verplicht bij registreren
    [Required]
    public string Password { get; set; } = string.Empty;
}
