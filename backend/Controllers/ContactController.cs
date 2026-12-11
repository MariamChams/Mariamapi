using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using MariamPortfolio.backend.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using MimeKit;

namespace MariamPortfolio.backend.Controllers;


[ApiController]
[Route("api/contact")]
public class ContactController : ControllerBase
{
    private readonly IConfiguration _configuration;


    // configuratie ophalen voor email instellingen
    public ContactController(IConfiguration configuration)
    {
        _configuration = configuration;
    }


    // POST /api/contact
    // verstuurt contactformulier naar mijn email
    [HttpPost]
    [AllowAnonymous]
    public async Task<IActionResult> Send(ContactDto dto)
    {
        // email instellingen ophalen
        var smtpHost =
            _configuration["Email:SmtpHost"];

        var smtpPort =
            _configuration.GetValue<int>(
                "Email:SmtpPort"
            );

        var username =
            _configuration["Email:Username"];

        var password =
            _configuration["Email:Password"];

        var fromEmail =
            _configuration["Email:FromEmail"];

        var toEmail =
            _configuration["Email:ToEmail"];


        // controleren of email instellingen aanwezig zijn
        if (
            string.IsNullOrWhiteSpace(smtpHost) ||
            smtpPort == 0 ||
            string.IsNullOrWhiteSpace(username) ||
            string.IsNullOrWhiteSpace(password) ||
            string.IsNullOrWhiteSpace(fromEmail) ||
            string.IsNullOrWhiteSpace(toEmail)
        )
        {
            return StatusCode(
                500,
                new
                {
                    message =
                        "Email instellingen ontbreken in de backend"
                }
            );
        }


        // naam veilig maken voor onderwerp
        var veiligeNaam = dto.Naam
            .Trim()
            .Replace("\r", " ")
            .Replace("\n", " ");


        // nieuwe email maken
        var email = new MimeMessage();


        // afzender moet het account zijn waarmee SMTP inlogt
        email.From.Add(
            MailboxAddress.Parse(fromEmail)
        );


        // email gaat naar mijn eigen inbox
        email.To.Add(
            MailboxAddress.Parse(toEmail)
        );


        // als ik op beantwoorden klik gaat antwoord naar bezoeker
        email.ReplyTo.Add(
            MailboxAddress.Parse(
                dto.Email.Trim()
            )
        );


        // onderwerp van email
        email.Subject =
            $"Portfolio contact van {veiligeNaam}";


        // inhoud van email
        email.Body = new TextPart("plain")
        {
            Text =
$"""
Nieuw bericht via mijn portfolio

Naam:
{dto.Naam.Trim()}

E-mail:
{dto.Email.Trim()}

Bericht:
{dto.Bericht.Trim()}
"""
        };


        try
        {
            // verbinding maken met SMTP server
            using var smtp =
                new SmtpClient();


            // beveiligde verbinding openen
            await smtp.ConnectAsync(
                smtpHost,
                smtpPort,
                SecureSocketOptions.StartTls
            );


            // inloggen met email account
            await smtp.AuthenticateAsync(
                username,
                password
            );


            // email versturen
            await smtp.SendAsync(email);


            // verbinding netjes sluiten
            await smtp.DisconnectAsync(true);


            // succes teruggeven aan React
            return Ok(new
            {
                message =
                    "Bericht succesvol verstuurd"
            });
        }
        catch
        {
            // geen technische gegevens naar bezoeker sturen
            return StatusCode(
                500,
                new
                {
                    message =
                        "Bericht kon niet worden verstuurd"
                }
            );
        }
    }
}