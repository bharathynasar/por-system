import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Updating existing POR records with botStatus...');

  // Set botStatus to 'Ready' for all Approved PORs
  const approvedUpdate = await prisma.purchaseOrderRequest.updateMany({
    where: { status: 'Approved' },
    data: { botStatus: 'Ready' },
  });
  console.log(`✓ Updated ${approvedUpdate.count} Approved PORs to botStatus='Ready'`);

  // Set botStatus to 'pending' for all other PORs (Draft, Submitted, Rejected, Fulfilled)
  const othersUpdate = await prisma.purchaseOrderRequest.updateMany({
    where: { 
      status: { not: 'Approved' },
      botStatus: null,
    },
    data: { botStatus: 'pending' },
  });
  console.log(`✓ Updated ${othersUpdate.count} other PORs to botStatus='pending'`);

  console.log('\n✅ BotStatus update completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error updating botStatus:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
