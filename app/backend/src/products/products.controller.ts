import { Public } from '../common/decorators/auth.decorators';
import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Param, 
  Body, 
  Query,
  HttpStatus,
  HttpCode
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { Roles } from '../common/guards/roles.decorator';
import { CreateProductDto, UpdateProductDto, UpdateStockDto } from './dto';
import { Role } from '../common/enums';

@Controller('products')
export class ProductsController {
  constructor(private productsService: ProductsService) {}

  // ==================== ENDPOINTS PÚBLICOS ====================

  @Public()
  @Get()
  findAll(@Query('activeOnly') activeOnly?: string) {
    return this.productsService.findAll(activeOnly === 'true');
  }

  @Public()
  @Get('categories')
  getCategories() {
    return this.productsService.getCategories();
  }

  @Public()
  @Get('category/:category')
  findByCategory(@Param('category') category: string) {
    return this.productsService.findByCategory(category);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string, @Query('activeOnly') activeOnly?: string) {
    return this.productsService.findById(id, activeOnly === 'true');
  }

  // ==================== ENDPOINTS ADMIN ====================

  @Post()
  @Roles(Role.ADMIN)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Put(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Put(':id/stock')
  @Roles(Role.ADMIN)
  updateStock(
    @Param('id') id: string, 
    @Body() body: UpdateStockDto
  ) {
    return this.productsService.updateStock(id, body.stock);
  }

  @Put(':id/toggle')
  @Roles(Role.ADMIN)
  toggleActive(@Param('id') id: string) {
    return this.productsService.toggleActive(id);
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  // ==================== ENDPOINTS DE MÉTRICAS ====================

  @Get('admin/stats')
  @Roles(Role.ADMIN)
  getStats() {
    return this.productsService.getProductStats();
  }

  @Get('admin/low-stock')
  @Roles(Role.ADMIN)
  getLowStock(@Query('threshold') threshold?: string) {
    return this.productsService.getLowStockProducts(threshold ? Number(threshold) : 10);
  }
}