import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const owner = await prisma.user.upsert({
    where: { phone: "9000000001" },
    update: {},
    create: {
      name: "Ramesh Owner",
      phone: "9000000001",
      role: "OWNER",
    },
  });

  const warden = await prisma.user.upsert({
    where: { phone: "9000000002" },
    update: {},
    create: {
      name: "Suresh Warden",
      phone: "9000000002",
      role: "WARDEN",
    },
  });

  const pg = await prisma.property.create({
    data: {
      ownerId: owner.id,
      type: "PG",
      name: "Sri Sai Men's PG",
      address: "Koramangala 4th Block",
      city: "Bengaluru",
      billingResetDay: 1,
      gracePeriodDays: 3,
      isVerified: true,
      stayTerms: {
        create: {
          monthlyRent: 8500,
          securityDeposit: 15000,
          registrationFee: 1000,
          noticePeriodDays: 30,
          lockInMonths: 3,
        },
      },
      floors: {
        create: {
          floorNumber: 1,
          rooms: {
            create: {
              roomNumber: "101",
              roomType: "DOUBLE",
              beds: {
                create: [
                  { bedLabel: "Bed A", status: "OCCUPIED" },
                  { bedLabel: "Bed B", status: "AVAILABLE" },
                ],
              },
            },
          },
        },
      },
    },
  });

  await prisma.wardenAssignment.upsert({
    where: {
      wardenId_propertyId: {
        wardenId: warden.id,
        propertyId: pg.id,
      },
    },
    update: {},
    create: {
      wardenId: warden.id,
      propertyId: pg.id,
      assignedByOwnerId: owner.id,
    },
  });

  console.log("Seeded Roomsure demo data:", { ownerId: owner.id, wardenId: warden.id, pgId: pg.id });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
