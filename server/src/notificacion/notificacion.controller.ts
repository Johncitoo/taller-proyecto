import { Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { NotificacionService } from './notificacion.service';

@ApiTags('Notificaciones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('notificacion')
export class NotificacionController {
  constructor(private readonly notificacionService: NotificacionService) {}

  @Get('mias')
  findMine(@Req() req, @Query('todas') todas?: string) {
    const includeArchived = todas === 'true';
    return this.notificacionService.findForUser(req.user.role, req.user.userId, {
      includeArchived,
      limit: includeArchived ? 200 : 20,
    });
  }

  @Get('rol/:role')
  @Roles('admin')
  findByRole(@Param('role') role: string) {
    return this.notificacionService.findByRole(role);
  }

  @Patch('limpieza/leidas')
  @Roles('admin')
  archiveOldRead(@Query('dias') days?: string) {
    return this.notificacionService.archiveReadOlderThan(Number(days) || 30);
  }

  @Patch(':id/leida')
  markAsRead(@Param('id') id: string) {
    return this.notificacionService.markAsRead(id);
  }

  @Patch(':id/archivar')
  archive(@Param('id') id: string) {
    return this.notificacionService.archive(id);
  }
}
