
import {
  Injectable, Inject, BadRequestException,
  ConflictException, NotFoundException,
} from "@nestjs/common";

import { and, desc, eq, ilike, or, sql } from "drizzle-orm";

import { DATABASE } from "../../database/database.module.js";
import { shops } from "../../database/schema/shops.schema.js";
import { customers } from "../../database/schema/customers.schema.js";

import { CreateCustomerDto, UpdateCustomerDto } from "./dto/customer.dto.js";

import { handleDatabaseError } from "../../utils/errors/database-error.handler.js";

@Injectable()
export class CustomersService {
  constructor(
    @Inject(DATABASE) private readonly db: any,
  ) {}

  // Validate shop ownership
  private async checkShop(userId: string, shopId: string) {
    const [shop] = await this.db
      .select({ id: shops.id, isDeleted: shops.isDeleted })
      .from(shops)
      .where(and(eq(shops.id, shopId), eq(shops.userId, userId)))
      .limit(1);

    if (shop.isDeleted) {
      throw new NotFoundException("Shop already deleted!");
    }
    
    if (!shop) {
      throw new NotFoundException("Shop not found!");
    }

    return shop;
  }

  // Check duplicate mobile number
  private async checkDuplicateMobile(shopId: string, mobile: string, excludeCustomerId?: string) {
    const conditions = [
      eq(customers.shopId, shopId),
      eq(customers.isDeleted, false),
      sql`LOWER(TRIM(${customers.mobile})) = ${mobile.trim().toLowerCase()}`,
    ];

    if (excludeCustomerId) {
      conditions.push(sql`${customers.id} <> ${excludeCustomerId}`);
    }

    const [existingCustomer] = await this.db.select({ id: customers.id }).from(customers).where(and(...conditions)).limit(1);

    if (existingCustomer) {
      throw new ConflictException("Customer with this mobile number already exists!");
    }
  }

  // CREATE CUSTOMER
  async createCustomer(userId: string, shopId: string, dto: CreateCustomerDto) {
    try {
      await Promise.all([
        this.checkShop(userId, shopId),
        this.checkDuplicateMobile(shopId, String(dto.mobile))
      ]);
      // return { userId, shopId, dto };

      const [customer] = await this.db
        .insert(customers)
        .values({
          shopId,
          customerName: dto.customerName.trim(),
          mobile: String(dto.mobile).trim(),
          email: dto.email?.trim() || null,
          customerType: dto.customerType,
          gstNumber: dto.gstNumber?.trim() || null,
          address: dto.address?.trim() || null,
          creditLimit: dto.creditLimit ?? "0",
          openingBalance: dto.openingBalance ?? "0",
          isActive: dto.isActive ?? true,
        })
        .returning();

      return { success: true, message: "Customer created successfully", data: customer };
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  // GET ALL CUSTOMERS
  async getCustomers( userId: string, shopId: string, search?: string, customerType?: string, isActive?: boolean) {
    try {
      await this.checkShop(userId, shopId);

      const conditions: any[] = [
        eq(customers.shopId, shopId),
        eq(customers.isDeleted, false),
      ];

      if (search?.trim()) {
        const searchValue = `%${search.trim()}%`;

        conditions.push(
          or(
            ilike(customers.customerName, searchValue),
            ilike(customers.mobile, searchValue),
            ilike(customers.email, searchValue),
            ilike(customers.gstNumber, searchValue),
          )!,
        );
      }

      if (customerType) {
        if (!["retail", "wholesale"].includes(customerType)) {
          throw new BadRequestException("Invalid customer type!");
        }

        conditions.push(eq(customers.customerType, customerType as any));
      }

      if (isActive !== undefined) {
        conditions.push(eq(customers.isActive, isActive));
      }

      const result = await this.db.select().from(customers).where(and(...conditions)).orderBy(desc(customers.createdAt));

      return { success: true, message: "Customers retrieved successfully", count: result.length, data: result };
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  // GET CUSTOMER BY ID
  async getCustomerById(userId: string, shopId: string, customerId: string) {
    try {
      await this.checkShop(userId, shopId);

      const [customer] = await this.db
        .select()
        .from(customers)
        .where(and(eq(customers.id, customerId), eq(customers.shopId, shopId), eq(customers.isDeleted, false)))
        .limit(1);

      if (!customer) {
        throw new NotFoundException("Customer not found!");
      }

      return { success: true, message: "Customer retrieved successfully", data: customer };
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  // UPDATE CUSTOMER
  async updateCustomer(userId: string, shopId: string, customerId: string, dto: UpdateCustomerDto) {
    try {
      const updateData: Record<string, any> = { updatedAt: new Date() };

      if (dto.mobile !== undefined) {
        updateData.mobile = String(dto.mobile).trim();
        
        await Promise.all([
          this.checkShop(userId, shopId),
          this.checkDuplicateMobile(shopId, String(dto.mobile), customerId),
        ]);
      } else {
        await this.checkShop(userId, shopId);
      }

      const [existingCustomer] = await this.db
        .select()
        .from(customers)
        .where(and(eq(customers.id, customerId), eq(customers.shopId, shopId), eq(customers.isDeleted, false)))
        .limit(1);

      if (!existingCustomer) {
        throw new NotFoundException("Customer not found!");
      }

      if (dto.customerName !== undefined) {
        updateData.customerName = dto.customerName.trim();
      }

      if (dto.email !== undefined) {
        updateData.email = dto.email.trim() || null;
      }

      if (dto.customerType !== undefined) {
        updateData.customerType = dto.customerType;
      }

      if (dto.gstNumber !== undefined) {
        updateData.gstNumber = dto.gstNumber.trim() || null;
      }

      if (dto.address !== undefined) {
        updateData.address = dto.address.trim() || null;
      }

      if (dto.creditLimit !== undefined) {
        updateData.creditLimit = dto.creditLimit;
      }

      if (dto.openingBalance !== undefined) {
        updateData.openingBalance = dto.openingBalance;
      }

      if (dto.isActive !== undefined) {
        updateData.isActive = dto.isActive;
      }

      const [updatedCustomer] = await this.db
        .update(customers)
        .set(updateData)
        .where(and(eq(customers.id, customerId), eq(customers.shopId, shopId), eq(customers.isDeleted, false)))
        .returning();

      return { success: true, message: "Customer updated successfully", data: updatedCustomer };
    } catch (error) {
      handleDatabaseError(error);
    }
  }

  // SOFT DELETE CUSTOMER
  async deleteCustomer(userId: string, shopId: string, customerId: string) {
    try {
      await this.checkShop(userId, shopId);

      const [customer] = await this.db
        .update(customers)
        .set({ isDeleted: true, isActive: false, updatedAt: new Date() })
        .where(and(eq(customers.id, customerId), eq(customers.shopId, shopId), eq(customers.isDeleted, false)))
        .returning({ id: customers.id });

      if (!customer) {
        throw new NotFoundException("Customer not found or Already removed!");
      }

      return { success: true, message: "Customer deleted successfully" };
    } catch (error) {
      handleDatabaseError(error);
    }
  }
}
