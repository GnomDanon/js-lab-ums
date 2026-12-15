CREATE TABLE "User"
(
    id             uuid PRIMARY KEY,
    username       text UNIQUE  NOT NULL CHECK (username = lower(username)),
    email          text UNIQUE  NOT NULL CHECK (email = lower(email)),
    "firstName"    text         NOT NULL,
    "lastName"     text         NOT NULL,
    "middleName"   text,
    phone          text,
    "passwordHash" text,
    "createdAt"    timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE "Google"
(
    "userId" uuid PRIMARY KEY REFERENCES "User" ON DELETE CASCADE,
    subject  text UNIQUE NOT NULL,
    email    text        NOT NULL
);

CREATE TABLE "Passkey"
(
    id          text PRIMARY KEY,
    "userId"    uuid         NOT NULL REFERENCES "User" ON DELETE CASCADE,
    name        text         NOT NULL,
    "publicKey" bytea        NOT NULL,
    counter     bigint       NOT NULL CHECK (counter >= 0),
    transports  text[] NOT NULL,
    "createdAt" timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX ON "Passkey" ("userId");

CREATE TABLE "Session"
(
    id             uuid PRIMARY KEY,
    "userId"       uuid         NOT NULL REFERENCES "User" ON DELETE CASCADE,
    "refreshHash"  text UNIQUE  NOT NULL,
    "previousHash" text UNIQUE,
    "rotatedAt"    timestamp(3),
    "createdAt"    timestamp(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt"    timestamp(3) NOT NULL,
    remember       boolean      NOT NULL
);

CREATE INDEX ON "Session" ("userId");
CREATE INDEX ON "Session" ("expiresAt");

CREATE TYPE "Purpose" AS ENUM ('SIGNUP','RESET','GRANT','EMAIL','ENROLL','LOGIN','OAUTH','SET_PASSWORD');

CREATE TABLE "Action"
(
    id          uuid PRIMARY KEY,
    purpose     "Purpose"    NOT NULL,
    "userId"    uuid REFERENCES "User" ON DELETE CASCADE,
    "sessionId" uuid,
    data        jsonb        NOT NULL,
    attempts    integer      NOT NULL DEFAULT 0,
    "expiresAt" timestamp(3) NOT NULL
);

CREATE INDEX ON "Action" ("userId",purpose);
CREATE INDEX ON "Action" ("expiresAt");
