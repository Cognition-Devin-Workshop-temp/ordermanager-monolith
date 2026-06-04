# Stage 1: Build Angular frontend
FROM node:18-alpine AS frontend-build
WORKDIR /app
COPY client-app/package*.json client-app/
RUN cd client-app && npm ci
COPY client-app/ client-app/
# Ensure output directory exists; Angular outputs to ../src/OrderManager.Api/wwwroot
RUN mkdir -p src/OrderManager.Api/wwwroot && cd client-app && npm run build

# Stage 2: Build .NET backend
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS backend-build
WORKDIR /src
COPY OrderManager.sln ./
COPY src/OrderManager.Api/OrderManager.Api.csproj src/OrderManager.Api/
COPY tests/OrderManager.Api.Tests/OrderManager.Api.Tests.csproj tests/OrderManager.Api.Tests/
RUN dotnet restore
COPY src/ src/
COPY tests/ tests/
# Copy Angular build output into the wwwroot before publish
COPY --from=frontend-build /app/src/OrderManager.Api/wwwroot src/OrderManager.Api/wwwroot/
RUN dotnet publish src/OrderManager.Api/OrderManager.Api.csproj -c Release -o /app/publish --no-restore

# Stage 3: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

LABEL org.opencontainers.image.source="https://github.com/Cognition-Devin-Workshop-temp/ordermanager-monolith"
LABEL org.opencontainers.image.description="OrderManager Monolith - .NET 8 + Angular 17"

COPY --from=backend-build /app/publish ./

EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "OrderManager.Api.dll"]
