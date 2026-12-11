namespace MariamPortfolio.backend.DTOs.Projects
{
    public class ProjectDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string GitHubUrl { get; set; } = string.Empty;

        public string? ImageUrl { get; set; }
        public DateTime Date { get; set; }
    }
}