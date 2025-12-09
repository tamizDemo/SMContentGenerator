-- Prisma migration for initial schema
CREATE TYPE "ScheduledStatus" AS ENUM ('PENDING', 'POSTED', 'FAILED');

CREATE TABLE "User" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" TEXT UNIQUE,
    "name" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "GeneratedPost" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "topic" TEXT NOT NULL,
    "tone" TEXT,
    "targetAudience" TEXT,
    "length" TEXT,
    "ideas" JSONB NOT NULL,
    "hashtags" JSONB NOT NULL,
    "imageSuggestions" JSONB NOT NULL,
    "userId" UUID,
    CONSTRAINT "GeneratedPost_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "GeneratedPost_createdAt_idx" ON "GeneratedPost"("createdAt");

CREATE TABLE "ScheduledPost" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "generatedPostId" UUID NOT NULL,
    "ideaIndex" INTEGER NOT NULL,
    "scheduledTime" TIMESTAMPTZ NOT NULL,
    "platform" TEXT NOT NULL DEFAULT 'linkedin',
    "status" "ScheduledStatus" NOT NULL DEFAULT 'PENDING',
    "platformPostId" TEXT,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "userId" UUID,
    CONSTRAINT "ScheduledPost_generatedPostId_fkey" FOREIGN KEY ("generatedPostId") REFERENCES "GeneratedPost"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "ScheduledPost_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "ScheduledPost_scheduledTime_status_idx" ON "ScheduledPost"("scheduledTime", "status");

CREATE TABLE "CarouselTemplate" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT,
    "schema" JSONB NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE "CarouselDraft" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "content" JSONB NOT NULL,
    "generatedPostId" UUID NOT NULL,
    "templateId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT "CarouselDraft_generatedPostId_fkey" FOREIGN KEY ("generatedPostId") REFERENCES "GeneratedPost"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CarouselDraft_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "CarouselTemplate"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "CarouselDraft_createdAt_idx" ON "CarouselDraft"("createdAt");
