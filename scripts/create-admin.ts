import { auth } from "../src/lib/auth/auth";
import { prisma } from "../src/lib/db/prisma";

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME ?? "Emmanuel Pam";
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD.");

  const result = await auth.api.signUpEmail({
    body: { email, password, name },
  });
  if (!result?.user) throw new Error("Unable to create administrator.");

  await prisma.user.update({
    where: { id: result.user.id },
    data: { role: "admin" },
  });
  console.log(`Administrator created: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
