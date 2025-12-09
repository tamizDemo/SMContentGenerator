import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const templates = [
  {
    name: "Educational 5-slide carousel",
    description: "Teach a concept with clear takeaways",
    schema: {
      slides: [
        { type: "title", fields: ["headline", "subheadline"] },
        { type: "problem", fields: ["pain_point", "context"] },
        { type: "framework", fields: ["steps", "details"] },
        { type: "example", fields: ["story", "lesson"] },
        { type: "summary", fields: ["key_takeaways", "cta"] }
      ]
    }
  },
  {
    name: "Story arc carousel",
    description: "Narrative-driven carousel for LinkedIn",
    schema: {
      slides: [
        { type: "hook", fields: ["headline"] },
        { type: "challenge", fields: ["obstacle"] },
        { type: "solution", fields: ["approach"] },
        { type: "result", fields: ["outcome", "cta"] }
      ]
    }
  }
];

async function main() {
  for (const template of templates) {
    await prisma.carouselTemplate.upsert({
      where: { name: template.name },
      create: template,
      update: { description: template.description, schema: template.schema }
    });
  }
}

main()
  .catch((error) => {
    console.error("Seed failed", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
