# Builds the website and the API, then keeps only the finished app in one small image.

FROM node:24-alpine AS web
WORKDIR /web
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web .
# Empty means the API has the same address as the website.
ENV VITE_API_URL=""
RUN npm run build

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS api
WORKDIR /src
# Copied on its own, so packages are only downloaded again when this file changes.
COPY LawnCareApp/LawnCareApp.csproj .
RUN dotnet restore LawnCareApp.csproj
COPY LawnCareApp .
RUN dotnet publish LawnCareApp.csproj --no-restore -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=api /app .
COPY --from=web /web/dist wwwroot
# Not root, so a break-in can't change the system.
USER $APP_UID
EXPOSE 8080
ENTRYPOINT ["dotnet", "LawnCareApp.dll"]
