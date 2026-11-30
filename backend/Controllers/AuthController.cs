using MariamPortfolio.backend.DTOs;
using MariamPortfolio.backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace MariamPortfolio.backend.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly UserManager<User> _userManager;
    private readonly SignInManager<User> _signInManager;

    // Identity geeft UserManager en SignInManager met dependency injection
    public AuthController(
        UserManager<User> userManager,
        SignInManager<User> signInManager)
    {
        _userManager = userManager;
        _signInManager = signInManager;
    }



    // POST api/auth/register
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        // nieuw gebruiker maken
        var user = new User
        {
            UserName = dto.Email,
            Email = dto.Email
        };

        // UserManager maakt het account aan en
        // zorgt dat ww gehasht is
        var result = await _userManager.CreateAsync(
            user, dto.Password);

        if (!result.Succeeded)
        {
            return BadRequest(result.Errors);
        }



        // Iedere nieuwe gebruiker krijgt de rol Gast
        var roleResult = await _userManager.AddToRoleAsync(
            user, "Gast");

        if (!roleResult.Succeeded)
        {
            // Verwijder het nieuwe account als het
            // toekennen van Gast niet lukt
            await _userManager.DeleteAsync(user);
            return BadRequest(roleResult.Errors);
        }

        return Ok("Gebruiker geregistreerd als Gast.");
    }








    // POST api/auth/login
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        // Zoekt de gebruiker op via het e-mailadres
        var user = await _userManager.FindByEmailAsync(dto.Email);

        if (user == null)
        {
            return Unauthorized();
        }

        // Controleert het ww
        // succesvolle login maakt Identity
        // automatisch een authenticatiecookie aan
        var result = await _signInManager.PasswordSignInAsync(
            user,
            dto.Password,
            isPersistent: false,
            lockoutOnFailure: true);

        if (!result.Succeeded)
        {
            return Unauthorized();
        }

        return Ok("Succesvol ingelogd.");
    }





    // POST api/auth/logout
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        // Verwijdert de aanmeldcookie uit sbrowser
        await _signInManager.SignOutAsync();

        return Ok("Succesvol uitgelogd.");
    }
}
