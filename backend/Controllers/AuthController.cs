using MariamPortfolio.backend.DTOs;
using MariamPortfolio.backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace MariamPortfolio.backend.Controllers;

[ApiController]

// Basisroute van deze controller
[Route("api/auth")]
public class AuthController : ControllerBase
{
    // UserManager van ASP.NET Core Identity
    // Hiermee kan ik gebruikers aanmaken, zoeken,ww hashen en rollen toekennen
    private readonly UserManager<User> _userManager;

    // SignInManager van ASP.NET Core Identity
    // Hiermee kan ik gebruikers in- en uitloggen
    private readonly SignInManager<User> _signInManager;


    // UserManager wordt automatisch via dependency injection meegegeven
    public AuthController(
        UserManager<User> userManager,
        SignInManager<User> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }


    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        // Maak een nieuw User-object
        // Email en UserName krijgen dezelfde waarde
        var user = new User
        {
            UserName = dto.Email,
            Email = dto.Email
        };

        // UserManager maakt de gebruiker aan
        // Identity doet hier ook ww hashen  
        var result = await _userManager.CreateAsync(
            user,
            dto.Password);

        // Als het aanmaken mislukt stuur 400 Bad Request terug met de foutmeldingen
        if (!result.Succeeded)
        {
            return BadRequest(result.Errors);
        }


        // elke nieuwe gebruiker krijgt automatisch de rol Gast.
        var roleResult = await _userManager.AddToRoleAsync(
            user,
            "Gast");

        // Als het toekennen van de rol mislukt verwijder ik de net aangemaakte gebruiker 
        // Zo blijft er geen account zonder rol
        if (!roleResult.Succeeded)
        {
            await _userManager.DeleteAsync(user);

            return BadRequest(roleResult.Errors);
        }

        // Als alles gelukt is stuur 200 OK terug
        return Ok("Gebruiker geregistreerd als Gast.");
    }





    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        // Identity logt de gebruiker uit
        // en verwijdert de authenticatiecookie
        await _signInManager.SignOutAsync();

        // Als uitloggen gelukt is stuur 200 OK terug
        return Ok("Succesvol uitgelogd.");
    }



    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> Me()
    {
        // Zoekt huidige ingelogde gebruiker via Identity
        var user = await _userManager.GetUserAsync(User);

        // Als Identity geen gebruiker kan vinden
        if (user == null)
        {
            return Unauthorized();
        }

        // Haal de rollen van deze gebruiker op
        var roles = await _userManager.GetRolesAsync(user);

        // Stuur gebruiker en rollen terug naar React
        return Ok(new
        {
            email = user.Email,
            roles = roles
        });
    }



}