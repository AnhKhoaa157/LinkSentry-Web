# LinkSentry API — container image.
#
# The final image carries no build tooling, no source, and no database.

# ---------- Build ----------
FROM eclipse-temurin:25-jdk-alpine AS build
WORKDIR /workspace

# Wrapper and build scripts first: these change rarely, so the dependency
# download below stays cached across source-only edits.
COPY gradlew gradlew.bat gradle.properties settings.gradle.kts build.gradle.kts ./
COPY gradle ./gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies --quiet || true

COPY src ./src
# Maven Central sometimes answers "too many requests" to a shared address. What was downloaded
# stays, so another try after a pause gets further.
RUN for pause in 0 30 90; do sleep "$pause"; ./gradlew --no-daemon clean bootJar -x test && exit 0; done; exit 1
# The AOT cache below needs plain jars on disk, not jars nested inside one jar.
RUN cp build/libs/*.jar app.jar && java -Djarmode=tools -jar app.jar extract --destination app

# ---------- Application ----------
FROM eclipse-temurin:25-jre-alpine AS application

# wget is used by the compose healthcheck.
RUN apk add --no-cache wget \
    && addgroup -S linksentry \
    && adduser -S -G linksentry linksentry

WORKDIR /app
COPY --from=build --chown=linksentry:linksentry /workspace/app/ ./

# Render's free instance has a small share of one CPU, so start-up work decides how
# long a sleeping server takes to wake. TieredStopAtLevel=1 skips the expensive
# optimising compiler.
#
# The heap sizes are fixed because Java cannot see Render's 512 MB limit. Left alone it
# plans a heap for the whole host, and above 32 GB it cannot use the AOT cache. Xms gives
# the cache room to load. The collector must be the one the cache was made with.
ENV JAVA_TOOL_OPTIONS="-Xms64m -Xmx320m -Djava.security.egd=file:/dev/./urandom -XX:+UseSerialGC -XX:TieredStopAtLevel=1"
# The image is what Render deploys, so it defaults to the production profile.
# Docker Compose overrides this with `local` for development.
ENV SPRING_PROFILES_ACTIVE=prod

# ---------- Start-up training ----------
# Starts the real application once against a throwaway database and records which
# classes it loads (JEP 483/514). Nothing from this stage is kept except the cache.
# It must use the same Java, jars, paths, and options as the final image.
FROM application AS training
RUN apk add --no-cache postgresql17
COPY docker/train-aot-cache.sh /usr/local/bin/
RUN sh /usr/local/bin/train-aot-cache.sh /app/app.aot

# ---------- Runtime ----------
FROM application AS runtime
COPY --from=training --chown=linksentry:linksentry /app/app.aot ./

# Never run the API as root.
USER linksentry

EXPOSE 8080

# If the cache does not match this Java or these jars, Java starts without it, only slower.
ENTRYPOINT ["java", "-XX:AOTCache=/app/app.aot", "-jar", "/app/app.jar"]
