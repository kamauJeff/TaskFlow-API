# Stage 1: Build and publish the application
FROM mcr.microsoft.com/dotnet/sdk:11.0 AS build

WORKDIR /src

# Copy the API project file and restore dependencies
COPY TaskFlow.Api.csproj ./
RUN dotnet restore TaskFlow.Api.csproj

# Copy the remaining API source code
COPY . .

# Publish the application
RUN dotnet publish TaskFlow.Api.csproj \
    --configuration Release \
    --output /app/publish \
    --no-restore

# Stage 2: Run the published application
FROM mcr.microsoft.com/dotnet/aspnet:11.0 AS final

WORKDIR /app

COPY --from=build /app/publish .

# ASP.NET Core listens on port 8080 in the container
ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

ENTRYPOINT ["dotnet", "TaskFlow.Api.dll"]
