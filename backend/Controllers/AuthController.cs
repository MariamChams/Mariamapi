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
}





//using MariamPortfolio.backend.DTOs;
//using MariamPortfolio.backend.Models;
//using Microsoft.AspNetCore.Authorization;
//using Microsoft.AspNetCore.Identity;
//using Microsoft.AspNetCore.Mvc;

//namespace MariamPortfolio.backend.Controllers;

//[ApiController]
//[Route("api/auth")]
//public class AuthController : ControllerBase
//{
//    private readonly UserManager<User> _userManager;
//    private readonly SignInManager<User> _signInManager;

//    // Identity geeft UserManager en SignInManager met dependency injection
//    public AuthController(
//        UserManager<User> userManager,
//        SignInManager<User> signInManager)
//    {
//        _userManager = userManager;
//        _signInManager = signInManager;
//    }



//    // POST api/auth/register
//    [HttpPost("register")]
//    [AllowAnonymous]
//    public async Task<IActionResult> Register(RegisterDto dto)
//    {
//        // nieuw gebruiker maken
//        var user = new User
//        {
//            UserName = dto.Email,
//            Email = dto.Email
//        };

//        // UserManager maakt het account aan en
//        // zorgt dat ww gehasht is
//        var result = await _userManager.CreateAsync(
//            user, dto.Password);

//        if (!result.Succeeded)
//        {
//            return BadRequest(result.Errors);
//        }



//        // Iedere nieuwe gebruiker krijgt de rol Gast
//        var roleResult = await _userManager.AddToRoleAsync(
//            user, "Gast");

//        if (!roleResult.Succeeded)
//        {
//            // Verwijder het nieuwe account als het
//            // toekennen van Gast niet lukt
//            await _userManager.DeleteAsync(user);
//            return BadRequest(roleResult.Errors);
//        }

//        return Ok("Gebruiker geregistreerd als Gast.");
//    }








//    // POST api/auth/login
//    [HttpPost("login")]
//    [AllowAnonymous]
//    public async Task<IActionResult> Login(LoginDto dto)
//    {
//        // Zoekt de gebruiker op via het e-mailadres
//        var user = await _userManager.FindByEmailAsync(dto.Email);

//        if (user == null)
//        {
//            return Unauthorized();
//        }

//        // Controleert het ww
//        // succesvolle login maakt Identity
//        // automatisch een authenticatiecookie aan
//        var result = await _signInManager.PasswordSignInAsync(
//            user,
//            dto.Password,
//            isPersistent: false,
//            lockoutOnFailure: true);

//        if (!result.Succeeded)
//        {
//            return Unauthorized();
//        }

//        return Ok("Succesvol ingelogd.");
//    }





//    // POST api/auth/logout
//    [HttpPost("logout")]
//    [Authorize]
//    public async Task<IActionResult> Logout()
//    {
//        // Verwijdert de aanmeldcookie uit sbrowser
//        await _signInManager.SignOutAsync();

//        return Ok("Succesvol uitgelogd.");
//    }
//}
