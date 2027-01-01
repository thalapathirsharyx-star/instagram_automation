import { Controller, Get, Post, Delete, Body, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductCatalogService } from '@Service/ProductCatalog.service';
import type { PaginationQueryInput } from '@Helper/Pagination.helper';
import { JWTAuthController } from '@Controller/JWTAuth.controller';
import { ResponseEnum } from '@Helper/Enum/ResponseEnum';
import { JwtAuthGuard } from '@Service/Auth/JwtAuthGuard.service';
import { ImpersonationBlockGuard } from '@Service/Auth/ImpersonationBlockGuard.service';

@Controller({ path: "ProductCatalog", version: '1' })
@ApiTags("ProductCatalog")
@ApiTags("Products")
export class ProductCatalogController extends JWTAuthController {
  constructor(private _ProductCatalogService: ProductCatalogService) {
    super();
  }

  @Get('List')
  async GetProducts(@Req() req: any, @Query() query: PaginationQueryInput) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    const result: any = await this._ProductCatalogService.getProducts(user.company_id, query);
    if (Array.isArray(result)) {
      return { Type: ResponseEnum.Success, Success: true, Data: result };
    }
    return {
      Type: ResponseEnum.Success,
      Success: true,
      Data: result.items,
      Pagination: result.pagination,
    };
  }

  @Post('Add')
  @UseGuards(JwtAuthGuard, ImpersonationBlockGuard)
  async AddProduct(@Body() body: any, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    
    try {
      const data = await this._ProductCatalogService.addProduct(user.company_id, body);
      return { Type: ResponseEnum.Success, Success: true, Message: 'Product added successfully', Data: data };
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }

  @Post('Update/:id')
  @UseGuards(JwtAuthGuard, ImpersonationBlockGuard)
  async UpdateProduct(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }
    
    try {
      const data = await this._ProductCatalogService.updateProduct(user.company_id, id, body);
      return { Type: ResponseEnum.Success, Success: true, Message: 'Product updated successfully', Data: data };
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }

  @Delete('Delete/:id')
  @UseGuards(JwtAuthGuard, ImpersonationBlockGuard)
  async DeleteProduct(@Param('id') id: string, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }

    try {
      await this._ProductCatalogService.deleteProduct(user.company_id, id);
      return { Type: ResponseEnum.Success, Success: true, Message: "Product deleted successfully" };
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }

  @Post('DecrementStock')
  @UseGuards(JwtAuthGuard, ImpersonationBlockGuard)
  async DecrementStock(@Body() body: any, @Req() req: any) {
    const user = req.user;
    if (!user || !user.company_id) {
      return this.SendResponse(ResponseEnum.Error, "No company associated with this account.");
    }

    if (!body.sku || body.quantity === undefined) {
      return this.SendResponse(ResponseEnum.Error, "SKU and quantity are required.");
    }

    try {
      const data = await this._ProductCatalogService.decrementStock(user.company_id, body.sku, parseInt(body.quantity, 10));
      return { Type: ResponseEnum.Success, Success: true, Message: "Stock updated successfully", Data: data };
    } catch (e: any) {
      return this.SendResponse(ResponseEnum.Error, e.message);
    }
  }
}
