FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY flag-sdk ./flag-sdk
RUN mvn -B -f flag-sdk/pom.xml clean install -DskipTests
COPY social-backend ./social-backend
RUN mvn -B -f social-backend/pom.xml clean package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/social-backend/target/*.jar app.jar
ENTRYPOINT ["java", "-jar", "app.jar"]