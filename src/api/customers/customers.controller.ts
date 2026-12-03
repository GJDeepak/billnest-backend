
import {
  Controller, Get, Post, Patch, Delete, Body,
  Query, Param, Req, UseGuards, BadRequestException,
} from "@nestjs/common";

import { Request } from "express";

import { JwtAuthGuard } from "../../utils/guards/jwt-auth.guard.js";
import { CustomersService } from "./customers.service.js";
import { CreateCustomerDto, UpdateCustomerDto } from "./dto/customer.dto.js";

@Controller("api/v1/customers")
@UseGuards(JwtAuthGuard)
export class CustomersController {
  constructor(
    private readonly customersService: CustomersService,
  ) {}

  // CREATE CUSTOMER
  @Post()
  async createCustomer(
    @Req() req: Request & { user: { userId: string, shopId: string } },
    @Body() dto: CreateCustomerDto,
  ) {
    return this.customersService.createCustomer(req.user.userId, req.user.shopId, dto);
  }

  // GET ALL CUSTOMERS
  @Get()
  async getCustomers(
    @Req() req: Request & { user: { userId: string, shopId: string } },
    @Query("search") search?: string,
    @Query("customerType") customerType?: string,
    @Query("isActive") isActive?: string,
  ) {
    let activeFilter: boolean | undefined;

    if (isActive !== undefined) {
      if (!["true", "false"].includes(isActive)) {
        throw new BadRequestException("isActive must be true or false");
      }

      activeFilter = isActive === "true";
    }

    return this.customersService.getCustomers(req.user.userId, req.user.shopId, search, customerType, activeFilter);
  }

  // GET CUSTOMER BY ID
  @Get(":id")
  async getCustomerById(
    @Req() req: Request & { user: { userId: string, shopId: string } },
    @Param("id") customerId: string,
  ) {
    return this.customersService.getCustomerById(req.user.userId, req.user.shopId, customerId);
  }

  // UPDATE CUSTOMER
  @Patch(":id")
  async updateCustomer(
    @Req() req: Request & { user: { userId: string, shopId: string } },
    @Param("id") customerId: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customersService.updateCustomer(req.user.userId, req.user.shopId, customerId, dto);
  }

  // DELETE CUSTOMER
  @Delete(":id")
  async deleteCustomer(
    @Req() req: Request & { user: { userId: string, shopId: string } },
    @Param("id") customerId: string,
  ) {
    return this.customersService.deleteCustomer(req.user.userId, req.user.shopId, customerId);
  }
}
