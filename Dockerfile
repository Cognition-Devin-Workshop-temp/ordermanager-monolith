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

RUN groupadd --gid 1001 appgroup && \
    useradd --uid 1001 --gid appgroup --shell /bin/false --create-home appuser

WORKDIR /app

COPY --from=api-build --chown=appuser:appgroup /app/publish ./
COPY --from=client-build --chown=appuser:appgroup /app/client-app/dist/ordermanager-client/browser ./wwwroot

USER appuser

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD curl -f http://localhost:8080/swagger/v1/swagger.json || exit 1

ENTRYPOINT ["dotnet", "OrderManager.Api.dll"]
