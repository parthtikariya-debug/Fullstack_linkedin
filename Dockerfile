FROM maven:3.9.9-eclipse-temurin-21 AS build
ARG SERVICE_DIR
WORKDIR /app
COPY ${SERVICE_DIR}/pom.xml ./pom.xml
RUN mvn -B -q dependency:go-offline
COPY ${SERVICE_DIR}/src ./src
RUN mvn -B -q package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
ENV JAVA_TOOL_OPTIONS="-Xmx350m -Xms128m"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
