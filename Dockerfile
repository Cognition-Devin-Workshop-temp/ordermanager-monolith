# ---- Stage 1: Build Angular client ----
FROM node:18-alpine AS client-build
WORKDIR /app/client-app
COPY client-app/package.json client-app/package-lock.json ./
RUN npm ci
COPY client-app/ ./
RUN npm run build

# ---- Stage 2: Build .NET API ----
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS api-build
WORKDIR /app
COPY OrderManager.sln ./
COPY src/ src/
COPY tests/ tests/
RUN dotnet restore
RUN dotnet publish src/OrderManager.Api/OrderManager.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

# ---- Stage 3: Runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

COPY --from=api-build /app/publish ./
COPY --from=client-build /app/client-app/dist/ordermanager-client/browser ./wwwroot

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

ENTRYPOINT ["dotnet", "OrderManager.Api.dll"]
