import { PrismaClient, Role, PORStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Clear existing data
  await prisma.auditLog.deleteMany();
  await prisma.pORComment.deleteMany();
  await prisma.pORAttachment.deleteMany();
  await prisma.purchaseOrderRequest.deleteMany();
  await prisma.rawMaterial.deleteMany();
  await prisma.product.deleteMany();
  await prisma.client.deleteMany();
  await prisma.company.deleteMany();
  await prisma.user.deleteMany();

  // Seed Users
  console.log('Creating users...');
  const admin = await prisma.user.create({
    data: { username: 'admin', name: 'Admin User', role: Role.Admin },
  });
  const approver = await prisma.user.create({
    data: { username: 'approver', name: 'Approver User', role: Role.Approver },
  });
  const employee = await prisma.user.create({
    data: { username: 'employee', name: 'Employee User', role: Role.Employee },
  });
  console.log('✓ Users created');

  // Seed Companies, Clients, Products, Raw Materials
  console.log('Creating companies and related entities...');

  for (let c = 1; c <= 3; c++) {
    const company = await prisma.company.create({
      data: {
        name: `Company ${c}`,
        code: `C${c}`,
        isActive: true,
      },
    });

    // Create clients for each company
    for (let i = 1; i <= 5; i++) {
      await prisma.client.create({
        data: {
          name: `Client ${c}-${i}`,
          code: `CL${c}${i}`,
          companyId: company.id,
          isActive: true,
        },
      });
    }

    // Create products for each company
    for (let p = 1; p <= 5; p++) {
      const product = await prisma.product.create({
        data: {
          name: `Product ${c}-${p}`,
          sku: `SKU${c}${p}`,
          companyId: company.id,
          isActive: true,
        },
      });

      // Create raw materials for each product
      for (let r = 1; r <= 5; r++) {
        await prisma.rawMaterial.create({
          data: {
            name: `Raw Material ${c}-${p}-${r}`,
            code: `RM${c}${p}${r}`,
            productId: product.id,
            isActive: true,
          },
        });
      }
    }
  }
  console.log('✓ Companies, clients, products, and raw materials created');

  // Seed some sample PORs
  console.log('Creating sample purchase order requests...');

  const companies = await prisma.company.findMany({ 
    include: { clients: true, products: { include: { rawMaterials: true } } } 
  });

  let porCount = 0;
  const statuses: PORStatus[] = [PORStatus.Draft, PORStatus.Submitted, PORStatus.Approved];
  
  for (const company of companies.slice(0, 2)) { // Only first 2 companies
    if (company.clients.length === 0 || company.products.length === 0) continue;
    
    const client = company.clients[0];
    const product = company.products[0];
    
    if (product.rawMaterials.length === 0) continue;
    const rawMaterial = product.rawMaterials[0];

    for (let i = 0; i < 3; i++) {
      const status = statuses[i % statuses.length];
      const createdBy = i === 0 ? admin.id : employee.id;

      const por = await prisma.purchaseOrderRequest.create({
        data: {
          companyId: company.id,
          clientId: client.id,
          productId: product.id,
          rawMaterialId: rawMaterial.id,
          quantity: (i + 1) * 100,
          uom: 'kg',
          status,
          notes: `Sample POR ${porCount + 1} for ${company.name}`,
          createdBy,
        },
      });

      // Add audit log
      await prisma.auditLog.create({
        data: {
          action: status === PORStatus.Draft ? 'POR Created' : `POR ${status}`,
          porId: por.id,
          actorId: createdBy,
          entityType: 'PurchaseOrderRequest',
          entityId: por.id,
          metadata: { status },
        },
      });

      // Add additional audit logs for submitted/approved
      if (status === PORStatus.Submitted || status === PORStatus.Approved) {
        await prisma.auditLog.create({
          data: {
            action: 'POR Submitted',
            porId: por.id,
            actorId: createdBy,
            entityType: 'PurchaseOrderRequest',
            entityId: por.id,
            metadata: { status: PORStatus.Submitted },
          },
        });
      }

      if (status === PORStatus.Approved) {
        await prisma.auditLog.create({
          data: {
            action: 'POR Approved',
            porId: por.id,
            actorId: approver.id,
            entityType: 'PurchaseOrderRequest',
            entityId: por.id,
            metadata: { status: PORStatus.Approved },
          },
        });
      }

      porCount++;
    }
  }
  
  console.log(`✓ ${porCount} Purchase Order Requests created`);
  console.log('');
  console.log('🎉 Seed completed successfully!');
  console.log('');
  console.log('📝 Test credentials:');
  console.log('  Admin:    admin / admin123');
  console.log('  Approver: approver / approver123');
  console.log('  Employee: employee / employee123');
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
