# backend bouwen met .NET 10
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# projectbestand kopiëren
COPY MariamPortfolio.csproj ./

# packages herstellen
RUN dotnet restore MariamPortfolio.csproj

# rest van project kopiëren
COPY . .

# backend publiceren
RUN dotnet publish MariamPortfolio.csproj \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false

# alleen ASP.NET runtime gebruiken
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

# API luistert in Docker op poort 8080
ENV ASPNETCORE_URLS=http://+:8080

EXPOSE 8080

# gepubliceerde backend kopiëren
COPY --from=build /app/publish .

# backend starten
ENTRYPOINT ["dotnet", "MariamPortfolio.dll"]